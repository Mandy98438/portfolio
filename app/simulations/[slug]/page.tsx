import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/Icon";
import { DevNote, Page, Prose, Section } from "@/components/Page";
import { SimulationExplorer } from "@/components/SimulationExplorer";
import { StatusTag } from "@/components/Status";
import { getSimulations } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getSimulations().map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return getSimulations().find((s) => s.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = await find(params);
  return { title: s.title, description: s.summary };
}

export default async function SimulationPage({ params }: Props) {
  const s = await find(params);
  return (
    <Page>
      <Link data-keepout="0" href="/projects" className="-ml-1 inline-block p-1 font-mono text-sm text-muted hover:text-copper">All projects</Link>
      <header data-keepout="0" className="mt-4 mb-10">
        <p className="flex items-center gap-5 font-mono text-sm text-muted"><Icon name={s.icon ?? "simulation"} className="size-9 text-text" />{s.designator}<StatusTag status={s.status} /></p>
        <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight sm:text-5xl">{s.title}</h1>
        <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-muted">{s.summary}</p>
        {s.tool && <p className="mt-3 font-mono text-sm text-muted">Built in {s.tool}</p>}
        {s.files && <a href={s.files} className="mt-5 inline-block border border-rule bg-bg px-4 py-2.5 font-mono text-sm text-copper hover:border-copper">Model files</a>}
      </header>

      {(s.parts.length > 0 || s.live) && (
        <section aria-label="Run the simulation" className="-mx-5 border-t border-rule bg-bg px-5 py-10">
          <SimulationExplorer title={s.title} parts={s.parts} live={s.live} />
        </section>
      )}
      {s.gallery.length > 0 && (
        <Section title={`My ${s.tool?.replace("MATLAB ", "") ?? "original"} model`}>
          <ul className="flex flex-wrap gap-4">
            {s.gallery.map((g) => (
              <li key={g.src} className="w-40">
                <a href={g.src} className="group block text-sm text-muted hover:text-copper">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g.src} alt={g.alt} loading="lazy" className="h-24 w-full border border-rule bg-white object-contain group-hover:border-copper" />
                  <span className="mt-1.5 block first-letter:uppercase">{g.caption}</span>
                </a>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {s.body && <Section title="Results"><Prose source={s.body} /></Section>}
      {(!s.gallery.length || !s.tool || !s.body) && (
        <DevNote>
          Still to add: {[!s.gallery.length && `screenshots in public/simulations/${s.slug}/`, !s.tool && "tool", !s.body && "results text"].filter(Boolean).join(", ")}.
        </DevNote>
      )}
    </Page>
  );
}
