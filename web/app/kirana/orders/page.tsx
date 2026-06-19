'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { inr, minsAgo } from '@/lib/utils';

const STORE = 'st-001';
type Tab = 'incoming' | 'active' | 'history';

export default function KiranaOrders() {
  const [tab, setTab] = useState<Tab>('incoming');
  const { orders, setOrderStatus } = useApp();
  const list = orders.filter(o => o.storeId === STORE);
  const byTab = list.filter(o =>
    tab === 'incoming' ? o.status === 'placed'
    : tab === 'active' ? ['accepted', 'packed', 'picked'].includes(o.status)
    : o.status === 'delivered' || o.status === 'cancelled'
  );

  return (
    <div className="section py-6 space-y-5">
      <div className="flex gap-2">
        {(['incoming', 'active', 'history'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`rounded-full px-4 py-2 text-sm capitalize border ${tab === t ? 'bg-brand-600 text-white border-brand-600' : 'border-ink-200 text-ink-700'}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {byTab.length === 0 && <div className="card p-6 text-sm text-ink-500">Nothing here yet.</div>}
        {byTab.map(o => (
          <div key={o.id} className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-extrabold text-lg">{o.id}</div>
                <div className="text-xs text-ink-500">{o.customerName} · {o.customerArea} · {minsAgo(o.placedAt)}</div>
              </div>
              <span className="chip capitalize bg-brand-100 text-brand-700">{o.status}</span>
            </div>

            <ul className="mt-4 divide-y divide-ink-100">
              {o.items.map(it => (
                <li key={it.productId} className="py-2 flex justify-between text-sm">
                  <span>{it.name} <span className="text-ink-400">× {it.qty}</span></span>
                  <span className="text-ink-500">{inr(it.price * it.qty)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="chip">{o.payment === 'COD' ? '💵 COD' : `💳 ${o.payment}`}</span>
              <span className="font-bold">{inr(o.total)}</span>
            </div>

            <div className="mt-4 flex gap-2">
              {o.status === 'placed' && (<>
                <button onClick={() => setOrderStatus(o.id, 'cancelled')} className="btn-outline flex-1">Reject</button>
                <button onClick={() => setOrderStatus(o.id, 'accepted')} className="btn-primary flex-1">Accept</button>
              </>)}
              {o.status === 'accepted' && (
                <button onClick={() => setOrderStatus(o.id, 'packed')} className="btn-primary flex-1">Mark ready for pickup</button>
              )}
              {o.status === 'packed' && (
                <button onClick={() => setOrderStatus(o.id, 'picked', 'dp-01')} className="btn-primary flex-1">Hand over to delivery</button>
              )}
              {o.status === 'picked' && (
                <button onClick={() => setOrderStatus(o.id, 'delivered')} className="btn-ghost flex-1">Force mark delivered</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
