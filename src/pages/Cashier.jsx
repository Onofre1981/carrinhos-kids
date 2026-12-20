import { useEffect, useState } from 'react';
import { Clock, Copy, Download, Lock, Receipt } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { buildCSV, buildSummaryText, copyText, downloadFile, summarize } from '../utils/export.js';
import { formatDate, formatDuration, formatMoney, formatTime } from '../utils/format.js';

export default function Cashier({ history, closures, activeCount, onClose }) {
  const [confirming, setConfirming] = useState(false);
  const [toast, setToast] = useState('');
  const { count, minutes, total } = summarize(history);
  const list = [...history].sort((a, b) => b.endedAt - a.endedAt);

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

      <div className="grid grid-cols-2 gap-3">
        <button type="button" className="btn-secondary" onClick={handleCopy} disabled={count === 0}>
          <Copy size={20} /> Copiar
        </button>
        <button type="button" className="btn-secondary" onClick={handleCSV} disabled={count === 0}>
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
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-extrabold">
                    {h.cartName} <span className="font-medium text-slate-500">· {h.customer}</span>
                  </p>
                  <p className="text-sm text-slate-600">
                    {formatDate(h.startedAt)} · {formatTime(h.startedAt)} às {formatTime(h.endedAt)} · {h.minutes} min
                  </p>
                </div>
                <p className="shrink-0 text-lg font-extrabold text-emerald-700">{formatMoney(h.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <button
        type="button"
        className="btn-danger"
        onClick={() => setConfirming(true)}
        disabled={count === 0}
      >
        <Lock size={20} /> Fechar Caixa / Zerar Dia
      </button>

      {closures.length > 0 && (
        <section>
          <h2 className="mb-2 text-base font-bold text-slate-600">Últimos fechamentos</h2>
          <ul className="space-y-1.5">
            {closures.slice(0, 5).map((c) => (
              <li key={c.id} className="flex justify-between rounded-xl bg-slate-200/60 px-3 py-2 text-sm">
                <span className="font-medium text-slate-700">
                  {formatDate(c.closedAt)} {formatTime(c.closedAt)} · {c.count} aluguéis
                </span>
                <span className="font-bold text-slate-900">{formatMoney(c.total)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {confirming && (
        <ConfirmDialog
          title="Fechar o caixa?"
          message={`Isso vai apagar a lista de ${count} aluguéis (${formatMoney(total)}) para começar um novo dia. Exporte antes se precisar.${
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
