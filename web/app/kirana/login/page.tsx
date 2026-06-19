'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { Logo } from '@/components/Brand';

export default function KiranaLogin() {
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('Ramesh Sharma');
  const login = useApp(s => s.loginKirana);
  const router = useRouter();
  return (
    <div className="min-h-screen halo grid place-items-center px-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-6 text-2xl font-extrabold text-center">Kirana owner login</h1>
        <p className="text-center text-ink-500">Access your store dashboard</p>
        <div className="mt-6 space-y-3">
          <input className="input" placeholder="Owner name" value={name} onChange={e => setName(e.target.value)} />
          <input className="input" placeholder="Shop registered phone" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, ''))} maxLength={10} />
          <button onClick={() => { login(name); router.push('/kirana'); }} className="btn-primary w-full">Continue</button>
        </div>
      </div>
    </div>
  );
}
