import { useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import BottomNav from './components/BottomNav.jsx';
import AlertBanner from './components/AlertBanner.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Carts from './pages/Carts.jsx';
import Cashier from './pages/Cashier.jsx';
import useAppData from './hooks/useAppData.js';
import useNow from './hooks/useNow.js';
import useWakeLock from './hooks/useWakeLock.js';
import { playAlarm, unlockAudio, vibrate } from './utils/sound.js';

const REPEAT_ALARM_MS = 15000;

export default function App() {
  const data = useAppData();
  const now = useNow(1000);
  const wakeLock = useWakeLock();
  const [tab, setTab] = useState('painel');
  const [showSettings, setShowSettings] = useState(false);

  const alarmed = useRef(new Set());
  const lastAlarm = useRef(0);

  // Aluguéis vencidos que ainda não foram reconhecidos com "OK".
  const pending = data.rentals.filter((r) => r.endsAt <= now && !r.ack);
  const pendingKey = pending.map((r) => `${r.id}:${r.endsAt}`).join('|');

  // Libera o áudio no primeiro toque (exigência dos navegadores).
  useEffect(() => {
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Alarme: toca assim que vence e repete a cada 15 s até alguém tocar em OK/Finalizar/+10.
  useEffect(() => {
    if (pending.length === 0) {
      lastAlarm.current = 0;
      return;
    }
    const keys = pending.map((r) => `${r.id}:${r.endsAt}`);
    const hasNew = keys.some((k) => !alarmed.current.has(k));
    if (hasNew || now - lastAlarm.current >= REPEAT_ALARM_MS) {
      lastAlarm.current = now;
      keys.forEach((k) => alarmed.current.add(k));
      playAlarm();
      vibrate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, pendingKey]);

  useEffect(() => {
    document.title = pending.length > 0 ? '⏰ Tempo esgotado! - Carrinhos Kids' : 'Carrinhos Kids';
  }, [pending.length]);

  return (
    <div className="min-h-screen">
      <Header wakeLock={wakeLock} onOpenSettings={() => setShowSettings(true)} />

      <AlertBanner items={pending} onAck={data.ackRental} onView={() => setTab('painel')} />

      <main className="mx-auto max-w-2xl px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom))] pt-4">
        {tab === 'painel' && (
          <Dashboard
            carts={data.carts}
            rentals={data.rentals}
            now={now}
            pricePer10={data.pricePer10}
            onStart={data.startRental}
            onExtend={data.extendRental}
            onFinish={data.finishRental}
            onCancel={data.cancelRental}
            goToCarts={() => setTab('carrinhos')}
          />
        )}
        {tab === 'carrinhos' && (
          <Carts
            carts={data.carts}
            rentals={data.rentals}
            onAdd={data.addCart}
            onUpdate={data.updateCart}
            onRemove={data.removeCart}
          />
        )}
        {tab === 'caixa' && (
          <Cashier
            history={data.history}
            closures={data.closures}
            activeCount={data.rentals.length}
            onClose={data.closeCashier}
            onDeleteClosure={data.deleteClosure}
          />
        )}
      </main>

      <BottomNav tab={tab} onChange={setTab} rentedCount={data.rentals.length} />

      {showSettings && (
        <SettingsModal
          pricePer10={data.pricePer10}
          onSave={data.savePrice}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
