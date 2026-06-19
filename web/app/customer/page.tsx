'use client';
import Link from 'next/link';
import { useApp } from '@/lib/store';
import { categories } from '@/lib/mockData';
import { inr } from '@/lib/utils';

export default function CustomerHome() {
  const { stores, customerName } = useApp();
  return (
    <div className="section py-6 space-y-8">
      <header className="flex items-end justify-between gap-3">
        <div>
          <div className="text-xs text-ink-400">Delivering to</div>
          <div className="font-semibold text-lg">MP Nagar, Bhopal · <span className="text-brand-700">22 min</span></div>
        </div>
        <div className="text-right">
          <div className="text-xs text-ink-400">Hello</div>
          <div className="font-semibold">{customerName ?? 'Guest'}</div>
        </div>
      </header>

      <div className="relative">
        <input className="input pl-11" placeholder="Search atta, dal, milk, soap…" />
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">🔎</span>
      </div>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">Shop by category</h2>
        </div>
        <div className="mt-3 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-9 gap-3">
          {categories.map(c => (
            <Link key={c.key} href="/customer/search" className="card p-3 text-center hover:shadow">
              <div className="text-3xl">{c.icon}</div>
              <div className="text-xs mt-1 truncate">{c.key}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <div className="card p-5 bg-gradient-to-br from-brand-600 to-brand-700 text-white">
          <div className="text-sm/none opacity-90">First order</div>
          <div className="text-2xl font-extrabold mt-1">Free delivery</div>
          <div className="text-sm opacity-90 mt-1">No code needed · auto applied</div>
        </div>
        <div className="card p-5 bg-gradient-to-br from-accent-500 to-accent-600 text-white">
          <div className="text-sm/none opacity-90">Refer & earn</div>
          <div className="text-2xl font-extrabold mt-1">₹50 in your wallet</div>
          <div className="text-sm opacity-90 mt-1">Share your code with friends</div>
        </div>
      </section>

      <section>
        <h2 className="font-bold text-lg">Stores near you</h2>
        <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stores.map(s => (
            <Link key={s.id} href={`/customer/store/${s.id}`} className="card overflow-hidden hover:shadow">
              <div className="aspect-[16/9] bg-ink-100 relative">
                <img src={s.banner} alt="" className="h-full w-full object-cover" />
                <span className={`absolute top-3 left-3 chip ${s.isOpen ? 'bg-brand-100 text-brand-700' : 'bg-ink-200 text-ink-500'}`}>
                  <span className={`h-2 w-2 rounded-full ${s.isOpen ? 'bg-brand-500 live-dot' : 'bg-ink-400'}`} />
                  {s.isOpen ? 'Open now' : 'Closed'}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">{s.name}</div>
                    <div className="text-xs text-ink-500">{s.area} · {s.distanceKm} km</div>
                  </div>
                  <div className="chip bg-brand-100 text-brand-700">{s.rating}★</div>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-ink-500">{s.eta} min</span>
                  <span className="text-ink-500">Min {inr(s.minOrder)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
