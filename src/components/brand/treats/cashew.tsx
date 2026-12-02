type CashewProps = { x: number; y: number; turn: number; scale?: number };

/** A cashew, centred on (x, y). */
export function Cashew({ x, y, turn, scale = 1 }: CashewProps) {
  return (
    <path
      d="M-20 -8C-22 -22 -4 -26 2 -16C6 -9 12 -8 18 -12C26 -14 30 -2 22 8C10 22 -18 16 -20 -8Z"
      transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}
      strokeWidth={1.5}
      className="fill-cream stroke-gold"
    />
  );
}
