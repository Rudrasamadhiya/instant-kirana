/**
 * SDUI config store — fetch, cache, hydrate.
 *
 * Boot order:
 *   1. load() paints the last-cached config from AsyncStorage instantly
 *      (or defaults on first run) and flips `ready`
 *   2. a background fetch of /app-config follows → theme overrides applied,
 *      UI re-renders with the fresh server-driven layout
 * Never blocks on the network; never breaks if the endpoint is missing.
 */
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';
import { applyThemeOverrides } from '../theme';
import { AppConfig, DEFAULT_CONFIG, FeatureValue, mergeConfig } from './config';

const KEY = 'ik-sdui-config-v1';
const BUCKET_KEY = 'ik-rollout-bucket';

// ── Gradual rollout ──────────────────────────────────────────────────────────
// Each device gets a stable bucket in [0,100). A feature with { rollout: 30 }
// is ON for every device whose bucket < 30 — so ~30% of users, consistently
// (the same device always lands in the same bucket across launches), and the
// server can dial it 0→100 or instantly back to 0 (kill-switch) at any time.
let _bucket = Math.floor(Math.random() * 100); // provisional until hydrated
AsyncStorage.getItem(BUCKET_KEY).then(v => {
  if (v != null) _bucket = Number(v);
  else AsyncStorage.setItem(BUCKET_KEY, String(_bucket)).catch(() => {});
}).catch(() => {});

/** Resolve a FeatureValue to a boolean for this device. */
export function evalFeature(v: FeatureValue | undefined, fallback = true): boolean {
  if (v === undefined || v === null) return fallback;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'object' && typeof v.rollout === 'number') return _bucket < v.rollout;
  return fallback;
}

type S = {
  config: AppConfig;
  ready: boolean;
  load(): Promise<void>;
  refresh(): Promise<void>;
};

export const useConfig = create<S>((set, get) => ({
  config: DEFAULT_CONFIG,
  ready: false,

  load: async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      if (raw) {
        const cfg = mergeConfig(DEFAULT_CONFIG, JSON.parse(raw));
        applyThemeOverrides(cfg.theme as any);
        set({ config: cfg });
      }
    } catch { /* corrupt cache → defaults */ }
    set({ ready: true });
    get().refresh(); // fire-and-forget network refresh
  },

  refresh: async () => {
    try {
      const { data } = await Promise.race([
        api.get('/app-config', { params: { app: 'customer' } }),
        new Promise<never>((_, rej) => setTimeout(() => rej(new Error('timeout')), 5000)),
      ]);
      const remote = data?.config ?? data;
      if (!remote || typeof remote !== 'object') return;
      const cfg = mergeConfig(DEFAULT_CONFIG, remote);
      applyThemeOverrides(cfg.theme as any);
      set({ config: cfg });
      AsyncStorage.setItem(KEY, JSON.stringify(remote)).catch(() => {});
    } catch { /* offline / endpoint missing → keep cached config */ }
  },
}));

/** Non-reactive helpers for one-off reads outside components. */
export const str = (key: string, fallback: string) =>
  useConfig.getState().config.strings[key] ?? fallback;

/** Non-reactive feature check (honours kill-switch + gradual rollout). */
export const flag = (key: string, fallback = true) =>
  evalFeature(useConfig.getState().config.features[key], fallback);

/**
 * Reactive feature flag for components — re-renders when the server config
 * changes (e.g. an admin flips a kill-switch and the app refreshes).
 */
export const useFeature = (key: string, fallback = true) =>
  useConfig(s => evalFeature(s.config.features[key], fallback));
