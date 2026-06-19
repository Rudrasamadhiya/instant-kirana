import { Router } from 'express';
import { asyncHandler, ValidationError, NotFoundError, ok } from '@kirana/common';
import { publish, TOPICS } from '@kirana/kafka-client';
import { db, redis, io } from './index';

export const deliveryRoutes = Router();

// ─── GET /delivery/partners/:partnerId/active ─────────────
deliveryRoutes.get('/partners/:partnerId/active', asyncHandler(async (req, res) => {
  const { rows } = await db.query(
    `SELECT d.*, o.items, o.total, o.payment_method, o.delivery_address,
       s.name as store_name, s.address as store_address, s.phone as store_phone,
       u.name as customer_name, u.phone as customer_phone
     FROM deliveries d
     JOIN orders o ON o.id = d.order_id
     JOIN stores s ON s.id = o.store_id
     JOIN users u ON u.id = o.customer_id
     WHERE d.partner_id = $1 AND d.status NOT IN ('delivered', 'cancelled')
     ORDER BY d.created_at DESC LIMIT 1`,
    [req.params.partnerId],
  );
  res.json(ok(rows[0] ?? null));
}));

// ─── GET /delivery/partners/:partnerId/earnings ───────────
deliveryRoutes.get('/partners/:partnerId/earnings', asyncHandler(async (req, res) => {
  const { period = 'today' } = req.query as any;
  const { partnerId } = req.params;

  const periodFilter: Record<string, string> = {
    today: "date_trunc('day', d.completed_at) = date_trunc('day', now())",
    week:  "d.completed_at >= date_trunc('week', now())",
    month: "d.completed_at >= date_trunc('month', now())",
  };

  const { rows } = await db.query(
    `SELECT COUNT(*) as deliveries, SUM(d.earnings) as total_earnings
     FROM deliveries d
     WHERE d.partner_id = $1 AND d.status = 'delivered' AND ${periodFilter[period] ?? periodFilter.today}`,
    [partnerId],
  );

  res.json(ok(rows[0]));
}));

// ─── PATCH /delivery/:deliveryId/pickup ──────────────────
deliveryRoutes.patch('/:deliveryId/pickup', asyncHandler(async (req, res) => {
  const { deliveryId } = req.params;
  const { rows } = await db.query(
    `UPDATE deliveries SET status = 'picked', picked_at = now(), updated_at = now()
     WHERE id = $1 RETURNING *`,
    [deliveryId],
  );
  if (!rows.length) throw new NotFoundError('Delivery');

  const d = rows[0];
  await publish(TOPICS.ORDER_PICKED, { orderId: d.order_id, deliveryPartnerId: d.partner_id, updatedAt: new Date().toISOString() }, d.order_id);
  res.json(ok(d));
}));

// ─── PATCH /delivery/:deliveryId/confirm — confirm with OTP
deliveryRoutes.patch('/:deliveryId/confirm', asyncHandler(async (req, res) => {
  const { otp } = req.body;
  const { deliveryId } = req.params;

  if (!otp) throw new ValidationError('otp required');

  // Verify OTP stored in Redis
  const storedOtp = await redis.get(`delivery:otp:${deliveryId}`);
  if (!storedOtp || storedOtp !== String(otp)) {
    throw new ValidationError('Invalid OTP');
  }

  const { rows } = await db.query(
    `UPDATE deliveries SET status = 'delivered', delivered_at = now(), earnings = 35, updated_at = now()
     WHERE id = $1 RETURNING *`,
    [deliveryId],
  );
  if (!rows.length) throw new NotFoundError('Delivery');

  const d = rows[0];
  await redis.del(`partner:busy:${d.partner_id}`);
  await redis.del(`delivery:otp:${deliveryId}`);

  await publish(TOPICS.ORDER_DELIVERED, {
    orderId: d.order_id,
    deliveryPartnerId: d.partner_id,
    updatedAt: new Date().toISOString(),
  }, d.order_id);

  // Push real-time to customer via Socket.IO
  io.to(`customer:${d.customer_id}`).emit('order:delivered', { orderId: d.order_id });

  res.json(ok({ delivered: true }));
}));

// ─── PATCH /delivery/partners/:partnerId/online ───────────
deliveryRoutes.patch('/partners/:partnerId/online', asyncHandler(async (req, res) => {
  const { online } = req.body;
  const { partnerId } = req.params;

  await db.query(
    `UPDATE delivery_partners SET is_online = $1, updated_at = now() WHERE id = $2`,
    [online, partnerId],
  );

  if (!online) {
    // Remove from geo set when going offline
    await redis.zRem('delivery:locations', partnerId);
  }

  res.json(ok({ online }));
}));
