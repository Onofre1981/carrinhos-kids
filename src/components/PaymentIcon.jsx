import { Banknote, HelpCircle } from 'lucide-react';

// Ícone estilizado do PIX (losango com setas cruzadas).
export function PixIcon({ size = 24, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.6 21.4 12 12 21.4 2.6 12Z" />
      <path d="M7.6 8.2 10.6 11.2a2.1 2.1 0 0 0 2.8 0L16.4 8.2" />
      <path d="M7.6 15.8 10.6 12.8a2.1 2.1 0 0 1 2.8 0L16.4 15.8" />
    </svg>
  );
}

export default function PaymentIcon({ method, size = 24, className = '' }) {
  if (method === 'pix') return <PixIcon size={size} className={className} />;
  if (method === 'cash') return <Banknote size={size} className={className} />;
  return <HelpCircle size={size} className={className} />;
}
