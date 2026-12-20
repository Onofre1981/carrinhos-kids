import { useEffect, useState } from 'react';

// O intervalo serve APENAS para redesenhar a tela.
// Todo cálculo de tempo é feito comparando timestamps com Date.now(),
// então nada se perde se a tela apagar ou a aba ficar em segundo plano.
export default function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const id = setInterval(tick, intervalMs);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [intervalMs]);

  return now;
}
