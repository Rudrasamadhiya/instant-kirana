import { Router } from 'express';
import { asyncHandler, ValidationError, NotFoundError, ok } from '@kirana/common';
import { publish, TOPICS, OrderPlacedEvent } from '@kirana/common';
import { db, redis } from './index';

export const orderRoutes = Router();

// ─── POST /orders — place an order ───────────────────────
orderRoutes.post('/', asyncHandler(async (req, res) => {
  const { customerId, storeId, items, paymentMethod, deliveryAddress, couponCode } = req.body;

  if (!customerId || !storeId || !items?.length) {
    throw new ValidationError('customerId, storeId, items are required');
  }

  // Calculate total
  const total: number = items.reduce((sum: number, i: any) => sum + i.price * i.qty, 0);

  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO orders (customer_id, store_id, items, total, payment_method, delivery_address, status)
     VALUES ($1, $2, $3, $4, $5, $6, 'placed')
     RETURNING id`,
    [customerId, storeId, JSON.stringify(items), total, paymentMethod, JSON.stringify(deliveryAddress)],
  );

  const orderId = rows[0].id;

  // Publish to Kafka → kirana-service picks up, delivery-service gets notified, analytics event fires
  const event: OrderPlacedEvent = {
    orderId,
    customerId,
    storeId,
    items,
    total,
    paymentMethod,
    deliveryAddress,
    placedAt: new Date().toISOString(),
  };
  await publish(TOPICS.ORDER_PLACED, event, orderId);

  // Cache order in Redis for quick status checks
  await redis.setEx(`order:${orderId}`, 3600, JSON.stringify({ id: orderId, status: 'placed', total }));

  res.status(201).json(ok({ orderId, status: 'placed', total }));
}));

// ─── GET /orders/:id — get order detail ──────────────────
orderRoutes.get('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Try Redis cache first
  const cached = await redis.get(`order:${id}`);
  if (cached) return res.json(ok(JSON.parse(cached)));

  const { rows } = await db.query(
    `SELECT o.*,
       u.name AS customer_name, u.phone AS customer_phone
     FROM orders o
     JOIN users u ON u.id = o.customer_id
     WHERE o.id = $1`,
    [id],
  );

  if (!rows.length) throw new NotFoundError('Order');
  res.json(ok(rows[0]));
}));

// ─── GET /orders?customerId=&status= ─────────────────────
orderRoutes.get('/', asyncHandler(async (req, res) => {
  const { customerId, storeId, status, page = '1', limit = '20' } = req.query as any;

  let where = 'WHERE 1=1';
  const params: unknown[] = [];

  if (customerId) { params.push(customerId); where += ` AND o.customer_id = $${params.length}`; }
  if (storeId)    { params.push(storeId);    where += ` AND o.store_id = $${params.length}`; }
  if (status)     { params.push(status);     where += ` AND o.status = $${params.length}`; }

  params.push(Number(limit));
  params.push((Number(page) - 1) * Number(limit));

  const { rows } = await db.query(
    `SELECT * FROM orders o ${where} ORDER BY o.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );

  res.json(ok({ orders: rows, page: Number(page), limit: Number(limit) }));
}));

// ─── PATCH /orders/:id/status — update status ────────────
orderRoutes.patch('/:id/status', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, updatedBy } = req.body;

  const valid = ['accepted', 'packed', 'picked', 'delivered', 'cancelled'];
  if (!valid.includes(status)) throw new ValidationError(`Invalid status. Must be one of: ${valid.join(', ')}`);

  const { rows } = await db.query(
    `UPDATE orders SET status = $1, updated_at = now() WHERE id = $2
     RETURNING id, status, customer_id, store_id, total`,
    [status, id],
  );
  if (!rows.length) throw new NotFoundError('Order');

  const order = rows[0];

  // Invalidate cache
  await redis.del(`order:${id}`);

  // Publish status change event
  const topicMap: Record<string, string> = {
    accepted:  TOPICS.ORDER_ACCEPTED,
    packed:    TOPICS.ORDER_PACKED,
    picked:    TOPICS.ORDER_PICKED,
    delivered: TOPICS.ORDER_DELIVERED,
    cancelled: TOPICS.ORDER_CANCELLED,
  };

  await publish(topicMap[status], {
    orderId: id,
    storeId: order.store_id,
    customerId: order.customer_id,
    status,
    updatedAt: new Date().toISOString(),
  }, id);

  res.json(ok(order));
}));
