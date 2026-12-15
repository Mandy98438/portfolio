import type { Metadata } from "next";
import { DevNote, Page, Prose, Section } from "@/components/Page";
import { Portrait } from "@/components/Portrait";
import { Skills } from "@/components/Skills";
import { getAbout, getLibrary, getQuotes, getSite, getSkills } from "@/lib/content";

export const metadata: Metadata = { title: "About", description: "EEE undergrad building where hardware meets software: background, skills and experience." };

export default function About() {
  const library = getLibrary();
  const quotes = getQuotes();
  const { experience, links, title } = getSite();
  const blank = Object.entries(links).filter(([, v]) => !v).map(([k]) => k);
  return (
    <Page>
      <h1 data-keepout="0" className="mb-8 w-fit text-4xl font-bold tracking-tight sm:text-5xl">about</h1>
      <div className="-mx-5 flex flex-col gap-10 bg-bg px-5 pt-4 pb-12 text-lg lg:flex-row-reverse lg:items-start lg:justify-between">
        <Portrait name={title} />
        <Prose source={getAbout()} />
      </div>
      {(blank.length > 0 || !library.length || experience.some((e) => !e.dates)) && (
        <DevNote>
          Still to fill in: {[blank.length && `links in site.json (${blank.join(", ")})`, !library.length && "library.json (Parts bin is hidden while empty)", experience.some((e) => !e.dates) && "experience dates in site.json", "hobbies in about.mdx"].filter(Boolean).join("; ")}.
        </DevNote>
      )}

      <Skills rows={getSkills()} />

      <Section title="Experience">
        <ul className="-my-3 divide-y divide-rule">
          {experience.map((e) => (
            <li key={e.role} className="flex flex-wrap justify-between gap-x-8 gap-y-1 py-3">
              <div><p className="font-medium">{e.role}</p>{e.org && <p className="mt-0.5 text-sm text-muted">{e.org}</p>}</div>
              {e.dates && <p className="font-mono text-sm text-muted">{e.dates}</p>}
            </li>
          ))}
        </ul>
      </Section>

      {library.length > 0 && (
        <Section title="Parts bin">
          <ul className="grid gap-px border border-rule bg-rule sm:grid-cols-2">
            {library.map((b, i) => (
              <li key={b.title} className="flex flex-col bg-panel p-4">
                <p className="flex justify-between font-mono text-xs text-muted"><span>B{i + 1} {b.type}</span><span>{b.status}</span></p>
                <h3 className="mt-3 leading-snug font-semibold">{b.url ? <a href={b.url} className="text-copper hover:underline">{b.title}</a> : b.title}</h3>
                <p className="text-sm text-muted">{b.author}</p>
                <p className="mt-3 text-sm leading-relaxed">{b.takeaway}</p>
                {/* Drawer pull */}
                <span aria-hidden className="mx-auto mt-auto block h-2 w-14 translate-y-2 border border-b-0 border-muted" />
              </li>
            ))}
          </ul>
        </Section>
      )}

      {quotes.length > 0 && (
        <Section title="Errata">
          <div className="grid gap-5 sm:grid-cols-2">
            {quotes.map((q) => (
              <figure key={q.text} className="flex flex-col justify-between border border-rule bg-panel p-5">
                <blockquote className="leading-relaxed">{q.text}</blockquote>
                <figcaption className="mt-4 text-sm text-muted">{q.source}</figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}
    </Page>
  );
}
