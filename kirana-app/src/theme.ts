/**
 * Instant Kirana — "Bazaar" Design System v2
 * Warm & fresh: deep teal brand, saffron accent, cream surfaces.
 * Type: Fraunces (display serif) + Manrope (UI sans).
 */

export const colors = {
  // brand — fresh leaf green
  brand: '#2E9E6B',
  brandDark: '#1C7A4D',
  brandDeep: '#0F5435',
  brandLight: '#DCF3E5',
  brandTint: '#EFFAF3',

  // accent — soft marigold
  accent: '#F4A340',
  accentDark: '#C77E14',
  accentLight: '#FDF0DC',
  gold: '#E3B65C',

  // surfaces — pastel mint paper
  bg: '#F2F8F3',
  card: '#FFFFFF',
  cardWarm: '#FBFDF9',

  // ink — soft green-grey
  ink: '#1F2B26',
  inkMid: '#56675E',
  inkSoft: '#8A9A90',
  inkLine: '#E2EDE4',
  inkBg: '#ECF4ED',

  // pastel tile palette
  pastelMint:   '#DCF3E5',
  pastelPeach:  '#FFE8D9',
  pastelButter: '#FDF3D1',
  pastelLilac:  '#EDE7FB',
  pastelSky:    '#DFF1FA',
  pastelRose:   '#FBE5EC',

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
    shadowColor: '#07433B', shadowOpacity: 0.3, shadowRadius: 16,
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
