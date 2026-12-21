import { BellRing, Plus, Undo2, XCircle } from 'lucide-react';
import { formatClock, formatMoney, formatTime, getRentalState } from '../utils/format.js';

const STYLES = {
  ok: {
    card: 'border-emerald-500 bg-emerald-50',
    badge: 'bg-emerald-600 text-white',
    label: 'Em andamento',
    clock: 'text-emerald-800',
  },
  warning: {
    card: 'border-amber-500 bg-amber-50',
    badge: 'bg-amber-500 text-white',
    label: 'Acabando',
    clock: 'text-amber-800',
  },
  expired: {
    card: 'border-red-600 bg-red-100 animate-blink',
    badge: 'bg-red-600 text-white',
    label: 'TEMPO ESGOTADO',
    clock: 'text-red-700',
  },
};

export default function RentalCard({ rental, now, pricePer10, onExtend, onFinish, onCancel }) {
  const state = getRentalState(rental, now);
  const s = STYLES[state];
  const remaining = rental.endsAt - now;
  const expired = state === 'expired';

  return (
    <article className={`rounded-3xl border-4 p-4 shadow-md ${s.card}`}>
      {/* Botões de ação no topo do card */}
      <div className="mb-3 grid grid-cols-5 gap-2">
        <button
          type="button"
          onClick={() => onExtend(rental.id)}
          className="btn-secondary col-span-2 !px-2"
          aria-label={`Adicionar 10 minutos por ${formatMoney(pricePer10)}`}
        >
          <Plus size={20} /> 10 min
        </button>
        <button type="button" onClick={() => onFinish(rental)} className="btn-primary col-span-3 !px-2">
          <Undo2 size={20} /> Finalizar / Devolver
        </button>
      </div>

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-2xl font-extrabold text-slate-900">{rental.cartName}</h3>
          <p className="truncate text-base font-medium text-slate-700">{rental.customer}</p>
        </div>
        <span
          className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wide ${s.badge}`}
        >
          {expired && <BellRing size={14} />}
          {s.label}
        </span>
      </div>

      <div className="my-3 text-center">
        <div className={`text-6xl font-black tabular-nums leading-none ${s.clock}`}>
          {expired ? '+' : ''}
          {formatClock(remaining)}
        </div>
        <p className="mt-1 text-sm font-semibold text-slate-600">
          {expired ? 'tempo excedido' : 'tempo restante'}
        </p>
      </div>

      <p className="text-center text-sm font-medium text-slate-700">
        {formatTime(rental.startedAt)} → {formatTime(rental.endsAt)} · {rental.minutes} min ·{' '}
        <span className="font-extrabold">{formatMoney(rental.amount)}</span>
      </p>

      <button
        type="button"
        onClick={() => onCancel(rental)}
        className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-red-300 bg-white/70 text-sm font-bold text-red-700 transition active:scale-95"
      >
        <XCircle size={18} /> Cancelar aluguel
      </button>
    </article>
  );
}
