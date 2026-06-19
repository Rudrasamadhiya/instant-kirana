'use client';
import { useApp } from '@/lib/store';
import { inr, minsAgo } from '@/lib/utils';

const ME = 'dp-01';

export default function DeliveryHistory() {
  const { orders } = useApp();
  const past = orders.filter(o => o.status === 'delivered');
  return (
    <div className="section py-6 space-y-4 max-w-3xl">
      <h1 className="text-xl font-extrabold">Delivery history</h1>
      <div className="card divide-y divide-ink-100">
        {past.length === 0 && <div className="p-6 text-center text-sm text-ink-500">No completed deliveries yet.</div>}
        {past.map(o => (
          <div key={o.id} className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-brand-100 grid place-items-center">✅</div>
            <div className="flex-1">
              <div className="font-semibold">{o.id} · {o.customerArea}</div>
              <div className="text-xs text-ink-500">{minsAgo(o.placedAt)} · {o.payment}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-ink-500">Earned</div>
              <div className="font-bold">{inr(35)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
