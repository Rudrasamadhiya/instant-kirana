import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type User = { id: string; phone: string; name?: string | null; role: string };

type S = {
  hydrated:     boolean;
  user:         User | null;
  accessToken:  string | null;
  refreshToken: string | null;
  storeId:      string | null;

  hydrate():    Promise<void>;
  login(user: User, accessToken: string, refreshToken: string, storeId?: string | null): Promise<void>;
  setAccessToken(token: string): void;
  setTokens(accessToken: string, refreshToken: string): void;
  setStoreId(id: string): void;
  logout(): Promise<void>;
};

const KEY = 'ik-kirana-v2';

export const useApp = create<S>((set, get) => ({
  hydrated: false, user: null, accessToken: null, refreshToken: null, storeId: null,

  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) set({ ...JSON.parse(raw), hydrated: true });
      else     set({ hydrated: true });
    } catch { set({ hydrated: true }); }
  },

  login: async (user, accessToken, refreshToken, storeId = null) => {
    const next = { user, accessToken, refreshToken, storeId };
    set(next);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  },

  setAccessToken: (accessToken) => {
    set({ accessToken });
    const { user, refreshToken, storeId } = get();
    AsyncStorage.setItem(KEY, JSON.stringify({ user, accessToken, refreshToken, storeId }));
  },

  setTokens: (accessToken, refreshToken) => {
    set({ accessToken, refreshToken });
    const { user, storeId } = get();
    AsyncStorage.setItem(KEY, JSON.stringify({ user, accessToken, refreshToken, storeId }));
  },

  setStoreId: (storeId) => {
    set({ storeId });
    const { user, accessToken, refreshToken } = get();
    AsyncStorage.setItem(KEY, JSON.stringify({ user, accessToken, refreshToken, storeId }));
  },

  logout: async () => {
    set({ user: null, accessToken: null, refreshToken: null, storeId: null });
    await AsyncStorage.removeItem(KEY);
  },
}));
