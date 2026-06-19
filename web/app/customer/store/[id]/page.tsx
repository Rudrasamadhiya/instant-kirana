'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useApp } from '@/lib/store';
import { products } from '@/lib/mockData';
import { inr } from '@/lib/utils';

export default function StoreDetail() {
  const { id } = useParams<{ id: string }>();
  const { stores, cart, addToCart, setQty } = useApp();
  const store = stores.find(s => s.id === id);
  const [category, setCategory] = useState<string>('All');

  const list = useMemo(() => products.filter(p => p.storeId === id), [id]);
  const cats = useMemo(() => ['All', ...Array.from(new Set(list.map(p => p.category)))], [list]);
  const filtered = category === 'All' ? list : list.filter(p => p.category === category);

  const qtyOf = (pid: string) => cart.find(c => c.product.id === pid)?.qty ?? 0;

  if (!store) return <div className="section py-12">Store not found.</div>;

  return (
    <div className="section py-6 space-y-5">
      <Link href="/customer" className="text-sm text-brand-700">← Back</Link>
      <div className="card overflow-hidden">
        <div className="aspect-[21/8] bg-ink-100"><img src={store.banner} alt="" className="h-full w-full object-cover" /></div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xl font-bold">{store.name}</div>
              <div className="text-sm text-ink-500">{store.area}, {store.city} · {store.distanceKm} km</div>
            </div>
            <div className="text-right">
              <div className="chip bg-brand-100 text-brand-700">{store.rating}★ ({store.reviews})</div>
              <div className="text-xs text-ink-500 mt-1">ETA {store.eta} min</div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {store.tags.map(t => <span key={t} className="chip">{t}</span>)}
          </div>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {cats.map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm border ${category === c ? 'bg-brand-600 text-white border-brand-600' : 'border-ink-200 text-ink-700'}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {filtered.map(p => {
          const q = qtyOf(p.id);
          return (
            <div key={p.id} className="card overflow-hidden flex flex-col">
              <div className="aspect-square bg-ink-100"><img src={p.image} alt="" className="h-full w-full object-cover" /></div>
              <div className="p-3 flex-1 flex flex-col gap-1">
                <div className="text-sm font-semibold line-clamp-2">{p.name}</div>
                <div className="text-xs text-ink-500">{p.unit}</div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-bold">{inr(p.price)}</span>
                  {p.mrp > p.price && <span className="text-xs text-ink-400 line-through">{inr(p.mrp)}</span>}
                </div>
                <div className="mt-2">
                  {q === 0 ? (
                    <button onClick={() => addToCart(p)} className="btn-outline w-full !py-1.5 text-sm">Add</button>
                  ) : (
                    <div className="flex items-center justify-between rounded-xl bg-brand-50 border border-brand-200 px-1 py-1">
                      <button onClick={() => setQty(p.id, q - 1)} className="h-7 w-7 rounded-lg bg-white text-brand-700 font-bold">−</button>
                      <span className="font-semibold text-brand-700">{q}</span>
                      <button onClick={() => setQty(p.id, q + 1)} className="h-7 w-7 rounded-lg bg-white text-brand-700 font-bold">+</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {cart.length > 0 && (
        <Link href="/customer/cart" className="fixed bottom-20 md:bottom-6 inset-x-4 md:inset-x-auto md:right-8 md:w-80 z-20 btn-primary !rounded-2xl !py-3.5 shadow-soft">
          🛒 View cart · {cart.reduce((a, c) => a + c.qty, 0)} items
        </Link>
      )}
    </div>
  );
}
