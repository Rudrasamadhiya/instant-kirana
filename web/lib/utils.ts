export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const minsAgo = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
};

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export const initials = (name: string) =>
  name.split(' ').map(s => s[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
