"use client";
import { useRootFlag } from "@/lib/useRootFlag";
import { Icon } from "./Icon";

const button = "flex cursor-pointer items-center gap-2 hover:text-copper";

export function LayerToggle({ className = "" }: { className?: string }) {
  const [silk, toggle] = useRootFlag("layer", "silk", "fcu");
  return (
    <button type="button" onClick={toggle} aria-label={`layer: ${silk ? "Silk" : "F.Cu"}, switch to ${silk ? "dark" : "light"} mode`} className={`${button} ${className}`}>
      <Icon name="layer" className="size-4" />
      layer: {silk ? "Silk" : "F.Cu"}
    </button>
  );
}

/** Stops every looping animation. Hidden when the system already asks for reduced motion. */
export function MotionToggle({ className = "" }: { className?: string }) {
  const [off, toggle] = useRootFlag("motion", "off", "on");
  return (
    <button type="button" onClick={toggle} aria-label={`motion: ${off ? "paused, play" : "on, pause"} background animation`} className={`${button} motion-reduce:hidden ${className}`}>
      <Icon name={off ? "play" : "pause"} className="size-3.5" />
      motion: {off ? "paused" : "on"}
    </button>
  );
}
