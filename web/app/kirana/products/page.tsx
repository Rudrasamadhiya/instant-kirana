'use client';
import { useState } from 'react';
import { products } from '@/lib/mockData';
import { inr } from '@/lib/utils';

const STORE = 'st-001';

export default function KiranaProducts() {
  const [q, setQ] = useState('');
  const mine = products.filter(p => p.storeId === STORE && p.name.toLowerCase().includes(q.toLowerCase()));
  const [stock, setStock] = useState<Record<string, boolean>>({});

  return (
    <div className="section py-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <input value={q} onChange={e => setQ(e.target.value)} className="input pl-11" placeholder="Search your inventory…" />
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">🔎</span>
        </div>
        <button className="btn-primary">+ Add product</button>
      </div>

      <div className="card divide-y divide-ink-100">
        {mine.map(p => {
          const inStock = stock[p.id] ?? p.inStock;
          return (
            <div key={p.id} className="p-4 flex items-center gap-3">
              <img src={p.image} alt="" className="h-12 w-12 rounded-xl object-cover bg-ink-100" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{p.name}</div>
                <div className="text-xs text-ink-500">{p.category} · {p.unit}</div>
              </div>
              <div className="w-24 text-right">
                <div className="font-bold">{inr(p.price)}</div>
                <div className="text-xs text-ink-400 line-through">{inr(p.mrp)}</div>
              </div>
              <button
                onClick={() => setStock(s => ({ ...s, [p.id]: !inStock }))}
                className={`chip ${inStock ? 'bg-brand-100 text-brand-700' : 'bg-red-50 text-red-700'}`}>
                {inStock ? 'In stock' : 'Out of stock'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
