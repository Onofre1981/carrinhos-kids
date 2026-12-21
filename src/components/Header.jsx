import { Moon, Settings, Sun } from 'lucide-react';
import CarIcon from './CarIcon.jsx';

export default function Header({ wakeLock, onOpenSettings }) {
  const { supported, active, toggle } = wakeLock;
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)] shadow-sm">
      <div className="mx-auto flex h-[3.75rem] max-w-2xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="flex h-10 w-14 items-center justify-center rounded-xl bg-blue-600 text-white">
            <CarIcon size={20} className="text-white" bg="#2563eb" />
          </span>
          <h1 className="text-xl font-extrabold text-slate-900">Pilotinhokids</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            disabled={!supported}
            aria-pressed={active}
            title={
              supported
                ? active
                  ? 'Tela sempre acesa: LIGADO'
                  : 'Manter a tela acesa'
                : 'Seu navegador não suporta manter a tela acesa'
            }
            className={`flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold transition active:scale-95 disabled:opacity-40 ${
              active ? 'bg-amber-400 text-slate-900' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {active ? <Sun size={20} /> : <Moon size={20} />}
            {active ? 'Tela acesa' : 'Tela'}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Configurações"
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95"
          >
            <Settings size={22} />
          </button>
        </div>
      </div>
    </header>
  );
}
