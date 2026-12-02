/**
 * The pointed (mehrab) arch as an SVG path, sized to a box: straight sides
 * up to a springline at 36% of the height, then two curves meeting at a
 * point. The curve only reads as a mehrab at 3:4 or 4:5.
 * Shared by <ArchFrame> (as a 0–1 clip path) and the share images.
 */
export function archPath(width: number, height: number): string {
  const x = (f: number) => +(f * width).toFixed(3);
  const y = (f: number) => +(f * height).toFixed(3);
  return (
    `M0 ${y(1)}V${y(0.36)}` +
    `C0 ${y(0.17)} ${x(0.26)} ${y(0.07)} ${x(0.5)} 0` +
    `C${x(0.74)} ${y(0.07)} ${x(1)} ${y(0.17)} ${x(1)} ${y(0.36)}` +
    `V${y(1)}Z`
  );
}
