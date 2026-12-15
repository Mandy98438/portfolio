export type Pt = [number, number];

/** Join points with straight lines, cutting every corner at 45 degrees. */
export function chamfer(points: Pt[], size = 14): string {
  const pts = points.filter((p, i) => i === 0 || p[0] !== points[i - 1][0] || p[1] !== points[i - 1][1]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const lenIn = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const lenOut = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const s = Math.min(size, lenIn / 2, lenOut / 2);
    const at = (q: Pt, len: number): Pt => [c[0] + ((q[0] - c[0]) / len) * s, c[1] + ((q[1] - c[1]) / len) * s];
    const [a, b] = [at(p, lenIn), at(n, lenOut)];
    d += `L${a[0]} ${a[1]}L${b[0]} ${b[1]}`;
  }
  const end = pts[pts.length - 1];
  return `${d}L${end[0]} ${end[1]}`;
}

export const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
export const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
