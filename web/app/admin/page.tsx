'use client';
import { useApp } from '@/lib/store';
import { cityStats } from '@/lib/mockData';
import { inr, minsAgo } from '@/lib/utils';

export default function AdminOverview() {
  const { orders, stores, partners } = useApp();
  const max = Math.max(...cityStats.hourly);

  return (
    <div className="section py-6 space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ['Orders today', String(cityStats.ordersToday)],
          ['GMV today', inr(cityStats.gmvToday)],
          ['Active deliveries', String(cityStats.activeDeliveries)],
          ['Stores open', `${stores.filter(s => s.isOpen).length} / ${stores.length}`],
        ].map(([l, v]) => (
          <div key={l} className="card p-4">
            <div className="text-xs text-ink-500">{l}</div>
            <div className="text-2xl font-extrabold mt-1">{v}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Hourly orders · today</h2>
            <span className="chip">Bhopal</span>
          </div>
          <div className="mt-5 grid grid-cols-16 gap-1.5" style={{ gridTemplateColumns: `repeat(${cityStats.hourly.length}, minmax(0,1fr))` }}>
            {cityStats.hourly.map((v, i) => (
              <div key={i} className="flex flex-col items-center justify-end gap-1 h-44">
                <div className="w-full rounded-t-md bg-brand-200" style={{ height: `${(v / max) * 100}%` }}>
                  <div className="h-full w-full rounded-t-md bg-gradient-to-t from-brand-600 to-brand-400" />
                </div>
                <span className="text-[10px] text-ink-400">{(i + 8) % 24}h</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Top stores</h2>
          <ul className="mt-4 space-y-3">
            {stores.slice(0, 4).map((s, i) => (
              <li key={s.id} className="flex items-center gap-3">
                <span className="h-7 w-7 rounded-lg bg-ink-100 grid place-items-center text-xs font-bold">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{s.name}</div>
                  <div className="text-xs text-ink-500">{s.area} · {s.rating}★</div>
                </div>
                <span className="font-semibold">{inr(120 - i * 18)}k</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h2 className="font-bold">Live order feed</h2>
          <div className="mt-3 space-y-2 max-h-80 overflow-auto">
            {orders.map(o => (
              <div key={o.id} className="flex items-center gap-3 rounded-xl border border-ink-100 px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-brand-500 live-dot" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate">{o.id} · {o.customerName} · {inr(o.total)}</div>
                  <div className="text-xs text-ink-500">{stores.find(s => s.id === o.storeId)?.name} · {minsAgo(o.placedAt)}</div>
                </div>
                <span className="chip capitalize">{o.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Delivery partners</h2>
          <div className="mt-3 space-y-3">
            {partners.map(p => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-ink-100 grid place-items-center">🛵</div>
                <div className="flex-1">
                  <div className="text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-ink-500">{p.vehicle}</div>
                </div>
                <span className={`chip ${p.online ? 'bg-brand-100 text-brand-700' : 'bg-ink-200 text-ink-500'}`}>
                  {p.online ? 'Online' : 'Offline'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
