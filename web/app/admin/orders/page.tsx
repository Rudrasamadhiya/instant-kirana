'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { inr, minsAgo } from '@/lib/utils';

const filters = ['All', 'placed', 'accepted', 'packed', 'picked', 'delivered', 'cancelled'] as const;

export default function AdminOrders() {
  const { orders, stores, setOrderStatus } = useApp();
  const [f, setF] = useState<(typeof filters)[number]>('All');
  const [q, setQ] = useState('');
  const list = orders.filter(o => (f === 'All' ? true : o.status === f) && (q ? o.id.includes(q) || o.customerName.toLowerCase().includes(q.toLowerCase()) : true));

  return (
    <div className="section py-6 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {filters.map(x => (
          <button key={x} onClick={() => setF(x)}
            className={`rounded-full px-3.5 py-1.5 text-sm capitalize border ${f === x ? 'bg-brand-600 text-white border-brand-600' : 'border-ink-200'}`}>
            {x}
          </button>
        ))}
        <input value={q} onChange={e => setQ(e.target.value)} className="input ml-auto max-w-xs" placeholder="Search order id or customer…" />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="text-ink-500 text-left bg-ink-50">
            <tr><th className="py-2.5 px-4">Order</th><th>Store</th><th>Customer</th><th>Total</th><th>Status</th><th>Placed</th><th className="text-right pr-4">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {list.map(o => (
              <tr key={o.id}>
                <td className="py-2.5 px-4 font-semibold">{o.id}</td>
                <td>{stores.find(s => s.id === o.storeId)?.name}</td>
                <td>{o.customerName}</td>
                <td>{inr(o.total)}</td>
                <td><span className="chip capitalize">{o.status}</span></td>
                <td className="text-ink-500">{minsAgo(o.placedAt)}</td>
                <td className="text-right pr-4">
                  {['placed', 'accepted', 'packed', 'picked'].includes(o.status) && (
                    <button onClick={() => setOrderStatus(o.id, 'cancelled')} className="text-red-600 text-xs">Force cancel</button>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={7} className="text-center py-6 text-ink-500">No matching orders.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
