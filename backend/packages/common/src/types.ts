// ─────────────────────────────────────────────────────────
// Shared domain types across all microservices
// ─────────────────────────────────────────────────────────

export type UserRole = 'customer' | 'store_owner' | 'delivery_partner' | 'admin';

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'packed'
  | 'picked'
  | 'delivered'
  | 'cancelled';

export type PaymentMethod = 'cod' | 'upi' | 'card' | 'wallet';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type VehicleType = 'bicycle' | 'bike' | 'scooter';

// ─── Kafka topic names ────────────────────────────────────
export const TOPICS = {
  ORDER_PLACED:           'order.placed',
  ORDER_ACCEPTED:         'order.accepted',
  ORDER_PACKED:           'order.packed',
  ORDER_PICKED:           'order.picked',
  ORDER_DELIVERED:        'order.delivered',
  ORDER_CANCELLED:        'order.cancelled',
  PAYMENT_SUCCESS:        'payment.success',
  PAYMENT_FAILED:         'payment.failed',
  DELIVERY_ASSIGNED:      'delivery.assigned',
  DELIVERY_LOCATION:      'delivery.location',
  STORE_STATUS_CHANGED:   'store.status_changed',
  INVENTORY_LOW_STOCK:    'inventory.low_stock',
  NOTIFICATION_PUSH:      'notification.push',
  NOTIFICATION_SMS:       'notification.sms',
  ANALYTICS_EVENT:        'analytics.event',
} as const;

export type KafkaTopic = typeof TOPICS[keyof typeof TOPICS];

// ─── Kafka event payloads ─────────────────────────────────
export interface OrderPlacedEvent {
  orderId: string;
  customerId: string;
  storeId: string;
  items: Array<{ productId: string; name: string; qty: number; price: number }>;
  total: number;
  paymentMethod: PaymentMethod;
  deliveryAddress: AddressPayload;
  placedAt: string; // ISO
}

export interface OrderStatusChangedEvent {
  orderId: string;
  storeId: string;
  customerId: string;
  deliveryPartnerId?: string;
  status: OrderStatus;
  updatedAt: string;
}

export interface PaymentEvent {
  orderId: string;
  paymentId: string;
  amount: number;
  status: PaymentStatus;
  method: PaymentMethod;
  at: string;
}

export interface DeliveryAssignedEvent {
  orderId: string;
  deliveryPartnerId: string;
  storeId: string;
  storeLocation: GeoPoint;
  customerLocation: GeoPoint;
  assignedAt: string;
}

export interface DeliveryLocationEvent {
  deliveryPartnerId: string;
  orderId?: string;
  lat: number;
  lng: number;
  timestamp: string;
}

export interface NotificationPushEvent {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, string>;
  imageUrl?: string;
}

export interface NotificationSmsEvent {
  phone: string;
  message: string;
}

export interface AnalyticsEvent {
  eventType: string;
  userId?: string;
  storeId?: string;
  orderId?: string;
  properties: Record<string, unknown>;
  timestamp: string;
  city?: string;
}

// ─── Shared value objects ─────────────────────────────────
export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface AddressPayload {
  label: string;
  line1: string;
  area: string;
  city: string;
  pincode: string;
  location: GeoPoint;
}

// ─── Standard API response ────────────────────────────────
export interface ApiResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: string;
  code?: string;
}

export function ok<T>(data: T): ApiResponse<T> {
  return { ok: true, data };
}

export function err(error: string, code?: string): ApiResponse<never> {
  return { ok: false, error, code };
}
