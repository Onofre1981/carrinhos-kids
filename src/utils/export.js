import { formatDate, formatDuration, formatMoney, formatTime, round2 } from './format.js';
import { entryPaymentLabel } from './payment.js';

// count = aluguéis concluídos (sem os cancelados); total inclui taxas de cancelamento cobradas.
export function summarize(history) {
  const by = {
    pix: { count: 0, total: 0 },
    cash: { count: 0, total: 0 },
    none: { count: 0, total: 0 },
  };
  history.forEach((h) => {
    if (h.cancelled && !h.amount) return; // cancelado sem cobrança não entra nos totais
    const key = h.payment === 'pix' || h.payment === 'cash' ? h.payment : 'none';
    by[key].count += 1;
    by[key].total += h.amount;
  });
  Object.values(by).forEach((b) => {
    b.total = round2(b.total);
  });
  const done = history.filter((h) => !h.cancelled);
  return {
    count: done.length,
    cancelled: history.length - done.length,
    minutes: done.reduce((s, h) => s + h.minutes, 0),
    total: round2(history.reduce((s, h) => s + h.amount, 0)),
    by,
  };
}

const statusLabel = (h) => (h.cancelled ? 'CANCELADO' : '');

export function buildSummaryText(history) {
  const { count, cancelled, minutes, total, by } = summarize(history);
  const first = history[0] ? formatDate(history[0].startedAt) : formatDate(Date.now());
  const lines = [
    `*Fechamento de caixa - ${first}*`,
    `Alugueis: ${count}`,
  ];
  if (cancelled > 0) lines.push(`Cancelamentos: ${cancelled}`);
  lines.push(
    `Tempo locado: ${formatDuration(minutes)}`,
    `*Lucro total: ${formatMoney(total)}*`,
    '',
    '*Por forma de pagamento*',
    `PIX: ${formatMoney(by.pix.total)} (${by.pix.count})`,
    `Dinheiro: ${formatMoney(by.cash.total)} (${by.cash.count})`
  );
  if (by.none.count > 0) {
    lines.push(`Nao informado: ${formatMoney(by.none.total)} (${by.none.count})`);
  }
  lines.push('');
  history.forEach((h, i) => {
    const tag = h.cancelled ? ` | ${statusLabel(h)}` : '';
    lines.push(
      `${i + 1}) ${formatTime(h.startedAt)} | ${h.cartName} | ${h.customer} | ${h.minutes} min | ${formatMoney(h.amount)} | ${entryPaymentLabel(h)}${tag}`
    );
  });
  return lines.join('\n');
}

const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`;
const num = (n) => Number(n).toFixed(2).replace('.', ',');

// Separador ";" e BOM para abrir direto no Excel em português.
export function buildCSV(history) {
  const header = ['Data', 'Inicio', 'Fim', 'Carrinho', 'Cliente', 'Tempo (min)', 'Valor (R$)', 'Pagamento', 'Situacao'];
  const rows = history.map((h) => [
    formatDate(h.startedAt),
    formatTime(h.startedAt),
    formatTime(h.endedAt),
    h.cartName,
    h.customer,
    h.minutes,
    num(h.amount),
    entryPaymentLabel(h),
    h.cancelled ? 'Cancelado' : 'Finalizado',
  ]);
  const { count, cancelled, minutes, total, by } = summarize(history);
  rows.push([]);
  rows.push(['TOTAL', '', '', '', `${count} alugueis`, minutes, num(total), '', `${cancelled} cancelamentos`]);
  rows.push(['PIX', '', '', '', `${by.pix.count} recebimentos`, '', num(by.pix.total), 'PIX', '']);
  rows.push(['DINHEIRO', '', '', '', `${by.cash.count} recebimentos`, '', num(by.cash.total), 'Dinheiro', '']);
  if (by.none.count > 0) {
    rows.push(['NAO INFORMADO', '', '', '', `${by.none.count} recebimentos`, '', num(by.none.total), '', '']);
  }
  return '\uFEFF' + [header, ...rows].map((r) => r.map(csvCell).join(';')).join('\r\n');
}

export function downloadFile(filename, content, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* cai no fallback */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}
