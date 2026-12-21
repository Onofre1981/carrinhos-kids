import { useEffect, useState } from 'react';
import { Ban, Clock, Copy, Download, Lock, Receipt, Trash2 } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import PaymentIcon from '../components/PaymentIcon.jsx';
import { buildCSV, buildSummaryText, copyText, downloadFile, summarize } from '../utils/export.js';
import { formatDate, formatDuration, formatMoney, formatTime } from '../utils/format.js';
import { entryPaymentLabel } from '../utils/payment.js';

const TILE = {
  pix: 'border-teal-500 bg-teal-50 text-teal-800',
  cash: 'border-emerald-500 bg-emerald-50 text-emerald-800',
  none: 'border-slate-300 bg-slate-100 text-slate-700',
};

export default function Cashier({ history, closures, activeCount, onClose, onDeleteClosure }) {
  const [confirming, setConfirming] = useState(false);
  const [deletingClosure, setDeletingClosure] = useState(null);
  const [toast, setToast] = useState('');
  const { count, cancelled, minutes, total, by } = summarize(history);
  const empty = history.length === 0;
  const list = [...history].sort((a, b) => b.endedAt - a.endedAt);

  const tiles = [
    { key: 'pix', label: 'PIX', ...by.pix },
    { key: 'cash', label: 'Dinheiro', ...by.cash },
  ];
  if (by.none.count > 0) tiles.push({ key: 'none', label: 'Não informado', ...by.none });

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(id);
  }, [toast]);

  async function handleCopy() {
    const ok = await copyText(buildSummaryText(history));
    setToast(ok ? 'Resumo copiado! Cole no WhatsApp.' : 'Não foi possível copiar.');
  }

  function handleCSV() {
    const stamp = new Date().toISOString().slice(0, 10);
    downloadFile(`caixa-${stamp}.csv`, buildCSV(history));
    setToast('Arquivo CSV gerado.');
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-blue-600 p-5 text-white shadow-md">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-100">Lucro total do dia</p>
        <p className="text-5xl font-black tabular-nums">{formatMoney(total)}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/15 p-3">
            <p className="flex items-center gap-1 text-xs font-semibold text-blue-100">
              <Receipt size={14} /> Aluguéis
            </p>
            <p className="text-2xl font-extrabold">{count}</p>
          </div>
          <div className="rounded-2xl bg-white/15 p-3">
            <p className="flex items-center gap-1 text-xs font-semibold text-blue-100">
              <Clock size={14} /> Tempo locado
            </p>
            <p className="text-2xl font-extrabold">{formatDuration(minutes)}</p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-extrabold">Total por forma de pagamento</h2>
        <div className={`grid gap-3 ${tiles.length > 2 ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {tiles.map((t) => (
            <div key={t.key} className={`rounded-2xl border-2 p-3 ${TILE[t.key]}`}>
              <p className="flex items-center gap-2 text-sm font-extrabold uppercase">
                <PaymentIcon method={t.key} size={22} /> {t.label}
              </p>
              <p className="mt-1 text-2xl font-black tabular-nums">{formatMoney(t.total)}</p>
              <p className="text-xs font-semibold opacity-80">
                {t.count} {t.count === 1 ? 'recebimento' : 'recebimentos'}
              </p>
            </div>
          ))}
        </div>
      </section>

      {cancelled > 0 && (
        <p className="flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          <Ban size={18} /> {cancelled} {cancelled === 1 ? 'aluguel cancelado' : 'aluguéis cancelados'} hoje
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="btn-secondary" onClick={handleCopy} disabled={empty}>
          <Copy size={20} /> Copiar
        </button>
        <button type="button" className="btn-secondary" onClick={handleCSV} disabled={empty}>
          <Download size={20} /> CSV
        </button>
      </div>

      <section>
        <h2 className="mb-2 text-lg font-extrabold">Aluguéis finalizados</h2>
        {list.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-300 p-6 text-center font-medium text-slate-500">
            Nenhum aluguel finalizado ainda.
          </p>
        ) : (
          <ul className="space-y-2">
            {list.map((h) => (
              <li key={h.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                    h.cancelled && !h.amount
                      ? 'border-red-300 bg-red-50 text-red-600'
                      : TILE[h.payment === 'pix' || h.payment === 'cash' ? h.payment : 'none']
                  }`}
                  title={entryPaymentLabel(h)}
                >
                  {h.cancelled && !h.amount ? <Ban size={20} /> : <PaymentIcon method={h.payment} size={20} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-extrabold">
                    {h.cartName} <span className="font-medium text-slate-500">· {h.customer}</span>
                  </p>
                  <p className="text-sm text-slate-600">
                    {formatDate(h.startedAt)} · {formatTime(h.startedAt)} às {formatTime(h.endedAt)}
                    {h.cancelled ? '' : ` · ${h.minutes} min`} · {entryPaymentLabel(h)}
                    {h.cancelled && (
                      <span className="ml-1 rounded-full bg-red-100 px-2 py-0.5 text-xs font-extrabold text-red-700">
                        CANCELADO
                      </span>
                    )}
                  </p>
                </div>
                <p
                  className={`shrink-0 text-lg font-extrabold ${
                    h.cancelled && !h.amount ? 'text-slate-400' : 'text-emerald-700'
                  }`}
                >
                  {formatMoney(h.amount)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className="btn-danger"
        onClick={() => setConfirming(true)}
        disabled={empty}
      >
        <Lock size={20} /> Fechar Caixa / Zerar Dia
      </button>

      {closures.length > 0 && (
        <section>
          <h2 className="mb-2 text-base font-bold text-slate-600">Fechamentos anteriores</h2>
          <ul className="space-y-2">
            {closures.map((c) => (
              <li key={c.id} className="flex items-center gap-2 rounded-2xl bg-slate-200/70 p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-800">
                    {formatDate(c.closedAt)} {formatTime(c.closedAt)} · {c.count} aluguéis
                  </p>
                  {c.pix !== undefined && (
                    <p className="text-xs font-medium text-slate-600">
                      PIX {formatMoney(c.pix)} · Dinheiro {formatMoney(c.cash)}
                    </p>
                  )}
                </div>
                <span className="shrink-0 text-base font-extrabold text-slate-900">{formatMoney(c.total)}</span>
                <button
                  type="button"
                  onClick={() => setDeletingClosure(c)}
                  aria-label={`Excluir fechamento de ${formatDate(c.closedAt)}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-red-600 active:scale-95"
                >
                  <Trash2 size={20} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {confirming && (
        <ConfirmDialog
          title="Fechar o caixa?"
          message={`Isso vai apagar a lista de ${history.length} registros (${formatMoney(total)}) para começar um novo dia. Exporte antes se precisar.${
            activeCount > 0
              ? ` Atenção: ${activeCount} carrinho(s) ainda alugado(s) não entram neste fechamento.`
              : ''
          }`}
          confirmLabel="Fechar caixa"
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            onClose();
            setConfirming(false);
            setToast('Caixa fechado. Bom descanso!');
          }}
        />
      )}

      {deletingClosure && (
        <ConfirmDialog
          title="Excluir fechamento?"
          message={`O registro do fechamento de ${formatDate(deletingClosure.closedAt)} às ${formatTime(
            deletingClosure.closedAt
          )} (${formatMoney(deletingClosure.total)}) será apagado de vez. Essa ação não pode ser desfeita.`}
          confirmLabel="Excluir"
          danger
          onCancel={() => setDeletingClosure(null)}
          onConfirm={() => {
            onDeleteClosure(deletingClosure.id);
            setDeletingClosure(null);
            setToast('Fechamento excluído.');
          }}
        />
      )}

      {toast && (
        <div
          className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-2xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white shadow-xl"
          role="status"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
