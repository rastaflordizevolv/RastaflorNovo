import { useState, useEffect } from 'react';
import { isOnline } from '@/lib/offline';

export function useNetworkStatus() {
  const [online, setOnline] = useState(isOnline());

  useEffect(() => {
    const handler = (e: Event) => {
      setOnline((e as CustomEvent).detail.connected);
    };
    window.addEventListener('network-change', handler);
    return () => window.removeEventListener('network-change', handler);
  }, []);

  return online;
}
