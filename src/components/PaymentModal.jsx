import { useState } from 'react';
import Modal from './Modal.jsx';
import PaymentIcon from './PaymentIcon.jsx';
import { PAYMENT_IDS, PAYMENTS } from '../utils/payment.js';
import { formatMoney } from '../utils/format.js';

const COLORS = {
  pix: {
    idle: 'border-teal-600 bg-teal-50 text-teal-800',
    active: 'border-teal-700 bg-teal-600 text-white ring-4 ring-teal-200',
  },
  cash: {
    idle: 'border-emerald-600 bg-emerald-50 text-emerald-800',
    active: 'border-emerald-700 bg-emerald-600 text-white ring-4 ring-emerald-200',
  },
};

export default function PaymentModal({ rental, onConfirm, onClose }) {
  const [method, setMethod] = useState(null);

  return (
    <Modal title="Finalizar aluguel" onClose={onClose}>
      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-100 p-4 text-center">
          <p className="truncate text-base font-bold text-slate-700">
            {rental.cartName} · {rental.customer}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-500">Valor a receber</p>
          <p className="text-4xl font-black tabular-nums text-slate-900">{formatMoney(rental.amount)}</p>
        </div>

        <div>
          <span className="label">Como foi pago?</span>
          <div className="grid grid-cols-2 gap-3">
            {PAYMENT_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                aria-pressed={method === id}
                className={`flex h-28 flex-col items-center justify-center gap-2 rounded-2xl border-4 text-lg font-extrabold transition active:scale-95 ${
                  method === id ? COLORS[id].active : COLORS[id].idle
                }`}
              >
                <PaymentIcon method={id} size={40} />
                {PAYMENTS[id].label}
              </button>
            ))}
          </div>
        </div>

        <button type="button" className="btn-primary" disabled={!method} onClick={() => onConfirm(method)}>
          {method ? `Confirmar (${PAYMENTS[method].label}) e finalizar` : 'Escolha a forma de pagamento'}
        </button>
      </div>
    </Modal>
  );
}
