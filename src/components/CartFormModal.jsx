import { useState } from 'react';
import Modal from './Modal.jsx';

const OPTIONS = [
  { id: 'available', label: 'Disponível' },
  { id: 'maintenance', label: 'Manutenção' },
];

export default function CartFormModal({ cart, rented, onSave, onClose }) {
  const [name, setName] = useState(cart?.name ?? '');
  const [status, setStatus] = useState(cart?.status ?? 'available');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError('Informe o nome ou identificador do carrinho.');
      return;
    }
    onSave({ name, status });
  }

  return (
    <Modal title={cart ? 'Editar carrinho' : 'Novo carrinho'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="cart-name">
            Nome / Identificador
          </label>
          <input
            id="cart-name"
            className="input"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="Ex.: Carrinho 01 - Azul"
            autoComplete="off"
            autoFocus
          />
        </div>

        <div>
          <span className="label">Status</span>
          {rented ? (
            <p className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-800">
              Alugado no momento. Finalize o aluguel no Painel para alterar o status.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {OPTIONS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setStatus(o.id)}
                  className={`h-14 rounded-2xl border-2 text-base font-bold transition active:scale-95 ${
                    status === o.id
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-300 bg-white text-slate-800'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          )}
          <p className="mt-1 text-xs text-slate-500">O status “Alugado” é aplicado automaticamente ao iniciar um aluguel.</p>
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-semibold text-red-700" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn-primary">
          Salvar
        </button>
      </form>
    </Modal>
  );
}
