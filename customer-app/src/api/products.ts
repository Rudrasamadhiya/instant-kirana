/**
 * product-service  —  https://instant-kirana-product-service.vercel.app
 *
 * All routes require a valid JWT (JwtAuthGuard at controller level).
 *
 * Customer-facing:
 *   GET  /products?storeId=          — list products for a store
 *   GET  /products/categories?storeId= — distinct categories
 *   GET  /products/:id               — single product
 *
 * Owner-facing:
 *   GET    /products/low-stock?storeId=
 *   GET    /products/barcode/:code?storeId=
 *   POST   /products                 — create product
 *   PATCH  /products/:id             — update product
 *   PATCH  /products/:id/stock       — update stock quantity
 *   PATCH  /products/:id/toggle      — toggle in-stock flag
 *   DELETE /products/:id             — delete product
 */
import { api, Product } from './client';

// ── Customer ────────────────────────────────────────────────────────────────

/** Fetch all products for a store, optionally filtered by category. */
export const listProducts = (storeId: string, category?: string) =>
  api.get<{ products: Product[] }>('/products', {
    params: { storeId, ...(category ? { category } : {}) },
  });

/** Distinct categories for a store — useful for the filter bar in StoreDetail. */
export const getCategories = (storeId: string) =>
  api.get<{ categories: string[] }>('/products/categories', { params: { storeId } });

/** Fetch a single product by ID. */
export const getProduct = (id: string) =>
  api.get<{ product: Product }>(`/products/${id}`);

// ── Owner ────────────────────────────────────────────────────────────────────

export type CreateProductPayload = {
  storeId: string;
  name: string;
  category: string;
  price: number;
  mrp: number;
  unit: string;
  image?: string;
  barcode?: string;
  stockQty?: number;
};

export const getLowStockProducts = (storeId: string) =>
  api.get<{ products: Product[] }>('/products/low-stock', { params: { storeId } });

export const findByBarcode = (code: string, storeId: string) =>
  api.get<{ product: Product }>(`/products/barcode/${code}`, { params: { storeId } });

export const createProduct = (dto: CreateProductPayload) =>
  api.post<{ product: Product }>('/products', dto);

export const updateProduct = (id: string, dto: Partial<CreateProductPayload>) =>
  api.patch<{ product: Product }>(`/products/${id}`, dto);

export const updateStock = (id: string, stockQty: number) =>
  api.patch<{ product: Product }>(`/products/${id}/stock`, { stockQty });

export const toggleStock = (id: string, inStock: boolean) =>
  api.patch<{ product: Product }>(`/products/${id}/toggle`, { inStock });

export const deleteProduct = (id: string) =>
  api.delete(`/products/${id}`);
