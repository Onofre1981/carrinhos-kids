import { BellRing } from 'lucide-react';

export default function AlertBanner({ items, onAck, onView }) {
  if (items.length === 0) return null;
  return (
    <div className="sticky top-[calc(3.75rem+env(safe-area-inset-top))] z-30 space-y-2 px-4 pt-3">
      {items.map((r) => (
        <div
          key={r.id}
          className="flex items-center gap-3 rounded-2xl bg-red-600 p-3 text-white shadow-lg"
          role="alert"
        >
          <BellRing className="shrink-0 animate-bounce" size={28} />
          <button type="button" onClick={onView} className="min-w-0 flex-1 text-left">
            <p className="text-base font-extrabold uppercase">Tempo esgotado!</p>
            <p className="truncate text-sm font-medium">
              {r.cartName} · {r.customer}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onAck(r.id)}
            className="h-12 shrink-0 rounded-xl bg-white px-4 text-base font-extrabold text-red-700 active:scale-95"
          >
            OK
          </button>
        </div>
      ))}
    </div>
  );
}
