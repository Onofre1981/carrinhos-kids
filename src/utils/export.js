import { formatDate, formatDuration, formatMoney, formatTime } from './format.js';

export function summarize(history) {
  return {
    count: history.length,
    minutes: history.reduce((s, h) => s + h.minutes, 0),
    total: history.reduce((s, h) => s + h.amount, 0),
  };
}

export function buildSummaryText(history) {
  const { count, minutes, total } = summarize(history);
  const first = history[0] ? formatDate(history[0].startedAt) : formatDate(Date.now());
  const lines = [
    `*Fechamento de caixa - ${first}*`,
    `Alugueis: ${count}`,
    `Tempo locado: ${formatDuration(minutes)}`,
    `*Lucro total: ${formatMoney(total)}*`,
    '',
  ];
  history.forEach((h, i) => {
    lines.push(
      `${i + 1}) ${formatTime(h.startedAt)} | ${h.cartName} | ${h.customer} | ${h.minutes} min | ${formatMoney(h.amount)}`
    );
  });
  return lines.join('\n');
}

const csvCell = (v) => `"${String(v).replace(/"/g, '""')}"`;
const num = (n) => Number(n).toFixed(2).replace('.', ',');

// Separador ";" e BOM para abrir direto no Excel em português.
export function buildCSV(history) {
  const header = ['Data', 'Inicio', 'Fim', 'Carrinho', 'Cliente', 'Tempo (min)', 'Valor (R$)'];
  const rows = history.map((h) => [
    formatDate(h.startedAt),
    formatTime(h.startedAt),
    formatTime(h.endedAt),
    h.cartName,
    h.customer,
    h.minutes,
    num(h.amount),
  ]);
  const { count, minutes, total } = summarize(history);
  rows.push([]);
  rows.push(['TOTAL', '', '', '', `${count} alugueis`, minutes, num(total)]);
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
