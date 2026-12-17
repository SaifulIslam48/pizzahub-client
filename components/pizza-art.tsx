export function PizzaArt({ color = "#9E1B1B" }: { color?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="56" fill="#F2B134" />
      <circle cx="60" cy="60" r="48" fill="#FDE7B5" />
      <g fill={color}>
        <circle cx="45" cy="45" r="7" />
        <circle cx="72" cy="52" r="6" />
        <circle cx="55" cy="78" r="8" />
        <circle cx="82" cy="82" r="5" />
      </g>
    </svg>
  );
}

export function PizzaLogo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 3 L37 35 Q20 40 3 35 Z" fill="#F2B134" stroke="#9E1B1B" strokeWidth="2" />
      <circle cx="18" cy="20" r="3" fill="#9E1B1B" />
      <circle cx="24" cy="29" r="2.4" fill="#9E1B1B" />
    </svg>
  );
}
