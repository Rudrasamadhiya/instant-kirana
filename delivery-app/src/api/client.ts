import axios from 'axios';
import { API_URL } from './config';

export const api = axios.create({ baseURL: API_URL, timeout: 15000 });

// ── JWT (set on login, restored on hydrate) ─────────────────────────────────
let _token: string | null = null;
export function setAuthToken(token: string | null) { _token = token; }
export function getAuthToken() { return _token; }

api.interceptors.response.use(
  (response) => {
    if (response.data && typeof response.data === 'object' && 'ok' in response.data) {
      if (response.data.ok) { response.data = response.data.data; }
      else { return Promise.reject(new Error(response.data.error ?? 'Request failed')); }
    }
    return response;
  },
  (error) => Promise.reject(error),
);

export type Order = {
  id: string; customerId: string; customerName: string; customerPhone: string; customerArea: string;
  storeId: string; items: { productId: string; name: string; qty: number; price: number; unit: string }[];
  subtotal: number; deliveryFee: number; total: number;
  payment: 'UPI' | 'COD' | 'Card'; status: 'placed' | 'accepted' | 'packed' | 'picked' | 'delivered' | 'cancelled';
  otp: string; placedAt: string; partnerId: string | null;
};
export type Store = { id: string; name: string; owner: string; phone: string; area: string; city: string };

export type DeliveryBoy = {
  id: string; storeId: string; name: string; phone: string;
  vehicle: string | null; isOnline: boolean; isActive: boolean;
  totalDeliveries: number;
};

/** Normalise a backend Order entity into the shape these screens render. */
export function normalizeOrder(o: any): Order {
  const items = (o.items ?? []).map((i: any) => ({ ...i, qty: i.qty ?? i.quantity ?? 1 }));
  const subtotal = o.subtotal ?? items.reduce((s: number, i: any) => s + Number(i.price) * i.qty, 0);
  const total = Number(o.totalAmount ?? o.total ?? subtotal);
  const addr = o.deliveryAddress ?? {};
  return {
    ...o,
    items,
    subtotal,
    total,
    deliveryFee: o.deliveryFee ?? Math.max(0, Math.round((total - subtotal) * 100) / 100),
    payment: o.paymentMethod ?? o.payment ?? 'COD',
    status: o.status === 'pending' ? 'placed' : o.status,
    customerName: o.customerName ?? addr.name ?? 'Customer',
    customerPhone: o.customerPhone ?? addr.phone ?? '',
    customerArea: [addr.area, addr.address ?? addr.line].filter(Boolean).join(' · ') || o.customerArea || '',
    otp: o.deliveryOtp ?? o.otp ?? '',
    placedAt: o.createdAt ?? o.placedAt,
    partnerId: o.deliveryBoyId ?? o.partnerId ?? null,
  } as Order;
}

// ── Service router — added for microservices migration ─────────────────
import { serviceForPath } from './config';
import type { AxiosRequestConfig } from 'axios';
api.interceptors.request.use((config: any) => {
  if (_token) {
    config.headers = { ...config.headers, Authorization: `Bearer ${_token}` };
  }
  if (config.url) {
    const svc = serviceForPath(config.url);
    config.baseURL = svc;
  }
  return config;
});
