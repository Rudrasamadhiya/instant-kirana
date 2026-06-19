'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { Logo } from '@/components/Brand';

export default function CustomerLogin() {
  const [step, setStep] = useState<'phone' | 'otp' | 'name'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const login = useApp(s => s.loginCustomer);
  const router = useRouter();

  return (
    <div className="min-h-screen halo grid place-items-center px-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex justify-center"><Logo /></div>
        <h1 className="mt-6 text-2xl font-extrabold text-center">Welcome 👋</h1>
        <p className="text-center text-ink-500">Login to order from your local kirana</p>

        {step === 'phone' && (
          <div className="mt-6 space-y-3">
            <label className="text-sm font-medium">Phone number</label>
            <div className="flex gap-2">
              <span className="chip">+91</span>
              <input
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                className="input"
                placeholder="10-digit mobile"
              />
            </div>
            <button
              disabled={phone.length !== 10}
              onClick={() => setStep('otp')}
              className="btn-primary w-full disabled:opacity-40">Send OTP</button>
            <p className="text-xs text-ink-400 text-center">By continuing you agree to our terms & privacy.</p>
          </div>
        )}

        {step === 'otp' && (
          <div className="mt-6 space-y-3">
            <label className="text-sm font-medium">Enter OTP sent to +91 {phone}</label>
            <input
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              className="input tracking-[0.5em] text-center text-lg font-bold"
              placeholder="••••••"
            />
            <button
              disabled={otp.length < 4}
              onClick={() => setStep('name')}
              className="btn-primary w-full disabled:opacity-40">Verify</button>
            <button onClick={() => setStep('phone')} className="btn-ghost w-full">Change number</button>
          </div>
        )}

        {step === 'name' && (
          <div className="mt-6 space-y-3">
            <label className="text-sm font-medium">Your name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="input" placeholder="e.g. Priya Singh" />
            <button
              disabled={!name.trim()}
              onClick={() => { login(name.trim(), phone); router.push('/customer'); }}
              className="btn-primary w-full disabled:opacity-40">Continue</button>
          </div>
        )}
      </div>
    </div>
  );
}
