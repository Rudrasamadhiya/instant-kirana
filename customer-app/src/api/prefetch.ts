/**
 * Predictive loading + device-local cache — "eliminate wait states".
 *
 * Two layers:
 *  1. warm()/peek() — in-memory TTL cache. While the user is still on Home,
 *     we prefetch the screens they are most likely to open next (top store
 *     pages). When they tap, data is already there → 0 ms perceived load.
 *  2. loadLocal()/saveLocal() — AsyncStorage stale-while-revalidate. On a
 *     cold start the last known data renders instantly (even offline);
 *     the network refresh swaps in silently behind it.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from './client';

// ── Layer 1: in-memory predictive cache ─────────────────────────────────────

type Entry = { data: any; at: number };
const mem = new Map<string, Entry>();
const inflight = new Map<string, Promise<any>>();
const TTL = 60_000; // fresh enough for prices/stock between screens

export function peek<T = any>(key: string): T | undefined {
  const e = mem.get(key);
  if (!e) return undefined;
  if (Date.now() - e.at > TTL) { mem.delete(key); return undefined; }
  return e.data as T;
}

/** Fetch in the background and remember the result. Deduplicates in-flight calls. */
export function warm(key: string, fetcher: () => Promise<any>): Promise<any> {
  const hit = peek(key);
  if (hit !== undefined) return Promise.resolve(hit);
  const running = inflight.get(key);
  if (running) return running;
  const p = fetcher()
    .then(data => { mem.set(key, { data, at: Date.now() }); return data; })
    .catch(() => undefined)
    .finally(() => inflight.delete(key));
  inflight.set(key, p);
  return p;
}

/** Prefetch everything the Store screen needs for one store. */
export function prefetchStore(storeId: string) {
  warm(`store:${storeId}`, async () => {
    const { data } = await api.get('/stores/' + storeId);
    return data.store ?? data;
  });
  warm(`products:${storeId}`, async () => {
    const { data } = await api.get('/products', { params: { storeId } });
    return Array.isArray(data) ? data : (data.products ?? []);
  });
  warm(`offers:${storeId}`, async () => {
    const { data } = await api.get(`/offers/store/${storeId}`);
    return data.offers ?? [];
  });
}

/** Called from Home once the store list is in: warm the most likely next taps. */
export function prefetchTopStores(stores: Array<{ id: string; isOpen?: boolean }>, n = 3) {
  stores
    .filter(s => s.isOpen !== false)
    .slice(0, n)
    .forEach(s => prefetchStore(s.id));
}

// ── Layer 2: device-local stale-while-revalidate ────────────────────────────

export async function loadLocal<T = any>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(`cache:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch { return null; }
}

export function saveLocal(key: string, data: any) {
  AsyncStorage.setItem(`cache:${key}`, JSON.stringify(data)).catch(() => {});
}
