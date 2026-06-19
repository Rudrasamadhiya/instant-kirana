import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { createClient } from 'redis';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { logger, asyncHandler, ok, err } from '@kirana/common';

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

export const redis = createClient({ url: process.env.REDIS_URL });

const JWT_SECRET = process.env.JWT_SECRET!;

// ─── Middleware ───────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT'] }));
app.use(express.json({ limit: '5mb' }));

// Global rate limiting: 300 req/min per IP
app.use(rateLimit({ windowMs: 60_000, max: 300, standardHeaders: true, legacyHeaders: false }));

// ─── JWT auth middleware ──────────────────────────────────
function authMiddleware(req: Request, res: Response, next: Function) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json(err('Missing token', 'UNAUTHORIZED'));
  }

  try {
    const token = authHeader.slice(7);
    const payload = jwt.verify(token, JWT_SECRET) as any;
    req.headers['x-user-id'] = payload.sub;
    req.headers['x-user-role'] = payload.role;
    next();
  } catch {
    res.status(401).json(err('Invalid or expired token', 'TOKEN_EXPIRED'));
  }
}

// ─── Service URLs ─────────────────────────────────────────
const SVC = {
  auth:         process.env.AUTH_SERVICE_URL,
  user:         process.env.USER_SERVICE_URL,
  store:        process.env.STORE_SERVICE_URL,
  order:        process.env.ORDER_SERVICE_URL,
  inventory:    process.env.INVENTORY_SERVICE_URL,
  payment:      process.env.PAYMENT_SERVICE_URL,
  delivery:     process.env.DELIVERY_SERVICE_URL,
  notification: process.env.NOTIFICATION_SERVICE_URL,
  analytics:    process.env.ANALYTICS_SERVICE_URL,
};

function proxy(target: string) {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    on: {
      error: (err, _req, res: any) => {
        logger.error({ err, target }, 'Proxy error');
        res.status(502).json({ ok: false, error: 'Service unavailable' });
      },
    },
  });
}

// ─── Public routes (no auth needed) ──────────────────────
app.use('/auth', proxy(SVC.auth!));
app.use('/stores', proxy(SVC.store!));                     // Store listing is public

// ─── Protected routes ─────────────────────────────────────
app.use('/users',        authMiddleware, proxy(SVC.user!));
app.use('/orders',       authMiddleware, proxy(SVC.order!));
app.use('/inventory',    authMiddleware, proxy(SVC.inventory!));
app.use('/payments',     authMiddleware, proxy(SVC.payment!));
app.use('/delivery',     authMiddleware, proxy(SVC.delivery!));
app.use('/notifications',authMiddleware, proxy(SVC.notification!));
app.use('/analytics',    authMiddleware, proxy(SVC.analytics!));

// ─── Health aggregation ───────────────────────────────────
app.get('/health', asyncHandler(async (_req, res) => {
  const checks = await Promise.allSettled(
    Object.entries(SVC).map(async ([name, url]) => {
      const r = await fetch(`${url}/health`, { signal: AbortSignal.timeout(3000) });
      return { name, ok: r.ok };
    }),
  );

  const results = checks.map((r, i) =>
    r.status === 'fulfilled' ? r.value : { name: Object.keys(SVC)[i], ok: false },
  );

  const allOk = results.every(r => r.ok);
  res.status(allOk ? 200 : 207).json({ ok: allOk, services: results });
}));

// ─── Boot ─────────────────────────────────────────────────
async function boot() {
  await redis.connect();
  app.listen(PORT, () => logger.info({ port: PORT }, '🚀 API Gateway ready'));
}

boot().catch(err => { logger.error(err); process.exit(1); });
