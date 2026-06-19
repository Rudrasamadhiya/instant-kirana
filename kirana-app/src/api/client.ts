/**
 * Axios clients for each microservice.
 * Each client:
 *   - Attaches Bearer token from Zustand store (synchronous, no AsyncStorage latency)
 *   - On 401: silently refreshes the access token, then retries the original request
 *   - On refresh failure: calls logout() and rejects
 */
import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useApp } from '../store';
import { AUTH_URL, STORE_URL, PRODUCT_URL, ORDER_URL, MEDIA_URL, NOTIFICATION_URL, EARNINGS_URL } from './config';

// Refresh-queue so concurrent 401s don't fire multiple refreshes
let isRefreshing = false;
let queue: Array<{ resolve: (t: string) => void; reject: (e: any) => void }> = [];

const drainQueue = (err: any, token: string | null) => {
  queue.forEach(p => err ? p.reject(err) : p.resolve(token!));
  queue = [];
};

// Dedicated plain axios for the refresh call (no interceptors → no infinite loop)
const refreshAxios = axios.create({ baseURL: AUTH_URL, timeout: 10000 });

function makeClient(baseURL: string): AxiosInstance {
  const client = axios.create({ baseURL, timeout: 15000 });

  // Attach access token
  client.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
    const token = useApp.getState().accessToken;
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
    return cfg;
  });

  // Handle 401 → refresh → retry
  client.interceptors.response.use(
    res => res,
    async (error) => {
      const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
      if (error.response?.status !== 401 || original._retry) {
        return Promise.reject(error?.response?.data?.message ?? error?.message ?? 'Request failed');
      }
      original._retry = true;

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => queue.push({ resolve, reject }))
          .then(token => {
            original.headers.Authorization = `Bearer ${token}`;
            return client(original);
          });
      }

      isRefreshing = true;
      const { refreshToken, setTokens, logout } = useApp.getState();

      if (!refreshToken) {
        await logout();
        return Promise.reject('Session expired');
      }

      try {
        const { data } = await refreshAxios.post('/auth/refresh', { refreshToken });
        setTokens(data.accessToken, data.refreshToken ?? refreshToken);
        drainQueue(null, data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return client(original);
      } catch (e) {
        drainQueue(e, null);
        await logout();
        return Promise.reject('Session expired — please log in again');
      } finally {
        isRefreshing = false;
      }
    },
  );

  return client;
}

// authApi has no JWT interceptor (used for send-otp / verify-otp)
export const authApi         = axios.create({ baseURL: AUTH_URL, timeout: 15000 });
export const storeApi        = makeClient(STORE_URL);
export const productApi      = makeClient(PRODUCT_URL);
export const orderApi        = makeClient(ORDER_URL);
export const mediaApi        = makeClient(MEDIA_URL);
export const notificationApi = makeClient(NOTIFICATION_URL);
export const earningsApi     = makeClient(EARNINGS_URL);

// ── Shared response types (matching actual backend entities) ───────────────

export type Owner = {
  id: string;
  phone: string;
  name: string | null;
  language: string;
};

export type StoreData = {
  id: string;
  ownerId: string;
  name: string;
  ownerName: string | null;
  phone?: string | null;
  category?: string | null;
  address: string | null;
  locality?: string | null;
  landmark?: string | null;
  city: string | null;
  state?: string | null;
  pincode?: string | null;
  lat?: number | null;
  lng?: number | null;
  photoUrl?: string | null;
  storePhotos?: string[] | null;
  gstNumber?: string | null;
  fssaiLicense?: string | null;
  openTime?: string | null;
  closeTime?: string | null;
  minOrder?: number;
  upiId?: string | null;
  isOpen: boolean;
  status: string; // pending_approval | approved | rejected | suspended
  verificationStatus?: string;
  rejectReason?: string | null;
  rating: number;
  totalOrders: number;
};

export type DeliveryBoyData = {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  vehicle?: string | null;
  isActive: boolean;
  isOnline: boolean;
  totalDeliveries: number;
  createdAt: string;
};

// Product (MongoDB — uses _id, normalized to id by the service)
export type ProductData = {
  id: string;        // _id from Mongo
  storeId: string;
  name: string;
  nameHindi?: string;
  brand?: string;
  category: string;
  price: number;
  mrp?: number;
  size?: string;     // pack size, e.g. "500 ml"
  unit?: string;     // legacy alias of size
  imageUrl?: string; // Firebase Storage URL returned by media service
  images?: string[];
  barcode?: string;
  catalogId?: string;
  inStock: boolean;
  stockQty: number;
  createdAt: string;
};

// Shared master catalog (one shop adds a product once, everyone reuses it)
export type CatalogVariant = {
  id: string;
  size: string;
  suggestedMrp: number | null;
  imageUrl: string | null;
  images: string[];
  usageCount: number;
};

export type CatalogGroup = {
  brand: string;
  name: string;
  nameHindi?: string;
  category: string;
  imageUrl?: string | null;
  variants: CatalogVariant[];
};

// Order (PostgreSQL)
export type DeliveryAddress = {
  name?: string;
  phone?: string;
  area?: string;
  city?: string;
  address?: string;
};

export type OrderItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  unit?: string;
  isAvailable: boolean;
};

export type OrderData = {
  id: string;
  storeId: string;
  customerId: string;
  status: 'pending' | 'accepted' | 'packed' | 'delivered' | 'cancelled';
  totalAmount: number;
  paymentMethod: string | null;
  paymentStatus: string;
  deliveryAddress: DeliveryAddress | null;
  instructions: string | null;
  items: OrderItem[];
  createdAt: string;
  acceptedAt: string | null;
  packedAt: string | null;
};
