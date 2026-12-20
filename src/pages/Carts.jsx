import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import CartFormModal from '../components/CartFormModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';

const STATUS = {
  available: { label: 'Disponível', cls: 'bg-emerald-100 text-emerald-800' },
  rented: { label: 'Alugado', cls: 'bg-blue-100 text-blue-800' },
  maintenance: { label: 'Manutenção', cls: 'bg-slate-200 text-slate-700' },
};

export default function Carts({ carts, rentals, onAdd, onUpdate, onRemove }) {
  const [editing, setEditing] = useState(null); // null | 'new' | cart
  const [deleting, setDeleting] = useState(null);
  const rentedIds = new Set(rentals.map((r) => r.cartId));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold">Meus carrinhos ({carts.length})</h2>
      </div>

      <button type="button" className="btn-primary" onClick={() => setEditing('new')}>
        <Plus size={22} /> Novo carrinho
      </button>

      {carts.length === 0 ? (
        <p className="rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center font-medium text-slate-500">
          Nenhum carrinho cadastrado ainda.
        </p>
      ) : (
        <ul className="space-y-3">
          {carts.map((c) => {
            const rented = rentedIds.has(c.id);
            const st = STATUS[rented ? 'rented' : c.status] ?? STATUS.available;
            return (
              <li
                key={c.id}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-lg font-extrabold">{c.name}</p>
                  <span className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-bold ${st.cls}`}>
                    {st.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(c)}
                  aria-label={`Editar ${c.name}`}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700 active:scale-95"
                >
                  <Pencil size={20} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(c)}
                  disabled={rented}
                  aria-label={`Excluir ${c.name}`}
                  title={rented ? 'Finalize o aluguel antes de excluir' : 'Excluir'}
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600 active:scale-95 disabled:opacity-30"
                >
                  <Trash2 size={20} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {editing && (
        <CartFormModal
          cart={editing === 'new' ? null : editing}
          rented={editing !== 'new' && rentedIds.has(editing.id)}
          onClose={() => setEditing(null)}
          onSave={(data) => {
            if (editing === 'new') onAdd(data);
            else onUpdate(editing.id, rentedIds.has(editing.id) ? { ...data, status: editing.status } : data);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Excluir carrinho?"
          message={`“${deleting.name}” será removido da lista. O histórico do caixa é mantido.`}
          confirmLabel="Excluir"
          danger
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onRemove(deleting.id);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}
