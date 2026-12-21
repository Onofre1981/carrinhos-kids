export const PAYMENTS = {
  pix: { id: 'pix', label: 'PIX' },
  cash: { id: 'cash', label: 'Dinheiro' },
};

export const PAYMENT_IDS = ['pix', 'cash'];

// Registros antigos (sem forma de pagamento) aparecem como "Não informado".
export const paymentLabel = (id) => PAYMENTS[id]?.label ?? 'Não informado';

// Cores dos botões de escolha (PIX / Dinheiro), usadas em vários modais.
export const PAYMENT_BUTTON_COLORS = {
  pix: {
    idle: 'border-teal-600 bg-teal-50 text-teal-800',
    active: 'border-teal-700 bg-teal-600 text-white ring-4 ring-teal-200',
  },
  cash: {
    idle: 'border-emerald-600 bg-emerald-50 text-emerald-800',
    active: 'border-emerald-700 bg-emerald-600 text-white ring-4 ring-emerald-200',
  },
};

// Texto da forma de pagamento de um lançamento do histórico.
export const entryPaymentLabel = (h) =>
  h.cancelled && !h.amount ? 'Sem cobrança' : paymentLabel(h.payment);
