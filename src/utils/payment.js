export const PAYMENTS = {
  pix: { id: 'pix', label: 'PIX' },
  cash: { id: 'cash', label: 'Dinheiro' },
};

export const PAYMENT_IDS = ['pix', 'cash'];

// Registros antigos (sem forma de pagamento) aparecem como "Não informado".
export const paymentLabel = (id) => PAYMENTS[id]?.label ?? 'Não informado';
