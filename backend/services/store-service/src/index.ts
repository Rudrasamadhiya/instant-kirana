import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import { Client as ESClient } from '@elastic/elasticsearch';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { createConsumer, TOPICS } from '@kirana/kafka-client';
import { storeRoutes } from './routes';

process.env.SERVICE_NAME = 'store-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3003);

// ─── MongoDB ──────────────────────────────────────────────
export let mongoReady = false;
mongoose.connect(process.env.MONGO_URL!).then(() => { mongoReady = true; });

// ─── Redis (sessions + geo) ───────────────────────────────
export const redis = createClient({ url: process.env.REDIS_URL });

// ─── Elasticsearch ────────────────────────────────────────
export const es = new ESClient({ node: process.env.ES_URL });

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/stores', storeRoutes);
app.get('/health', (_req, res) => res.json({ ok: true, service: 'store-service' }));
app.use(errorHandler);

async function boot() {
  await redis.connect();

  // Listen for order events to track store metrics
  await createConsumer(
    'store-service-group',
    [TOPICS.ORDER_PLACED, TOPICS.ORDER_DELIVERED],
    async (topic, payload: any) => {
      if (topic === TOPICS.ORDER_PLACED) {
        await redis.hIncrBy(`store:stats:${payload.storeId}`, 'totalOrders', 1);
      }
      if (topic === TOPICS.ORDER_DELIVERED) {
        await redis.hIncrBy(`store:stats:${payload.storeId}`, 'delivered', 1);
      }
    },
  );

  app.listen(PORT, () => logger.info({ port: PORT }, 'store-service ready'));
}

boot().catch(err => { logger.error(err, 'Failed to start store-service'); process.exit(1); });
