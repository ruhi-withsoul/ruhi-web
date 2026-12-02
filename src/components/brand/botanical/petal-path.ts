/** A pointed petal of the given length and half-width, standing on 0,0. */
export function petalPath(l: number, w: number): string {
  return `M0 0C${-w * 1.25} ${-l * 0.3} ${-w} ${-l * 0.72} 0 ${-l}C${w} ${-l * 0.72} ${w * 1.25} ${-l * 0.3} 0 0Z`;
}
