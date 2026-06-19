/**
 * store-service  —  https://instant-kirana-store-service.vercel.app
 *
 * Customer-facing endpoints:
 *   GET  /stores              — list all / nearby stores
 *   GET  /stores/:id          — single store details
 *   GET  /stores/search?q=    — search stores
 *   GET  /stores/:id/products — products in a store (convenience alias handled here)
 *
 * Owner-only endpoints (also exported so the kirana-app can share this module):
 *   POST  /stores             — register new store
 *   GET   /stores/me          — fetch own store
 *   PATCH /stores/me          — update store details
 *   PATCH /stores/me/status   — toggle open/closed
 *   PATCH /stores/me/hours    — update trading hours
 *   PATCH /stores/me/bank     — update bank details
 *   GET   /stores/me/stats    — earnings/order stats
 */
import { api, Store } from './client';

// ── Customer ────────────────────────────────────────────────────────────────

/** List all stores. Pass lat/lng for geo-sorted results. */
export const listStores = (params?: {
  lat?: number;
  lng?: number;
  radius?: number;   // metres, default 5000
  category?: string;
  open?: boolean;
}) => api.get<{ stores: Store[] }>('/stores', { params });

/** Fetch a single store by ID. */
export const getStore = (storeId: string) =>
  api.get<{ store: Store }>(`/stores/${storeId}`);

/** Full-text search across store names, areas, and product tags. */
export const searchStores = (q: string) =>
  api.get<{ results: Store[] }>('/stores/search', { params: { q } });

// ── Owner ────────────────────────────────────────────────────────────────────

export type CreateStorePayload = {
  name: string;
  phone: string;
  area: string;
  city: string;
  pin?: string;
  banner?: string;
  minOrder?: number;
  eta?: number;
};

export const createStore = (dto: CreateStorePayload) =>
  api.post<{ store: Store }>('/stores', dto);

export const getMyStore = () =>
  api.get<{ store: Store }>('/stores/me');

export const updateMyStore = (dto: Partial<CreateStorePayload> & {
  bankAccountNo?: string;
  bankIfsc?: string;
  bankName?: string;
  openTime?: string;
  closeTime?: string;
}) => api.patch<{ store: Store }>('/stores/me', dto);

export const toggleStoreStatus = (isOpen: boolean) =>
  api.patch<{ store: Store }>('/stores/me/status', { isOpen });

export const getMyStoreStats = () =>
  api.get<{ storeId: string; totalOrders: number; rating: number }>('/stores/me/stats');
