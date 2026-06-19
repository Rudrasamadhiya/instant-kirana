import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import { createClient } from 'redis';
import { errorHandler, requestLogger, logger } from '@kirana/common';
import { authRoutes } from './routes';

process.env.SERVICE_NAME = 'auth-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3001);

// ─── DB clients ───────────────────────────────────────────
export const db = new Pool({ connectionString: process.env.DB_URL });

export const redis = createClient({ url: process.env.REDIS_URL });

// ─── Middleware ───────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// ─── Routes ───────────────────────────────────────────────
app.use('/auth', authRoutes);

app.get('/health', (_req, res) => res.json({ ok: true, service: 'auth-service' }));

// ─── Error handler ────────────────────────────────────────
app.use(errorHandler);

// ─── Boot ─────────────────────────────────────────────────
async function boot() {
  await redis.connect();
  await db.query('SELECT 1'); // test connection
  app.listen(PORT, () => logger.info({ port: PORT }, 'auth-service ready'));
}

boot().catch(err => { logger.error(err, 'Failed to start auth-service'); process.exit(1); });
