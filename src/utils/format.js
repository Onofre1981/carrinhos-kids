export const MIN_MINUTES = 1; // tempo livre: qualquer valor a partir de 1 minuto
export const WARNING_MS = 2 * 60 * 1000; // amarelo: faltando menos de 2 minutos

export const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatMoney = (v) => brl.format(Number(v) || 0);

// Converte "15", "15,50", "1.234,50" ou "15.5" em número.
export function parseMoney(value) {
  if (typeof value === 'number') return value;
  let t = String(value ?? '').trim().replace(/[^\d,.-]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(t);
  return Number.isFinite(n) ? n : 0;
}

export const toMoneyInput = (n) => (Number(n) || 0).toFixed(2).replace('.', ',');
export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Tempo restante (ms) -> "mm:ss". Se já estourou, mostra o excedente.
export function formatClock(msRemaining) {
  const seconds =
    msRemaining > 0 ? Math.ceil(msRemaining / 1000) : Math.floor(Math.abs(msRemaining) / 1000);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const formatTime = (ts) =>
  new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const formatDate = (ts) => new Date(ts).toLocaleDateString('pt-BR');

export function formatDuration(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h}h` : `${h}h ${m}min`;
}

// 'ok' | 'warning' | 'expired' — sempre calculado contra o relógio real (Date.now).
export function getRentalState(rental, now) {
  const remaining = rental.endsAt - now;
  if (remaining <= 0) return 'expired';
  if (remaining < WARNING_MS) return 'warning';
  return 'ok';
}
