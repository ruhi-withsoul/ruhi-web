type ChocolateProps = { x: number; y: number; turn: number };

/** A square chocolate with a drizzle, centred on (x, y). */
export function Chocolate({ x, y, turn }: ChocolateProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect
        x={-17}
        y={-17}
        width={34}
        height={34}
        rx={7}
        strokeWidth={1.5}
        className="fill-plum stroke-gold"
      />
      <path
        d="M-10 -8L10 -3M-10 -1L10 4M-10 6L10 11"
        strokeWidth={2}
        strokeLinecap="round"
        className="stroke-gold"
      />
    </g>
  );
}
