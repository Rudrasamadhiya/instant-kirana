'use client';
import { useEffect } from 'react';
import { useApp } from '@/lib/store';

export default function Hydrate() {
  const hydrate = useApp(s => s.hydrate);
  useEffect(() => { hydrate(); }, [hydrate]);
  return null;
}
