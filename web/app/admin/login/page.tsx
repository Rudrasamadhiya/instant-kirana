'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { Logo } from '@/components/Brand';

export default function AdminLogin() {
  const [email, setEmail] = useState('admin@instantkirana.in');
  const [pw, setPw] = useState('demo1234');
  const login = useApp(s => s.loginAdmin);
  const router = useRouter();
  return (
    <div className="min-h-screen halo grid place-items-center px-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-6 text-2xl font-extrabold text-center">Admin sign in</h1>
        <p className="text-center text-ink-500">Ops console for Instant Kirana</p>
        <div className="mt-6 space-y-3">
          <input className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
          <input className="input" type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Password" />
          <button onClick={() => { login(email); router.push('/admin'); }} className="btn-primary w-full">Sign in</button>
        </div>
      </div>
    </div>
  );
}
