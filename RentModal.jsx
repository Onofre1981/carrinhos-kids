import { useState } from 'react';
import Modal from './Modal.jsx';
import { MIN_MINUTES, formatMoney, parseMoney, toMoneyInput } from '../utils/format.js';

const QUICK = [10, 20, 30];

export default function RentModal({ cart, pricePer10, onConfirm, onClose }) {
  const [customer, setCustomer] = useState('');
  const [minutes, setMinutes] = useState('10');
  const [amount, setAmount] = useState('');
  const [amountTouched, setAmountTouched] = useState(false);
  const [error, setError] = useState('');

  const mins = parseInt(minutes, 10);
  const validMinutes = Number.isInteger(mins) && mins >= MIN_MINUTES;
  const autoAmount = (validMinutes ? Math.ceil(mins / 10) : 1) * pricePer10;
  const shownAmount = amountTouched ? amount : toMoneyInput(autoAmount);

  function submit(e) {
    e.preventDefault();
    if (!validMinutes) {
      setError('Informe o tempo em minutos (número inteiro, a partir de 1).');
      return;
    }
    const value = parseMoney(shownAmount);
    if (value < 0) {
      setError('Informe um valor válido.');
      return;
    }
    onConfirm({ customer, minutes: mins, amount: value });
  }

  return (
    <Modal title={`Alugar ${cart.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="customer">
            Nome do pai/mãe ou da criança
          </label>
          <input
            id="customer"
            className="input"
            value={customer}
            onChange={(e) => setCustomer(e.target.value)}
            placeholder="Ex.: Maria (mãe do Pedro)"
            autoComplete="off"
            autoFocus
          />
        </div>

        <div>
          <span className="label">Tempo de aluguel (em minutos)</span>
          <div className="grid grid-cols-3 gap-2">
            {QUICK.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => {
                  setMinutes(String(q));
                  setError('');
                }}
                className={`h-14 rounded-2xl border-2 text-lg font-bold transition active:scale-95 ${
                  mins === q
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 bg-white text-slate-800'
                }`}
              >
                {q} min
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input
              className="input"
              type="number"
              inputMode="numeric"
              min={MIN_MINUTES}
              step="1"
              value={minutes}
              onChange={(e) => {
                setMinutes(e.target.value);
                setError('');
              }}
              aria-label="Tempo em minutos"
            />
            <span className="text-base font-semibold text-slate-500">min</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Digite o tempo que quiser. O valor sugerido é por bloco de 10 min iniciado e pode ser editado.</p>
        </div>

        <div>
          <label className="label" htmlFor="amount">
            Valor (R$) <span className="font-normal text-slate-500">· {formatMoney(pricePer10)} a cada 10 min</span>
          </label>
          <input
            id="amount"
            className="input text-2xl font-extrabold"
            inputMode="decimal"
            value={shownAmount}
            onChange={(e) => {
              setAmount(e.target.value);
              setAmountTouched(true);
            }}
          />
          {amountTouched && (
            <button
              type="button"
              className="mt-1 text-sm font-semibold text-blue-700 underline"
              onClick={() => setAmountTouched(false)}
            >
              Voltar ao valor automático ({formatMoney(autoAmount)})
            </button>
          )}
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-success">
          Iniciar aluguel
        </button>
      </form>
    </Modal>
  );
}
