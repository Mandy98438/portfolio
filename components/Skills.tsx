import { LOGOS } from "@/lib/logos";
import type { Skill, SkillRow } from "@/lib/types";
import { Icon } from "./Icon";

function Chip({ skill, look }: { skill: Skill; look: SkillRow["look"] }) {
  const tint = look === "fields" ? undefined : skill.color;
  const fill = look === "fields" ? ({ "--fill": skill.color } as React.CSSProperties) : undefined;
  return (
    <li className={`skill skill-${look}`} style={fill}>
      <span style={{ color: tint }}>
        {skill.logo ? (
          <svg viewBox="0 0 24 24" className="size-[22px]" fill="currentColor" aria-hidden><path d={LOGOS[skill.logo]} /></svg>
        ) : (
          <Icon name={skill.icon ?? "projects"} className="size-[22px]" />
        )}
      </span>
      {skill.name}
    </li>
  );
}

/** Three rows sliding in alternate directions. Each row is drawn twice so the loop has no seam. */
export function Skills({ rows }: { rows: SkillRow[] }) {
  return (
    <section className="-mx-5 border-t border-rule bg-bg px-5 py-10">
      <h2 className="mb-6 text-lg leading-snug font-semibold">Skills</h2>
      <div className="space-y-4">
        {rows.map((row) => (
          <div key={row.label} className="skills-row" style={{ "--time": `${row.items.length * 4}s` } as React.CSSProperties}>
            <div className="skills-track">
              {[false, true].map((copy) => (
                <ul key={String(copy)} aria-label={copy ? undefined : row.label} aria-hidden={copy || undefined}>
                  {row.items.map((s) => <Chip key={s.name} skill={s} look={row.look} />)}
                </ul>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
