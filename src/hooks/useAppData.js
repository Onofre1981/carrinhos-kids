import { useCallback } from 'react';
import useLocalStorage from './useLocalStorage.js';
import { round2, uid } from '../utils/format.js';
import { summarize } from '../utils/export.js';

// Estruturas salvas no localStorage:
// carts:    { id, name, status: 'available' | 'maintenance' }   ("Alugado" é derivado dos aluguéis ativos)
// rentals:  { id, cartId, cartName, customer, startedAt, endsAt, minutes, amount, ack }
// history:  { id, cartId, cartName, customer, startedAt, endedAt, minutes, amount, payment: 'pix' | 'cash', cancelled? }
//            (aluguel cancelado: cancelled: true, minutes: 0, amount = valor cobrado, 0 se não cobrou)
// closures: { id, closedAt, count, minutes, total, pix, cash }
// settings: { pricePer10 }
export default function useAppData() {
  const [carts, setCarts] = useLocalStorage('carrinhos:carts', []);
  const [rentals, setRentals] = useLocalStorage('carrinhos:rentals', []);
  const [history, setHistory] = useLocalStorage('carrinhos:history', []);
  const [closures, setClosures] = useLocalStorage('carrinhos:closures', []);
  const [settings, setSettings] = useLocalStorage('carrinhos:settings', { pricePer10: 15 });

  const pricePer10 = Number(settings?.pricePer10 ?? 15);

  const addCart = useCallback(
    ({ name, status }) =>
      setCarts((list) => [...list, { id: uid(), name: name.trim(), status }]),
    [setCarts]
  );

  const updateCart = useCallback(
    (id, { name, status }) =>
      setCarts((list) => list.map((c) => (c.id === id ? { ...c, name: name.trim(), status } : c))),
    [setCarts]
  );

  const removeCart = useCallback(
    (id) => setCarts((list) => list.filter((c) => c.id !== id)),
    [setCarts]
  );

  const startRental = useCallback(
    (cart, { customer, minutes, amount }) => {
      const startedAt = Date.now();
      setRentals((list) => [
        ...list,
        {
          id: uid(),
          cartId: cart.id,
          cartName: cart.name,
          customer: customer.trim() || 'Sem nome',
          startedAt,
          endsAt: startedAt + minutes * 60 * 1000,
          minutes,
          amount: round2(amount),
          ack: false,
        },
      ]);
    },
    [setRentals]
  );

  // +10 min: soma tempo e valor. Se já estourou, conta a partir de agora.
  const extendRental = useCallback(
    (id) =>
      setRentals((list) =>
        list.map((r) =>
          r.id === id
            ? {
                ...r,
                endsAt: Math.max(r.endsAt, Date.now()) + 10 * 60 * 1000,
                minutes: r.minutes + 10,
                amount: round2(r.amount + pricePer10),
                ack: false,
              }
            : r
        )
      ),
    [setRentals, pricePer10]
  );

  const ackRental = useCallback(
    (id) => setRentals((list) => list.map((r) => (r.id === id ? { ...r, ack: true } : r))),
    [setRentals]
  );

  const finishRental = useCallback(
    (id, payment) => {
      const r = rentals.find((x) => x.id === id);
      if (!r) return;
      setHistory((h) => [
        ...h,
        {
          id: r.id,
          cartId: r.cartId,
          cartName: r.cartName,
          customer: r.customer,
          startedAt: r.startedAt,
          endedAt: Date.now(),
          minutes: r.minutes,
          amount: r.amount,
          payment,
        },
      ]);
      setRentals((list) => list.filter((x) => x.id !== id));
    },
    [rentals, setHistory, setRentals]
  );

  // Cancelamento: devolve o carrinho e registra no caixa (com valor, se for cobrado).
  const cancelRental = useCallback(
    (id, { charge, amount, payment }) => {
      const r = rentals.find((x) => x.id === id);
      if (!r) return;
      setHistory((h) => [
        ...h,
        {
          id: r.id,
          cartId: r.cartId,
          cartName: r.cartName,
          customer: r.customer,
          startedAt: r.startedAt,
          endedAt: Date.now(),
          minutes: 0,
          amount: charge ? round2(amount) : 0,
          payment: charge ? payment : undefined,
          cancelled: true,
        },
      ]);
      setRentals((list) => list.filter((x) => x.id !== id));
    },
    [rentals, setHistory, setRentals]
  );

  const closeCashier = useCallback(() => {
    const { count, minutes, total, by } = summarize(history);
    if (count > 0) {
      setClosures((c) =>
        [
          { id: uid(), closedAt: Date.now(), count, minutes, total, pix: by.pix.total, cash: by.cash.total },
          ...c,
        ].slice(0, 60)
      );
    }
    setHistory([]);
  }, [history, setClosures, setHistory]);

  const deleteClosure = useCallback(
    (id) => setClosures((c) => c.filter((x) => x.id !== id)),
    [setClosures]
  );

  const savePrice = useCallback(
    (value) => setSettings((s) => ({ ...s, pricePer10: round2(value) })),
    [setSettings]
  );

  return {
    carts,
    rentals,
    history,
    closures,
    pricePer10,
    addCart,
    updateCart,
    removeCart,
    startRental,
    extendRental,
    ackRental,
    finishRental,
    cancelRental,
    closeCashier,
    deleteClosure,
    savePrice,
  };
}
