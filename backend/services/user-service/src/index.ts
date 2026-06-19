import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { Pool } from 'pg';
import { errorHandler, requestLogger, logger, asyncHandler, ok, NotFoundError, ValidationError } from '@kirana/common';

process.env.SERVICE_NAME = 'user-service';

const app = express();
const PORT = Number(process.env.PORT ?? 3002);

export const db = new Pool({ connectionString: process.env.DB_URL });

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// ─── GET /users/:id ───────────────────────────────────────
app.get('/users/:id', asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT id, name, phone, email, role,
       addresses, fcm_token, wallet_balance, created_at
     FROM users WHERE id = $1`,
    [req.params.id],
  );
  if (!rows.length) throw new NotFoundError('User');
  res.json(ok(rows[0]));
}));

// ─── PATCH /users/:id ─────────────────────────────────────
app.patch('/users/:id', asyncHandler(async (req, res) => {
  const { name, email, addresses, fcmToken } = req.body;
  const { rows } = await db.query(
    `UPDATE users SET
       name = COALESCE($1, name),
       email = COALESCE($2, email),
       addresses = COALESCE($3::jsonb, addresses),
       fcm_token = COALESCE($4, fcm_token),
       updated_at = now()
     WHERE id = $5
     RETURNING id, name, email, phone, addresses, wallet_balance`,
    [name, email, addresses ? JSON.stringify(addresses) : null, fcmToken, req.params.id],
  );
  if (!rows.length) throw new NotFoundError('User');
  res.json(ok(rows[0]));
}));

// ─── POST /users/:id/addresses ────────────────────────────
app.post('/users/:id/addresses', asyncHandler(async (req, res) => {
  const { label, line1, area, city, pincode, location } = req.body;
  if (!line1 || !area || !location) throw new ValidationError('line1, area, location required');

  const newAddr = { id: `addr_${Date.now()}`, label: label ?? 'Home', line1, area, city, pincode, location };

  const { rows } = await db.query(
    `UPDATE users
     SET addresses = COALESCE(addresses, '[]'::jsonb) || $1::jsonb, updated_at = now()
     WHERE id = $2
     RETURNING addresses`,
    [JSON.stringify([newAddr]), req.params.id],
  );
  res.json(ok({ addresses: rows[0]?.addresses }));
}));

// ─── GET /users/:id/wallet ────────────────────────────────
app.get('/users/:id/wallet', asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT wallet_balance, wallet_transactions FROM users WHERE id = $1`,
    [req.params.id],
  );
  if (!rows.length) throw new NotFoundError('User');
  res.json(ok(rows[0]));
}));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'user-service' }));
app.use(errorHandler);

db.query('SELECT 1').then(() =>
  app.listen(PORT, () => logger.info({ port: PORT }, 'user-service ready')),
).catch(err => { logger.error(err); process.exit(1); });
