'use client';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/utils';

const ME = 'dp-01';

export default function DeliveryEarnings() {
  const { partners } = useApp();
  const me = partners.find(p => p.id === ME)!;
  return (
    <div className="section py-6 space-y-5 max-w-3xl">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card p-4"><div className="text-xs text-ink-500">Today</div><div className="text-2xl font-extrabold mt-1">{inr(me.todayEarnings)}</div></div>
        <div className="card p-4"><div className="text-xs text-ink-500">This week</div><div className="text-2xl font-extrabold mt-1">{inr(me.todayEarnings * 6)}</div></div>
        <div className="card p-4"><div className="text-xs text-ink-500">This month</div><div className="text-2xl font-extrabold mt-1">{inr(me.todayEarnings * 22)}</div></div>
      </div>
      <div className="card p-5">
        <h2 className="font-bold">Daily payouts</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-ink-500 text-left">
            <tr><th className="py-2">Date</th><th>Deliveries</th><th>Tips</th><th className="text-right">Paid</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {[
              ['07 Jun 2026', 14, 60, 520],
              ['06 Jun 2026', 12, 40, 460],
              ['05 Jun 2026', 16, 100, 600],
              ['04 Jun 2026', 11, 20, 410],
            ].map(([d, c, t, p]) => (
              <tr key={d as string}>
                <td className="py-2.5">{d}</td>
                <td>{c}</td>
                <td>{inr(t as number)}</td>
                <td className="text-right font-semibold">{inr(p as number)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card p-5">
        <div className="text-xs text-ink-500">Payout UPI</div>
        <div className="font-semibold mt-1">rohit@oksbi</div>
      </div>
    </div>
  );
}
