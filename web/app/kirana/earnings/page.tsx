'use client';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/utils';

const STORE = 'st-001';

export default function KiranaEarnings() {
  const { orders } = useApp();
  const mine = orders.filter(o => o.storeId === STORE && o.status === 'delivered');
  const today = mine.reduce((a, o) => a + o.total * 0.85, 0);
  const week = today * 6;
  const month = today * 22;
  const pendingPayout = today + week / 6;

  return (
    <div className="section py-6 space-y-5">
      <div className="grid sm:grid-cols-4 gap-4">
        {[
          ['Today', today],
          ['This week', week],
          ['This month', month],
          ['Pending payout', pendingPayout],
        ].map(([l, v]) => (
          <div key={l as string} className="card p-4">
            <div className="text-xs text-ink-500">{l}</div>
            <div className="mt-2 text-2xl font-extrabold">{inr(Math.round(v as number))}</div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <h2 className="font-bold">Recent payouts</h2>
        <table className="mt-3 w-full text-sm">
          <thead className="text-ink-500 text-left">
            <tr><th className="py-2">Week ending</th><th>Orders</th><th>Gross</th><th>Commission</th><th className="text-right">Paid out</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {[
              ['12 Oct 2026', 142, 38420, 5763],
              ['05 Oct 2026', 138, 36180, 5427],
              ['28 Sep 2026', 121, 31900, 4785],
              ['21 Sep 2026', 109, 28110, 4216],
            ].map(([w, c, g, com]) => (
              <tr key={w as string}>
                <td className="py-2.5">{w}</td>
                <td>{c}</td>
                <td>{inr(g as number)}</td>
                <td className="text-ink-500">−{inr(com as number)}</td>
                <td className="text-right font-semibold">{inr((g as number) - (com as number))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-5 grid sm:grid-cols-2 gap-3">
        <div>
          <div className="text-xs text-ink-500">Payout method</div>
          <div className="font-semibold mt-1">HDFC Bank · ••••3421</div>
        </div>
        <div>
          <div className="text-xs text-ink-500">UPI ID</div>
          <div className="font-semibold mt-1">sharma@oksbi</div>
        </div>
      </div>
    </div>
  );
}
