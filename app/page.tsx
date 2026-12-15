import Link from "next/link";
import { BoardArt } from "@/components/BoardArt";
import { Icon } from "@/components/Icon";
import { IconRow } from "@/components/Links";
import { H, J1, U1, U2, W } from "@/lib/board";
import { getProjects, getSimulations, getSite } from "@/lib/content";

const place = (b: { x: number; y: number; w: number; h: number }) => ({
  left: `${(b.x / W) * 100}%`,
  top: `${(b.y / H) * 100}%`,
  width: `${(b.w / W) * 100}%`,
  height: `${(b.h / H) * 100}%`,
});

export default function Home() {
  const site = getSite();
  const projects = getProjects().filter((p) => p.showcase);
  const active = projects.find((p) => p.slug === site.currentlyBuilding);
  const parts = [
    { id: "u1", ref: "U1", label: "PROJECTS", icon: "projects", href: "/projects", at: U1, note: `${projects.length + getSimulations().length} on the board` },
    { id: "u2", ref: "U2", label: "ABOUT", icon: "about", href: "/about", at: U2, note: "background" },
    { id: "j1", ref: "J1", label: "CONTACT", icon: "contact", href: "#contact", at: J1, note: "" },
  ];
  const building = active && (
    <Link href={`/projects/${active.slug}`} className="inline-flex items-center gap-2.5 border border-part bg-bg px-3 py-2 font-mono text-xs hover:border-copper hover:text-copper">
      <span aria-hidden className="live size-2 shrink-0 rounded-full bg-current" />
      <span><span className="text-muted">currently building:</span> {(active.shortTitle ?? active.title).toLowerCase()}</span>
    </Link>
  );

  return (
    <div className="overflow-x-clip">
      {/* The name sits in the board's keep-out zone on large screens, and above the chips on small ones. */}
      <div className="stage relative mx-auto max-lg:!aspect-auto max-lg:!w-full max-lg:px-6 max-lg:pt-10 max-lg:pb-14">
        <div className="hidden lg:absolute lg:inset-0 lg:block"><BoardArt /></div>

        <div data-keepout="0" className="relative lg:absolute lg:top-[24%] lg:left-[6%] lg:w-[35%]">
          <h1 className="text-[clamp(3.6rem,20vw,7rem)] leading-[0.95] font-bold tracking-[-0.045em] lg:text-[9.2cqw]">{site.name}</h1>
          <p className="mt-4 font-mono text-sm lg:mt-[1.4cqw] lg:text-[max(13px,1.05cqw)]">{site.role}</p>
          <p className="mt-3 max-w-[34ch] text-xl leading-snug font-bold text-balance lg:mt-[0.7cqw] lg:text-[max(16px,1.5cqw)]">{site.statement}</p>
          <IconRow links={site.links} className="mt-3 lg:mt-[0.2cqw]" />
          <div className="mt-2 lg:mt-[0.2cqw]">{building}</div>
        </div>

        <nav aria-label="Board" className="max-lg:mx-3 max-lg:mt-12">
          {parts.map((p, i) => (
            <div key={p.id} className="contents">
              {i > 0 && (
                <div aria-hidden className="flex h-9 justify-center gap-3 lg:hidden">
                  {[0, 1, 2, 3].map((n) => <span key={n} className="w-px bg-part opacity-40" />)}
                </div>
              )}
              <Link
                href={p.href}
                style={place(p.at)}
                className={`hit-${p.id} group flex flex-col items-center justify-center text-center font-mono max-lg:ic max-lg:!top-0 max-lg:!left-0 max-lg:!h-auto max-lg:!w-full max-lg:py-6 lg:absolute`}
              >
                <Icon name={p.icon} className="mb-2 size-7 group-hover:text-copper lg:mb-[0.6cqw] lg:size-[2.6cqw]" />
                <span className="text-sm text-muted group-hover:text-copper lg:text-[max(12px,1.1cqw)]">{p.ref}</span>
                <span className="text-lg font-semibold lg:text-[max(14px,1.45cqw)]">{p.label}</span>
                {p.note && <span className="mt-1 text-xs text-muted lg:text-[max(11px,0.85cqw)]">{p.note}</span>}
              </Link>
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}
