"use client";
import { type ReactNode, useState } from "react";
import type { SimPart } from "@/lib/types";
import { InverterLive } from "./InverterLive";
import { SemiconverterLive } from "./SemiconverterLive";
import { SepicLive } from "./SepicLive";

/** Models that run in the page. A simulation picks one with `live:` in its file. */
const LIVE: Record<string, { Model: (props: { view?: string }) => ReactNode; note: string }> = {
  semiconverter: { Model: SemiconverterLive, note: "A simplified model running in your browser, with ideal switches and steady load current." },
  inverter: { Model: InverterLive, note: "A simplified model running in your browser. Its steps match my PSIM results below." },
  sepic: { Model: SepicLive, note: "Runs in your browser with my Simulink component values. Switching is slowed down in the circuit so you can follow it." },
};

/** The simulation's parts on the left; the result of the chosen one on the right. */
export function SimulationExplorer({ title, parts, live }: { title: string; parts: SimPart[]; live?: string }) {
  const [index, setIndex] = useState(0);
  const part = parts[index];
  const model = live ? LIVE[live] : undefined;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10">
      <ol aria-label="Parts of the simulation">
        {parts.map((p, i) => {
          const on = i === index;
          return (
            <li key={p.name} className="relative pb-3 pl-8 last:pb-0">
              {/* The wire joining the parts, with a via at each one. */}
              <span aria-hidden className={`absolute left-[9px] w-0.5 bg-part ${i === 0 ? "top-6" : "top-0"} ${i === parts.length - 1 ? "h-6" : "bottom-0"}`} />
              <span aria-hidden className={`absolute top-4 left-0 size-5 rounded-full border-2 ${on ? "border-copper bg-copper" : "border-part bg-bg"}`} />
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setIndex(i)}
                className={`w-full cursor-pointer border bg-bg px-4 py-3 text-left hover:border-copper ${on ? "border-copper" : "border-part"}`}
              >
                <span className="font-semibold">{p.name}</span>
                <span className={`mt-1 text-sm leading-relaxed text-muted lg:block ${on ? "block" : "hidden"}`}>{p.text}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="min-w-0">
        {part?.video ? (
          <video key={part.video} src={part.video} controls muted loop playsInline preload="metadata" aria-label={`${title}: ${part.name}`} className="w-full border-2 border-part" />
        ) : part?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <a href={part.image} className="block border-2 border-part hover:border-copper"><img src={part.image} alt={`${title}: ${part.name}. ${part.text}`} className="w-full" /></a>
        ) : model ? (
          <>
            <model.Model view={part?.view} />
            <p className="mt-2 text-sm text-muted">{model.note}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
