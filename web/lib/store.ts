'use client';
import { create } from 'zustand';
import { initialOrders, Order, OrderStatus, Product, Store, stores as seedStores, partners as seedPartners, Partner } from './mockData';

type CartLine = { product: Product; qty: number };

type State = {
  hydrated: boolean;
  // auth (mock — single user per portal)
  customerName: string | null;
  customerPhone: string | null;
  kiranaName: string | null;
  partnerName: string | null;
  adminEmail: string | null;
  // cart
  cart: CartLine[];
  cartStoreId: string | null;
  // orders
  orders: Order[];
  // entities
  stores: Store[];
  partners: Partner[];
  // actions
  hydrate(): void;
  loginCustomer(name: string, phone: string): void;
  loginKirana(name: string): void;
  loginPartner(name: string): void;
  loginAdmin(email: string): void;
  logout(role: 'customer' | 'kirana' | 'partner' | 'admin'): void;

  addToCart(p: Product): void;
  setQty(productId: string, qty: number): void;
  clearCart(): void;

  placeOrder(payload: { customerName: string; customerArea: string; payment: 'UPI' | 'COD' | 'Card' }): string;
  setOrderStatus(id: string, status: OrderStatus, partnerId?: string): void;
  toggleStoreOpen(id: string): void;
  togglePartnerOnline(id: string): void;
};

const persistKeys = ['cart', 'cartStoreId', 'orders', 'customerName', 'customerPhone', 'kiranaName', 'partnerName', 'adminEmail', 'stores', 'partners'] as const;

const loadPersisted = () => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem('ik-state');
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const persist = (s: Partial<State>) => {
  if (typeof window === 'undefined') return;
  const slice: Record<string, unknown> = {};
  for (const k of persistKeys) slice[k] = (s as any)[k];
  window.localStorage.setItem('ik-state', JSON.stringify(slice));
};

export const useApp = create<State>((set, get) => ({
  hydrated: false,
  customerName: null,
  customerPhone: null,
  kiranaName: null,
  partnerName: null,
  adminEmail: null,
  cart: [],
  cartStoreId: null,
  orders: initialOrders,
  stores: seedStores,
  partners: seedPartners,

  hydrate: () => {
    const persisted = loadPersisted();
    set(s => ({ ...s, ...persisted, hydrated: true }));
  },

  loginCustomer: (name, phone) => {
    set({ customerName: name, customerPhone: phone });
    persist(get());
  },
  loginKirana: name => {
    set({ kiranaName: name });
    persist(get());
  },
  loginPartner: name => {
    set({ partnerName: name });
    persist(get());
  },
  loginAdmin: email => {
    set({ adminEmail: email });
    persist(get());
  },
  logout: role => {
    if (role === 'customer') set({ customerName: null, customerPhone: null });
    if (role === 'kirana') set({ kiranaName: null });
    if (role === 'partner') set({ partnerName: null });
    if (role === 'admin') set({ adminEmail: null });
    persist(get());
  },

  addToCart: p => {
    const s = get();
    const sameStore = !s.cartStoreId || s.cartStoreId === p.storeId;
    if (!sameStore) {
      // simple rule: replace cart when switching store
      set({ cart: [{ product: p, qty: 1 }], cartStoreId: p.storeId });
      persist(get());
      return;
    }
    const existing = s.cart.find(c => c.product.id === p.id);
    const cart = existing
      ? s.cart.map(c => (c.product.id === p.id ? { ...c, qty: c.qty + 1 } : c))
      : [...s.cart, { product: p, qty: 1 }];
    set({ cart, cartStoreId: p.storeId });
    persist(get());
  },
  setQty: (productId, qty) => {
    const cart = get().cart.flatMap(c => (c.product.id === productId ? (qty <= 0 ? [] : [{ ...c, qty }]) : [c]));
    set({ cart, cartStoreId: cart.length ? get().cartStoreId : null });
    persist(get());
  },
  clearCart: () => {
    set({ cart: [], cartStoreId: null });
    persist(get());
  },

  placeOrder: ({ customerName, customerArea, payment }) => {
    const s = get();
    const subtotal = s.cart.reduce((a, c) => a + c.product.price * c.qty, 0);
    const deliveryFee = subtotal >= 199 ? 0 : 19;
    const total = subtotal + deliveryFee;
    const id = 'IK' + Math.floor(1100 + Math.random() * 8900);
    const order: Order = {
      id,
      storeId: s.cartStoreId || s.cart[0]?.product.storeId || 'st-001',
      customerName,
      customerArea,
      items: s.cart.map(c => ({
        productId: c.product.id,
        name: c.product.name,
        qty: c.qty,
        price: c.product.price,
        unit: c.product.unit,
      })),
      subtotal,
      deliveryFee,
      total,
      status: 'placed',
      placedAt: new Date().toISOString(),
      payment,
      otp: String(Math.floor(1000 + Math.random() * 9000)),
    };
    set({ orders: [order, ...s.orders], cart: [], cartStoreId: null });
    persist(get());
    return id;
  },

  setOrderStatus: (id, status, partnerId) => {
    set({
      orders: get().orders.map(o => (o.id === id ? { ...o, status, partnerId: partnerId ?? o.partnerId } : o)),
    });
    persist(get());
  },

  toggleStoreOpen: id => {
    set({ stores: get().stores.map(s => (s.id === id ? { ...s, isOpen: !s.isOpen } : s)) });
    persist(get());
  },

  togglePartnerOnline: id => {
    set({ partners: get().partners.map(p => (p.id === id ? { ...p, online: !p.online } : p)) });
    persist(get());
  },
}));
