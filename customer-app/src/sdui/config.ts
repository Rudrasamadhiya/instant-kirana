/**
 * SDUI document — ONE canonical schema for the whole app.
 *
 * The server (GET /app-config?app=customer, admin-editable via the
 * store-service) returns this JSON. The app paints the last-cached copy
 * instantly, then a background fetch swaps in the fresh server layout —
 * no Play Store / App Store release needed.
 *
 *   {
 *     "version": 5,
 *     "theme":    { "brand": "#7A4DB3", "accent": "#E8B23A" },   // festival skin
 *     "features": { "voiceSearch": true, "banners": true },      // kill-switches
 *     "strings":  { "searchPlaceholder": "Search 5,000+ items…" },
 *     "banners":  [ { "tag": "DIWALI", "title": "Flat 20% off",
 *                     "emoji": "🪔", "colors": ["#7A4DB3","#5A3490"],
 *                     "searchQuery": "diya" } ],
 *     "categories": [ { "k": "Vegetables", "icon": "carrot",
 *                       "tint": "sage", "q": "vegetables" } ],
 *     "sections": [
 *       { "id": "a1", "type": "announcement", "text": "🪔 Diwali sale is LIVE" },
 *       { "id": "b1", "type": "bannerCarousel" },
 *       { "id": "c1", "type": "countdown", "title": "Flash deal ends in",
 *                     "until": "2026-06-13T21:00:00Z", "searchQuery": "snacks" },
 *       { "id": "g1", "type": "gridBanners", "items": [ … ] },
 *       { "id": "w1", "type": "webview", "url": "https://…/promo.html", "height": 180 },
 *       { "id": "k1", "type": "categories", "title": "Shop by category" },
 *       { "id": "s1", "type": "stores", "title": "Shops near you" }
 *     ]
 *   }
 *
 * Old app builds ignore unknown section types, so payloads stay
 * forwards-compatible — the server can ship new section kinds any time.
 */
import type { IconName } from '../ui/Icon';
import type { PastelKey, GradientKey } from '../theme';
import { Banner, Category, CATEGORIES, DEFAULT_BANNERS, DEFAULT_AD_CLIPS } from './catalog';

export type { Banner, Category };

// ── A single tappable tile inside a gridBanners section ──────────────────────
export type GridItem = {
  title: string; sub?: string; emoji?: string; icon?: IconName;
  bg?: string; fg?: string; tint?: PastelKey; searchQuery?: string;
};

// ── A single video ad clip inside a videoReel section ────────────────────────
export type AdClip = {
  uri: string;          // mp4/hls URL (sound included)
  poster?: string;      // still shown in the no-native-video fallback
  brand?: string;       // sponsor label (defaults to "SPONSORED")
  tag?: string;         // small pill, e.g. "FLAT 30% OFF"
  title: string;        // headline over the video
  sub?: string;         // supporting line
  cta?: string;         // button label (defaults to "Shop now")
  tint?: GradientKey;   // CTA gradient blend
  searchQuery?: string; // deep-links into Search on CTA tap
};

// ── Server-pushed home sections (each carries a stable `id` for keys) ────────
export type SduiSection =
  | { id: string; type: 'announcement'; text: string; emoji?: string; bg?: string; fg?: string; searchQuery?: string }
  | { id: string; type: 'bannerCarousel'; banners?: Banner[] }
  | { id: string; type: 'categories'; title?: string; rows?: 1 | 2 }
  | { id: string; type: 'infoCard'; title: string; sub?: string; emoji?: string; icon?: IconName; bg?: string; fg?: string; searchQuery?: string }
  | { id: string; type: 'countdown'; title: string; sub?: string; until: string; bg?: string; fg?: string; searchQuery?: string }
  | { id: string; type: 'gridBanners'; title?: string; items: GridItem[] }
  | { id: string; type: 'videoReel'; title?: string; clips?: AdClip[]; startMuted?: boolean; height?: number }
  | { id: string; type: 'webview'; url: string; height?: number }
  | { id: string; type: 'spacer'; height?: number }
  | { id: string; type: 'stores'; title?: string };

/**
 * Feature flag value:
 *  - `true` / `false`      → hard kill-switch (instant rollback from the server)
 *  - `{ rollout: 0..100 }` → gradual rollout to N% of devices, evaluated
 *                            deterministically per device so a user keeps the
 *                            same variant across launches (see useConfig.ts).
 */
export type FeatureValue = boolean | { rollout: number };

export type AppConfig = {
  version: number;
  theme: Record<string, string>;          // colour overrides → applyThemeOverrides()
  features: Record<string, FeatureValue>; // remote kill-switches + gradual rollout
  strings: Record<string, string>;     // copy overrides (button text, placeholders)
  banners: Banner[];                   // default carousel banners
  categories: Category[];              // category rail tiles
  sections: SduiSection[];             // ordered home layout
};

// Ships with the binary — offline-safe defaults, used until the server replies.
export const DEFAULT_CONFIG: AppConfig = {
  version: 0,
  theme: {},
  features: { voiceSearch: true, banners: true, categories: true },
  strings: {},
  banners: DEFAULT_BANNERS,
  categories: CATEGORIES,
  sections: [
    { id: 'def-banner', type: 'bannerCarousel' },
    { id: 'def-cats',   type: 'categories' },
    { id: 'def-reel',   type: 'videoReel', clips: DEFAULT_AD_CLIPS, startMuted: false },
    { id: 'def-stores', type: 'stores' },
  ],
};

/**
 * Merge: server wins per top-level key. Arrays replace wholesale when the
 * server actually sends one (an explicit [] is respected so an admin can
 * clear a section); a missing key keeps the shipped default.
 */
export function mergeConfig(base: AppConfig, remote: Partial<AppConfig> | null | undefined): AppConfig {
  if (!remote || typeof remote !== 'object') return base;
  const arr = <T,>(next: T[] | undefined, fallback: T[]) =>
    Array.isArray(next) ? next : fallback;
  return {
    version: remote.version ?? base.version,
    theme: { ...base.theme, ...(remote.theme ?? {}) },
    features: { ...base.features, ...(remote.features ?? {}) },
    strings: { ...base.strings, ...(remote.strings ?? {}) },
    banners: arr(remote.banners, base.banners),
    categories: arr(remote.categories, base.categories),
    sections: arr(remote.sections, base.sections),
  };
}
