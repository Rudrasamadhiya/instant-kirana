import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createClient } from 'redis';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { createConsumer, TOPICS } from '@kirana/kafka-client';
import { sendPush, sendSms } from './senders';

process.env.SERVICE_NAME = 'notification-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3008);

export const redis = createClient({ url: process.env.REDIS_URL });

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.get('/health', (_req, res) => res.json({ ok: true, service: 'notification-service' }));
app.use(errorHandler);

const ORDER_MESSAGES: Record<string, { title: string; body: (id: string) => string }> = {
  [TOPICS.ORDER_PLACED]:    { title: '✅ Order placed!',      body: (id) => `Order #${id.slice(-6)} confirmed. The store will accept it shortly.` },
  [TOPICS.ORDER_ACCEPTED]:  { title: '🏪 Order accepted!',   body: (id) => `Order #${id.slice(-6)} accepted. Being packed now.` },
  [TOPICS.ORDER_PACKED]:    { title: '📦 Order ready!',      body: (id) => `Order #${id.slice(-6)} packed & waiting for pickup.` },
  [TOPICS.ORDER_PICKED]:    { title: '🛵 On the way!',       body: (id) => `Order #${id.slice(-6)} picked up. Rider heading your way.` },
  [TOPICS.ORDER_DELIVERED]: { title: '🎉 Delivered!',        body: (id) => `Order #${id.slice(-6)} delivered. Enjoy!` },
  [TOPICS.ORDER_CANCELLED]: { title: '❌ Order cancelled',   body: (id) => `Order #${id.slice(-6)} was cancelled. Refund in 3–5 days.` },
};

async function boot() {
  await redis.connect();

  await createConsumer(
    'notification-service-group',
    [
      TOPICS.ORDER_PLACED, TOPICS.ORDER_ACCEPTED, TOPICS.ORDER_PACKED,
      TOPICS.ORDER_PICKED, TOPICS.ORDER_DELIVERED, TOPICS.ORDER_CANCELLED,
      TOPICS.NOTIFICATION_PUSH, TOPICS.NOTIFICATION_SMS,
      TOPICS.INVENTORY_LOW_STOCK,
    ],
    async (topic, payload: any) => {
      try {
        // Order status notifications → push to customer
        if (ORDER_MESSAGES[topic]) {
          const msg = ORDER_MESSAGES[topic];
          const fcmToken = await redis.get(`fcm:${payload.customerId}`);
          if (fcmToken) {
            await sendPush(fcmToken, msg.title, msg.body(payload.orderId), { orderId: payload.orderId });
          }
        }

        // Direct push notification request
        if (topic === TOPICS.NOTIFICATION_PUSH) {
          const fcmToken = await redis.get(`fcm:${payload.userId}`);
          if (fcmToken) {
            await sendPush(fcmToken, payload.title, payload.body, payload.data);
          }
        }

        // SMS request
        if (topic === TOPICS.NOTIFICATION_SMS) {
          await sendSms(payload.phone, payload.message);
        }

        // Low stock alert → notify store owner
        if (topic === TOPICS.INVENTORY_LOW_STOCK) {
          const fcmToken = await redis.get(`fcm:store-owner:${payload.storeId}`);
          if (fcmToken) {
            await sendPush(fcmToken, '⚠️ Low stock alert', `Product stock is running low (${payload.stock} left)`, { storeId: payload.storeId });
          }
        }
      } catch (err) {
        logger.error({ topic, err }, 'Notification failed');
      }
    },
  );

  app.listen(PORT, () => logger.info({ port: PORT }, 'notification-service ready'));
}

boot().catch(err => { logger.error(err, 'notification-service failed'); process.exit(1); });
