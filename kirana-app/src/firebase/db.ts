/**
 * db.ts — All Firestore operations for the Kirana app.
 *
 * Collections (each is an independent "database"):
 *   kiranaUsers  — login credentials & store link
 *   stores       — store profiles (open/closed, name, location)
 *   products     — all products across all stores
 *   orders       — all orders across all stores
 *
 * Real-time updates use onSnapshot — no server or socket needed.
 */

import {
  collection, doc, getDoc, getDocs, addDoc, setDoc,
  updateDoc, deleteDoc, query, where, orderBy,
  onSnapshot, serverTimestamp, Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from './index';

// ── Type helpers ──────────────────────────────────────────────

const toISO = (v: any): string => {
  if (!v) return new Date().toISOString();
  if (v instanceof Timestamp) return v.toDate().toISOString();
  return String(v);
};

// ── Collection refs ───────────────────────────────────────────

const usersCol    = () => collection(db, 'kiranaUsers');
const storesCol   = () => collection(db, 'stores');
const productsCol = () => collection(db, 'products');
const ordersCol   = () => collection(db, 'orders');

// ══════════════════════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════════════════════

export type KiranaUser = {
  id: string; phone: string; name: string;
  role: 'kirana'; storeId: string;
};

/**
 * Login: look up kiranaUsers/{phone}, compare pin.
 * Returns user object on success, null on failure.
 */
export async function loginWithPin(
  phone: string,
  pin: string,
): Promise<KiranaUser | null> {
  const snap = await getDoc(doc(usersCol(), phone));
  if (!snap.exists()) return null;
  const data = snap.data();
  if (data.pin !== pin) return null;
  return { id: snap.id, phone, name: data.name, role: 'kirana', storeId: data.storeId };
}

/** Create or overwrite a kiranaUser document. */
export async function upsertKiranaUser(
  phone: string, pin: string, name: string, storeId: string,
): Promise<void> {
  await setDoc(doc(usersCol(), phone), { pin, name, storeId, role: 'kirana' });
}

// ══════════════════════════════════════════════════════════════
// STORES
// ══════════════════════════════════════════════════════════════

export type StoreData = {
  id: string; name: string; owner: string; phone: string;
  area: string; city: string; rating: number; isOpen: boolean;
};

export async function getStore(storeId: string): Promise<StoreData | null> {
  const snap = await getDoc(doc(storesCol(), storeId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as StoreData;
}

export async function setStoreOpen(storeId: string, isOpen: boolean): Promise<void> {
  await updateDoc(doc(storesCol(), storeId), { isOpen });
}

export async function createStore(storeId: string, data: Omit<StoreData, 'id'>): Promise<void> {
  await setDoc(doc(storesCol(), storeId), data);
}

// ══════════════════════════════════════════════════════════════
// PRODUCTS  (independent collection, filtered by storeId)
// ══════════════════════════════════════════════════════════════

export type ProductData = {
  id: string; storeId: string; name: string; description?: string;
  category: string; unit: string; price: number; mrp: number;
  stock: number; barcode?: string; image?: string;
  isAvailable: boolean; createdAt: string;
};

export async function getProducts(storeId: string): Promise<ProductData[]> {
  const q = query(productsCol(), where('storeId', '==', storeId), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data(), createdAt: toISO((d.data() as any).createdAt) }) as ProductData);
}

export async function getProduct(productId: string): Promise<ProductData | null> {
  const snap = await getDoc(doc(productsCol(), productId));
  if (!snap.exists()) return null;
  const data = snap.data() as any;
  return { id: snap.id, ...data, createdAt: toISO(data.createdAt) } as ProductData;
}

export async function addProduct(
  storeId: string,
  data: Omit<ProductData, 'id' | 'storeId' | 'createdAt'>,
): Promise<ProductData> {
  const payload = { ...data, storeId, isAvailable: true, createdAt: serverTimestamp() };
  const ref_ = await addDoc(productsCol(), payload);
  return { id: ref_.id, ...data, storeId, isAvailable: true, createdAt: new Date().toISOString() };
}

export async function updateProduct(
  productId: string,
  data: Partial<Omit<ProductData, 'id' | 'storeId' | 'createdAt'>>,
): Promise<void> {
  await updateDoc(doc(productsCol(), productId), data as any);
}

export async function deleteProduct(productId: string): Promise<void> {
  await deleteDoc(doc(productsCol(), productId));
}

// ══════════════════════════════════════════════════════════════
// PRODUCT IMAGE — upload to Firebase Storage
// ══════════════════════════════════════════════════════════════

export async function uploadProductImage(
  storeId: string,
  productId: string,
  localUri: string,
): Promise<string> {
  const response = await fetch(localUri);
  const blob = await response.blob();
  const storageRef = ref(storage, `products/${storeId}/${productId}_${Date.now()}.jpg`);
  await uploadBytes(storageRef, blob);
  return getDownloadURL(storageRef);
}

// ══════════════════════════════════════════════════════════════
// ORDERS  (independent collection, filtered by storeId)
// ══════════════════════════════════════════════════════════════

export type OrderItem = { productId: string; name: string; qty: number; price: number; unit: string };

export type OrderData = {
  id: string; storeId: string; customerId: string;
  customerName: string; customerPhone: string; customerArea: string;
  items: OrderItem[]; subtotal: number; deliveryFee: number; total: number;
  payment: 'UPI' | 'COD' | 'Card';
  status: 'placed' | 'accepted' | 'packed' | 'picked' | 'delivered' | 'cancelled';
  otp: string; placedAt: string; partnerId: string | null;
};

export async function getOrders(storeId: string): Promise<OrderData[]> {
  const q = query(ordersCol(), where('storeId', '==', storeId), orderBy('placedAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => {
    const data = d.data() as any;
    return { id: d.id, ...data, placedAt: toISO(data.placedAt) } as OrderData;
  });
}

export async function getOrder(orderId: string): Promise<OrderData | null> {
  const snap = await getDoc(doc(ordersCol(), orderId));
  if (!snap.exists()) return null;
  const data = snap.data() as any;
  return { id: snap.id, ...data, placedAt: toISO(data.placedAt) } as OrderData;
}

export async function updateOrderStatus(orderId: string, status: OrderData['status']): Promise<void> {
  await updateDoc(doc(ordersCol(), orderId), { status });
}

// ── Real-time listeners (replace socket.io) ───────────────────

/** Subscribe to all orders for a store. Returns unsubscribe function. */
export function subscribeOrders(
  storeId: string,
  cb: (orders: OrderData[]) => void,
): () => void {
  const q = query(ordersCol(), where('storeId', '==', storeId), orderBy('placedAt', 'desc'));
  return onSnapshot(q, snap => {
    cb(snap.docs.map(d => {
      const data = d.data() as any;
      return { id: d.id, ...data, placedAt: toISO(data.placedAt) } as OrderData;
    }));
  });
}

/** Subscribe to a single order by ID. Returns unsubscribe function. */
export function subscribeOrder(
  orderId: string,
  cb: (order: OrderData | null) => void,
): () => void {
  return onSnapshot(doc(ordersCol(), orderId), snap => {
    if (!snap.exists()) { cb(null); return; }
    const data = snap.data() as any;
    cb({ id: snap.id, ...data, placedAt: toISO(data.placedAt) } as OrderData);
  });
}

// ══════════════════════════════════════════════════════════════
// DEMO SEED  — auto-creates demo store + products on first login
// ══════════════════════════════════════════════════════════════

const DEMO_PRODUCTS = [
  { name: 'Amul Butter 500g',     category: 'Dairy',     unit: '500g',  price: 245, mrp: 260, stock: 20 },
  { name: 'Aashirvaad Atta 5kg',  category: 'Grocery',   unit: '5 kg',  price: 265, mrp: 280, stock: 15 },
  { name: 'Parle-G Biscuits',     category: 'Snacks',    unit: '1 pc',  price: 10,  mrp: 10,  stock: 50 },
  { name: 'Tata Salt 1kg',        category: 'Grocery',   unit: '1 kg',  price: 22,  mrp: 24,  stock: 30 },
  { name: 'Fortune Sunflower Oil',category: 'Grocery',   unit: '1 L',   price: 140, mrp: 155, stock: 10 },
  { name: 'Colgate Toothpaste',   category: 'Personal Care', unit: '1 pc', price: 85, mrp: 95, stock: 25 },
  { name: 'Haldiram Bhujia 200g', category: 'Snacks',    unit: '200ml', price: 60,  mrp: 65,  stock: 18 },
  { name: 'Surf Excel 1kg',       category: 'Household', unit: '1 kg',  price: 110, mrp: 120, stock: 12 },
];

export async function seedDemoData(
  storeId: string,
  storeName: string,
  phone: string,
  area: string,
  city: string,
): Promise<void> {
  // Store
  const storeSnap = await getDoc(doc(storesCol(), storeId));
  if (!storeSnap.exists()) {
    await createStore(storeId, {
      name: storeName, owner: storeName, phone,
      area, city, rating: 4.5, isOpen: true,
    });
  }
  // Products — only seed if store has none
  const existing = await getDocs(
    query(productsCol(), where('storeId', '==', storeId))
  );
  if (existing.empty) {
    for (const p of DEMO_PRODUCTS) {
      await addDoc(productsCol(), {
        ...p, storeId, description: '', barcode: '', image: null,
        isAvailable: true, createdAt: serverTimestamp(),
      });
    }
  }
}
