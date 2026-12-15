"use client";
import Link from "next/link";
import { type CSSProperties, useState } from "react";
import { CLUSTERS, type Cluster, type Project } from "@/lib/types";
import { Icon } from "./Icon";
import { StatusTag } from "./Status";

type Item = { href: string } & Pick<Project, "designator" | "title" | "oneLiner" | "cluster" | "alsoIn" | "status" | "stack" | "icon">;
type Filter = Cluster | "all";
const inCluster = (p: Item, f: Filter) => f === "all" || p.cluster === f || p.alsoIn.includes(f);

export function ProjectsExplorer({ projects }: { projects: Item[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const chips: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    ...CLUSTERS.filter((c) => projects.some((p) => inCluster(p, c.id))),
  ];
  return (
    <>
      <div role="group" aria-label="Filter by cluster" className="flex flex-wrap gap-2 font-mono text-xs">
        {chips.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter === c.id}
            onClick={() => setFilter(c.id)}
            className={`flex cursor-pointer items-center gap-2 border px-3 py-2 hover:border-copper ${filter === c.id ? "border-text bg-text text-bg" : "border-rule bg-bg"}`}
          >
            <Icon name={c.id} className="size-4" />
            {c.label}
          </button>
        ))}
      </div>
      <ProjectMap projects={projects} filter={filter} />
      <RollList projects={projects.filter((p) => inCluster(p, filter))} />
    </>
  );
}

/* ---------- Desktop: node map ---------- */
const MW = 1200;
const BOX = { w: 232, h: 72 };
const PITCH = 84;
const STUB = 36;
const FIRST = 78; // trunk to the first node on a branch
// Two branches go up from the trunk and two go down, offset so they interleave.
const SPOTS = [
  { x: 290, up: true },
  { x: 312, up: false },
  { x: 870, up: true },
  { x: 892, up: false },
];

function layout(projects: Item[]) {
  const groups = CLUSTERS.slice(0, SPOTS.length).map((c, i) => ({ ...c, ...SPOTS[i], items: projects.filter((p) => p.cluster === c.id) })).filter((g) => g.items.length);
  const reach = (n: number) => FIRST + (n - 1) * PITCH + BOX.h / 2 + 48;
  const tall = (up: boolean) => Math.max(40, ...groups.filter((g) => g.up === up).map((g) => reach(g.items.length)));
  const trunk = tall(true) + 2;
  const main = trunk + tall(false) + 2;
  // Simulations get their own full-width zone below, in rows of four fed from the end of the trunk.
  const sims = projects.filter((p) => p.cluster === "simulation");
  const zone = { x: 2, y: main + 22, w: MW - 46, h: 50 + Math.ceil(sims.length / 4) * 122 };
  const simRows = Array.from({ length: Math.ceil(sims.length / 4) }, (_, r) => {
    const bus = zone.y + 56 + r * 122;
    return { bus, nodes: sims.slice(r * 4, r * 4 + 4).map((p, i) => ({ p, x: 44 + i * 274, y: bus + 62 })) };
  });
  return {
    trunk,
    height: sims.length ? zone.y + zone.h + 2 : main,
    zone,
    simRows,
    groups: groups.map((g) => {
      const dir = g.up ? -1 : 1;
      const far = trunk + dir * reach(g.items.length);
      const near = trunk + dir * 26;
      return {
        ...g,
        far,
        zone: { x: g.x - 286, y: Math.min(far, near), w: 572, h: Math.abs(far - near) },
        nodes: g.items.map((p, i) => {
          const right = i % 2 === 1;
          const y = trunk + dir * (FIRST + i * PITCH);
          return { p, y, right, x: right ? g.x + STUB : g.x - STUB - BOX.w };
        }),
      };
    }),
  };
}

function ProjectMap({ projects, filter }: { projects: Item[]; filter: Filter }) {
  const { trunk, height, groups, zone, simRows } = layout(projects);
  const end = simRows.at(-1)?.bus;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const place = (x: number, y: number) => ({ left: pct(x, MW), top: pct(y - BOX.h / 2, height), width: pct(BOX.w, MW), height: pct(BOX.h, height) });
  return (
    <div className="map mt-8 hidden lg:block" style={{ aspectRatio: `${MW} / ${height}` }}>
      <svg viewBox={`0 0 ${MW} ${height}`} className="absolute inset-0 size-full" fill="none" aria-hidden>
        <defs>
          <pattern id="tex-embedded-ai" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="2.5" stroke="var(--trace)" /></pattern>
          <pattern id="tex-robotics" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 6h8l6 6h10M0 18h4l6 6" stroke="var(--trace)" /></pattern>
          <pattern id="tex-power" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M-2 12L12-2M-2 2L2-2M8 12L12 8" stroke="var(--trace)" strokeWidth="1.5" /></pattern>
          <pattern id="tex-simulation" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 10c7-10 13-10 20 0s13 10 20 0" stroke="var(--trace)" /></pattern>
          <pattern id="tex-software" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M4 7h6M13 7h4M4 14h3M10 14h7" stroke="var(--trace)" strokeWidth="1.5" /></pattern>
        </defs>
        {[...groups, ...(end ? [{ id: "simulation" as const, zone }] : [])].map((g) => {
          const { x, y, w, h } = g.zone;
          const c = 20;
          const d = `M${x + c} ${y}H${x + w - c}l${c} ${c}V${y + h - c}l${-c} ${c}H${x + c}l${-c} ${-c}V${y + c}z`;
          return (
            <g key={g.id}>
              <path d={d} fill="var(--bg)" />
              <path
                d={d}
                fill={`url(#tex-${g.id})`}
                stroke="var(--trace)"
                strokeDasharray="6 5"
                opacity={filter === "all" || filter === g.id ? 1 : 0.35}
                className="transition-opacity"
              />
            </g>
          );
        })}
        <path d={`M14 ${trunk}H${MW - 14}`} stroke="var(--part)" strokeWidth="2.5" />
        <rect x="2" y={trunk - 11} width="22" height="22" fill="var(--bg)" stroke="var(--part)" strokeWidth="2" />
        <circle cx={MW - 14} cy={trunk} r="6" fill="var(--bg)" stroke="var(--part)" strokeWidth="2" />
        {end && <path d={`M${MW - 14} ${trunk + 6}V${end}`} stroke="var(--part)" strokeWidth="2.5" />}
        {simRows.map(({ bus, nodes }) => (
          <g key={bus} stroke="var(--part)" strokeWidth="2">
            <path d={`M${MW - 14} ${bus}H${nodes[0].x + BOX.w / 2}` + nodes.map((n) => `M${n.x + BOX.w / 2} ${bus}V${n.y}`).join("")} />
            <circle cx={MW - 14} cy={bus} r="5" fill="var(--part)" />
            {nodes.map((n) => <circle key={n.p.href} cx={n.x + BOX.w / 2} cy={bus} r="8" fill="var(--part)" />)}
          </g>
        ))}
        {groups.map((g) => (
          <g key={g.id} stroke="var(--part)" strokeWidth="2">
            <path d={`M${g.x} ${trunk}V${g.nodes[g.nodes.length - 1].y}`} />
            <circle cx={g.x} cy={trunk} r="5" fill="var(--part)" />
            {g.nodes.map((n) => (
              <g key={n.p.href}>
                <path d={`M${g.x} ${n.y}H${n.right ? n.x : n.x + BOX.w}`} />
                <circle cx={g.x} cy={n.y} r="8" fill={n.p.status === "archived" ? "var(--bg)" : "var(--part)"} />
              </g>
            ))}
          </g>
        ))}
      </svg>
      {groups.map((g) => (
        <section key={g.id} aria-label={g.label}>
          <h2
            className="absolute -translate-x-1/2 -translate-y-1/2 bg-bg px-3 py-1 font-mono text-xs font-semibold whitespace-nowrap"
            style={{ left: pct(g.x, MW), top: pct(g.far + (g.up ? 22 : -22), height) }}
          >
            {g.label}
          </h2>
          {g.nodes.map(({ p, x, y }) => <MapNode key={p.href} p={p} dim={!inCluster(p, filter)} style={place(x, y)} />)}
        </section>
      ))}
      {simRows.length > 0 && (
        <section aria-label="Simulation">
          <h2 className="absolute -translate-y-1/2 bg-bg px-3 py-1 font-mono text-xs font-semibold" style={{ left: pct(zone.x + 24, MW), top: pct(zone.y + 24, height) }}>Simulation</h2>
          {simRows.flatMap((r) => r.nodes).map(({ p, x, y }) => <MapNode key={p.href} p={p} dim={!inCluster(p, filter)} style={place(x, y)} />)}
        </section>
      )}
    </div>
  );
}

function MapNode({ p, dim, style }: { p: Item; dim: boolean; style: CSSProperties }) {
  return (
    <Link
      href={p.href}
      className={`map-node absolute flex flex-col justify-center border border-part bg-bg px-3 ${dim ? "opacity-25" : ""}`}
      style={style}
    >
      <span className="flex items-center justify-between text-muted">
        <span className="flex items-center gap-2 font-mono text-xs"><Icon name={p.icon ?? p.cluster} className="size-[18px] text-text" />{p.designator}</span>
        <StatusTag status={p.status} />
      </span>
      <span className="mt-0.5 text-[13px] leading-tight font-semibold">{p.title}</span>
      <span className="tip absolute top-[calc(100%+8px)] left-0 w-72 border border-part bg-panel p-3 text-[13px] leading-snug">
        {p.oneLiner}
        <span className="mt-2 block font-mono text-xs text-muted">{p.stack.join(", ")}</span>
      </span>
    </Link>
  );
}

/* ---------- Mobile: roll list ---------- */
const ROLL = [
  { w: "88%", pad: "py-5", tex: "tape-grid" },
  { w: "100%", pad: "py-8", tex: "tape-solid" },
  { w: "80%", pad: "py-4", tex: "tape-hatch" },
  { w: "94%", pad: "py-6", tex: "tape-dots" },
  { w: "76%", pad: "py-4", tex: "tape-solid" },
  { w: "90%", pad: "py-6", tex: "tape-grid" },
];

function RollList({ projects }: { projects: Item[] }) {
  return (
    <ol className="mt-8 flex flex-col items-center gap-1 lg:hidden">
      {projects.map((p, i) => {
        const r = ROLL[i % ROLL.length];
        return (
          <li key={p.href} style={{ width: r.w }}>
            <Link href={p.href} className={`tape ${r.tex} ${r.pad} flex justify-center px-3`}>
              <span className="pad px-3 py-2 text-center font-mono">
                <Icon name={p.icon ?? p.cluster} className="mx-auto mb-2 size-7" />
                <span className="flex items-center justify-center gap-4 text-xs"><span>{p.designator}</span><StatusTag status={p.status} /></span>
                <span className="mt-1 block text-base leading-snug font-bold">{p.title}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
