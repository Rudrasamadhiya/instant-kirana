import Link from 'next/link';
import { Logo } from '@/components/Brand';

const features = [
  { icon: '⚡', title: '30-min delivery', text: 'From the dukaan next door — not a warehouse far away.' },
  { icon: '🛒', title: 'Real local stores', text: 'Your trusted kirana, now online. Same shop, faster checkout.' },
  { icon: '🇮🇳', title: 'Hindi-first UX', text: 'Designed for Tier 2/3 India. Works on slow 3G.' },
  { icon: '💸', title: 'UPI & Cash on Delivery', text: 'Pay how you like — including good old cash.' },
];

const cities = ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Rewa', 'Raipur', 'Nagpur', 'Agra'];

const portals = [
  { href: '/customer', title: 'Customer App', desc: 'Order groceries from nearby kiranas', accent: 'from-brand-600 to-brand-700', emoji: '🛍️' },
  { href: '/kirana',   title: 'Kirana Owner', desc: 'Accept orders, manage products, get paid', accent: 'from-accent-500 to-accent-600', emoji: '🏪' },
  { href: '/delivery', title: 'Delivery Partner', desc: 'Go online, pick up, deliver, earn', accent: 'from-brand-400 to-brand-600', emoji: '🛵' },
  { href: '/admin',    title: 'Admin Dashboard', desc: 'Operations, approvals, payouts', accent: 'from-ink-700 to-ink-900', emoji: '🧭' },
];

export default function Marketing() {
  return (
    <main>
      {/* Top nav */}
      <header className="halo">
        <div className="section flex items-center justify-between py-5">
          <Logo />
          <nav className="hidden md:flex items-center gap-7 text-sm text-ink-700">
            <a href="#features" className="hover:text-brand-700">Features</a>
            <a href="#portals" className="hover:text-brand-700">Apps</a>
            <a href="#cities" className="hover:text-brand-700">Cities</a>
            <a href="#partner" className="hover:text-brand-700">Become a partner</a>
          </nav>
          <Link href="/customer" className="btn-primary">Open app</Link>
        </div>

        {/* Hero */}
        <section className="section pt-8 pb-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="chip bg-brand-100 text-brand-700">Now live in Bhopal · Coming soon to 5 more cities</div>
            <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
              Your local kirana,<br />delivered in <span className="text-brand-600 italic">30 minutes</span>.
            </h1>
            <p className="mt-4 text-ink-500 max-w-md text-lg">
              Order groceries from the trusted neighbourhood shops you already know — at fair prices, with UPI or cash on delivery.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/customer" className="btn-primary">Start ordering</Link>
              <Link href="/kirana" className="btn-outline">I own a kirana</Link>
              <Link href="/delivery" className="btn-ghost">Deliver with us</Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-ink-500">
              <div><b className="text-ink-900">12,000+</b> kirana shops onboarded</div>
              <div className="hidden sm:block">·</div>
              <div><b className="text-ink-900">4.7★</b> avg customer rating</div>
            </div>
          </div>

          <div className="relative">
            <div className="card p-5">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-ink-400">Delivering to</div>
                  <div className="font-semibold">MP Nagar, Bhopal</div>
                </div>
                <span className="chip"><span className="live-dot inline-block h-2 w-2 rounded-full bg-brand-500" /> Live</span>
              </div>
              <div className="mt-4 rounded-xl bg-ink-50 p-4 flex items-center gap-4">
                <div className="h-14 w-14 rounded-xl bg-brand-100 grid place-items-center text-2xl">🏪</div>
                <div className="flex-1">
                  <div className="font-semibold">Sharma Kirana Bhandar</div>
                  <div className="text-xs text-ink-500">4.6 ★ · 0.8 km · ETA 22 min</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-ink-400">Min order</div>
                  <div className="font-semibold">₹99</div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {[
                  { e: '🥛', n: 'Milk', p: '₹28' },
                  { e: '🍞', n: 'Bread', p: '₹45' },
                  { e: '🥕', n: 'Veggies', p: '₹32' },
                ].map(x => (
                  <div key={x.n} className="rounded-xl border border-ink-100 p-3">
                    <div className="text-2xl">{x.e}</div>
                    <div className="text-xs mt-1">{x.n}</div>
                    <div className="text-xs font-semibold text-brand-700">{x.p}</div>
                  </div>
                ))}
              </div>
              <Link href="/customer" className="btn-primary mt-4 w-full">Open app</Link>
            </div>
            <div className="absolute -bottom-5 -left-5 hidden md:block card p-4 w-56">
              <div className="text-xs text-ink-400">Order #IK1042</div>
              <div className="font-semibold">On the way 🛵</div>
              <div className="mt-2 h-1.5 rounded-full bg-ink-100 overflow-hidden">
                <div className="h-full w-3/4 bg-brand-500" />
              </div>
              <div className="text-xs text-ink-500 mt-2">Rohit · arriving in 6 min</div>
            </div>
          </div>
        </section>
      </header>

      {/* Features */}
      <section id="features" className="section py-20">
        <div className="eyebrow mb-2">Why Instant Kirana</div>
        <h2 className="text-3xl font-bold tracking-tight">Built for the other India</h2>
        <p className="text-ink-500 mt-2 max-w-xl">Quick commerce, designed for Tier 2 and Tier 3 cities — where Blinkit hasn't reached and trusted local shops still win.</p>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map(f => (
            <div key={f.title} className="card p-5">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-3 font-semibold">{f.title}</h3>
              <p className="text-sm text-ink-500 mt-1">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Portals */}
      <section id="portals" className="section py-12">
        <div className="eyebrow mb-2">The platform</div>
        <h2 className="text-3xl font-bold tracking-tight">Four apps, one ecosystem</h2>
        <p className="text-ink-500 mt-2">Try each portal — fully functional demos with shared data.</p>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {portals.map(p => (
            <Link key={p.href} href={p.href} className="group card overflow-hidden">
              <div className={`bg-gradient-to-br ${p.accent} p-6 text-white`}>
                <div className="text-4xl">{p.emoji}</div>
                <div className="mt-3 font-bold text-lg">{p.title}</div>
                <div className="text-white/85 text-sm">{p.desc}</div>
              </div>
              <div className="p-4 text-sm font-semibold text-brand-700 group-hover:translate-x-0.5 transition">
                Open →
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Cities */}
      <section id="cities" className="section py-20">
        <div className="eyebrow mb-2">Rollout</div>
        <h2 className="text-3xl font-bold tracking-tight">Cities we are building for</h2>
        <p className="text-ink-500 mt-2">Phase-wise rollout across Central India and beyond.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {cities.map(c => (<span key={c} className="chip bg-white border border-ink-100 px-4 py-2">{c}</span>))}
        </div>
      </section>

      {/* Partner CTA */}
      <section id="partner" className="halo">
        <div className="section py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="eyebrow mb-2">Partner with us</div>
            <h2 className="text-3xl font-bold tracking-tight">Own a kirana? Go online in 24 hours.</h2>
            <p className="text-ink-500 mt-3 max-w-lg">No setup cost. Just earn more from the customers already in your neighbourhood. Weekly payouts to your bank account or UPI.</p>
            <div className="mt-5 flex gap-3">
              <Link href="/kirana" className="btn-primary">Kirana app</Link>
              <Link href="/delivery" className="btn-outline">Become a delivery partner</Link>
            </div>
          </div>
          <div className="card p-6">
            <div className="grid grid-cols-3 text-center divide-x divide-ink-100">
              <div className="px-2"><div className="text-2xl font-extrabold text-brand-700">85%</div><div className="text-xs text-ink-500">store earnings</div></div>
              <div className="px-2"><div className="text-2xl font-extrabold text-brand-700">22m</div><div className="text-xs text-ink-500">avg delivery</div></div>
              <div className="px-2"><div className="text-2xl font-extrabold text-brand-700">₹0</div><div className="text-xs text-ink-500">joining fee</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="section py-10 text-sm text-ink-500 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3"><Logo small /> · © {new Date().getFullYear()} Instant Kirana</div>
        <div className="flex gap-5">
          <a href="#features" className="hover:text-ink-700">Features</a>
          <a href="#portals" className="hover:text-ink-700">Apps</a>
          <a href="#cities" className="hover:text-ink-700">Cities</a>
        </div>
      </footer>
    </main>
  );
}
