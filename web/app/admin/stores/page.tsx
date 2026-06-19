'use client';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/utils';

export default function AdminStores() {
  const { stores, toggleStoreOpen } = useApp();
  const pending = [
    { id: 'pend-1', name: 'Mishra Provisions', owner: 'Aakash Mishra', city: 'Bhopal', area: 'Kolar' },
    { id: 'pend-2', name: 'Khan Daily Store',   owner: 'Asif Khan',     city: 'Indore',  area: 'Vijay Nagar' },
  ];

  return (
    <div className="section py-6 space-y-6">
      <section className="card p-5">
        <h2 className="font-bold">Pending approvals · {pending.length}</h2>
        <div className="mt-3 divide-y divide-ink-100">
          {pending.map(s => (
            <div key={s.id} className="py-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-accent-100 text-accent-600 grid place-items-center">🏪</div>
              <div className="flex-1">
                <div className="font-semibold">{s.name}</div>
                <div className="text-xs text-ink-500">{s.owner} · {s.area}, {s.city}</div>
              </div>
              <button className="btn-outline">Reject</button>
              <button className="btn-primary">Approve</button>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2 className="font-bold">Active stores</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-ink-500 text-left">
            <tr><th className="py-2">Store</th><th>City</th><th>Rating</th><th>Status</th><th className="text-right">Action</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {stores.map(s => (
              <tr key={s.id}>
                <td className="py-2.5">
                  <div className="font-semibold">{s.name}</div>
                  <div className="text-xs text-ink-500">{s.area}</div>
                </td>
                <td>{s.city}</td>
                <td>{s.rating}★ <span className="text-ink-400 text-xs">({s.reviews})</span></td>
                <td>
                  <span className={`chip ${s.isOpen ? 'bg-brand-100 text-brand-700' : 'bg-ink-200 text-ink-500'}`}>{s.isOpen ? 'Open' : 'Closed'}</span>
                </td>
                <td className="text-right">
                  <button onClick={() => toggleStoreOpen(s.id)} className="btn-ghost !py-1.5 !px-3 text-sm">Toggle</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
