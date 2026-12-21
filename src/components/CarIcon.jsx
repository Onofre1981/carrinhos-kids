// Silhueta de carro esportivo (estilo cunha), desenhada em SVG próprio.
// `bg` é a cor do fundo atrás do ícone, usada nos recortes (janela, rodas).
export default function CarIcon({ size = 28, className = '', bg = '#2563eb' }) {
  return (
    <svg
      width={size * 2.5}
      height={size}
      viewBox="0 0 120 48"
      className={className}
      role="img"
      aria-label="Carro esportivo"
    >
      <path
        d="M3 35 L6 30 L46 24 L68 12 L84 11 L106 22 L116 26 L117 35 L113 38 L3 38 Z"
        fill="currentColor"
      />
      <path d="M52 23 L68 14 L83 14 L93 22 Z" fill={bg} />
      <path d="M86 27 L106 29" stroke={bg} strokeWidth="1.6" strokeLinecap="round" />
      {[28, 94].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="36" r="11.5" fill={bg} />
          <circle cx={cx} cy="36" r="9" fill="currentColor" />
          <circle cx={cx} cy="36" r="3.6" fill={bg} />
        </g>
      ))}
    </svg>
  );
}
