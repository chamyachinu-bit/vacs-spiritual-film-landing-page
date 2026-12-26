// Eight-petal lotus outline, traced from the public-domain (CC0) "Lotus Shaped Outline Frame":
// https://freesvg.org/lotus-shaped-outline-frame. Half a petal, tip to valley, as [degrees, radius].
const half: [number, number][] = [[0, 1.0], [0.9, 0.957], [2.2, 0.912], [4, 0.878], [6.5, 0.85], [9.5, 0.823], [13, 0.776], [17, 0.708], [22.5, 0.609]];
/** Radius that is always inside the outline, as a share of the full radius. */
export const lotusHeart = 0.609;
/** Smooth outline as an SVG path. turn is in petals: .5 puts a petal behind each gap. */
export function lotusPath(cx: number, cy: number, radius: number, turn = 0, digits = 1) {
 const at = ([deg, r]: [number, number]) => { const a = (deg + turn * 45 - 90) * Math.PI / 180; return [cx + radius * r * Math.cos(a), cy + radius * r * Math.sin(a)]; };
 let d = '';
 for (let petal = 0; petal < 8; petal++) {
  const base = petal * 45, down = half.map(([a, r]) => at([base + a, r])), up = half.map(([a, r]) => at([base + 45 - a, r])).reverse();
  if (!petal) d = `M${down[0].map(n => n.toFixed(digits)).join(' ')}`;
  for (const p of [down, up]) for (let i = 0; i < p.length - 1; i++) {
   const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
   d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n => n.toFixed(digits)).join(' ');
  }
 }
 return d + 'Z';
}
