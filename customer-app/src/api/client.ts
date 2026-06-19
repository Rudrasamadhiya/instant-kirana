import axios from 'axios';
import { serviceForPath, API_URL, SERVICES } from './config';

// ── Auth tokens ───────────────────────────────────────────────────────────
// Short-lived access token (~15 min) + long-lived refresh token (~30 days).
// setAuthToken/setRefreshToken are called on login and on app restart.
// Kept module-local to avoid a circular import with store.ts.
let _authToken: string | null = null;
let _refreshToken: string | null = null;
export function setAuthToken(token: string | null) { _authToken = token; }
export function setRefreshToken(token: string | null) { _refreshToken = token; }

// store.ts registers these: persist freshly-refreshed tokens, and sign the
// user out when a 401 can't be recovered — all without importing the store.
let _onTokens: ((accessToken: string, refreshToken: string) => void) | null = null;
let _onAuthFail: (() => void) | null = null;
export function setOnTokens(cb: ((a: string, r: string) => void) | null) { _onTokens = cb; }
export function setOnAuthFail(cb: (() => void) | null) { _onAuthFail = cb; }

// ── Axios instance ──────────────────────────────────────────────────────────
export const api = axios.create({ baseURL: API_URL, timeout: 15000 });

// 1. Request interceptor — attach JWT + route to the right microservice
api.interceptors.request.use((config: any) => {
  if (_authToken) {
    config.headers = { ...config.headers, Authorization: `Bearer ${_authToken}` };
  }
  if (config.url) config.baseURL = serviceForPath(config.url);
  return config;
});

// ── Silent token refresh ────────────────────────────────────────────────────
// A single in-flight refresh is shared by every queued 401 (no thundering herd).
let _refreshing: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (!_refreshToken) throw new Error('No refresh token');
  // Raw axios (no interceptors) so this never recurses through the handler below.
  const resp = await axios.post(`${SERVICES.AUTH}/auth/refresh`, { refreshToken: _refreshToken });
  let data: any = resp.data;
  if (data && typeof data === 'object' && 'ok' in data) data = data.ok ? data.data : null;
  const access = data?.accessToken;
  const refresh = data?.refreshToken ?? _refreshToken;
  if (!access) throw new Error('Refresh failed');
  _authToken = access;
  _refreshToken = refresh;
  _onTokens?.(access, refresh);
  return access;
}

// 2. Response interceptor — unwrap { ok, data } envelope; on 401 try a silent
//    token refresh, then retry the original request exactly once.
api.interceptors.response.use(
  (response) => {
    if (response.data && typeof response.data === 'object' && 'ok' in response.data) {
      if (response.data.ok) response.data = response.data.data;
      else return Promise.reject(new Error(response.data.error ?? 'Request failed'));
    }
    return response;
  },
  async (error) => {
    const original: any = error?.config ?? {};
    const status = error?.response?.status;
    const url: string = original.url ?? '';
    const isAuthCall = url.includes('/auth/'); // don't try to refresh a failed login/refresh
    if (status === 401 && _refreshToken && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        if (!_refreshing) _refreshing = refreshAccessToken().finally(() => { _refreshing = null; });
        const access = await _refreshing;
        original.headers = { ...(original.headers ?? {}), Authorization: `Bearer ${access}` };
        return api(original); // replay with the new token
      } catch {
        _onAuthFail?.(); // refresh expired/invalid → fall back to sign-in
        return Promise.reject(error);
      }
    }
    return Promise.reject(error);
  },
);

// ── Shared types ────────────────────────────────────────────────────────────

// store-service
export type Store = {
  id: string;
  name: string;
  owner: string;
  ownerId: string;
  phone: string;
  area: string;
  city: string;
  rating: number;
  eta: number;
  distanceKm: number | null;
  minOrder: number;
  isOpen: boolean;
  banner: string;
  photos?: string[];
  category?: string;
  address?: string;
  landmark?: string;
  pincode?: string;
  lat?: number | null;
  lng?: number | null;
  openTime?: string | null;
  closeTime?: string | null;
  totalOrders?: number;
};

// product-service
export type Product = {
  id: string;
  storeId: string;
  name: string;
  nameHindi?: string;
  category: string;
  price: number;
  mrp: number;
  unit: string;
  /** Field name used by product-service MongoDB schema. */
  imageUrl?: string;
  /** Legacy alias — screens use this; falls back to imageUrl at render time. */
  image?: string;
  inStock: boolean;
  stockQty?: number;
};

// order-service
export type OrderItem = {
  productId: string;
  name: string;
  qty: number;
  price: number;
  unit: string;
};

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'packed'
  | 'picked'
  | 'delivered'
  | 'cancelled';

export type Order = {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerArea: string;
  storeId: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: 'UPI' | 'COD' | 'Card';
  status: OrderStatus;
  otp: string;
  placedAt: string;
  partnerId: string | null;
};

export type Partner = {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  rating: number;
  online: boolean;
  lat: number;
  lng: number;
};

// notification-service
export type DeviceToken = {
  id: string;
  ownerId: string;
  fcmToken: string;
  platform: 'android' | 'ios';
};

// media-service — Firebase Storage returns { url, path }
export type MediaUploadResult = {
  url: string;
  path: string;
};

// earnings-service
export type EarningSummary = {
  storeId: string;
  totalEarnings: number;
  thisWeek: number;
  lastWeek: number;
  pendingPayout: number;
};

export type EarningRecord = {
  id: string;
  storeId: string;
  orderId: string;
  orderValue: number;
  commission: number;
  net: number;
  createdAt: string;
};

export type Payout = {
  id: string;
  storeId: string;
  amount: number;
  status: 'pending' | 'processed';
  triggeredAt: string;
};
