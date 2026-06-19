'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { Logo } from '@/components/Brand';

export default function DeliveryLogin() {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('Rohit Yadav');
  const login = useApp(s => s.loginPartner);
  const router = useRouter();
  return (
    <div className="min-h-screen halo grid place-items-center px-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-6 text-2xl font-extrabold text-center">Delivery partner login</h1>
        <p className="text-center text-ink-500">Sign in to start your shift</p>
        <div className="mt-6 space-y-3">
          <input className="input" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
          <input className="input" placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} maxLength={10} />
          <button onClick={() => { login(name); router.push('/delivery'); }} className="btn-primary w-full">Continue</button>
        </div>
      </div>
    </div>
  );
}
