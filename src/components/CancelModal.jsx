import { useState } from 'react';
import Modal from './Modal.jsx';
import PaymentIcon from './PaymentIcon.jsx';
import { PAYMENT_BUTTON_COLORS as COLORS, PAYMENT_IDS, PAYMENTS } from '../utils/payment.js';
import { formatMoney, parseMoney } from '../utils/format.js';

export default function CancelModal({ rental, onConfirm, onClose }) {
  const [charge, setCharge] = useState(null); // null = ainda não escolheu | false | true
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(null);
  const [error, setError] = useState('');

  function submit() {
    const value = parseMoney(amount);
    if (charge === null) {
      setError('Escolha se vai cobrar algum valor ou não.');
      return;
    }
    if (charge && value <= 0) {
      setError('Informe o valor cobrado.');
      return;
    }
    if (charge && !method) {
      setError('Escolha a forma de pagamento.');
      return;
    }
    onConfirm({ charge, amount: charge ? value : 0, payment: charge ? method : undefined });
  }

  return (
    <Modal title="Cancelar aluguel" onClose={onClose}>
      <div className="space-y-4">
        <div className="rounded-2xl bg-slate-100 p-4 text-center">
          <p className="truncate text-base font-bold text-slate-700">
            {rental.cartName} · {rental.customer}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            Valor do aluguel: {formatMoney(rental.amount)}
          </p>
        </div>

        <div>
          <span className="label">Vai cobrar algum valor do cliente?</span>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              aria-pressed={charge === false}
              onClick={() => {
                setCharge(false);
                setError('');
              }}
              className={`h-16 rounded-2xl border-4 text-lg font-extrabold transition active:scale-95 ${
                charge === false
                  ? 'border-slate-800 bg-slate-800 text-white ring-4 ring-slate-300'
                  : 'border-slate-300 bg-white text-slate-800'
              }`}
            >
              Não cobrar
            </button>
            <button
              type="button"
              aria-pressed={charge === true}
              onClick={() => {
                setCharge(true);
                setError('');
              }}
              className={`h-16 rounded-2xl border-4 text-lg font-extrabold transition active:scale-95 ${
                charge === true
                  ? 'border-amber-600 bg-amber-500 text-white ring-4 ring-amber-200'
                  : 'border-amber-500 bg-amber-50 text-amber-800'
              }`}
            >
              Cobrar valor
            </button>
          </div>
        </div>

        {charge === true && (
          <>
            <div>
              <label className="label" htmlFor="cancel-amount">
                Valor cobrado (R$)
              </label>
              <input
                id="cancel-amount"
                className="input text-2xl font-extrabold"
                inputMode="decimal"
                placeholder="0,00"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
                autoFocus
              />
              <button
                type="button"
                className="mt-1 text-sm font-semibold text-blue-700 underline"
                onClick={() => setAmount(String(rental.amount).replace('.', ','))}
              >
                Usar o valor do aluguel ({formatMoney(rental.amount)})
              </button>
            </div>

            <div>
              <span className="label">Como foi pago?</span>
              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setMethod(id);
                      setError('');
                    }}
                    aria-pressed={method === id}
                    className={`flex h-24 flex-col items-center justify-center gap-1 rounded-2xl border-4 text-lg font-extrabold transition active:scale-95 ${
                      method === id ? COLORS[id].active : COLORS[id].idle
                    }`}
                  >
                    <PaymentIcon method={id} size={36} />
                    {PAYMENTS[id].label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Voltar
          </button>
          <button type="button" className="btn-danger" onClick={submit}>
            Cancelar aluguel
          </button>
        </div>
      </div>
    </Modal>
  );
}
