export type Point = { server: string; pos: number };
export type Key = { name: string; pos: number; moved?: boolean };

export const COLORS: Record<string, string> = { A: "#78a8ff", B: "#ffb45c", C: "#6fd39a", D: "#e58cff" };
export const SPACE = 100;

const CX = 160, CY = 150, R = 112;

export function owner(points: Point[], pos: number): Point {
  const sorted = [...points].sort((a, b) => a.pos - b.pos);
  return sorted.find((p) => p.pos > pos) ?? sorted[0];
}

export function shares(points: Point[]): Record<string, number> {
  const sorted = [...points].sort((a, b) => a.pos - b.pos);
  const out: Record<string, number> = {};
  sorted.forEach((p, i) => {
    const prev = i === 0 ? sorted[sorted.length - 1].pos - SPACE : sorted[i - 1].pos;
    out[p.server] = (out[p.server] ?? 0) + (p.pos - prev);
  });
  return out;
}

const xy = (pos: number, r: number): [number, number] => {
  const a = (pos / SPACE) * 2 * Math.PI - Math.PI / 2;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
};

function arc(from: number, to: number, color: string): string {
  const [x1, y1] = xy(from, R), [x2, y2] = xy(to, R);
  const large = to - from > SPACE / 2 ? 1 : 0;
  return `<path d="M${x1},${y1} A${R},${R} 0 ${large} 1 ${x2},${y2}" fill="none" stroke="${color}" stroke-width="9" stroke-opacity="0.55"/>`;
}

export function drawRing(points: Point[], keys: Key[] = [], ghost: Point[] = []): string {
  const sorted = [...points].sort((a, b) => a.pos - b.pos);
  const arcs = sorted.map((p, i) => {
    const prev = i === 0 ? sorted[sorted.length - 1].pos - SPACE : sorted[i - 1].pos;
    return prev < 0 ? arc(prev + SPACE, SPACE - 0.001, COLORS[p.server]) + arc(0, p.pos, COLORS[p.server]) : arc(prev, p.pos, COLORS[p.server]);
  });
  const ticks = [0, 25, 50, 75].map((t) => {
    const [x, y] = xy(t, R + 22);
    return `<text x="${x}" y="${y + 4}" class="hr-tick">${t}</text>`;
  });
  const gone = ghost.map((p) => {
    const [x, y] = xy(p.pos, R);
    return `<circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#8b93b8" stroke-dasharray="3 3"/>`;
  });
  const srv = sorted.map((p) => {
    const [x, y] = xy(p.pos, R);
    return `<circle cx="${x}" cy="${y}" r="10" fill="${COLORS[p.server]}" stroke="#0b0e1c" stroke-width="2"/><text x="${x}" y="${y + 4}" class="hr-s">${p.server}</text>`;
  });
  const ks = keys.map((k) => {
    const o = owner(points, k.pos).server;
    const [x, y] = xy(k.pos, R - 30);
    const [lx, ly] = xy(k.pos, R - 50);
    const ring = k.moved ? ` stroke="#f2f4ff" stroke-width="2.5"` : "";
    return `<circle cx="${x}" cy="${y}" r="6" fill="${COLORS[o]}"${ring}/><text x="${lx}" y="${ly + 4}" class="hr-k">${k.name}</text>`;
  });
  return `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#8b93b8" stroke-opacity="0.35" stroke-width="9"/>${arcs.join("")}${ticks.join("")}${gone.join("")}${ks.join("")}${srv.join("")}`;
}
