'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/utils';

const ME = 'dp-01';

export default function ActiveDelivery() {
  const { orders, stores, setOrderStatus } = useApp();
  const router = useRouter();
  const order = orders.find(o => (o.partnerId === ME && o.status === 'picked')) ?? orders.find(o => o.status === 'packed');
  const store = order && stores.find(s => s.id === order.storeId);
  const [otp, setOtp] = useState('');

  if (!order || !store) return <div className="section py-10">No active delivery.</div>;

  const phase = order.status === 'packed' ? 'pickup' : 'dropoff';

  return (
    <div className="section py-6 space-y-4 max-w-2xl">
      <div className="card overflow-hidden">
        <div className="h-56 bg-[radial-gradient(circle_at_25%_25%,#dcfce7,transparent_60%),radial-gradient(circle_at_75%_75%,#ffedd5,transparent_60%),#f7faf7] relative grid place-items-center">
          <div className="absolute top-4 left-4 chip bg-white border border-ink-100">🏪 {store.name}</div>
          <div className="absolute bottom-4 right-4 chip bg-white border border-ink-100">📍 {order.customerArea}</div>
          <div className="text-5xl">🛵</div>
        </div>
        <div className="p-5">
          <div className="text-xs text-ink-500">Order</div>
          <div className="text-xl font-extrabold">{order.id} · {inr(order.total)}</div>
          <div className="text-sm text-ink-500 mt-1">{order.items.length} items · {order.payment}</div>
        </div>
      </div>

      {phase === 'pickup' && (
        <div className="card p-5 space-y-3">
          <h3 className="font-bold">Pick up from store</h3>
          <div className="text-sm text-ink-500">{store.area}, {store.city}</div>
          <ul className="text-sm space-y-1 list-disc pl-5">
            {order.items.map(i => <li key={i.productId}>{i.name} × {i.qty}</li>)}
          </ul>
          <button onClick={() => setOrderStatus(order.id, 'picked', ME)} className="btn-primary w-full">Mark picked up</button>
        </div>
      )}

      {phase === 'dropoff' && (
        <div className="card p-5 space-y-3">
          <h3 className="font-bold">Deliver to customer</h3>
          <div className="text-sm text-ink-500">{order.customerName} · {order.customerArea}</div>
          <label className="text-sm font-medium">Enter 4-digit OTP from customer</label>
          <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} maxLength={4}
            className="input text-center tracking-[0.5em] text-lg font-bold" placeholder="••••" />
          {order.payment === 'COD' && (
            <div className="rounded-xl bg-accent-100 text-accent-600 px-4 py-3 text-sm">
              💵 Collect cash: <b>{inr(order.total)}</b>
            </div>
          )}
          <button disabled={otp.length !== 4}
            onClick={() => { setOrderStatus(order.id, 'delivered'); router.push('/delivery'); }}
            className="btn-primary w-full disabled:opacity-40">Confirm delivery</button>
        </div>
      )}
    </div>
  );
}
