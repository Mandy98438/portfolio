import type { ReactNode } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { BoardTexture } from "./BoardArt";

export function Page({ children }: { children: ReactNode }) {
  return (
    <>
      <BoardTexture />
      <div className="mx-auto max-w-6xl px-5 pt-8 pb-20 sm:px-8 lg:pt-12">{children}</div>
    </>
  );
}

/** A ruled row: heading on the left, content on the right. Solid background keeps text clear of the traces. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-5 -mx-5 border-t border-rule bg-bg px-5 py-10 md:grid-cols-[200px_minmax(0,1fr)]">
      <h2 className="text-lg leading-snug font-semibold">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export const Prose = ({ source }: { source: string }) => <div className="prose"><MDXRemote source={source} /></div>;

/** Visible only while running `npm run dev`. */
export function DevNote({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV !== "development") return null;
  return <p className="my-6 border border-dashed border-muted bg-bg p-3 font-mono text-xs leading-relaxed text-muted">Dev only. {children}</p>;
}
