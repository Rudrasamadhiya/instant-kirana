import Link from 'next/link';

/** Bag mark — matches the app icons (forest green, cream bag, saffron dot). */
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="0" y="0" width="64" height="64" rx="15" fill="#1E5B3F" />
      <circle cx="47" cy="17" r="5" fill="#E8870E" />
      <path d="M24 30 v-4 a8 8 0 0 1 16 0 v4" stroke="#F7F2E8" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M18 29 h28 v14 a8 8 0 0 1 -8 8 H26 a8 8 0 0 1 -8 -8 Z" fill="#F7F2E8" />
      <rect x="25" y="40" width="14" height="3" rx="1.5" fill="#1E5B3F" />
    </svg>
  );
}

export function Logo({ href = '/', small = false }: { href?: string; small?: boolean }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5">
      <LogoMark size={small ? 30 : 36} />
      <span className={`font-display font-bold tracking-tight text-ink-900 ${small ? 'text-base' : 'text-lg'}`}>
        Instant <span className="text-brand-600">Kirana</span>
      </span>
    </Link>
  );
}
