import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { paymentRoutes } from './routes';

process.env.SERVICE_NAME = 'payment-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3006);

export const db = new Pool({ connectionString: process.env.DB_URL });

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/payments', paymentRoutes);
app.get('/health', (_req, res) => res.json({ ok: true, service: 'payment-service' }));
app.use(errorHandler);

async function boot() {
  await db.query('SELECT 1');
  app.listen(PORT, () => logger.info({ port: PORT }, 'payment-service ready'));
}

boot().catch(err => { logger.error(err, 'payment-service failed'); process.exit(1); });
