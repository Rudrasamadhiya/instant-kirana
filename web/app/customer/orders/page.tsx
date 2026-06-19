'use client';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { inr, minsAgo } from '@/lib/utils';

const statusColor = (s: string) =>
  s === 'delivered' ? 'bg-ink-100 text-ink-700' :
  s === 'cancelled' ? 'bg-red-50 text-red-700' :
  'bg-brand-100 text-brand-700';

export default function Orders() {
  const { orders, customerName } = useApp();
  const mine = customerName ? orders.filter(o => o.customerName === customerName) : orders;
  const ongoing = mine.filter(o => o.status !== 'delivered' && o.status !== 'cancelled');
  const past = mine.filter(o => o.status === 'delivered' || o.status === 'cancelled');

  return (
    <div className="section py-6 space-y-6">
      <h1 className="text-xl font-extrabold">Your orders</h1>

      {ongoing.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-ink-500 mb-2">Ongoing</h2>
          <div className="space-y-3">
            {ongoing.map(o => (
              <Link key={o.id} href={`/customer/track/${o.id}`} className="card p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-brand-100 grid place-items-center text-xl">📦</div>
                <div className="flex-1">
                  <div className="font-semibold">{o.id} · {inr(o.total)}</div>
                  <div className="text-xs text-ink-500">{o.items.length} items · {minsAgo(o.placedAt)}</div>
                </div>
                <span className={`chip ${statusColor(o.status)} capitalize`}>{o.status}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold text-ink-500 mb-2">Past</h2>
        {past.length === 0 ? (
          <div className="card p-6 text-center text-sm text-ink-500">No past orders yet.</div>
        ) : (
          <div className="space-y-3">
            {past.map(o => (
              <div key={o.id} className="card p-4 flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-ink-100 grid place-items-center text-xl">🧾</div>
                <div className="flex-1">
                  <div className="font-semibold">{o.id} · {inr(o.total)}</div>
                  <div className="text-xs text-ink-500">{o.items.length} items · {minsAgo(o.placedAt)}</div>
                </div>
                <span className={`chip ${statusColor(o.status)} capitalize`}>{o.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
