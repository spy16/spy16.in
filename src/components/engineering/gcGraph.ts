export type Color = "white" | "grey" | "black" | "freed";
export type Node = { id: string; x: number; y: number; root?: boolean };

const R = 17;
const FILL: Record<Color, string> = { white: "#f2f4ff", grey: "#8b93b8", black: "#0b0e1c", freed: "transparent" };
const INK: Record<Color, string> = { white: "#0b0e1c", grey: "#0b0e1c", black: "#e8ecff", freed: "#8b93b8" };

export function drawGraph(
  nodes: Node[],
  edges: [string, string][],
  colors: Record<string, Color>,
  focus: string[] = [],
  hot: [string, string][] = [],
): string {
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const isHot = (a: string, b: string) => hot.some(([x, y]) => x === a && y === b);
  const lines = edges.map(([a, b]) => {
    const p = at[a], q = at[b];
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
    const ra = p.root ? 27 : R, rb = R + 4;
    const bend = edges.some(([x, y]) => x === b && y === a) ? 10 : 0;
    const mx = (p.x + q.x) / 2 - (dy / d) * bend, my = (p.y + q.y) / 2 + (dx / d) * bend;
    const sx = p.x + (dx / d) * ra, sy = p.y + (dy / d) * ra, ex = q.x - (dx / d) * rb, ey = q.y - (dy / d) * rb;
    const cls = isHot(a, b) ? "gc-e hot" : "gc-e";
    return `<path class="${cls}" d="M${sx},${sy} Q${mx},${my} ${ex},${ey}" marker-end="url(#gc-arrow${isHot(a, b) ? "-hot" : ""})"/>`;
  });
  const circles = nodes.map((n) => {
    if (n.root) return `<g><rect class="gc-root" x="${n.x - 26}" y="${n.y - 13}" width="52" height="26" rx="5"/><text x="${n.x}" y="${n.y + 4}" class="gc-rt">${n.id}</text></g>`;
    const c = colors[n.id] ?? "white";
    const ring = focus.includes(n.id) ? ` stroke="#78a8ff" stroke-width="3"` : ` stroke="#8b93b8" stroke-width="1.2"${c === "freed" ? ` stroke-dasharray="3 3"` : ""}`;
    return `<g><circle cx="${n.x}" cy="${n.y}" r="${R}" fill="${FILL[c]}"${ring}/><text x="${n.x}" y="${n.y + 5}" fill="${INK[c]}" class="gc-t">${c === "freed" ? "×" : n.id}</text></g>`;
  });
  return `<defs>
    <marker id="gc-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#8b93b8"/></marker>
    <marker id="gc-arrow-hot" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#ffb45c"/></marker>
  </defs>${lines.join("")}${circles.join("")}`;
}

