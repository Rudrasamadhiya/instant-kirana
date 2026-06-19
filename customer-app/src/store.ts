import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Product, setAuthToken, setRefreshToken, setOnTokens, setOnAuthFail } from './api/client';
import { LangCode } from './i18n/translations';

type User = { id: string; phone: string; name: string; role: 'customer' };
type CartLine = { product: Product; qty: number };
export type Address = { id: string; label: string; line: string; area: string; city: string; pin: string; isDefault?: boolean };

type S = {
  hydrated: boolean;
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  cart: CartLine[];
  cartStoreId: string | null;
  addresses: Address[];
  selectedAddressId: string | null;
  walletBalance: number;
  loyaltyPoints: number;
  language: LangCode;

  hydrate(): Promise<void>;
  login(user: User, token: string, refreshToken?: string | null): Promise<void>;
  logout(): Promise<void>;
  addToCart(p: Product): void;
  setQty(productId: string, qty: number): void;
  clearCart(): void;

  addAddress(a: Omit<Address, 'id'>): void;
  removeAddress(id: string): void;
  selectAddress(id: string): void;
  setLanguage(l: LangCode): void;
};

const KEY = 'ik-customer-v2';

const seedAddresses: Address[] = [
  { id: 'addr-home', label: 'Home', line: 'Flat 302, Greenwood Apts', area: 'MP Nagar Zone 2', city: 'Bhopal', pin: '462011', isDefault: true },
  { id: 'addr-work', label: 'Work', line: '4th Floor, DB Mall Tower', area: 'Arera Hills', city: 'Bhopal', pin: '462001' },
];

export const useApp = create<S>((set, get) => ({
  hydrated: false,
  user: null,
  token: null,
  refreshToken: null,
  cart: [],
  cartStoreId: null,
  addresses: seedAddresses,
  selectedAddressId: 'addr-home',
  walletBalance: 250,
  loyaltyPoints: 1240,
  language: 'en',

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const obj = JSON.parse(raw);
        set({ ...obj, hydrated: true });
        // Restore JWT + refresh token into axios on app restart
        if (obj.token) setAuthToken(obj.token);
        if (obj.refreshToken) setRefreshToken(obj.refreshToken);
      } else set({ hydrated: true });
    } catch { set({ hydrated: true }); }
  },

  login: async (user, token, refreshToken) => {
    setAuthToken(token);
    setRefreshToken(refreshToken ?? null);
    set({ user, token, refreshToken: refreshToken ?? null });
    persist();
  },
  logout: async () => {
    setAuthToken(null);
    setRefreshToken(null);
    set({ user: null, token: null, refreshToken: null, cart: [], cartStoreId: null });
    await AsyncStorage.removeItem(KEY);
  },

  addToCart: (p) => {
    const s = get();
    const sameStore = !s.cartStoreId || s.cartStoreId === p.storeId;
    if (!sameStore) {
      set({ cart: [{ product: p, qty: 1 }], cartStoreId: p.storeId });
    } else {
      const existing = s.cart.find(c => c.product.id === p.id);
      const cart = existing
        ? s.cart.map(c => c.product.id === p.id ? { ...c, qty: c.qty + 1 } : c)
        : [...s.cart, { product: p, qty: 1 }];
      set({ cart, cartStoreId: p.storeId });
    }
    persist();
  },
  setQty: (productId, qty) => {
    const cart = get().cart.flatMap(c => c.product.id === productId ? (qty <= 0 ? [] : [{ ...c, qty }]) : [c]);
    set({ cart, cartStoreId: cart.length ? get().cartStoreId : null });
    persist();
  },
  clearCart: () => { set({ cart: [], cartStoreId: null }); persist(); },

  addAddress: (a) => {
    const id = 'addr-' + Math.random().toString(36).slice(2, 7);
    set({ addresses: [...get().addresses, { ...a, id }] }); persist();
  },
  removeAddress: (id) => {
    set({ addresses: get().addresses.filter(x => x.id !== id), selectedAddressId: get().selectedAddressId === id ? null : get().selectedAddressId });
    persist();
  },
  selectAddress: (id) => { set({ selectedAddressId: id }); persist(); },
  setLanguage: (l) => { set({ language: l }); persist(); },
}));

const persist = () => {
  const { user, token, refreshToken, cart, cartStoreId, addresses, selectedAddressId, walletBalance, loyaltyPoints, language } = useApp.getState();
  AsyncStorage.setItem(KEY, JSON.stringify({ user, token, refreshToken, cart, cartStoreId, addresses, selectedAddressId, walletBalance, loyaltyPoints, language })).catch(() => {});
};

// ── Bridge the axios auth layer back into the store (no circular import) ──────
// When client.ts silently refreshes the access token, persist the new pair;
// if the refresh token itself is dead, sign the user out cleanly.
setOnTokens((accessToken, refreshToken) => {
  useApp.setState({ token: accessToken, refreshToken });
  persist();
});
// Soft sign-out: drop the dead session so the app returns to Login, but KEEP
// the cart/addresses so the user picks up right where they were after re-login.
setOnAuthFail(() => {
  setAuthToken(null);
  setRefreshToken(null);
  useApp.setState({ user: null, token: null, refreshToken: null });
  persist();
});
