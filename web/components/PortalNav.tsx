'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { cx } from '@/lib/utils';
import { Logo } from './Brand';

type Item = { href: string; label: string; icon?: ReactNode };

export function SideNav({ title, items, footer }: { title: string; items: Item[]; footer?: ReactNode }) {
  const path = usePathname();
  return (
    <aside className="hidden md:flex md:w-64 shrink-0 flex-col border-r border-ink-100 bg-white px-4 py-5">
      <div className="mb-6"><Logo /></div>
      <div className="mb-2 text-[11px] uppercase tracking-wider text-ink-400">{title}</div>
      <nav className="flex flex-col gap-1">
        {items.map(it => {
          const active = path === it.href || path.startsWith(it.href + '/');
          return (
            <Link key={it.href} href={it.href}
              className={cx(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                active ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-ink-700 hover:bg-ink-50'
              )}>
              <span className="text-base">{it.icon}</span>
              <span>{it.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-4 text-xs text-ink-400">{footer}</div>
    </aside>
  );
}

export function BottomTabs({ items }: { items: Item[] }) {
  const path = usePathname();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-ink-100 bg-white">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0,1fr))` }}>
        {items.map(it => {
          const active = path === it.href || path.startsWith(it.href + '/');
          return (
            <li key={it.href}>
              <Link href={it.href} className={cx(
                'flex flex-col items-center justify-center gap-0.5 py-2.5 text-[11px]',
                active ? 'text-brand-700' : 'text-ink-500'
              )}>
                <span className="text-lg">{it.icon}</span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
