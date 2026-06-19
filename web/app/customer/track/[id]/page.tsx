'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useApp } from '@/lib/store';
import { cx, inr, minsAgo } from '@/lib/utils';

const flow: { key: any; label: string }[] = [
  { key: 'placed', label: 'Order placed' },
  { key: 'accepted', label: 'Accepted by store' },
  { key: 'packed', label: 'Being packed' },
  { key: 'picked', label: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered' },
];

export default function Track() {
  const { id } = useParams<{ id: string }>();
  const { orders, stores, setOrderStatus } = useApp();
  const order = orders.find(o => o.id === id);
  const store = order && stores.find(s => s.id === order.storeId);

  // simulate progression every 6s for demo
  useEffect(() => {
    if (!order) return;
    if (order.status === 'delivered' || order.status === 'cancelled') return;
    const t = setTimeout(() => {
      const next = ({ placed: 'accepted', accepted: 'packed', packed: 'picked', picked: 'delivered' } as const)[order.status as 'placed'];
      if (next) setOrderStatus(order.id, next);
    }, 6000);
    return () => clearTimeout(t);
  }, [order, setOrderStatus]);

  if (!order) return <div className="section py-10">Order not found.</div>;

  const stepIdx = flow.findIndex(f => f.key === order.status);

  return (
    <div className="section py-6 grid lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 space-y-4">
        <div className="card overflow-hidden">
          <div className="halo p-6">
            <div className="text-xs text-ink-500">Order {order.id}</div>
            <div className="mt-1 text-2xl font-extrabold">
              {order.status === 'delivered' ? '✅ Delivered' : '🛵 On its way'}
            </div>
            <div className="text-sm text-ink-500 mt-1">
              Placed {minsAgo(order.placedAt)} · {store?.name}
            </div>
          </div>

          <div className="relative h-56 bg-[radial-gradient(circle_at_30%_30%,#dcfce7,transparent_60%),radial-gradient(circle_at_70%_60%,#ffedd5,transparent_60%),#f7faf7] grid place-items-center">
            <div className="absolute top-4 left-4 chip bg-white border border-ink-100">🏪 Sharma Kirana</div>
            <div className="absolute bottom-4 right-4 chip bg-white border border-ink-100">📍 You</div>
            <div className="text-5xl">🛵</div>
          </div>

          <div className="p-5">
            <ol className="space-y-3">
              {flow.map((s, i) => {
                const done = i <= stepIdx;
                const current = i === stepIdx;
                return (
                  <li key={s.key} className="flex items-center gap-3">
                    <span className={cx(
                      'h-7 w-7 rounded-full grid place-items-center text-xs font-bold',
                      done ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-400'
                    )}>{done ? '✓' : i + 1}</span>
                    <span className={cx('text-sm', done ? 'font-semibold' : 'text-ink-500')}>{s.label}</span>
                    {current && order.status !== 'delivered' && <span className="ml-auto chip bg-brand-100 text-brand-700">in progress…</span>}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {order.status !== 'delivered' && (
          <div className="card p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-ink-100 grid place-items-center">🛵</div>
            <div className="flex-1">
              <div className="font-semibold">Rohit Yadav</div>
              <div className="text-xs text-ink-500">Bike · MP-04 ZX 1234</div>
            </div>
            <a href="tel:+919876511111" className="btn-outline">Call</a>
          </div>
        )}
      </div>

      <aside className="card p-5 h-fit space-y-3 lg:sticky lg:top-5">
        <h2 className="font-bold">Items</h2>
        <div className="space-y-1.5">
          {order.items.map(it => (
            <div key={it.productId} className="flex justify-between text-sm">
              <span className="truncate pr-2">{it.name} × {it.qty}</span>
              <span>{inr(it.price * it.qty)}</span>
            </div>
          ))}
        </div>
        <div className="border-t border-ink-100 pt-3 text-sm space-y-1.5">
          <div className="flex justify-between"><span>Subtotal</span><span>{inr(order.subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{order.deliveryFee === 0 ? 'FREE' : inr(order.deliveryFee)}</span></div>
          <div className="flex justify-between font-bold pt-1"><span>Paid via {order.payment}</span><span>{inr(order.total)}</span></div>
        </div>
        <div className="rounded-xl bg-ink-50 p-3 text-sm">
          <div className="text-xs text-ink-500">Share with delivery partner</div>
          <div className="font-bold tracking-widest text-lg mt-0.5">OTP {order.otp}</div>
        </div>
        <Link href="/customer/orders" className="btn-ghost w-full">All orders</Link>
      </aside>
    </div>
  );
}
