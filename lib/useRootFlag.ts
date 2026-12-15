"use client";
import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => (listeners.add(fn), () => void listeners.delete(fn));

/** A saved on/off choice kept as a data attribute on <html>, so CSS and the background can read it too. */
export function useRootFlag(name: "layer" | "motion", on: string, off: string) {
  const active = useSyncExternalStore(subscribe, () => document.documentElement.dataset[name] === on, () => false);
  function toggle() {
    const next = active ? off : on;
    document.documentElement.dataset[name] = next;
    try {
      localStorage.setItem(name, next);
    } catch {
      // Storage can be blocked; the choice still holds for this visit.
    }
    listeners.forEach((fn) => fn());
  }
  return [active, toggle] as const;
}
