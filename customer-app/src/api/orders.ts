/**
 * order-service  —  https://instant-kirana-backend-production.up.railway.app
 *
 * Customer-facing:
 *   POST /orders              — place a new order (no auth required by backend)
 *   GET  /orders/:id          — fetch a single order with store + partner details
 *   GET  /orders?customerId=  — customer order history (uses JWT sub)
 *
 * Owner-facing:
 *   GET    /orders?status=          — pending/accepted/packed queue
 *   GET    /orders/history          — completed order history
 *   PATCH  /orders/:id/accept       — accept order
 *   PATCH  /orders/:id/reject       — reject order (with reason)
 *   PATCH  /orders/:id/packed       — mark order packed
 *   PATCH  /orders/:id/items/:itemId/unavailable — flag unavailable item
 */
import { api, Order, OrderItem, Partner, Store } from './client';

// ── Customer ────────────────────────────────────────────────────────────────

export type PlaceOrderPayload = {
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerArea: string;
  storeId: string;
  items: Pick<OrderItem, 'productId' | 'name' | 'qty' | 'price' | 'unit'>[];
  payment: 'UPI' | 'COD' | 'Card';
};

/** Place a new order. Returns the created order. */
export const placeOrder = (payload: PlaceOrderPayload) =>
  api.post<{ order: Order }>('/orders', payload);

/** Get a single order, including store info and delivery partner (if assigned). */
export const getOrder = (orderId: string) =>
  api.get<{ order: Order; store: Store; partner: Partner | null }>(`/orders/${orderId}`);

/** Get all orders for the logged-in customer. */
export const getCustomerOrders = (customerId: string) =>
  api.get<{ orders: Order[] }>('/orders', { params: { customerId } });

// ── Owner ────────────────────────────────────────────────────────────────────

/** Get live orders by status ('pending' | 'accepted' | 'packed'). */
export const getLiveOrders = (status = 'pending') =>
  api.get<{ orders: Order[] }>('/orders', { params: { status } });

/** Get completed order history for the store. */
export const getOrderHistory = () =>
  api.get<{ orders: Order[] }>('/orders/history');

export const acceptOrder = (orderId: string) =>
  api.patch<{ order: Order }>(`/orders/${orderId}/accept`);

export const rejectOrder = (orderId: string, reason: string) =>
  api.patch<{ order: Order }>(`/orders/${orderId}/reject`, { reason });

export const markOrderPacked = (orderId: string) =>
  api.patch<{ order: Order }>(`/orders/${orderId}/packed`);

export const markItemUnavailable = (orderId: string, itemId: string) =>
  api.patch(`/orders/${orderId}/items/${itemId}/unavailable`);
