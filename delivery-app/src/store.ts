import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthToken } from './api/client';

type User = { id: string; phone: string; name: string; role: 'delivery'; vehicleType?: string; online?: boolean };
type S = {
  hydrated: boolean; user: User | null; token: string | null;
  hydrate(): Promise<void>;
  login(user: User, token: string): Promise<void>;
  logout(): Promise<void>;
};
const KEY = 'ik-delivery';
export const useApp = create<S>((set) => ({
  hydrated: false, user: null, token: null,
  hydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const o = JSON.parse(raw);
        if (o.token) setAuthToken(o.token); // restore JWT into axios
        set({ ...o, hydrated: true });
      } else set({ hydrated: true });
    } catch { set({ hydrated: true }); }
  },
  login: async (user, token) => {
    setAuthToken(token);
    set({ user, token });
    await AsyncStorage.setItem(KEY, JSON.stringify({ user, token }));
  },
  logout: async () => {
    setAuthToken(null);
    set({ user: null, token: null });
    await AsyncStorage.removeItem(KEY);
  },
}));
