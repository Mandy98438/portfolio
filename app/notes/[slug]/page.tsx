import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Page, Prose } from "@/components/Page";
import { getNotes } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => getNotes().map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return getNotes().find((n) => n.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = await find(params);
  return { title: n.title, description: n.summary };
}

export default async function NotePage({ params }: Props) {
  const n = await find(params);
  return (
    <Page>
      <article className="mx-auto max-w-3xl bg-bg">
        <Link href="/projects" className="-ml-1 inline-block p-1 font-mono text-sm text-muted hover:text-copper">All app notes</Link>
        <header className="mt-4 mb-8 border-b border-rule pb-8">
          <p className="flex gap-5 font-mono text-sm text-muted">{n.code}<time dateTime={n.date}>{n.date}</time></p>
          <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">{n.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{n.summary}</p>
        </header>
        <Prose source={n.body} />
      </article>
    </Page>
  );
}
