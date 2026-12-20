import { useCallback, useEffect, useRef, useState } from 'react';

export default function useWakeLock() {
  const supported = typeof navigator !== 'undefined' && 'wakeLock' in navigator;
  const [active, setActive] = useState(false);
  const sentinel = useRef(null);

  const acquire = useCallback(async () => {
    if (!supported) return false;
    try {
      sentinel.current = await navigator.wakeLock.request('screen');
      return true;
    } catch {
      return false;
    }
  }, [supported]);

  const release = useCallback(async () => {
    try {
      if (sentinel.current) await sentinel.current.release();
    } catch {
      /* ignora */
    }
    sentinel.current = null;
  }, []);

  const toggle = useCallback(async () => {
    if (active) {
      await release();
      setActive(false);
    } else {
      setActive(await acquire());
    }
  }, [active, acquire, release]);

  // O navegador solta o bloqueio quando a aba fica oculta; pedimos de novo ao voltar.
  useEffect(() => {
    if (!active) return undefined;
    const onVisible = () => {
      if (document.visibilityState === 'visible') acquire();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [active, acquire]);

  useEffect(() => () => release(), [release]);

  return { supported, active, toggle };
}
