import { useEffect, useState } from 'react';

function read(key, initial) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? initial : JSON.parse(raw);
  } catch {
    return initial;
  }
}

export default function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => read(key, initial));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* armazenamento cheio ou bloqueado */
    }
  }, [key, value]);

  // Mantém várias abas/janelas do mesmo aparelho sincronizadas.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key) setValue(read(key, initial));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return [value, setValue];
}
