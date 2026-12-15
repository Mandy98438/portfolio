import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Page, Section } from "@/components/Page";
import { ProjectsExplorer } from "@/components/ProjectsExplorer";
import { getNotes, getProjects, getSimulations } from "@/lib/content";

export const metadata: Metadata = { title: "Projects", description: "Embedded AI, robotics, power and software projects, with app notes." };

export default function Projects() {
  const notes = getNotes();
  const all = getProjects();
  const course = all.filter((p) => !p.showcase);
  const items = all.filter((p) => p.showcase).map(({ slug, designator, title, oneLiner, cluster, alsoIn, status, stack, icon }) => ({ href: `/projects/${slug}`, designator, title, oneLiner, cluster, alsoIn, status, stack, icon }));
  const simulations = getSimulations().map((s) => ({ href: `/simulations/${s.slug}`, designator: s.designator, title: s.title, oneLiner: s.summary, cluster: "simulation" as const, alsoIn: [], status: s.status, stack: s.parts.map((p) => p.name), icon: s.icon }));
  return (
    <Page>
      <h1 data-keepout="0" className="mb-6 w-fit text-4xl font-bold tracking-tight sm:text-5xl">projects</h1>
      <ProjectsExplorer projects={[...items, ...simulations]} />
      <div className="mt-16">
        {notes.length > 0 && (
          <Section title="App notes">
            <ul className="-my-4 divide-y divide-rule">
              {notes.map((n) => (
                <li key={n.slug}>
                  <Link href={`/notes/${n.slug}`} className="group grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[6rem_1fr_auto]">
                    <span className="flex gap-2 font-mono text-sm text-muted"><Icon name="note" className="size-[18px]" />{n.code}</span>
                    <span>
                      <span className="font-semibold group-hover:text-copper">{n.title}</span>
                      <span className="mt-1 block text-sm text-muted">{n.summary}</span>
                    </span>
                    <time dateTime={n.date} className="font-mono text-sm text-muted">{n.date}</time>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {course.length > 0 && (
          <Section title="Course work">
            <ul className="space-y-3">
              {course.map((p) => (
                <li key={p.slug} className="flex gap-3">
                  <Icon name={p.icon ?? p.cluster} className="mt-0.5 size-5 text-muted" />
                  <span><Link href={`/projects/${p.slug}`} className="font-semibold hover:text-copper">{p.title}</Link><span className="mt-0.5 block text-sm text-muted">{p.oneLiner}</span></span>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </Page>
  );
}
