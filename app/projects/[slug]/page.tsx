import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlockDiagram, Package } from "@/components/Diagrams";
import { Icon } from "@/components/Icon";
import { DevNote, Page, Prose, Section } from "@/components/Page";
import { StatusTag } from "@/components/Status";
import { getProjects } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getProjects().map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return getProjects().find((p) => p.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return { title: p.title, description: p.oneLiner };
}

export default async function ProjectPage({ params }: Props) {
  const p = await find(params);
  const links = [["Repo", p.repo], ["Demo", p.demo], ["Video", p.video]].filter((l) => l[1]);
  const missing = Object.entries({
    date: p.date,
    "repo, demo or video": links.length,
    features: p.features?.length,
    diagram: p.diagram,
    pinout: p.pinout?.length,
    ratings: p.ratings?.length,
    [`photos in public/projects/${p.slug}/`]: p.gallery.length,
    "results (MDX body)": p.body,
    revisions: p.revisions?.length,
  }).filter(([, v]) => !v).map(([k]) => k);

  return (
    <Page>
      <Link data-keepout="0" href="/projects" className="-ml-1 inline-block p-1 font-mono text-sm text-muted hover:text-copper">All projects</Link>
      <header data-keepout="0" className="mt-4 mb-10 grid items-center gap-8 md:grid-cols-[1fr_minmax(0,420px)]">
        <div>
          <p className="flex items-center gap-5 font-mono text-sm text-muted"><Icon name={p.icon ?? p.cluster} className="size-9 text-text" />{p.designator}<StatusTag status={p.status} /></p>
          <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight sm:text-5xl">{p.title}</h1>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-muted">{p.oneLiner}</p>
          {links.length > 0 && (
            <ul className="mt-5 flex gap-3 font-mono text-sm">
              {links.map(([label, href]) => <li key={label}><a href={href} className="block border border-rule bg-bg px-4 py-2.5 text-copper hover:border-copper">{label}</a></li>)}
            </ul>
          )}
        </div>
        <Package project={p} />
      </header>

      {p.notice && (
        <p className="mb-10 flex items-center gap-4 border-2 border-part bg-panel p-5 font-medium">
          <span aria-hidden className="live size-2.5 shrink-0 rounded-full bg-current text-part" />
          {p.notice}
        </p>
      )}

      {missing.length > 0 && <DevNote>Hidden until added to content/projects/{p.slug}.mdx: {missing.join(", ")}.</DevNote>}

      {!!p.features?.length && (
        <Section title="Features">
          <ul className="list-[square] space-y-2 pl-5 leading-relaxed marker:text-muted">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </Section>
      )}
      {p.diagram && <Section title="Block diagram"><BlockDiagram diagram={p.diagram} title={p.title} /></Section>}
      <Section title={p.pinout?.length ? "Pinout" : "Parts"}>
        {!!p.pinout?.length && (
          <table className="w-full text-left text-sm">
            <thead className="font-mono text-xs text-muted"><tr><th className="w-12 pb-2 font-normal">Pin</th><th className="w-28 pb-2 font-normal">Name</th><th className="pb-2 font-normal">Function</th></tr></thead>
            <tbody>
              {p.pinout.map((pin, i) => (
                <tr key={pin.name} className="border-t border-rule align-top">
                  <td className="py-2.5 font-mono text-muted tabular-nums">{i + 1}</td>
                  <td className="py-2.5 pr-3 font-mono font-semibold">{pin.name}</td>
                  <td className="py-2.5">{pin.function}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {p.stack.length > 0 && <p className={`font-mono text-sm leading-relaxed text-muted ${p.pinout?.length ? "mt-5" : ""}`}>Built with: {p.stack.join(", ")}</p>}
      </Section>
      {!!p.ratings?.length && (
        <Section title="Absolute maximum ratings">
          <table className="w-full text-left text-sm">
            <thead className="font-mono text-xs text-muted"><tr><th className="w-1/2 pb-2 font-normal">Parameter</th><th className="pb-2 font-normal">Limit</th></tr></thead>
            <tbody>{p.ratings.map((r) => <tr key={r.parameter} className="border-t border-rule"><td className="py-2.5 pr-3">{r.parameter}</td><td className="py-2.5 font-mono">{r.value}</td></tr>)}</tbody>
          </table>
        </Section>
      )}
      {p.gallery.length > 0 && (
        <Section title="Typical application">
          <div className="grid gap-5 sm:grid-cols-2">
            {p.gallery.map((g) => (
              <figure key={g.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.src} alt={g.alt} loading="lazy" className="w-full border border-rule" />
                {g.caption && <figcaption className="mt-2 text-sm text-muted">{g.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </Section>
      )}
      {p.body && <Section title="Results and tradeoffs"><Prose source={p.body} /></Section>}
      {!!p.revisions?.length && (
        <Section title="Revision history">
          <dl className="space-y-3 text-sm">{p.revisions.map((r) => <div key={r.date + r.note} className="flex gap-6"><dt className="shrink-0 font-mono text-muted">{r.date}</dt><dd>{r.note}</dd></div>)}</dl>
        </Section>
      )}
    </Page>
  );
}
