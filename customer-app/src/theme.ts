import { TextStyle } from 'react-native';

// ─── Instant Kirana · "Haldi & Sage" design language ────────────────────────
// Pale-yellow parchment canvas, sage-green brand, haldi (turmeric) accent.
// Type: Fraunces (display serif) + Manrope (UI sans).
//
// NOTE on SDUI: `colors` is intentionally a *mutable* object. The server can
// push theme overrides (festival themes, dark accents, etc.) via /app-config;
// applyThemeOverrides() merges them in before the main UI mounts.

export const colors = {
  // brand — deep sage green
  brand: '#4D6650',
  brandDark: '#39503C',
  brandDeep: '#2A3D2E',
  brandLight: '#DCE7D6',
  brandTint: '#EEF3E7',

  // accent — haldi / honey yellow
  accent: '#D9A82E',
  accentLight: '#F8EDC2',
  accentDark: '#A57B14',
  gold: '#C9A84C',

  // canvas — pale-yellow parchment
  bg: '#FAF7E8',
  card: '#FFFFFF',
  cardWarm: '#FFFDF3',

  // warm green-grey ink scale
  ink: '#26302A',
  inkMid: '#5C6A5E',
  inkSoft: '#8C988C',
  inkLine: '#E6E3CE',
  inkBg: '#F1EEDA',

  danger: '#C25542',
  dangerLight: '#F8E6E0',
  warning: '#A57B14',
  success: '#4F7D54',
  successBg: '#E4EFDF',
};

/** Server-driven theme override (SDUI). Call before main UI mounts. */
export function applyThemeOverrides(overrides?: Partial<typeof colors> | null) {
  if (!overrides) return;
  for (const k of Object.keys(overrides) as (keyof typeof colors)[]) {
    const v = overrides[k];
    if (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v)) (colors as any)[k] = v;
  }
}

// Pastel shades — combinations of sage & pale-yellow family, for category
// tiles and playful surfaces. Server categories reference these by key.
export const pastel = {
  sage:   { bg: '#DCE7D6', ink: '#44603F' },
  moss:   { bg: '#E4EDD9', ink: '#56713B' },
  fern:   { bg: '#D6E6D9', ink: '#3E6048' },
  mist:   { bg: '#E3EBE2', ink: '#4F6457' },
  butter: { bg: '#F9EFC0', ink: '#8F6E10' },
  lemon:  { bg: '#F6F3CF', ink: '#787314' },
  honey:  { bg: '#F6E7BB', ink: '#92701B' },
  wheat:  { bg: '#F1E8C9', ink: '#7A6420' },
  clay:   { bg: '#F3E3D3', ink: '#9A6238' },
  sand:   { bg: '#F0EAD3', ink: '#6F684A' },
};
export type PastelKey = keyof typeof pastel;

// ─── Server-pushable theme presets (Remote Config "festival skins") ──────────
// Set config.theme to one of these (or any subset of colour keys) and
// applyThemeOverrides() merges it in before the UI mounts — instant re-skin,
// no app release. Handy as copy-paste payloads for the admin panel too.
export const THEME_PRESETS: Record<string, Partial<typeof colors>> = {
  haldiSage: { brand: '#4D6650', brandDark: '#39503C', accent: '#D9A82E', bg: '#FAF7E8' },
  diwali:    { brand: '#7A4DB3', brandDark: '#5A3490', accent: '#E8B23A', bg: '#FBF6EC' },
  holi:      { brand: '#2E8FA8', brandDark: '#1F6E83', accent: '#E5616F', bg: '#FAF8F2' },
  monsoon:   { brand: '#3A6B6E', brandDark: '#2A5053', accent: '#6FB1A6', bg: '#F4F6F0' },
  midnight:  { brand: '#A7C4A0', brandDark: '#8FB088', accent: '#E8C268',
               bg: '#1E241F', card: '#27302A', cardWarm: '#2B342D',
               ink: '#ECEFE6', inkMid: '#AEB8A8', inkSoft: '#7E897A',
               inkLine: '#36413A', inkBg: '#2E382F' },
};

// rgba() from a #rgb / #rrggbb hex + alpha — translucent overlays on any theme.
export const withAlpha = (hex: string, a: number) => {
  const h = hex.replace('#', '');
  const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
  const r = parseInt(n.slice(0, 2), 16), g = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

// ─── Gradient pairs — sage ↔ haldi shade blends for posters & hero cards ─────
// Each is a [from, to] pair fed to <LinearGradient>. Server banners may also
// pass their own `colors` pair; these are the curated house blends.
export const gradients: Record<string, [string, string]> = {
  sage:    ['#5B7A5E', '#39503C'],
  forest:  ['#4D6650', '#2A3D2E'],
  haldi:   ['#E0B23E', '#A57B14'],
  honeyed: ['#D9A82E', '#8F6E10'],
  meadow:  ['#6E9462', '#3E6048'],
  dawn:    ['#E7C766', '#4D6650'],   // pale-yellow → sage, the signature blend
  parchment: ['#FBF8EC', '#F1EEDA'],
  dusk:    ['#39503C', '#26302A'],
};
export type GradientKey = keyof typeof gradients;

// Translucent white stops for a diagonal "sheen" sweep across glossy cards.
export const sheen = {
  // Tuple (min 2 stops) — matches <LinearGradient> `colors` prop type.
  colors: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.28)', 'rgba(255,255,255,0)'] as const,
  start: { x: 0, y: 0 }, end: { x: 1, y: 1 },
};

// A soft top→bottom scrim so white text stays legible over video / imagery.
export const scrim = ['rgba(20,28,22,0)', 'rgba(20,28,22,0.18)', 'rgba(20,28,22,0.72)'] as const;

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

// Typography — Fraunces serif display, Manrope UI sans
export const font = {
  display: 'Fraunces_700Bold',
  displayMed: 'Fraunces_600SemiBold',
  sans: 'Manrope_600SemiBold',
  sansBold: 'Manrope_700Bold',
  sansHeavy: 'Manrope_800ExtraBold',
};

export const type = {
  display: (size = 26): TextStyle => ({
    fontFamily: font.display, fontSize: size, color: colors.ink,
  }),
  h2: (size = 18): TextStyle => ({
    fontFamily: font.display, fontSize: size, color: colors.ink,
  }),
  eyebrow: (size = 10): TextStyle => ({
    fontFamily: font.sansHeavy, fontSize: size, letterSpacing: 1.6,
    textTransform: 'uppercase', color: colors.inkSoft,
  }),
};

// Soft paper shadow — used sparingly; hairline borders carry most edges
export const shadow = {
  card: {
    shadowColor: '#3A3520', shadowOpacity: 0.07, shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }, elevation: 2,
  },
  float: {
    shadowColor: '#2A3D2E', shadowOpacity: 0.3, shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },
};

export const inr = (n: number) =>
  '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0);
export const minsAgo = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  return Math.floor(m / 60) + 'h ago';
};
