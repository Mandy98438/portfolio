import { chamfer } from "@/lib/pcb";
import type { Diagram, Project } from "@/lib/types";

const N = { w: 146, h: 52, gapX: 52, rowH: 42 };

export function BlockDiagram({ diagram, title }: { diagram: Diagram; title: string }) {
  const cols = Math.max(...diagram.nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...diagram.nodes.map((n) => n.row)) + 1;
  const width = cols * (N.w + N.gapX) - N.gapX + 4;
  const height = (rows - 1) * N.rowH + N.h + 4;
  const at = (id: string) => {
    const n = diagram.nodes.find((d) => d.id === id)!;
    return { x: 2 + n.col * (N.w + N.gapX), y: 2 + n.row * N.rowH };
  };
  const name = (id: string) => diagram.nodes.find((d) => d.id === id)!.label;
  return (
    <div className="overflow-x-auto py-1" tabIndex={0} role="region" aria-label="Block diagram">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Block diagram of ${title}: ${diagram.links.map(([a, b]) => `${name(a)} to ${name(b)}`).join(", ")}`}
        style={{ width, minWidth: width * 0.82, maxWidth: "100%" }}
        fill="none"
      >
        {diagram.links.map(([a, b]) => {
          const [p, q] = [at(a), at(b)];
          const [x1, y1, x2, y2] = [p.x + N.w, p.y + N.h / 2, q.x, q.y + N.h / 2];
          const mid = (x1 + x2) / 2;
          return (
            <g key={a + b}>
              <path d={chamfer([[x1, y1], [mid, y1], [mid, y2], [x2, y2]], 12)} stroke="var(--part)" strokeWidth="1.5" />
              <path d={`M${x2 - 8} ${y2 - 5}L${x2 - 1} ${y2}L${x2 - 8} ${y2 + 5}z`} fill="var(--part)" />
            </g>
          );
        })}
        {diagram.nodes.map((n) => {
          const { x, y } = at(n.id);
          return (
            <g key={n.id} textAnchor="middle" fill="var(--text)">
              <rect x={x} y={y} width={N.w} height={N.h} fill="var(--part-fill)" stroke="var(--part)" strokeWidth={n.main ? 2.5 : 1.2} />
              <text x={x + N.w / 2} y={y + (n.sub ? 23 : 31)} fontSize="13.5" fontWeight="600">{n.label}</text>
              {n.sub && <text x={x + N.w / 2} y={y + 40} fontSize="11.5" fill="var(--muted)" fontFamily="var(--font-mono)">{n.sub}</text>}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Header drawing: the project as a package, its pins named from the pinout, with traces fanning out. */
export function Package({ project }: { project: Project }) {
  const names = (project.pinout?.map((p) => p.name) ?? []).slice(0, 8);
  const perSide = Math.max(3, Math.ceil(names.length / 2));
  const pitch = 34;
  const body = { x: 145, w: 190, y: 45, h: perSide * pitch + 26 };
  const H = body.h + 90;
  const pins = Array.from({ length: perSide * 2 }, (_, i) => {
    const left = i < perSide;
    const row = left ? i : i - perSide;
    const y = body.y + 30 + row * pitch;
    const spread = (row - (perSide - 1) / 2) * 16;
    const end = left ? 26 + ((row * 37) % 50) : 454 - ((row * 31) % 50);
    const edge = left ? body.x - 18 : body.x + body.w + 18;
    const bend = left ? edge - 24 - Math.abs(spread) * 0.4 : edge + 24 + Math.abs(spread) * 0.4;
    return { i, left, y, end, name: names[i], edge, d: chamfer([[edge, y], [bend, y], [bend, y + spread], [end, y + spread]], 12), ey: y + spread };
  });
  return (
    <div className="stage-pkg">
      <svg viewBox={`0 0 480 ${H}`} className="w-full" fill="none" aria-hidden>
        {pins.map((p) => (
          <g key={p.i}>
            <path d={p.d} stroke="var(--net)" strokeWidth={p.i % 2 ? 1.4 : 2.4} className="pkg-trace" />
            <path d={p.d} pathLength={100} className="pulse pkg-pulse" />
            <circle cx={p.end} cy={p.ey} r="5" stroke="var(--part)" strokeWidth="1.5" fill={p.i % 2 ? "var(--bg)" : "var(--part)"} />
            <rect x={p.left ? body.x - 18 : body.x + body.w} y={p.y - 6} width="18" height="12" fill="var(--part)" />
          </g>
        ))}
        <rect x={body.x} y={body.y} width={body.w} height={body.h} fill="var(--part-fill)" stroke="var(--part)" strokeWidth="3" />
        <path d={`M${body.x + body.w / 2 - 12} ${body.y + 1}a12 12 0 0 0 24 0`} stroke="var(--part)" strokeWidth="2" />
        {pins.map((p) => p.name && (
          <text key={p.i} x={p.left ? body.x + 10 : body.x + body.w - 10} y={p.y + 4} textAnchor={p.left ? "start" : "end"} fontSize="11" fill="var(--muted)" fontFamily="var(--font-mono)">{p.name}</text>
        ))}
        <text x={body.x + body.w / 2} y={body.y + body.h / 2 + 8} textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--text)" fontFamily="var(--font-mono)">{project.designator}</text>
      </svg>
    </div>
  );
}
