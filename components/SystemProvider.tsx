"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { signalAudio } from "@/lib/sound";

export type Polarity = "dark" | "light";

interface SystemContextValue {
  polarity: Polarity;
  togglePolarity: () => void;
  audioEnabled: boolean;
  toggleAudio: () => void;
  reducedMotion: boolean;
  playTick: (freq?: number) => void;
  playConfirm: () => void;
}

const SystemContext = createContext<SystemContextValue | null>(null);

const STORAGE_KEY_POLARITY = "tk_polarity_v2";

function subscribeReducedMotion(onChange: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function getReducedMotionServerSnapshot(): boolean {
  return false;
}

const polarityListeners = new Set<() => void>();
function subscribePolarity(onChange: () => void): () => void {
  polarityListeners.add(onChange);
  return () => polarityListeners.delete(onChange);
}
function getPolaritySnapshot(): Polarity {
  const attr = document.documentElement.getAttribute("data-polarity");
  return attr === "dark" ? "dark" : "light";
}
function getPolarityServerSnapshot(): Polarity {
  return "light";
}

export function SystemProvider({ children }: { children: React.ReactNode }) {
  const polarity = useSyncExternalStore(
    subscribePolarity,
    getPolaritySnapshot,
    getPolarityServerSnapshot
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );

  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);

  const togglePolarity = useCallback(() => {
    const current = getPolaritySnapshot();
    const next: Polarity = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-polarity", next);
    try {
      window.localStorage.setItem(STORAGE_KEY_POLARITY, next);
    } catch {
      // Ignore storage restrictions
    }
    polarityListeners.forEach((fn) => fn());
    signalAudio.playPolarity(next === "light");
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      signalAudio.setEnabled(next);
      return next;
    });
  }, []);

  const playTick = useCallback((freq?: number) => {
    signalAudio.playTick(freq);
  }, []);

  const playConfirm = useCallback(() => {
    signalAudio.playConfirm();
  }, []);

  const value = useMemo<SystemContextValue>(
    () => ({
      polarity,
      togglePolarity,
      audioEnabled,
      toggleAudio,
      reducedMotion,
      playTick,
      playConfirm,
    }),
    [
      polarity,
      togglePolarity,
      audioEnabled,
      toggleAudio,
      reducedMotion,
      playTick,
      playConfirm,
    ]
  );

  return (
    <SystemContext.Provider value={value}>{children}</SystemContext.Provider>
  );
}

export function useSystem(): SystemContextValue {
  const ctx = useContext(SystemContext);
  if (!ctx) {
    throw new Error("useSystem must be used inside SystemProvider");
  }
  return ctx;
}
