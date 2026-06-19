import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createClient as createClickHouseClient } from '@clickhouse/client';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { createConsumer, TOPICS } from '@kirana/kafka-client';
import { analyticsRoutes } from './routes';

process.env.SERVICE_NAME = 'analytics-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3009);

// ─── ClickHouse client ────────────────────────────────────
export const ch = createClickHouseClient({
  url: process.env.CLICKHOUSE_URL ?? 'http://localhost:8123',
  database: process.env.CLICKHOUSE_DB ?? 'kirana_analytics',
  username: 'kirana',
  password: process.env.CLICKHOUSE_PASS ?? 'kiranapass',
});

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/analytics', analyticsRoutes);
app.get('/health', (_req, res) => res.json({ ok: true, service: 'analytics-service' }));
app.use(errorHandler);

// ─── Buffer for batch inserts (ClickHouse loves batches) ──
const BUFFER_FLUSH_INTERVAL = 5000; // 5 seconds
const eventBuffer: unknown[] = [];

async function flushBuffer() {
  if (!eventBuffer.length) return;
  const batch = eventBuffer.splice(0, eventBuffer.length);
  try {
    await ch.insert({ table: 'events', values: batch, format: 'JSONEachRow' });
    logger.debug({ count: batch.length }, 'Analytics batch flushed to ClickHouse');
  } catch (err) {
    logger.error({ err }, 'ClickHouse batch insert failed');
  }
}

setInterval(flushBuffer, BUFFER_FLUSH_INTERVAL);

async function boot() {
  // Consume all relevant events and write to ClickHouse
  await createConsumer(
    'analytics-service-group',
    [
      TOPICS.ORDER_PLACED, TOPICS.ORDER_DELIVERED, TOPICS.ORDER_CANCELLED,
      TOPICS.PAYMENT_SUCCESS, TOPICS.DELIVERY_LOCATION, TOPICS.ANALYTICS_EVENT,
    ],
    async (topic, payload: any) => {
      eventBuffer.push({
        event_type: topic,
        user_id: payload.customerId ?? payload.userId ?? '',
        store_id: payload.storeId ?? '',
        order_id: payload.orderId ?? '',
        amount: payload.total ?? payload.amount ?? 0,
        city: payload.deliveryAddress?.city ?? payload.city ?? '',
        properties: JSON.stringify(payload),
        timestamp: payload.placedAt ?? payload.at ?? payload.timestamp ?? new Date().toISOString(),
      });
    },
  );

  app.listen(PORT, () => logger.info({ port: PORT }, 'analytics-service ready'));
}

boot().catch(err => { logger.error(err, 'analytics-service failed'); process.exit(1); });
