import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import Modal from './Modal.jsx';
import { parseMoney, toMoneyInput } from '../utils/format.js';
import { playAlarm, unlockAudio, vibrate } from '../utils/sound.js';

export default function SettingsModal({ pricePer10, onSave, onClose }) {
  const [price, setPrice] = useState(toMoneyInput(pricePer10));
  const value = parseMoney(price);

  return (
    <Modal title="Configurações" onClose={onClose}>
      <div className="space-y-5">
        <div>
          <label className="label" htmlFor="price">
            Valor padrão por bloco de 10 minutos (R$)
          </label>
          <input
            id="price"
            className="input text-2xl font-extrabold"
            inputMode="decimal"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <p className="mt-1 text-sm text-slate-500">
            Usado para preencher o valor ao alugar e no botão “+10 min”.
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            unlockAudio();
            playAlarm();
            vibrate();
          }}
        >
          <Volume2 size={20} /> Testar som e vibração
        </button>

        <button
          type="button"
          className="btn-primary"
          disabled={value <= 0}
          onClick={() => {
            onSave(value);
            onClose();
          }}
        >
          Salvar
        </button>

        <p className="text-center text-xs text-slate-500">
          Os dados ficam salvos somente neste aparelho (localStorage).
        </p>
      </div>
    </Modal>
  );
}
