'use client';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { inr, minsAgo } from '@/lib/utils';

const KIRANA_STORE_ID = 'st-001';

export default function KiranaDashboard() {
  const { stores, toggleStoreOpen, orders } = useApp();
  const store = stores.find(s => s.id === KIRANA_STORE_ID)!;
  const todays = orders.filter(o => o.storeId === KIRANA_STORE_ID);
  const pending = todays.filter(o => o.status === 'placed').length;
  const active = todays.filter(o => ['accepted', 'packed', 'picked'].includes(o.status)).length;
  const revenue = todays.filter(o => o.status === 'delivered').reduce((a, o) => a + o.total, 0);

  return (
    <div className="section py-6 space-y-6">
      <div className="card p-5 flex items-center gap-4">
        <div>
          <div className="text-xs text-ink-400">Store</div>
          <div className="font-bold text-lg">{store.name}</div>
          <div className="text-sm text-ink-500">{store.area}, {store.city}</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <span className={`chip ${store.isOpen ? 'bg-brand-100 text-brand-700' : 'bg-ink-200 text-ink-500'}`}>
            <span className={`h-2 w-2 rounded-full ${store.isOpen ? 'bg-brand-500 live-dot' : 'bg-ink-400'}`} />
            {store.isOpen ? 'Open' : 'Closed'}
          </span>
          <button onClick={() => toggleStoreOpen(store.id)}
            className={store.isOpen ? 'btn-outline' : 'btn-primary'}>
            {store.isOpen ? 'Close store' : 'Open store'}
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        {[
          ['Pending', String(pending), 'bg-accent-100 text-accent-600'],
          ['Active', String(active), 'bg-brand-100 text-brand-700'],
          ['Today revenue', inr(revenue), 'bg-ink-100 text-ink-700'],
          ['Rating', `${store.rating}★`, 'bg-yellow-50 text-yellow-700'],
        ].map(([label, value, cls]) => (
          <div key={label} className="card p-4">
            <div className="text-xs text-ink-500">{label}</div>
            <div className={`mt-2 inline-flex rounded-lg px-2 py-1 text-2xl font-extrabold ${cls}`}>{value}</div>
          </div>
        ))}
      </div>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Live orders</h2>
          <Link href="/kirana/orders" className="text-sm text-brand-700">All orders →</Link>
        </div>
        <div className="mt-3 space-y-3">
          {todays.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').slice(0, 5).map(o => (
            <Link key={o.id} href="/kirana/orders" className="card p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-xl grid place-items-center text-white text-sm font-bold ${o.status === 'placed' ? 'bg-accent-500' : 'bg-brand-600'}`}>
                {o.status === 'placed' ? '!' : '✓'}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{o.id} · {inr(o.total)}</div>
                <div className="text-xs text-ink-500">{o.customerName} · {o.items.length} items · {minsAgo(o.placedAt)}</div>
              </div>
              <span className="chip capitalize">{o.status}</span>
            </Link>
          ))}
          {todays.length === 0 && <div className="card p-6 text-center text-sm text-ink-500">No live orders.</div>}
        </div>
      </section>
    </div>
  );
}
