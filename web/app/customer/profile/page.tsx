'use client';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { initials } from '@/lib/utils';

export default function Profile() {
  const { customerName, customerPhone, logout } = useApp();
  return (
    <div className="section py-6 space-y-5 max-w-xl">
      <div className="card p-5 flex items-center gap-4">
        <div className="h-14 w-14 rounded-2xl bg-brand-100 text-brand-700 grid place-items-center font-bold text-xl">
          {initials(customerName ?? 'Guest')}
        </div>
        <div className="flex-1">
          <div className="font-bold">{customerName ?? 'Guest'}</div>
          <div className="text-sm text-ink-500">{customerPhone ? `+91 ${customerPhone}` : 'Not signed in'}</div>
        </div>
        {customerName
          ? <button onClick={() => logout('customer')} className="btn-ghost">Logout</button>
          : <Link href="/customer/login" className="btn-primary">Login</Link>}
      </div>

      <div className="card divide-y divide-ink-100">
        {[
          ['📍', 'Addresses'],
          ['💳', 'Payment methods'],
          ['🌐', 'Language · Hindi / English'],
          ['🎟️', 'Coupons & wallet'],
          ['🛟', 'Help & support'],
          ['📜', 'Terms & privacy'],
        ].map(([e, t]) => (
          <button key={t} className="w-full text-left p-4 flex items-center gap-3 hover:bg-ink-50">
            <span className="text-xl">{e}</span><span className="font-medium">{t}</span><span className="ml-auto text-ink-400">›</span>
          </button>
        ))}
      </div>
    </div>
  );
}
