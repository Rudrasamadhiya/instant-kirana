/**
 * Instant Kirana — "Bazaar" Design System v2
 * Warm & fresh: deep teal brand, saffron accent, cream surfaces.
 * Type: Fraunces (display serif) + Manrope (UI sans).
 */

export const colors = {
  // brand — deep forest green (shared with customer app)
  brand: '#1E5B3F',
  brandDark: '#143F2B',
  brandDeep: '#0E2C1F',
  brandLight: '#E3EFE6',
  brandTint: '#EFF5F0',

  // accent — saffron / marigold
  accent: '#E8870E',
  accentDark: '#9C5708',
  accentLight: '#FBEDD7',
  gold: '#D9A441',

  // surfaces — warm cream paper
  bg: '#F7F2E8',
  card: '#FFFFFF',
  cardWarm: '#FFFCF5',

  // warm ink
  ink: '#23201A',
  inkMid: '#5D574B',
  inkSoft: '#8C8472',
  inkLine: '#E8E0CF',
  inkBg: '#F1EADA',

  // status
  danger: '#CE4A3C',
  dangerBg: '#FBEAE6',
  success: '#1B7A4E',
  successBg: '#E2F2E8',
  warn: '#B97D10',
  warnBg: '#FBF1DC',

  // on-dark
  onBrand: '#FFFFFF',
  onBrandSoft: 'rgba(255,255,255,0.72)',
  onBrandFaint: 'rgba(255,255,255,0.14)',
};

export const font = {
  // display serif — headings, big numbers
  display: 'Fraunces_700Bold',
  displayMed: 'Fraunces_600SemiBold',
  // UI sans
  regular: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  heavy: 'Manrope_800ExtraBold',
};

export const type = {
  hero:    { fontFamily: font.display, fontSize: 30, lineHeight: 36, color: colors.ink } as const,
  title:   { fontFamily: font.display, fontSize: 22, lineHeight: 28, color: colors.ink } as const,
  h2:      { fontFamily: font.heavy, fontSize: 17, lineHeight: 22, color: colors.ink } as const,
  h3:      { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: colors.ink } as const,
  body:    { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: colors.inkMid } as const,
  bodyBold:{ fontFamily: font.bold, fontSize: 14, lineHeight: 20, color: colors.ink } as const,
  small:   { fontFamily: font.regular, fontSize: 12.5, lineHeight: 17, color: colors.inkSoft } as const,
  label:   { fontFamily: font.bold, fontSize: 11.5, lineHeight: 14, letterSpacing: 0.8, textTransform: 'uppercase' as const, color: colors.inkSoft } as const,
  num:     { fontFamily: font.display, fontSize: 24, color: colors.ink } as const,
};

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const shadow = {
  card: {
    shadowColor: '#3E3422', shadowOpacity: 0.08, shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 }, elevation: 3,
  },
  float: {
    shadowColor: '#143F2B', shadowOpacity: 0.3, shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 }, elevation: 8,
  },
};

export const inr = (n: number) => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0);
export const minsAgo = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  return Math.floor(m / 60) + 'h ago';
};
