'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { products } from '@/lib/mockData';
import { inr } from '@/lib/utils';
import { useApp } from '@/lib/store';

export default function Search() {
  const [q, setQ] = useState('');
  const { addToCart } = useApp();

  const list = useMemo(() => {
    if (!q.trim()) return products.slice(0, 24);
    const t = q.toLowerCase();
    return products.filter(p => p.name.toLowerCase().includes(t) || (p.nameHi ?? '').includes(t)).slice(0, 60);
  }, [q]);

  return (
    <div className="section py-6 space-y-4">
      <div className="relative">
        <input autoFocus value={q} onChange={e => setQ(e.target.value)} className="input pl-11" placeholder="Search products across all stores…" />
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">🔎</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {list.map(p => (
          <div key={p.id} className="card overflow-hidden">
            <div className="aspect-square bg-ink-100"><img src={p.image} alt="" className="h-full w-full object-cover" /></div>
            <div className="p-3">
              <div className="text-xs text-ink-400">{p.category}</div>
              <div className="text-sm font-semibold line-clamp-2">{p.name}</div>
              <div className="flex items-center justify-between mt-1">
                <div className="font-bold">{inr(p.price)}</div>
                <button onClick={() => addToCart(p)} className="btn-outline !py-1 !px-3 text-xs">Add</button>
              </div>
              <Link href={`/customer/store/${p.storeId}`} className="text-xs text-brand-700 mt-1 inline-block">View store →</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
