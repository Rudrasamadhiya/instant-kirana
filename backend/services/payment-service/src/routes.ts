import { Router } from 'express';
import { asyncHandler, ValidationError, ok } from '@kirana/common';
import { publish, TOPICS } from '@kirana/kafka-client';
import { createHmac } from 'crypto';
import { db } from './index';

export const paymentRoutes = Router();

// ─── POST /payments/create-order — Razorpay order ────────
paymentRoutes.post('/create-order', asyncHandler(async (req, res) => {
  const { orderId, amount } = req.body;
  if (!orderId || !amount) throw new ValidationError('orderId and amount required');

  // In production: call Razorpay API
  // const razorpayOrder = await razorpay.orders.create({ amount: amount * 100, currency: 'INR', receipt: orderId });

  const razorpayOrderId = `rzp_order_${orderId}_${Date.now()}`; // mock
  await db.query(
    `INSERT INTO payments (order_id, razorpay_order_id, amount, status)
     VALUES ($1, $2, $3, 'pending')
     ON CONFLICT (order_id) DO UPDATE SET razorpay_order_id = $2, amount = $3`,
    [orderId, razorpayOrderId, amount],
  );

  res.json(ok({ razorpayOrderId, amount }));
}));

// ─── POST /payments/verify — webhook / client callback ────
paymentRoutes.post('/verify', asyncHandler(async (req, res) => {
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

  // Verify HMAC signature from Razorpay
  const expectedSig = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  if (expectedSig !== razorpaySignature) {
    await publish(TOPICS.PAYMENT_FAILED, { orderId, status: 'failed', at: new Date().toISOString() });
    throw new ValidationError('Payment signature mismatch');
  }

  await db.query(
    `UPDATE payments SET razorpay_payment_id = $1, status = 'paid', paid_at = now() WHERE order_id = $2`,
    [razorpayPaymentId, orderId],
  );

  await publish(TOPICS.PAYMENT_SUCCESS, {
    orderId,
    paymentId: razorpayPaymentId,
    amount: req.body.amount,
    status: 'paid',
    method: 'upi',
    at: new Date().toISOString(),
  }, orderId);

  res.json(ok({ verified: true }));
}));

// ─── POST /payments/cod — confirm COD order ───────────────
paymentRoutes.post('/cod', asyncHandler(async (req, res) => {
  const { orderId, amount } = req.body;
  if (!orderId) throw new ValidationError('orderId required');

  await db.query(
    `INSERT INTO payments (order_id, amount, status, method)
     VALUES ($1, $2, 'pending', 'cod')
     ON CONFLICT (order_id) DO NOTHING`,
    [orderId, amount],
  );

  res.json(ok({ message: 'COD order registered' }));
}));

// ─── POST /payments/refund ────────────────────────────────
paymentRoutes.post('/refund', asyncHandler(async (req, res) => {
  const { orderId, reason } = req.body;
  if (!orderId) throw new ValidationError('orderId required');

  await db.query(
    `UPDATE payments SET status = 'refunded', refund_reason = $1, refunded_at = now() WHERE order_id = $2`,
    [reason ?? 'cancelled', orderId],
  );

  // In production: call Razorpay refund API

  res.json(ok({ refunded: true }));
}));
