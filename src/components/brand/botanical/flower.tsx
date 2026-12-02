import { cn } from "@/lib/utils/cn";
import { Petal } from "./petal";

type FlowerProps = {
  x: number;
  y: number;
  /** Radius. */
  r: number;
  petals?: number;
  /** The petals' fill. */
  className: string;
  /** Ms to wait before opening, inside a <Bloom>. */
  wait?: number;
};

/** An open flower seen from above. Petal gaps take the tone's ground (--bg). */
export function Flower({
  x,
  y,
  r,
  petals = 8,
  className,
  wait = 0,
}: FlowerProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: petals }, (_, i) => (
        <Petal
          key={i}
          length={r}
          width={(r * 2.4) / petals}
          turn={(i * 360) / petals}
          wait={wait}
          className={cn(className, "stroke-(--bg)")}
        />
      ))}
      <circle r={r * 0.24} className="fill-gold" />
      <circle r={r * 0.1} className="fill-(--bg)" />
    </g>
  );
}
