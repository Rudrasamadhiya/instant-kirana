'use client';
import { inr } from '@/lib/utils';

export default function AdminPayments() {
  return (
    <div className="section py-6 space-y-6">
      <div className="grid sm:grid-cols-4 gap-4">
        {[
          ['Collection today', 162540, 'UPI 68% · COD 28% · Card 4%'],
          ['Store payouts pending', 38420, 'Next run: Mon 10:00'],
          ['Partner payouts pending', 12640, 'Next run: tonight 23:00'],
          ['Refunds today', 1260, '4 orders'],
        ].map(([l, v, s]) => (
          <div key={l as string} className="card p-4">
            <div className="text-xs text-ink-500">{l}</div>
            <div className="text-2xl font-extrabold mt-1">{inr(v as number)}</div>
            <div className="text-xs text-ink-400 mt-1">{s}</div>
          </div>
        ))}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Recent transactions</h2>
          <button className="btn-primary">Trigger payout</button>
        </div>
        <table className="mt-3 w-full text-sm">
          <thead className="text-ink-500 text-left">
            <tr><th className="py-2">Txn ID</th><th>Order</th><th>Method</th><th>Status</th><th className="text-right">Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {[
              ['pay_KX12', 'IK1042', 'UPI',  'success', 120],
              ['pay_KX11', 'IK1041', 'COD',  'pending', 404],
              ['pay_KX10', 'IK1040', 'Card', 'success', 530],
              ['pay_KX09', 'IK1039', 'UPI',  'success', 215],
              ['pay_KX08', 'IK1038', 'UPI',  'success', 136],
            ].map(([t, o, m, st, a]) => (
              <tr key={t as string}>
                <td className="py-2.5 font-mono">{t}</td>
                <td className="font-semibold">{o}</td>
                <td>{m}</td>
                <td><span className={`chip ${st === 'success' ? 'bg-brand-100 text-brand-700' : 'bg-accent-100 text-accent-600'}`}>{st as string}</span></td>
                <td className="text-right font-semibold">{inr(a as number)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
