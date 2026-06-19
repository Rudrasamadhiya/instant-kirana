import { ReactNode } from 'react';
import Hydrate from '@/components/Hydrate';
import { Logo } from '@/components/Brand';
import { BottomTabs, SideNav } from '@/components/PortalNav';

const items = [
  { href: '/admin', label: 'Overview', icon: '📈' },
  { href: '/admin/stores', label: 'Stores', icon: '🏪' },
  { href: '/admin/orders', label: 'Orders', icon: '🧾' },
  { href: '/admin/delivery', label: 'Delivery', icon: '🛵' },
  { href: '/admin/payments', label: 'Payments', icon: '💳' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-ink-50">
      <Hydrate />
      <SideNav title="Admin" items={items} footer={<>Ops console · v1.0</>} />
      <div className="flex-1 flex flex-col min-w-0">
        <div className="md:hidden sticky top-0 z-20 bg-white border-b border-ink-100 px-4 py-3 flex items-center justify-between">
          <Logo small />
          <span className="chip">Admin</span>
        </div>
        <main className="flex-1 pb-24 md:pb-8">{children}</main>
        <BottomTabs items={items} />
      </div>
    </div>
  );
}
