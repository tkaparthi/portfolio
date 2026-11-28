"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectRecord } from "@/data/projects";
import { useSystem } from "@/components/SystemProvider";
import { ProjectPlate } from "@/components/ProjectPlate";

interface ProjectDetailViewProps {
  project: ProjectRecord;
  prevProject: ProjectRecord;
  nextProject: ProjectRecord;
}

export function ProjectDetailView({
  project,
  prevProject,
  nextProject,
}: ProjectDetailViewProps) {
  const router = useRouter();
  const { playTick, playConfirm } = useSystem();
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);

  const totalFrames = project.media.length;

  const stepFrame = useCallback(
    (delta: number) => {
      if (totalFrames === 0) return;
      setActiveFrameIdx((prev) => (prev + delta + totalFrames) % totalFrames);
      playTick(delta > 0 ? 1850 : 1500);
    },
    [totalFrames, playTick]
  );

  // Keyboard shortcuts: ←/→ and 1–9 switch pieces; [ / ] switch sections
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepFrame(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepFrame(1);
      } else if (e.key === "[") {
        playConfirm();
        router.push(`/work/${prevProject.slug}`);
      } else if (e.key === "]") {
        playConfirm();
        router.push(`/work/${nextProject.slug}`);
      } else if (e.key >= "1" && e.key <= "9") {
        const idx = Number(e.key) - 1;
        if (idx < totalFrames) {
          setActiveFrameIdx(idx);
          playTick(1600 + idx * 140);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    router,
    prevProject.slug,
    nextProject.slug,
    totalFrames,
    stepFrame,
    playConfirm,
    playTick,
  ]);

  const activeMedia = project.media[activeFrameIdx] ?? project.media[0];
  const currentLabel = String(activeFrameIdx + 1).padStart(2, "0");
  const totalLabel = String(totalFrames).padStart(2, "0");

  return (
    <article className="animate-flicker-in flex flex-1 flex-col">
      {/* Header Bar */}
      <div className="grid grid-cols-1 border-b border-line-strong md:grid-cols-[auto_1fr]">
        <Link
          href="/"
          onClick={() => playConfirm()}
          onMouseEnter={() => playTick(1700)}
          className="flex items-center gap-2 border-b border-line px-4 py-3 text-xs tracking-[0.12em] text-muted uppercase hover:bg-fg hover:text-bg sm:px-5 md:border-b-0 md:border-r"
        >
          <span aria-hidden="true">←</span>
          <span>INDEX</span>
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <div className="flex items-baseline gap-3">
            <span className="text-[13px] font-semibold tracking-[0.12em] text-accent">
              {project.index}
            </span>
            <h1 className="font-sans text-lg font-medium tracking-[-0.015em] text-fg uppercase sm:text-xl">
              {project.title}
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs tracking-[0.1em] text-muted uppercase tabular-nums">
            <span>{totalLabel} ITEMS</span>
            <span aria-hidden="true">/</span>
            <span>{project.year}</span>
          </div>
        </div>
      </div>

      {/* Full-Width Primary Media Stage */}
      <section aria-label="Primary media viewer" className="w-full border-b border-line">
        <div className="w-full bg-surface">
          <ProjectPlate
            item={activeMedia}
            projectTitle={project.title}
            ditherBackdrop={true}
            animate={true}
            className="border-0"
          />
        </div>

        {/* Frame Switcher */}
        <div className="flex flex-col items-stretch justify-between border-t border-line bg-bg text-xs tracking-[0.08em] md:flex-row">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 px-4 py-2.5 sm:px-5">
            <span className="shrink-0 font-semibold text-accent tabular-nums">
              {currentLabel}/{totalLabel}
            </span>
            <span className="truncate text-fg">{activeMedia.caption}</span>
          </div>

          <div className="flex shrink-0 items-stretch border-t border-line md:border-l md:border-t-0">
            <button
              type="button"
              onClick={() => stepFrame(-1)}
              aria-label="Previous piece"
              className="shrink-0 cursor-pointer px-3 py-2.5 text-[11px] font-medium tracking-[0.12em] text-fg uppercase hover:bg-fg hover:text-bg sm:px-3.5"
            >
              ← PREV
            </button>

            <div
              role="group"
              aria-label="Select media plate"
              className="flex flex-1 items-stretch border-l border-line md:flex-initial"
            >
              {project.media.map((m, idx) => {
                const selected = idx === activeFrameIdx;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveFrameIdx(idx);
                      playTick(1600 + idx * 140);
                    }}
                    aria-pressed={selected}
                    aria-label={`Piece ${m.id}: ${m.caption}`}
                    className={`flex-1 cursor-pointer px-2.5 py-2.5 text-center text-xs tracking-[0.12em] tabular-nums md:flex-initial md:px-4 ${
                      idx > 0 ? "border-l border-line" : ""
                    } ${
                      selected
                        ? "bg-accent text-accent-fg font-semibold"
                        : "text-muted hover:bg-fg hover:text-bg"
                    }`}
                  >
                    {m.id}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepFrame(1)}
              aria-label="Next piece"
              className="shrink-0 cursor-pointer border-l border-line px-3 py-2.5 text-[11px] font-medium tracking-[0.12em] text-fg uppercase hover:bg-fg hover:text-bg sm:px-3.5"
            >
              NEXT →
            </button>
          </div>
        </div>
      </section>

      {/* Uniform 16:9 Plate Sequence Grid */}
      <section
        aria-label="Project plates"
        className="w-full border-b border-line bg-line"
      >
        <div className="grid grid-cols-1 gap-px md:grid-cols-2">
          {project.media.map((item) => (
            <figure
              key={item.id}
              className="flex flex-col bg-bg p-4 sm:p-5"
            >
              <figcaption className="mb-3 truncate text-xs tracking-[0.08em] text-muted">
                <span className="font-semibold text-accent tabular-nums">
                  {project.index}.{item.id}
                </span>{" "}
                — {item.caption}
              </figcaption>
              <ProjectPlate
                item={item}
                projectTitle={project.title}
                animate={true}
              />
            </figure>
          ))}
          {project.media.length % 2 === 1 && (
            <div aria-hidden="true" className="hidden bg-bg md:block" />
          )}
        </div>
      </section>

      {/* Next / Previous Navigation by Index Number */}
      <nav
        aria-label="Adjacent project navigation"
        className="grid w-full grid-cols-1 divide-y divide-line bg-transparent sm:grid-cols-2 sm:divide-x sm:divide-y-0"
      >
        <Link
          href={`/work/${prevProject.slug}`}
          onClick={() => playConfirm()}
          onMouseEnter={() => playTick(1500)}
          className="group flex flex-col gap-1.5 px-4 py-5 hover:bg-fg hover:text-bg sm:px-5"
        >
          <span className="text-[11px] tracking-[0.12em] text-muted uppercase group-hover:text-bg/75">
            ← {prevProject.index}
          </span>
          <span className="font-sans text-[15px] font-medium tracking-[-0.01em] uppercase">
            {prevProject.title}
          </span>
        </Link>

        <Link
          href={`/work/${nextProject.slug}`}
          onClick={() => playConfirm()}
          onMouseEnter={() => playTick(1950)}
          className="group flex flex-col items-end gap-1.5 px-4 py-5 text-right hover:bg-fg hover:text-bg sm:px-5"
        >
          <span className="text-[11px] tracking-[0.12em] text-muted uppercase group-hover:text-bg/75">
            {nextProject.index} →
          </span>
          <span className="font-sans text-[15px] font-medium tracking-[-0.01em] uppercase">
            {nextProject.title}
          </span>
        </Link>
      </nav>
    </article>
  );
}
