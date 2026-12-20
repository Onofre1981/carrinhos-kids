import { LayoutDashboard, Baby, Wallet } from 'lucide-react';

const TABS = [
  { id: 'painel', label: 'Painel', Icon: LayoutDashboard },
  { id: 'carrinhos', label: 'Carrinhos', Icon: Baby },
  { id: 'caixa', label: 'Caixa', Icon: Wallet },
];

export default function BottomNav({ tab, onChange, rentedCount }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      <div className="mx-auto grid max-w-2xl grid-cols-3">
        {TABS.map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-bold transition ${
                active ? 'text-blue-700' : 'text-slate-500'
              }`}
            >
              <span className={`rounded-full px-5 py-1 ${active ? 'bg-blue-100' : ''}`}>
                <Icon size={24} strokeWidth={active ? 2.6 : 2} />
              </span>
              {label}
              {id === 'painel' && rentedCount > 0 && (
                <span className="absolute right-[28%] top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-extrabold text-white">
                  {rentedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
