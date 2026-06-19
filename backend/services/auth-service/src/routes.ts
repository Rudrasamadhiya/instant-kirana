import { Router } from 'express';
import { asyncHandler, ValidationError, UnauthorizedError, ok, err } from '@kirana/common';
import { db, redis } from './index';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomInt } from 'crypto';

export const authRoutes = Router();

const JWT_SECRET = process.env.JWT_SECRET!;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const OTP_TTL = Number(process.env.OTP_TTL_SECONDS ?? 300);

// ─── POST /auth/send-otp ──────────────────────────────────
// Generates a 6-digit OTP, stores in Redis, sends via SMS (Twilio)
authRoutes.post('/send-otp', asyncHandler(async (req, res) => {
  const { phone } = req.body;
  if (!phone || !/^\+?[1-9]\d{9,14}$/.test(phone)) {
    throw new ValidationError('Invalid phone number');
  }

  const otp = String(randomInt(100000, 999999));
  const key = `otp:${phone}`;

  // Store OTP in Redis with TTL
  await redis.set(key, otp, { EX: OTP_TTL });

  // TODO: Send via Twilio in production
  // await twilioClient.messages.create({ to: phone, from: process.env.TWILIO_FROM, body: `Your Kirana OTP: ${otp}` });

  logger.info({ phone, otp }, 'OTP generated'); // Remove otp from logs in prod
  res.json(ok({ message: 'OTP sent', expiresIn: OTP_TTL }));
}));

// ─── POST /auth/verify-otp ────────────────────────────────
authRoutes.post('/verify-otp', asyncHandler(async (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) throw new ValidationError('phone and otp required');

  const stored = await redis.get(`otp:${phone}`);
  if (!stored || stored !== String(otp)) {
    throw new UnauthorizedError('Invalid or expired OTP');
  }

  await redis.del(`otp:${phone}`);

  // Upsert user
  const { rows } = await db.query<{ id: string; name: string; role: string }>(
    `INSERT INTO users (phone) VALUES ($1)
     ON CONFLICT (phone) DO UPDATE SET updated_at = now()
     RETURNING id, name, role`,
    [phone],
  );
  const user = rows[0];

  const accessToken = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ sub: user.id }, JWT_REFRESH_SECRET, { expiresIn: '30d' });

  // Store refresh token in Redis
  await redis.set(`refresh:${user.id}`, refreshToken, { EX: 60 * 60 * 24 * 30 });

  res.json(ok({ accessToken, refreshToken, user }));
}));

// ─── POST /auth/refresh ───────────────────────────────────
authRoutes.post('/refresh', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ValidationError('refreshToken required');

  let payload: any;
  try {
    payload = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
  } catch {
    throw new UnauthorizedError('Invalid refresh token');
  }

  const stored = await redis.get(`refresh:${payload.sub}`);
  if (stored !== refreshToken) throw new UnauthorizedError('Refresh token revoked');

  const { rows } = await db.query<{ id: string; role: string }>(
    'SELECT id, role FROM users WHERE id = $1',
    [payload.sub],
  );
  if (!rows.length) throw new UnauthorizedError('User not found');

  const user = rows[0];
  const accessToken = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '15m' });

  res.json(ok({ accessToken }));
}));

// ─── POST /auth/logout ────────────────────────────────────
authRoutes.post('/logout', asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (userId) await redis.del(`refresh:${userId}`);
  res.json(ok({ message: 'Logged out' }));
}));

import { logger } from '@kirana/common';
