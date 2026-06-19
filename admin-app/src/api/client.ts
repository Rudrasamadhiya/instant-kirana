import axios from 'axios';
import { API_URL } from './config';

export const api = axios.create({ baseURL: API_URL, timeout: 15000 });

// ── Admin key (sent as x-admin-key on every request) ────────────────────────
let _adminKey: string | null = null;
export function setAdminKey(key: string | null) { _adminKey = key; }
export function getAdminKey() { return _adminKey; }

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
  id: string; customerName: string; customerArea: string;
  storeId: string; total: number; status: string; payment: string; placedAt: string; partnerId: string | null;
};
export type Store = { id: string; name: string; area: string; city: string; rating: number; isOpen: boolean };
export type Partner = { id: string; name: string; phone: string; vehicle: string; rating: number; online: boolean };

/** Full store record returned by the admin verification endpoints. */
export type AdminStore = {
  id: string; ownerId: string; name: string; ownerName: string | null;
  phone: string | null; category: string | null;
  address: string | null; locality: string | null; landmark: string | null;
  city: string | null; state: string | null; pincode: string | null;
  lat: number | null; lng: number | null;
  photoUrl: string | null; storePhotos: string[] | null;
  gstNumber: string | null; fssaiLicense: string | null;
  shopLicenseNo: string | null; panNumber: string | null;
  status: string; verificationStatus: string; rejectReason: string | null;
  isOpen: boolean; rating: number; totalOrders: number; createdAt: string;
};

// ── Service router — added for microservices migration ─────────────────
import { serviceForPath } from './config';
import type { AxiosRequestConfig } from 'axios';
api.interceptors.request.use((config: AxiosRequestConfig) => {
  // Attach the admin key for protected admin routes
  if (_adminKey) {
    config.headers = { ...config.headers, 'x-admin-key': _adminKey };
  }
  if (config.url && !config.baseURL?.startsWith('http')) return config;
  if (config.url) {
    const svc = serviceForPath(config.url);
    config.baseURL = svc;
  }
  return config;
});
