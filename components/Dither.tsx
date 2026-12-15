"use client";
import { useEffect, useRef } from "react";
import { CELL, type DitherState } from "@/lib/dither";

/**
 * Living dithered background. Elements marked data-keepout hold it back:
 * the value is how much shading may stay behind them (0 = none).
 * This component only reports what is on the page; lib/dither.worker.ts does the drawing.
 */
export function Dither() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    if (!canvas.transferControlToOffscreen) return;
    host.current!.append(canvas);
    const worker = new Worker(new URL("../lib/dither.worker.ts", import.meta.url));
    const send = (state: Partial<DitherState>) => worker.postMessage(state);
    const root = document.documentElement;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    const still = () => reduced.matches || document.hidden || root.dataset.motion === "off";
    const zones = (): DitherState["zones"] =>
      [...document.querySelectorAll<HTMLElement>("[data-keepout]")].map((el) => {
        const r = el.getBoundingClientRect();
        return [r.left, r.top, r.right, r.bottom, Number(el.dataset.keepout) || 0];
      });
    const ink = () => {
      const [r, g, b] = getComputedStyle(canvas).color.match(/\d+/g)!.map(Number);
      return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    };
    const size = () => {
      const cell = Math.max(1, Math.round(CELL * devicePixelRatio)) / devicePixelRatio;
      const [width, height] = [Math.ceil(innerWidth / cell), Math.ceil(innerHeight / cell)];
      Object.assign(canvas.style, { width: `${width * cell}px`, height: `${height * cell}px` });
      return { cell, width, height };
    };

    const onResize = () => send({ ...size(), zones: zones() });
    const onMove = () => send({ zones: zones() });
    const onMode = () => send({ ink: ink(), still: still() });
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !still()) send({ pointer: [e.clientX, e.clientY] });
    };

    const offscreen = canvas.transferControlToOffscreen();
    const first: DitherState = { ...size(), zones: zones(), ink: ink(), still: still(), pointer: [-9999, -9999] };
    worker.postMessage({ canvas: offscreen, ...first }, [offscreen]);

    // Theme and pause changes land on <html>; page changes swap the keep-out zones.
    const onRoot = new MutationObserver(onMode);
    onRoot.observe(root, { attributes: true, attributeFilter: ["data-layer", "data-motion"] });
    const onPage = new ResizeObserver(onMove);
    onPage.observe(document.body);
    const onContent = new MutationObserver(onMove);
    onContent.observe(document.getElementById("main")!, { childList: true, subtree: true });
    addEventListener("resize", onResize);
    addEventListener("scroll", onMove, { passive: true });
    addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onMode);
    reduced.addEventListener("change", onMode);
    return () => {
      worker.terminate();
      canvas.remove();
      onRoot.disconnect();
      onPage.disconnect();
      onContent.disconnect();
      removeEventListener("resize", onResize);
      removeEventListener("scroll", onMove);
      removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onMode);
      reduced.removeEventListener("change", onMode);
    };
  }, []);

  return <div ref={host} aria-hidden className="dither pointer-events-none fixed inset-0 overflow-hidden" />;
}
