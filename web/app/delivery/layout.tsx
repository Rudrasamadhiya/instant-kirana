import { ReactNode } from 'react';
import Hydrate from '@/components/Hydrate';
import { Logo } from '@/components/Brand';
import { BottomTabs, SideNav } from '@/components/PortalNav';

const items = [
  { href: '/delivery', label: 'Home', icon: '🏠' },
  { href: '/delivery/active', label: 'Active', icon: '🛵' },
  { href: '/delivery/earnings', label: 'Earnings', icon: '💰' },
  { href: '/delivery/history', label: 'History', icon: '🗂️' },
];

export default function DeliveryLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-ink-50">
      <Hydrate />
      <SideNav title="Delivery Partner" items={items} footer={<>Bhopal South Zone</>} />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden sticky top-0 z-20 bg-white border-b border-ink-100 px-4 py-3 flex items-center justify-between">
          <Logo small />
          <span className="chip">Partner</span>
        </div>
        <main className="flex-1 pb-24 md:pb-8">{children}</main>
        <BottomTabs items={items} />
      </div>
    </div>
  );
}
