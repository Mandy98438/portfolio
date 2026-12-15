"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { LayerToggle, MotionToggle } from "./LayerToggle";

export function StatusBar() {
  const coords = useRef<HTMLSpanElement>(null);
  const path = usePathname();

  useEffect(() => {
    // One screen pixel is one 0.1 mm grid step. Written straight to the DOM to avoid re-rendering on every move.
    const move = (e: PointerEvent) => {
      if (coords.current)
        coords.current.textContent = `X: ${(e.pageX / 10).toFixed(2)} Y: ${(e.pageY / 10).toFixed(2)} mm`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 hidden h-8 items-center gap-8 border-t border-rule bg-panel px-5 font-mono text-xs text-muted lg:flex">
      <span ref={coords} aria-hidden className="w-52 tabular-nums">X: 0.00 Y: 0.00 mm</span>
      <span aria-hidden>grid 0.1mm</span>
      <span aria-hidden>DRC: 0 errors</span>
      <span aria-hidden className="ml-auto">sheet: {path}</span>
      <MotionToggle className="h-full" />
      <LayerToggle className="h-full" />
    </div>
  );
}
