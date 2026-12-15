"use client";
import { type ReactNode, type RefObject, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRootFlag } from "@/lib/useRootFlag";
import { Icon } from "./Icon";

const watchReduced = (fn: () => void) => {
  const q = matchMedia("(prefers-reduced-motion: reduce)");
  q.addEventListener("change", fn);
  return () => q.removeEventListener("change", fn);
};

/** A looping position from 0 to 1. Runs only while on screen, and respects the site's motion settings until the visitor presses Run. */
export function useLoop(ms: number, start = 0) {
  const [at, setAt] = useState(start);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [motionOff] = useRootFlag("motion", "off", "on");
  const reduced = useSyncExternalStore(watchReduced, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
  const running = choice ?? (!motionOff && !reduced);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const step = last ? Math.min(100, now - last) : 0;
      last = now;
      setAt((v) => (v + step / ms) % 1);
      frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (e.isIntersecting) frame = requestAnimationFrame(tick);
    });
    seen.observe(host.current!);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [running, ms]);

  return { at, running, toggle: () => setChoice(!running), host };
}

type Slider = { label: string; min: number; max: number; step: number; value: number; unit: string; onChange: (v: number) => void };

/** The frame every live simulation shares: graph and circuit on top, then Run, one slider and one result. */
export function LivePanel({ host, running, toggle, slider, children, result }: { host: RefObject<HTMLDivElement | null>; running: boolean; toggle: () => void; slider: Slider; children: ReactNode; result: ReactNode }) {
  return (
    <div ref={host} className="border-2 border-part bg-[var(--board)]">
      {children}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-part p-4 text-sm">
        <button type="button" onClick={toggle} className="flex cursor-pointer items-center gap-2 border border-part bg-bg px-3 py-2 font-mono text-xs hover:border-copper hover:text-copper">
          <Icon name={running ? "pause" : "play"} className="size-3.5" />
          {running ? "Pause" : "Run"}
        </button>
        <label className="flex min-w-52 flex-1 items-center gap-3">
          <span className="whitespace-nowrap">{slider.label}</span>
          <input type="range" min={slider.min} max={slider.max} step={slider.step} value={slider.value} onChange={(e) => slider.onChange(Number(e.target.value))} aria-valuetext={`${slider.value} ${slider.unit}`} className="h-6 min-w-0 flex-1 cursor-pointer accent-[var(--copper)]" />
          <span className="w-12 text-right font-mono tabular-nums">{slider.value}{slider.unit}</span>
        </label>
        <p className="w-full text-muted">{result}</p>
      </div>
    </div>
  );
}
