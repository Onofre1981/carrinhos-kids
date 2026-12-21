import { useState } from 'react';
import { Baby, Plus, Wrench } from 'lucide-react';
import CarIcon from '../components/CarIcon.jsx';
import RentalCard from '../components/RentalCard.jsx';
import RentModal from '../components/RentModal.jsx';
import PaymentModal from '../components/PaymentModal.jsx';
import CancelModal from '../components/CancelModal.jsx';

export default function Dashboard({
  carts,
  rentals,
  now,
  pricePer10,
  onStart,
  onExtend,
  onFinish,
  onCancel,
  goToCarts,
}) {
  const [renting, setRenting] = useState(null);
  const [finishing, setFinishing] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const rentedIds = new Set(rentals.map((r) => r.cartId));
  const available = carts.filter((c) => !rentedIds.has(c.id) && c.status !== 'maintenance');
  const maintenance = carts.filter((c) => !rentedIds.has(c.id) && c.status === 'maintenance');
  const sortedRentals = [...rentals].sort((a, b) => a.endsAt - b.endsAt);

  // Ao finalizar, sempre pergunta a forma de pagamento (PIX ou Dinheiro).
  function requestFinish(rental) {
    setFinishing(rental);
  }

  if (carts.length === 0) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
        <CarIcon size={48} className="mx-auto mb-3 text-blue-600" bg="#ffffff" />
        <h2 className="text-xl font-extrabold">Nenhum carrinho cadastrado</h2>
        <p className="mb-5 mt-1 text-slate-600">Cadastre os carrinhos para começar a alugar.</p>
        <button type="button" className="btn-primary" onClick={goToCarts}>
          <Plus size={22} /> Cadastrar carrinhos
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-2 flex items-center justify-between text-lg font-extrabold text-slate-900">
          Carrinhos alugados
          <span className="rounded-full bg-red-600 px-3 py-0.5 text-sm text-white">{rentals.length}</span>
        </h2>
        {sortedRentals.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-300 p-5 text-center font-medium text-slate-500">
            Nenhum carrinho alugado agora.
          </p>
        ) : (
          <div className="space-y-4">
            {sortedRentals.map((r) => (
              <RentalCard
                key={r.id}
                rental={r}
                now={now}
                pricePer10={pricePer10}
                onExtend={onExtend}
                onFinish={requestFinish}
                onCancel={setCancelling}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-2 flex items-center justify-between text-lg font-extrabold text-slate-900">
          Carrinhos disponíveis (parados)
          <span className="rounded-full bg-emerald-600 px-3 py-0.5 text-sm text-white">{available.length}</span>
        </h2>
        {available.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-300 p-5 text-center font-medium text-slate-500">
            Nenhum carrinho disponível.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {available.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setRenting(c)}
                className="flex min-h-[7rem] flex-col items-center justify-center gap-1 rounded-3xl border-2 border-slate-200 bg-white p-3 text-center shadow-sm transition active:scale-95 active:bg-blue-50"
              >
                <Baby size={34} className="text-blue-600" />
                <span className="line-clamp-2 text-lg font-extrabold leading-tight text-slate-900">{c.name}</span>
                <span className="text-xs font-bold uppercase text-emerald-700">Toque para alugar</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {maintenance.length > 0 && (
        <section>
          <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-600">
            <Wrench size={18} /> Em manutenção ({maintenance.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {maintenance.map((c) => (
              <span key={c.id} className="rounded-full bg-slate-200 px-3 py-1 text-sm font-semibold text-slate-600">
                {c.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {renting && (
        <RentModal
          cart={renting}
          pricePer10={pricePer10}
          onClose={() => setRenting(null)}
          onConfirm={(data) => {
            onStart(renting, data);
            setRenting(null);
          }}
        />
      )}

      {cancelling && (
        <CancelModal
          rental={cancelling}
          onClose={() => setCancelling(null)}
          onConfirm={(data) => {
            onCancel(cancelling.id, data);
            setCancelling(null);
          }}
        />
      )}

      {finishing && (
        <PaymentModal
          rental={finishing}
          onClose={() => setFinishing(null)}
          onConfirm={(method) => {
            onFinish(finishing.id, method);
            setFinishing(null);
          }}
        />
      )}
    </div>
  );
}
