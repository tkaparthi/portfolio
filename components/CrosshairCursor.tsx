"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { useSystem } from "@/components/SystemProvider";

function subscribeFinePointer(onChange: () => void): () => void {
  const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function getFinePointerSnapshot(): boolean {
  return window.matchMedia("(pointer: fine) and (hover: hover)").matches;
}
function getFinePointerServerSnapshot(): boolean {
  return false;
}

/**
 * Minimal 1px crosshair reticle for fine-pointer desktop devices.
 * Never hides the system cursor on touch devices and disables under reduced motion.
 */
export function CrosshairCursor() {
  const { reducedMotion } = useSystem();
  const finePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getFinePointerServerSnapshot
  );
  const enabled = finePointer && !reducedMotion;

  const [visible, setVisible] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setVisible(true);
      setPos({ x: Math.round(e.clientX), y: Math.round(e.clientY) });
      const target = e.target as HTMLElement | null;
      setInteractive(
        Boolean(target?.closest('a, button, [role="button"], input, summary'))
      );
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
    };
  }, [enabled]);

  if (!enabled || !visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
    >
      <div
        className={`absolute -left-[9px] top-0 h-[1px] w-[5px] ${
          interactive ? "bg-accent" : "bg-fg opacity-60"
        }`}
      />
      <div
        className={`absolute left-[5px] top-0 h-[1px] w-[5px] ${
          interactive ? "bg-accent" : "bg-fg opacity-60"
        }`}
      />
      <div
        className={`absolute left-0 -top-[9px] h-[5px] w-[1px] ${
          interactive ? "bg-accent" : "bg-fg opacity-60"
        }`}
      />
      <div
        className={`absolute left-0 top-[5px] h-[5px] w-[1px] ${
          interactive ? "bg-accent" : "bg-fg opacity-60"
        }`}
      />
    </div>
  );
}
