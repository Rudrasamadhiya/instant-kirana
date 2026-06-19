import { ReactNode } from 'react';
import Hydrate from '@/components/Hydrate';
import { Logo } from '@/components/Brand';
import { BottomTabs, SideNav } from '@/components/PortalNav';

const items = [
  { href: '/kirana', label: 'Dashboard', icon: '📊' },
  { href: '/kirana/orders', label: 'Orders', icon: '🧾' },
  { href: '/kirana/products', label: 'Products', icon: '📦' },
  { href: '/kirana/earnings', label: 'Earnings', icon: '💰' },
];

export default function KiranaLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-ink-50">
      <Hydrate />
      <SideNav title="Kirana Owner" items={items} footer={<>Sharma Kirana Bhandar · Bhopal</>} />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden sticky top-0 z-20 bg-white border-b border-ink-100 px-4 py-3 flex items-center justify-between">
          <Logo small />
          <span className="chip bg-brand-100 text-brand-700">Owner</span>
        </div>
        <main className="flex-1 pb-24 md:pb-8">{children}</main>
        <BottomTabs items={items} />
      </div>
    </div>
  );
}
