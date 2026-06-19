/**
 * notification-service  —  https://instant-kirana-notification-service.vercel.app
 *
 * Customer-facing:
 *   POST /notifications/fcm-token  — register / refresh FCM push token (requires JWT)
 *
 * Internal (called by order-service / earnings-service, not from the app):
 *   POST /notifications/order-new
 *   POST /notifications/payout
 *   POST /notifications/low-stock
 *   POST /notifications/store-approved
 *   POST /notifications/test
 *
 * Usage:
 *   import { registerFcmToken } from '../api/notifications';
 *   await registerFcmToken(expoPushToken, 'android');
 */
import { api, DeviceToken } from './client';

/**
 * Register (or update) the device's FCM / Expo push token so the backend
 * can send order-status push notifications to this customer.
 *
 * Call this once after login and whenever the Expo token refreshes.
 */
export const registerFcmToken = (
  fcmToken: string,
  platform: 'android' | 'ios' = 'android',
) =>
  api.post<DeviceToken>('/notifications/fcm-token', { fcmToken, platform });

// ── Internal helpers (exported for completeness / admin use) ─────────────────

export const sendOrderNewNotification = (
  storeId: string,
  orderId: string,
  amount: number,
  itemCount: number,
) =>
  api.post('/notifications/order-new', { storeId, orderId, amount, itemCount });

export const sendPayoutNotification = (
  ownerId: string,
  amount: number,
  phone?: string,
) =>
  api.post('/notifications/payout', { ownerId, amount, phone });

export const sendLowStockNotification = (ownerId: string, productName: string) =>
  api.post('/notifications/low-stock', { ownerId, productName });

export const sendStoreApprovedNotification = (ownerId: string, phone?: string) =>
  api.post('/notifications/store-approved', { ownerId, phone });
