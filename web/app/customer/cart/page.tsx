'use client';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { inr } from '@/lib/utils';

export default function Cart() {
  const { cart, setQty, stores, cartStoreId } = useApp();
  const store = stores.find(s => s.id === cartStoreId);

  const subtotal = cart.reduce((a, c) => a + c.product.price * c.qty, 0);
  const fee = subtotal >= 199 || subtotal === 0 ? 0 : 19;
  const total = subtotal + fee;

  if (cart.length === 0) return (
    <div className="section py-16 text-center">
      <div className="text-5xl">🛒</div>
      <h2 className="mt-3 text-xl font-bold">Your cart is empty</h2>
      <p className="text-ink-500 mt-1">Browse stores and start adding items.</p>
      <Link href="/customer" className="btn-primary mt-5 inline-flex">Browse stores</Link>
    </div>
  );

  return (
    <div className="section py-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Your cart</h1>
        {store && <Link href={`/customer/store/${store.id}`} className="text-sm text-brand-700">From {store.name} →</Link>}
      </div>

      <div className="card divide-y divide-ink-100">
        {cart.map(c => (
          <div key={c.product.id} className="flex items-center gap-3 p-3">
            <img src={c.product.image} alt="" className="h-14 w-14 rounded-xl object-cover bg-ink-100" />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{c.product.name}</div>
              <div className="text-xs text-ink-500">{c.product.unit} · {inr(c.product.price)}</div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-brand-50 border border-brand-200 px-1 py-1">
              <button onClick={() => setQty(c.product.id, c.qty - 1)} className="h-7 w-7 rounded-lg bg-white text-brand-700 font-bold">−</button>
              <span className="w-6 text-center font-semibold text-brand-700">{c.qty}</span>
              <button onClick={() => setQty(c.product.id, c.qty + 1)} className="h-7 w-7 rounded-lg bg-white text-brand-700 font-bold">+</button>
            </div>
            <div className="w-20 text-right font-semibold">{inr(c.product.price * c.qty)}</div>
          </div>
        ))}
      </div>

      <div className="card p-4 space-y-2">
        <div className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
        <div className="flex justify-between text-sm"><span>Delivery fee</span><span>{fee === 0 ? 'FREE' : inr(fee)}</span></div>
        <div className="flex justify-between font-bold border-t border-ink-100 pt-2 mt-1"><span>Total</span><span>{inr(total)}</span></div>
        <Link href="/customer/checkout" className="btn-primary w-full mt-2">Proceed to checkout</Link>
      </div>
    </div>
  );
}
