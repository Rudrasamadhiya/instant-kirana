'use client';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/utils';

export default function AdminDelivery() {
  const { partners, togglePartnerOnline } = useApp();
  const pendingKyc = [
    { id: 'k-1', name: 'Vinay Patel', vehicle: 'Bike', city: 'Bhopal' },
    { id: 'k-2', name: 'Salim Ali',   vehicle: 'Scooter', city: 'Indore' },
  ];

  return (
    <div className="section py-6 space-y-6">
      <section className="card p-5">
        <h2 className="font-bold">KYC pending · {pendingKyc.length}</h2>
        <div className="mt-3 divide-y divide-ink-100">
          {pendingKyc.map(k => (
            <div key={k.id} className="py-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-accent-100 grid place-items-center">🪪</div>
              <div className="flex-1">
                <div className="font-semibold">{k.name}</div>
                <div className="text-xs text-ink-500">{k.vehicle} · {k.city}</div>
              </div>
              <button className="btn-outline">Reject</button>
              <button className="btn-primary">Approve</button>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-bold">Active partners</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-ink-500 text-left">
            <tr><th className="py-2">Partner</th><th>Vehicle</th><th>Today</th><th>Earnings</th><th>Status</th><th className="text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {partners.map(p => (
              <tr key={p.id}>
                <td className="py-2.5">
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-ink-500">{p.phone}</div>
                </td>
                <td>{p.vehicle}</td>
                <td>{p.todayDeliveries}</td>
                <td>{inr(p.todayEarnings)}</td>
                <td><span className={`chip ${p.online ? 'bg-brand-100 text-brand-700' : 'bg-ink-200 text-ink-500'}`}>{p.online ? 'Online' : 'Offline'}</span></td>
                <td className="text-right"><button onClick={() => togglePartnerOnline(p.id)} className="btn-ghost !py-1.5 !px-3 text-sm">Toggle</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
