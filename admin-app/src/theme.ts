export const colors = {
  brand: '#16a34a', brandDark: '#15803d', brandLight: '#dcfce7',
  accent: '#f97316', accentLight: '#ffedd5', accentDark: '#9a3412',
  bg: '#fafafa', card: '#ffffff', ink: '#0f1115',
  inkMid: '#4b5563', inkSoft: '#6b7280', inkLine: '#e5e7eb', inkBg: '#f3f4f6',
};
export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const inr = (n: number) => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n || 0);
export const minsAgo = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'just now'; if (m < 60) return m + ' min ago';
  return Math.floor(m / 60) + 'h ago';
};
