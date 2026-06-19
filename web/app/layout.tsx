import './globals.css';
import type { Metadata } from 'next';
import { ReactNode } from 'react';
import { Fraunces, Manrope } from 'next/font/google';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-fraunces' });
const manrope = Manrope({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-manrope' });

export const metadata: Metadata = {
  title: 'Instant Kirana — Groceries from your local store, in 30 minutes',
  description:
    'Hyperlocal grocery delivery for Tier 2 & 3 India. Order from neighbourhood kirana stores. Fast, friendly, local.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body>{children}</body>
    </html>
  );
}
