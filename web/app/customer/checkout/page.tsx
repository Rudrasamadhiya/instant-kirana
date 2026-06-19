'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/utils';

export default function Checkout() {
  const { cart, customerName, placeOrder } = useApp();
  const [name, setName] = useState(customerName ?? '');
  const [area, setArea] = useState('MP Nagar Zone 2');
  const [line, setLine] = useState('Flat 302, Greenwood Apartments');
  const [pay, setPay] = useState<'UPI' | 'COD' | 'Card'>('UPI');
  const router = useRouter();

  const subtotal = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  const fee = subtotal >= 199 || subtotal === 0 ? 0 : 19;
  const total = subtotal + fee;

  const placeIt = () => {
    if (!name.trim() || cart.length === 0) return;
    const id = placeOrder({ customerName: name, customerArea: area, payment: pay });
    router.push(`/customer/track/${id}`);
  };

  return (
    <div className="section py-6 grid lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 space-y-5">
        <div className="card p-5 space-y-3">
          <h2 className="font-bold">Delivery address</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-ink-500">Full name</label>
              <input className="input" value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-ink-500">Area</label>
              <input className="input" value={area} onChange={e => setArea(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-ink-500">Address line</label>
              <input className="input" value={line} onChange={e => setLine(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <h2 className="font-bold">Payment method</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {(['UPI', 'COD', 'Card'] as const).map(m => (
              <button key={m} onClick={() => setPay(m)}
                className={`rounded-xl border px-4 py-3 text-left ${pay === m ? 'border-brand-500 bg-brand-50' : 'border-ink-200'}`}>
                <div className="font-semibold">{m === 'COD' ? 'Cash on Delivery' : m}</div>
                <div className="text-xs text-ink-500">{m === 'UPI' ? 'GPay · PhonePe · Paytm' : m === 'COD' ? 'Pay when delivered' : 'Debit/Credit/Netbanking'}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <aside className="card p-5 h-fit lg:sticky lg:top-5 space-y-3">
        <h2 className="font-bold">Order summary</h2>
        <div className="space-y-1.5 max-h-72 overflow-auto pr-1">
          {cart.map(c => (
            <div key={c.product.id} className="flex justify-between text-sm">
              <span className="truncate pr-2">{c.product.name} × {c.qty}</span>
              <span>{inr(c.product.price * c.qty)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-ink-100 pt-3 text-sm space-y-1.5">
          <div className="flex justify-between"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery fee</span><span>{fee === 0 ? 'FREE' : inr(fee)}</span></div>
          <div className="flex justify-between font-bold pt-1"><span>Total</span><span>{inr(total)}</span></div>
        </div>
        <button onClick={placeIt} className="btn-primary w-full">Place order · {inr(total)}</button>
      </aside>
    </div>
  );
}
