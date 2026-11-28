"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useSystem } from "@/components/SystemProvider";

/**
 * Brief stepped scanline sweep triggered on route navigation.
 * Keyed by pathname so CSS steps() replays cleanly without cascading effects.
 * Automatically disabled when prefers-reduced-motion is active.
 */
export function RouteTransition() {
  const pathname = usePathname();
  const { reducedMotion } = useSystem();

  if (reducedMotion) return null;

  return (
    <div
      key={pathname}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <div className="animate-scanline-sweep flex h-full w-full flex-col justify-between">
        <div className="h-[2px] w-full bg-accent" />
        <div className="h-[1px] w-full bg-fg opacity-70" />
        <div className="h-[3px] w-full bg-bg" />
        <div className="h-[1px] w-full bg-fg opacity-40" />
      </div>
    </div>
  );
}
