'use client';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { inr, minsAgo } from '@/lib/utils';

const ME = 'dp-01';

export default function DeliveryHome() {
  const { partners, togglePartnerOnline, orders, stores } = useApp();
  const me = partners.find(p => p.id === ME)!;
  const assigned = orders.filter(o => o.partnerId === ME && o.status === 'picked')[0];
  const available = orders.filter(o => o.status === 'packed' && !o.partnerId);

  return (
    <div className="section py-6 space-y-5">
      <div className="card p-5 flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-brand-100 grid place-items-center text-2xl">🛵</div>
        <div className="flex-1">
          <div className="font-bold text-lg">{me.name}</div>
          <div className="text-sm text-ink-500">{me.vehicle}</div>
        </div>
        <button onClick={() => togglePartnerOnline(me.id)}
          className={me.online ? 'btn-outline' : 'btn-primary'}>
          {me.online ? 'Go offline' : 'Go online'}
        </button>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card p-4"><div className="text-xs text-ink-500">Today deliveries</div><div className="text-2xl font-extrabold mt-1">{me.todayDeliveries}</div></div>
        <div className="card p-4"><div className="text-xs text-ink-500">Today earnings</div><div className="text-2xl font-extrabold mt-1">{inr(me.todayEarnings)}</div></div>
        <div className="card p-4"><div className="text-xs text-ink-500">Rating</div><div className="text-2xl font-extrabold mt-1">{me.rating}★</div></div>
      </div>

      {assigned ? (
        <Link href="/delivery/active" className="card p-5 flex items-center gap-4 hover:shadow">
          <div className="h-12 w-12 rounded-xl bg-accent-100 grid place-items-center text-2xl">🧭</div>
          <div className="flex-1">
            <div className="font-bold">Active delivery · {assigned.id}</div>
            <div className="text-xs text-ink-500">To {assigned.customerArea}</div>
          </div>
          <span className="btn-primary">Open</span>
        </Link>
      ) : (
        <section>
          <h2 className="font-bold">Available pickups</h2>
          <div className="mt-3 space-y-3">
            {available.length === 0 && <div className="card p-6 text-sm text-ink-500 text-center">No pickups in your area right now. We'll ping you when one lands.</div>}
            {available.map(o => {
              const s = stores.find(x => x.id === o.storeId);
              return (
                <Link key={o.id} href="/delivery/active" className="card p-4 flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-brand-100 grid place-items-center">🏪</div>
                  <div className="flex-1">
                    <div className="font-semibold">{s?.name} → {o.customerArea}</div>
                    <div className="text-xs text-ink-500">{o.id} · ready {minsAgo(o.placedAt)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-ink-500">Earn</div>
                    <div className="font-bold text-brand-700">{inr(35)}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
