"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PROJECTS } from "@/data/projects";
import { useSystem } from "@/components/SystemProvider";
import { ProceduralSignature } from "@/components/ProceduralSignature";
import { ProjectPlate } from "@/components/ProjectPlate";

const AUTO_CYCLE_MS = 5000;

export function IndexTable() {
  const { playTick, playConfirm } = useSystem();

  const [activeSlug, setActiveSlug] = useState<string>(
    PROJECTS[0]?.slug ?? ""
  );
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [activeFrameBySlug, setActiveFrameBySlug] = useState<
    Record<string, number>
  >({});

  const activeProject =
    PROJECTS.find((p) => p.slug === activeSlug) ?? PROJECTS[0];

  const stopAutoCycle = useCallback(() => {
    setAutoCycle(false);
  }, []);

  // Slow stepped auto-cycle across files until the user selects or interacts
  useEffect(() => {
    if (!autoCycle || PROJECTS.length <= 1) return;

    const timer = window.setTimeout(() => {
      const idx = PROJECTS.findIndex((p) => p.slug === activeSlug);
      const nextIdx = ((idx >= 0 ? idx : 0) + 1) % PROJECTS.length;
      const nextSlug = PROJECTS[nextIdx]?.slug;
      if (!nextSlug) return;
      setActiveSlug(nextSlug);
      setActiveFrameBySlug((prev) =>
        prev[nextSlug] === 0 ? prev : { ...prev, [nextSlug]: 0 }
      );
    }, AUTO_CYCLE_MS);

    return () => window.clearTimeout(timer);
  }, [autoCycle, activeSlug]);

  const selectTab = useCallback(
    (slug: string) => {
      setAutoCycle(false);
      if (slug === activeSlug) {
        playTick(1600);
        return;
      }
      playConfirm();
      setActiveSlug(slug);
    },
    [activeSlug, playConfirm, playTick]
  );

  const selectFrame = useCallback(
    (slug: string, idx: number) => {
      setAutoCycle(false);
      setActiveFrameBySlug((prev) => ({ ...prev, [slug]: idx }));
      playTick(1600 + idx * 120);
    },
    [playTick]
  );

  const stepFrame = useCallback(
    (slug: string, delta: number) => {
      const project = PROJECTS.find((p) => p.slug === slug);
      if (!project || project.media.length === 0) return;
      setAutoCycle(false);
      const total = project.media.length;
      setActiveFrameBySlug((prev) => {
        const current = prev[slug] ?? 0;
        const next = (current + delta + total) % total;
        return { ...prev, [slug]: next };
      });
      playTick(delta > 0 ? 1850 : 1500);
    },
    [playTick]
  );

  // Keyboard navigation: ↑/↓/Home/End switch file row; Enter opens hovered row; ←/→ and 1–9 switch slides in the Display window
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (activeSlug && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
        e.preventDefault();
        stepFrame(activeSlug, e.key === "ArrowRight" ? 1 : -1);
        return;
      }

      if (activeSlug && e.key >= "1" && e.key <= "9") {
        const project = PROJECTS.find((p) => p.slug === activeSlug);
        const idx = Number(e.key) - 1;
        if (project && idx < project.media.length) {
          e.preventDefault();
          selectFrame(activeSlug, idx);
        }
        return;
      }

      if (
        e.key === "ArrowDown" ||
        e.key === "ArrowUp" ||
        e.key === "Home" ||
        e.key === "End"
      ) {
        if (PROJECTS.length === 0) return;
        e.preventDefault();
        setAutoCycle(false);
        const idx = PROJECTS.findIndex((p) => p.slug === activeSlug);
        const currentIdx = idx >= 0 ? idx : 0;
        const nextIdx =
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? PROJECTS.length - 1
              : e.key === "ArrowDown"
                ? (currentIdx + 1) % PROJECTS.length
                : (currentIdx - 1 + PROJECTS.length) % PROJECTS.length;
        const nextProject = PROJECTS[nextIdx];
        if (nextProject) {
          setActiveSlug(nextProject.slug);
          setHoveredSlug(null);
          playTick(1500 + nextIdx * 90);
        }
      } else if (e.key === "Enter" && hoveredSlug) {
        const activeEl = document.activeElement;
        if (
          activeEl &&
          (activeEl.tagName === "A" || activeEl.tagName === "BUTTON")
        ) {
          return;
        }
        e.preventDefault();
        selectTab(hoveredSlug);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hoveredSlug, activeSlug, playTick, selectTab, stepFrame, selectFrame]);

  if (!activeProject) return null;

  const activeFrameIdx = Math.min(
    activeFrameBySlug[activeProject.slug] ?? 0,
    Math.max(0, activeProject.media.length - 1)
  );
  const activeMedia =
    activeProject.media[activeFrameIdx] ?? activeProject.media[0];
  const totalLabel = String(activeProject.media.length).padStart(2, "0");
  const currentLabel = String(activeFrameIdx + 1).padStart(2, "0");
  const totalFilesLabel = String(PROJECTS.length).padStart(2, "0");

  return (
    <div className="animate-flicker-in flex flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-4">
      {/* Top Window: Files Index */}
      <section
        aria-label="Files window"
        data-window="files"
        className="shrink-0 border border-line-strong bg-bg"
      >
        {/* Minimal Window Title Bar */}
        <div className="flex items-center justify-between border-b border-line-strong bg-surface px-3.5 py-2 text-[11px] tracking-[0.12em] uppercase sm:px-5">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-1.5 w-1.5 bg-accent"
              aria-hidden="true"
            />
            <span className="font-semibold text-fg">FILES</span>
          </div>
          <div className="flex items-center gap-3 text-muted tabular-nums">
            {autoCycle && <span>AUTO</span>}
            <span>{totalFilesLabel} ITEMS</span>
          </div>
        </div>

        {/* Desktop Column Headers */}
        <div
          aria-hidden="true"
          className="hidden grid-cols-[64px_minmax(240px,1fr)_88px_220px_56px] border-b border-line bg-bg text-[10px] tracking-[0.12em] text-muted uppercase md:grid"
        >
          <div className="border-r border-line px-5 py-1.5">IDX</div>
          <div className="border-r border-line px-5 py-1.5">TITLE</div>
          <div className="border-r border-line px-5 py-1.5">YEAR</div>
          <div className="border-r border-line px-5 py-1.5">SIGNATURE</div>
          <div className="px-4 py-1.5 text-right" />
        </div>

        {/* Unbroken File Rows */}
        <div
          role="tablist"
          aria-label="Portfolio sections"
          aria-orientation="vertical"
          className="divide-y divide-line"
        >
          {PROJECTS.map((project, rowIdx) => {
            const isActive = activeProject.slug === project.slug;
            const isHovered = hoveredSlug === project.slug;

            return (
              <button
                key={project.slug}
                type="button"
                role="tab"
                id={`file-tab-${project.slug}`}
                aria-selected={isActive}
                aria-controls="display-window-panel"
                onClick={() => selectTab(project.slug)}
                onMouseEnter={() => {
                  setHoveredSlug(project.slug);
                  if (!isActive) playTick(1400 + rowIdx * 90);
                }}
                onMouseLeave={() => {
                  setHoveredSlug((prev) =>
                    prev === project.slug ? null : prev
                  );
                }}
                className={`relative flex w-full cursor-pointer items-center justify-between text-left md:grid md:grid-cols-[64px_minmax(240px,1fr)_88px_220px_56px] md:items-stretch ${
                  isActive ? "bg-surface text-fg" : "bg-bg text-fg"
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-accent"
                  />
                )}

                {/* Mobile Left Group + Desktop IDX/TITLE */}
                <div className="flex min-w-0 items-center gap-3 px-3.5 py-2.5 md:contents">
                  <div className="flex shrink-0 items-center text-[12px] font-semibold tracking-[0.12em] tabular-nums md:border-r md:border-line md:px-5 md:py-2">
                    <span
                      className={
                        isActive || isHovered ? "text-accent" : "text-fg"
                      }
                    >
                      {project.index}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-center md:border-r md:border-line md:px-5 md:py-2">
                    <span className="truncate font-sans text-[14px] font-medium tracking-[-0.01em] uppercase md:text-[15px]">
                      {project.title}
                    </span>
                  </div>
                </div>

                {/* Mobile Right Group + Desktop YEAR/SIGNATURE/INDICATOR */}
                <div className="flex shrink-0 items-center gap-3 px-3.5 py-2.5 md:contents">
                  <div className="flex items-center text-[12px] tracking-[0.08em] text-muted tabular-nums md:border-r md:border-line md:px-5 md:py-2 md:text-fg">
                    {project.year}
                  </div>

                  <div className="hidden items-center border-r border-line px-5 py-1.5 md:flex">
                    <ProceduralSignature
                      title={project.title}
                      year={project.year}
                      variant="compact"
                    />
                  </div>

                  <div className="flex items-center justify-end text-xs md:px-4 md:py-2">
                    <span
                      aria-hidden="true"
                      className={
                        isActive
                          ? "text-accent font-semibold"
                          : isHovered
                            ? "text-accent"
                            : "text-muted"
                      }
                    >
                      {isActive ? "■" : "→"}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Window: Display Viewport */}
      <section
        aria-label="Display window"
        data-window="display"
        onClickCapture={stopAutoCycle}
        className="flex flex-1 flex-col border border-line-strong bg-bg"
      >
        {/* Display Header Bar */}
        <div className="flex shrink-0 items-stretch justify-between border-b border-line-strong bg-surface text-[11px] tracking-[0.12em] uppercase">
          <div className="flex min-w-0 flex-1 items-center gap-2 px-3.5 py-2 sm:gap-2.5 sm:px-5">
            <span className="shrink-0 font-semibold text-accent tabular-nums">
              {activeProject.index}
            </span>
            <span className="shrink-0 text-muted" aria-hidden="true">
              —
            </span>
            <h2 className="truncate font-semibold text-fg">
              {activeProject.title}
            </h2>
          </div>

          <div className="flex shrink-0 items-stretch border-l border-line">
            <span className="flex items-center px-3 font-semibold text-accent tabular-nums sm:px-4">
              {currentLabel}/{totalLabel}
            </span>
            <Link
              href={`/work/${activeProject.slug}`}
              onClick={() => playConfirm()}
              onMouseEnter={() => playTick(2100)}
              className="flex items-center gap-1.5 border-l border-line bg-fg px-3 font-semibold tracking-[0.12em] text-bg uppercase hover:bg-accent hover:text-accent-fg sm:gap-2 sm:px-4"
            >
              <span>OPEN {activeProject.index}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {/* Display Body: Full-Window Media Stage + Minimal Bottom Label & Switcher Bar */}
        <div
          id="display-window-panel"
          role="tabpanel"
          aria-labelledby={`file-tab-${activeProject.slug}`}
          className="flex flex-1 flex-col min-h-0"
        >
          {/* Full-Window Preview Stage */}
          <div className="relative min-h-[220px] w-full flex-1 bg-surface md:min-h-[320px]">
            <div className="absolute inset-0">
              <ProjectPlate
                item={activeMedia}
                projectTitle={activeProject.title}
                fillHeight={true}
                ditherBackdrop={true}
                animate={true}
              />
            </div>
          </div>

          {/* Slim Bottom Label & Switcher Bar */}
          <div className="flex shrink-0 flex-col items-stretch justify-between border-t border-line bg-bg text-xs tracking-[0.08em] md:flex-row">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 px-3.5 py-2 sm:px-5">
              <span className="shrink-0 font-semibold text-accent tabular-nums">
                {currentLabel}
              </span>
              <span className="truncate text-fg">{activeMedia.caption}</span>
            </div>

            <div className="flex shrink-0 items-stretch border-t border-line md:border-l md:border-t-0">
              <button
                type="button"
                onClick={() => stepFrame(activeProject.slug, -1)}
                aria-label={`Previous piece in ${activeProject.title}`}
                className="shrink-0 cursor-pointer px-2.5 py-2 text-[11px] font-medium tracking-[0.12em] text-fg uppercase hover:bg-fg hover:text-bg sm:px-3"
              >
                ← PREV
              </button>

              <div
                role="group"
                aria-label={`Select piece in ${activeProject.title}`}
                className="flex flex-1 items-stretch border-l border-line md:flex-initial"
              >
                {activeProject.media.map((mediaItem, idx) => {
                  const selected = idx === activeFrameIdx;
                  return (
                    <button
                      key={mediaItem.id}
                      type="button"
                      onClick={() => selectFrame(activeProject.slug, idx)}
                      aria-pressed={selected}
                      aria-label={`Piece ${mediaItem.id}: ${mediaItem.caption}`}
                      className={`flex-1 cursor-pointer px-2 py-2 text-center text-[11px] tracking-[0.12em] tabular-nums md:flex-initial md:px-3.5 ${
                        idx > 0 ? "border-l border-line" : ""
                      } ${
                        selected
                          ? "bg-accent text-accent-fg font-semibold"
                          : "bg-bg text-muted hover:bg-fg hover:text-bg"
                      }`}
                    >
                      {mediaItem.id}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepFrame(activeProject.slug, 1)}
                aria-label={`Next piece in ${activeProject.title}`}
                className="shrink-0 cursor-pointer border-l border-line px-2.5 py-2 text-[11px] font-medium tracking-[0.12em] text-fg uppercase hover:bg-fg hover:text-bg sm:px-3"
              >
                NEXT →
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
