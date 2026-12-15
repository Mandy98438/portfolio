import { board, H, J1, U1, U2, W } from "@/lib/board";

const box = (b: { x: number; y: number; w: number; h: number }) => ({ x: b.x, y: b.y, width: b.w, height: b.h });

export function BoardArt() {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="board-svg absolute inset-0 size-full" aria-hidden>
      <path className="edge-cuts" d={board.outline} />
      <path className="deco-body" d={board.body} />
      <path d={board.lines} />
      {board.traces.map((t, i) => (
        <path key={i} d={t.d} pathLength={1} className={`net ${t.nets.map((n) => `net-${n}`).join(" ")}`} />
      ))}
      <path className="pulse pulse-idle" pathLength={100} d={board.traces[3].d} />
      {board.traces.map((t, i) => (
        <path key={i} d={t.d} pathLength={100} className={`pulse ${t.nets.map((n) => `pulse-${n}`).join(" ")}`} />
      ))}
      <path className="via" d={board.vias} />
      <path className="inline" d={board.inline} />
      <path className="dots" d={board.dots} />
      {board.marks.map((m) => <text key={m.t} x={m.x} y={m.y} className="mark">{m.t}</text>)}
      {board.silk.map((m) => <text key={m.t} x={m.x} y={m.y} className="silk">{m.t}</text>)}
      <path className="pin" d={board.pins.u1 + board.pins.u2 + board.pins.j1} />
      <rect className="part part-u1" {...box(U1)} />
      <rect className="part part-u1" x={U1.x + 22} y={U1.y + 22} width={U1.w - 44} height={U1.h - 44} strokeWidth={1} />
      <rect className="part part-u2" {...box(U2)} />
      <rect className="part part-u2" x={U2.x + 18} y={U2.y + 18} width={U2.w - 36} height={U2.h - 36} />
      <rect className="part part-j1" {...box(J1)} />
      <circle className="pin" cx={U1.x + 40} cy={U1.y + 40} r={6} />
      <circle className="pin" cx={U2.x + 34} cy={U2.y + 34} r={5} />
    </svg>
  );
}

/** The same board at about 5% strength, behind inner pages. */
export function BoardTexture() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-35 [[data-layer=silk]_&]:opacity-[0.16]">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="board-svg size-full">
        <path d={board.lines + board.body + board.traces.map((t) => t.d).join("")} />
      </svg>
    </div>
  );
}
