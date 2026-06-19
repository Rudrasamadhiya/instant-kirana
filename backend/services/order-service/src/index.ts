import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import { createClient } from 'redis';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { createConsumer } from '@kirana/kafka-client';
import { TOPICS } from '@kirana/common';
import { orderRoutes } from './routes';
import { handleKafkaMessage } from './consumers';

process.env.SERVICE_NAME = 'order-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3004);

export const db = new Pool({ connectionString: process.env.DB_URL });
export const redis = createClient({ url: process.env.REDIS_URL });

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/orders', orderRoutes);
app.get('/health', (_req, res) => res.json({ ok: true, service: 'order-service' }));

app.use(errorHandler);

async function boot() {
  await redis.connect();
  await db.query('SELECT 1');

  // Subscribe to payment events to update order payment status
  await createConsumer(
    'order-service-group',
    [TOPICS.PAYMENT_SUCCESS, TOPICS.PAYMENT_FAILED, TOPICS.DELIVERY_ASSIGNED],
    handleKafkaMessage,
  );

  app.listen(PORT, () => logger.info({ port: PORT }, 'order-service ready'));
}

boot().catch(err => { logger.error(err, 'Failed to start order-service'); process.exit(1); });
