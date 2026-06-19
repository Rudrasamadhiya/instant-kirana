import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import { Client as ESClient } from '@elastic/elasticsearch';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { createConsumer, publish, TOPICS } from '@kirana/kafka-client';
import { inventoryRoutes } from './routes';

process.env.SERVICE_NAME = 'inventory-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3005);

export const redis = createClient({ url: process.env.REDIS_URL });
export const es = new ESClient({ node: process.env.ES_URL });

mongoose.connect(process.env.MONGO_URL!).then(() => logger.info('MongoDB connected'));

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/inventory', inventoryRoutes);
app.get('/health', (_req, res) => res.json({ ok: true, service: 'inventory-service' }));
app.use(errorHandler);

async function boot() {
  await redis.connect();

  // Decrement stock when order is placed
  await createConsumer(
    'inventory-service-group',
    [TOPICS.ORDER_PLACED, TOPICS.ORDER_CANCELLED],
    async (topic, payload: any) => {
      if (topic === TOPICS.ORDER_PLACED) {
        for (const item of payload.items) {
          const { default: Product } = await import('./models');
          const product = await Product.findByIdAndUpdate(
            item.productId,
            { $inc: { stock: -item.qty } },
            { new: true },
          );
          // Alert if stock goes low
          if (product && product.stock !== undefined && product.stock <= 5) {
            await publish(TOPICS.INVENTORY_LOW_STOCK, {
              productId: item.productId,
              storeId: product.storeId,
              stock: product.stock,
            });
          }
        }
      }
      if (topic === TOPICS.ORDER_CANCELLED) {
        // TODO: restore stock
      }
    },
  );

  app.listen(PORT, () => logger.info({ port: PORT }, 'inventory-service ready'));
}

boot().catch(err => { logger.error(err, 'inventory-service failed'); process.exit(1); });
