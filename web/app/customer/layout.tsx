import { ReactNode } from 'react';
import Link from 'next/link';
import Hydrate from '@/components/Hydrate';
import { Logo } from '@/components/Brand';
import { BottomTabs, SideNav } from '@/components/PortalNav';

const items = [
  { href: '/customer', label: 'Home', icon: '🏠' },
  { href: '/customer/search', label: 'Search', icon: '🔍' },
  { href: '/customer/cart', label: 'Cart', icon: '🛒' },
  { href: '/customer/orders', label: 'Orders', icon: '📦' },
  { href: '/customer/profile', label: 'Profile', icon: '👤' },
];

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-ink-50">
      <Hydrate />
      <SideNav title="Customer" items={items} footer={<>Bhopal · Hindi/English</>} />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden sticky top-0 z-20 bg-white border-b border-ink-100 px-4 py-3 flex items-center justify-between">
          <Logo small />
          <Link href="/customer/cart" className="chip bg-brand-100 text-brand-700">🛒 Cart</Link>
        </div>
        <main className="flex-1 pb-24 md:pb-8">{children}</main>
        <BottomTabs items={items} />
      </div>
    </div>
  );
}
