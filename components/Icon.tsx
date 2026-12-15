import type { ReactNode } from "react";

/**
 * The site's own icon set: 24px grid, 1.75px stroke, 45-degree corners, and one solid "pad" per icon.
 * Parts with an i-* class move when the surrounding link or button is hovered or focused.
 */
const pad = (x: number, y: number, r = 1.6, c = "i-blink") => <circle cx={x} cy={y} r={r} fill="currentColor" stroke="none" className={c} />;

const ICONS: Record<string, ReactNode> = {
  // Navigation
  home: <><path d="M3 12l9-9 9 9M5.5 9.5V21h13V9.5" /><path d="M12 21v-5" className="i-draw" pathLength={1} />{pad(12, 14)}</>,
  projects: <><path d="M7 7h10v10H7z" /><path d="M10 7V3M14 7V3M10 21v-4M14 21v-4M7 10H3M7 14H3M21 10h-4M21 14h-4" className="i-draw" pathLength={1} />{pad(12, 12, 2)}</>,
  about: <><path d="M9.5 3h5L17 5.500v3L14.500 11h-5L7 8.500v-3z" className="i-nod" /><path d="M4 21v-3l4-4h8l4 4v3" />{pad(12, 18)}</>,
  contact: <><path d="M6 9h12v5l-4 4h-4l-4-4z" /><path d="M9 9V4M15 9V4" className="i-nod" /><path d="M12 18v4" />{pad(12, 13)}</>,
  email: <><path d="M3 5h18v14H3z" /><path d="M3 6l7 7h4l7-7" className="i-draw" pathLength={1} />{pad(18, 16, 1.3)}</>,
  layer: <><path d="M12 3l9 5-9 5-9-5z" className="i-nod" /><path d="M3 12.500l9 5 9-5M3 17l9 5 9-5" /></>,
  pause: <path d="M8 5v14M16 5v14" strokeWidth={3} />,
  play: <path d="M7 4l12 8-12 8z" fill="currentColor" />,
  note: <><path d="M5 3h10l4 4v14H5z" /><path d="M9 12h6M9 16h4" className="i-draw" pathLength={1} />{pad(9, 8, 1.4)}</>,
  // Clusters
  all: <><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />{pad(17, 17, 3)}</>,
  "embedded-ai": <><path d="M6 6h12v12H6zM9 6V3M15 6V3M9 21v-3M15 21v-3M6 9H3M6 15H3M21 9h-3M21 15h-3" /><path d="M9.500 14.500l2.500-5 2.500 5z" className="i-draw" pathLength={1} />{pad(12, 9.5)}</>,
  robotics: <><path d="M4 21h9M8.500 21v-5" /><g className="i-arm"><path d="M8.500 14l6-6M16 6.500V3M17.500 8H21" /><circle cx="15.500" cy="7.500" r="2" /></g>{pad(8.5, 14, 2, "")}</>,
  power: <><path d="M13 2L5 13.500h6L10 22l9-12h-6z" className="i-draw" pathLength={1} /></>,
  software: <><path d="M8 6l-6 6 6 6M16 6l6 6-6 6" /><path d="M13.500 5l-3 14" className="i-blink" /></>,
  // Skills
  simulation: <><path d="M3 4v17h18" /><path d="M6 13c2-8 4-8 6 0s4 8 6 0" className="i-draw" pathLength={1} /></>,
  cube: <><path d="M12 2.500l8 4.500v10l-8 4.500L4 17V7z" /><path d="M4 7l8 4.500L20 7M12 11.500v10" /></>,
  bus: <><path d="M2 8h20M2 16h20" /><path d="M7 8v-5M12 16v5M17 8v-5" />{pad(7, 8)}{pad(17, 8)}{pad(12, 16)}</>,
  sensor: <><path d="M4 21v-5h16v5" /><path d="M8 12a5.500 5.500 0 0 1 8 0M5 8.500a10 10 0 0 1 14 0" />{pad(12, 14, 1.4)}</>,
  loop: <><path d="M2 8h4M10 8h12M18 8v10H8v-6" /><circle cx="8" cy="8" r="2.500" /><path d="M19 5l3 3-3 3" /></>,
  layers: <><path d="M5 6l7-2M5 6l7 6M5 12l7-8M5 12h7M5 12l7 8M5 18l7-6M5 18l7 2M12 4l7 8M12 12h7M12 20l7-8" strokeWidth={1.1} />{pad(5, 6)}{pad(5, 12)}{pad(5, 18)}{pad(12, 4)}{pad(12, 12)}{pad(12, 20)}{pad(19, 12, 2)}</>,
  lock: <><path d="M5 10h14v11H5zM8 10V6l2-3h4l2 3v4" />{pad(12, 15.5, 2)}</>,
  board: <><path d="M3 3h18v18H3z" /><path d="M7 3v5l4 4h10M3 16h5l3 3v2" />{pad(16, 16, 2)}</>,
  flag: <><path d="M5 22V3h14l-4 5 4 5H5" /></>,
  // Projects: pick one with `icon:` in the project file
  "robot-head": <><path d="M7 7h10l2 2v9l-2 2H7l-2-2V9zM12 7V4M2 12v4M22 12v4M9.500 16.500h5" />{pad(12, 3, 1.5)}{pad(9.25, 12)}{pad(14.75, 12)}</>,
  swarm: <><path d="M7.500 7.500l9 9M16.500 7.500l-9 9" />{[[5, 5], [19, 5], [5, 19], [19, 19]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" strokeDasharray="3.140 1.570" className="i-spin" />)}{pad(12, 12, 2.6)}</>,
  "line-follower": <><path d="M7 4h10v9H7zM5 5v3M19 5v3M5 10v2M19 10v2" /><path d="M12 13v3l4 3v3" className="i-draw" pathLength={1} />{pad(9.5, 10.5, 1.2)}{pad(14.5, 10.5, 1.2)}</>,
  "night-sky": <><path d="M20 14.500A8.500 8.500 0 1 1 10.500 3a7 7 0 0 0 9.500 11.500z" />{pad(18, 5, 1.7)}{pad(14.5, 8.5, 1.1)}</>,
  microphone: <><path d="M10.500 2h3L15 3.500v8L13.500 13h-3L9 11.500v-8z" /><path d="M5 10v3l4 4h6l4-4v-3" className="i-draw" pathLength={1} /><path d="M12 17v4M8 21h8" /></>,
  motor: <><circle cx="12" cy="12" r="8" strokeDasharray="10.470 2.100" className="i-spin" /><path d="M9 15V9.500l3 3 3-3V15M12 1v3M12 20v3" /></>,
  thyristor: <><path d="M2 12h5M16 12h6M7 5v14l9-7zM16 5v14" /><path d="M16 14l4 4v3" className="i-draw" pathLength={1} />{pad(20, 21, 1.5)}</>,
  card: <><path d="M3 5h16l2 2v12H5l-2-2z" /><path d="M13 10h5M13 14h3" className="i-draw" pathLength={1} />{pad(8, 12, 2.4)}</>,
  cave: <><path d="M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18" strokeWidth={1.3} />{pad(6, 18, 1.9, "i-step")}</>,
};

/** Decorative by default: the text or aria-label beside it carries the meaning. */
export function Icon({ name, fallback = "projects", className = "size-5" }: { name: string; fallback?: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`icon shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="bevel" aria-hidden focusable="false">
      {ICONS[name] ?? ICONS[fallback]}
    </svg>
  );
}
