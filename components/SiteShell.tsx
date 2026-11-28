"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE_PROFILE } from "@/data/projects";
import { useSystem } from "@/components/SystemProvider";
import { RouteTransition } from "@/components/RouteTransition";
import { CrosshairCursor } from "@/components/CrosshairCursor";

const NAV_ITEMS = [
  { index: "01", label: "INDEX", href: "/" },
  { index: "02", label: "ABOUT", href: "/about" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    polarity,
    togglePolarity,
    audioEnabled,
    toggleAudio,
    playTick,
    playConfirm,
  } = useSystem();

  const isNavActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/work/");
    return pathname === href;
  };

  return (
    <div className="min-h-dvh w-full bg-bg text-fg">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col bg-bg text-fg min-[1441px]:border-x min-[1441px]:border-line">
        <RouteTransition />
        <CrosshairCursor />

        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-accent focus:px-3 focus:py-1.5 focus:text-xs focus:font-medium focus:text-accent-fg"
        >
          SKIP TO CONTENT
        </a>

        {/* Top Bar */}
        <header className="sticky top-0 z-40 w-full border-b border-line-strong bg-bg">
          <div className="flex h-11 items-stretch justify-between">
            <Link
              href="/"
              onClick={() => playConfirm()}
              onMouseEnter={() => playTick(1800)}
              className="flex items-center gap-2.5 border-r border-line px-4 text-xs tracking-[0.1em] uppercase hover:bg-fg hover:text-bg sm:px-5"
            >
              <span className="inline-block h-2 w-2 bg-accent" aria-hidden="true" />
              <span className="font-semibold">{SITE_PROFILE.name}</span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="hidden items-stretch md:flex"
            >
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => playConfirm()}
                    onMouseEnter={() => playTick(1600)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-2 border-l border-line px-5 text-xs tracking-[0.12em] uppercase ${
                      active
                        ? "bg-fg text-bg"
                        : "text-fg hover:bg-fg hover:text-bg"
                    }`}
                  >
                    <span
                      className={
                        active ? "text-accent font-semibold" : "text-muted"
                      }
                    >
                      {item.index}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-stretch">
              <button
                type="button"
                onClick={toggleAudio}
                aria-pressed={audioEnabled}
                title={
                  audioEnabled ? "Disable UI audio" : "Enable subtle UI audio"
                }
                className={`flex cursor-pointer items-center border-l border-line px-3 text-xs tracking-[0.1em] uppercase sm:px-4 ${
                  audioEnabled
                    ? "bg-accent text-accent-fg font-semibold"
                    : "text-muted hover:bg-fg hover:text-bg"
                }`}
              >
                AUD:{audioEnabled ? "1" : "0"}
              </button>

              <button
                type="button"
                onClick={togglePolarity}
                aria-label={`Switch to ${polarity === "dark" ? "light" : "dark"} mode`}
                title="Invert palette (1 = light, 0 = dark)"
                className="flex cursor-pointer items-center gap-1.5 border-l border-line px-3 text-xs tracking-[0.1em] uppercase text-fg hover:bg-fg hover:text-bg sm:px-4"
              >
                <span aria-hidden="true" className="text-[11px]">
                  {polarity === "dark" ? "■" : "□"}
                </span>
                <span>POL:{polarity === "dark" ? "0" : "1"}</span>
              </button>
            </div>
          </div>

          {/* Mobile navigation row */}
          <nav
            aria-label="Mobile navigation"
            className="grid grid-cols-2 border-t border-line md:hidden"
          >
            {NAV_ITEMS.map((item, idx) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => playConfirm()}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-10 items-center justify-center gap-2 text-xs tracking-[0.12em] uppercase ${
                    idx > 0 ? "border-l border-line" : ""
                  } ${active ? "bg-fg text-bg" : "text-fg"}`}
                >
                  <span
                    className={
                      active ? "text-accent font-semibold" : "text-muted"
                    }
                  >
                    {item.index}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </header>

        <main
          id="main-content"
          className="bg-dither relative flex w-full flex-1 flex-col"
        >
          {children}
        </main>

        <footer className="w-full border-t border-line bg-bg text-[11px] tracking-[0.1em] uppercase">
          <div className="flex h-10 items-center justify-between px-4 sm:px-5">
            <span className="text-muted">{SITE_PROFILE.discipline}</span>
            <Link
              href="/about"
              onClick={() => playConfirm()}
              className="text-muted hover:text-fg"
            >
              {SITE_PROFILE.contact}
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
