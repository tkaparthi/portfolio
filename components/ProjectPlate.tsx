"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { ProjectMediaItem } from "@/data/projects";
import { useSystem } from "@/components/SystemProvider";
import {
  BayerBackdrop,
  type BayerBackdropSource,
} from "@/components/BayerBackdrop";

interface ProjectPlateProps {
  item: ProjectMediaItem;
  projectTitle: string;
  /** Compact thumbnail mode */
  compact?: boolean;
  /** Fill parent stage height & width (used in full-window DISPLAY stage) */
  fillHeight?: boolean;
  /** Render a subtle low-pixel ordered Bayer-dithered backdrop behind uncropped media */
  ditherBackdrop?: boolean;
  /** Animate generative placeholder (always capped, paused off-screen) */
  animate?: boolean;
  className?: string;
}

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

function drawPlateFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: ProjectMediaItem["plateVariant"],
  mode: number,
  tick: number,
  bg: string,
  fg: string,
  muted: string,
  line: string,
  accent: string
) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle edge calibration ticks
  ctx.fillStyle = line;
  for (let x = 0; x <= w; x += Math.max(24, Math.floor(w / 16))) {
    ctx.fillRect(x, 0, 1, 5);
    ctx.fillRect(x, h - 5, 1, 5);
  }
  for (let y = 0; y <= h; y += Math.max(24, Math.floor(h / 10))) {
    ctx.fillRect(0, y, 5, 1);
    ctx.fillRect(w - 5, y, 5, 1);
  }

  const stepTick = Math.floor(tick);

  if (variant === "animations") {
    const cols = mode === 2 ? 8 : 6;
    const rows = mode === 2 ? 5 : 4;
    const padX = w * 0.1;
    const padY = h * 0.14;
    const cellW = (w - padX * 2) / (cols - 1);
    const cellH = (h - padY * 2) / (rows - 1);

    const activeNode = (stepTick + mode * 5) % (cols * rows);
    const points: { x: number; y: number }[] = [];

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const phase = ((c + r + stepTick) % 4) - 1.5;
        const shiftX = mode === 1 ? phase * 6 : (c + stepTick) % 2 === 0 ? 4 : -4;
        const shiftY = mode === 0 ? (((r + stepTick) % 3) - 1) * 5 : 0;
        points.push({
          x: Math.round(padX + c * cellW + shiftX),
          y: Math.round(padY + r * cellH + shiftY),
        });
      }
    }

    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const i = r * cols + c;
        const p = points[i];
        if (c < cols - 1) {
          const right = points[i + 1];
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(right.x, right.y);
        }
        if (r < rows - 1) {
          const down = points[i + cols];
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(down.x, down.y);
        }
        if (
          mode !== 1 &&
          c < cols - 1 &&
          r < rows - 1 &&
          (c + r + stepTick) % 3 === 0
        ) {
          const diag = points[i + cols + 1];
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(diag.x, diag.y);
        }
      }
    }
    ctx.stroke();

    if (mode === 1) {
      const barCount = 9;
      for (let b = 0; b < barCount; b += 1) {
        const bw = Math.round(((b + stepTick) % 3 === 0 ? 0.24 : 0.08) * w);
        const bx = Math.round(
          (((b * 97 + stepTick * 23) % 100) / 100) * (w - bw)
        );
        const by = Math.round(padY + (b / barCount) * (h - padY * 2));
        ctx.fillStyle = b === stepTick % barCount ? accent : fg;
        ctx.fillRect(bx, by, bw, Math.max(4, Math.floor(h * 0.025)));
      }
    }

    points.forEach((p, idx) => {
      const isHot = idx === activeNode;
      ctx.fillStyle = isHot ? accent : fg;
      const size = isHot ? 10 : 4;
      ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      if (isHot) {
        ctx.strokeStyle = accent;
        ctx.strokeRect(p.x - 14, p.y - 14, 28, 28);
        ctx.fillStyle = accent;
        ctx.fillRect(0, p.y, w, 1);
        ctx.fillRect(p.x, 0, 1, h);
      }
    });
  } else if (variant === "video-editing") {
    const bandCount = mode === 2 ? 28 : 16;
    const bandH = Math.floor((h * 0.64) / bandCount);
    const startY = Math.floor(h * 0.16);

    for (let i = 0; i < bandCount; i += 1) {
      const y = startY + i * bandH;
      const hash = (i * 37 + stepTick * 11 + mode * 19) % 17;
      if (hash < 7) {
        const segW = Math.floor(((hash + 2) / 10) * w);
        const segX = Math.floor(
          (((i * 53 + stepTick * 17) % 10) / 10) * (w - segW)
        );
        ctx.fillStyle = fg;
        ctx.fillRect(segX, y, segW, Math.max(2, bandH - 3));
      } else {
        ctx.fillStyle = line;
        ctx.fillRect(w * 0.06, y + Math.floor(bandH / 2), w * 0.88, 1);
      }
    }

    const gates = mode === 1 ? 6 : 4;
    const gateW = w / gates;
    ctx.strokeStyle = fg;
    ctx.lineWidth = 1;
    for (let g = 1; g < gates; g += 1) {
      ctx.beginPath();
      ctx.moveTo(Math.round(g * gateW), 0);
      ctx.lineTo(Math.round(g * gateW), h);
      ctx.stroke();
    }

    const hotGate = (stepTick + mode) % gates;
    ctx.fillStyle = accent;
    ctx.fillRect(Math.round(hotGate * gateW), startY - 12, Math.round(gateW), 4);

    const tickY = Math.floor(h * 0.84);
    for (let x = 24; x < w - 24; x += 6) {
      const tall = (x / 6 + stepTick) % 8 === 0;
      ctx.fillStyle = tall ? fg : muted;
      ctx.fillRect(x, tickY, 2, tall ? 18 : 8);
    }

    const ff = String((stepTick * 3) % 24).padStart(2, "0");
    const ss = String(Math.floor((stepTick * 3) / 24) % 60).padStart(2, "0");
    ctx.fillStyle = fg;
    ctx.font = `600 ${Math.max(10, Math.floor(w * 0.016))}px monospace`;
    ctx.fillText(`00:00:${ss}:${ff}`, 24, startY - 18);
  } else if (variant === "graphic-design") {
    const px = Math.max(4, Math.floor(w / 88));
    const cols = Math.floor(w / px);
    const rows = Math.floor(h / px);
    const shift = (stepTick % 8) * 0.14;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const nx = c / cols;
        const ny = r / rows;
        let lum = 0;
        if (mode === 0) {
          lum = (Math.sin((nx * 5 + ny * 3 + shift) * Math.PI) + 1) * 0.5;
        } else if (mode === 1) {
          lum = ny > 0.45 && ny < 0.58 ? 1 - nx : nx;
        } else {
          const d = Math.max(Math.abs(nx - 0.5), Math.abs(ny - 0.5));
          lum = (Math.floor(d * 10 + shift) % 2) * 0.75 + 0.12;
        }
        const threshold = (BAYER_4X4[r % 4][c % 4] + 0.5) / 16;
        if (lum > threshold) {
          ctx.fillStyle = fg;
          ctx.fillRect(c * px, r * px, px, px);
        }
      }
    }

    const boxW = Math.floor(w * 0.28);
    const boxH = Math.floor(h * 0.22);
    const boxX = Math.floor(w * 0.08);
    const boxY = Math.floor(h * 0.12);
    ctx.fillStyle = bg;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = fg;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.fillStyle = accent;
    ctx.fillRect(boxX, boxY, 8, boxH);

    ctx.fillStyle = fg;
    ctx.font = `600 ${Math.max(11, Math.floor(w * 0.02))}px monospace`;
    ctx.fillText(`0${mode + 4}`, boxX + 18, boxY + Math.floor(boxH * 0.58));
  } else {
    if (mode === 1) {
      const marginX = Math.floor(w * 0.07);
      const marginY = Math.floor(h * 0.14);
      const gap = 12;
      const cellW = Math.floor((w - marginX * 2 - gap * 2) / 3);
      const cellH = Math.floor((h - marginY * 2 - gap) / 2);
      const hotFrame = stepTick % 6;

      ctx.fillStyle = line;
      for (let x = marginX; x < w - marginX; x += 22) {
        ctx.fillRect(x, 12, 12, 7);
        ctx.fillRect(x, h - 19, 12, 7);
      }

      for (let idx = 0; idx < 6; idx += 1) {
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const fx = marginX + col * (cellW + gap);
        const fy = marginY + row * (cellH + gap);

        ctx.strokeStyle = idx === hotFrame ? accent : fg;
        ctx.lineWidth = idx === hotFrame ? 2 : 1;
        ctx.strokeRect(fx, fy, cellW, cellH);
        ctx.lineWidth = 1;

        ctx.fillStyle = fg;
        const cut = ((idx + 1) / 7) * cellW;
        ctx.fillRect(fx + 2, fy + 2, Math.floor(cut), cellH - 4);
        ctx.fillStyle = bg;
        ctx.fillRect(
          fx + Math.floor(cut * 0.4),
          fy + Math.floor(cellH * 0.25),
          Math.floor(cellW * 0.3),
          Math.floor(cellH * 0.5)
        );

        ctx.fillStyle = idx === hotFrame ? accent : muted;
        ctx.font = "500 9px monospace";
        ctx.fillText(`${String(idx + 19).padStart(2, "0")}`, fx, fy - 4);
      }
    } else {
      const horizon = Math.floor(h * (mode === 0 ? 0.62 : 0.48));
      const vpX = Math.floor(w * (mode === 0 ? 0.64 : 0.5));

      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.floor(w * 0.46), 0);
      ctx.lineTo(vpX, horizon);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      for (let i = 1; i <= 7; i += 1) {
        const x = Math.floor((w / 8) * i);
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(vpX, horizon);
        ctx.stroke();
      }

      ctx.fillStyle = bg;
      ctx.fillRect(
        Math.floor(w * 0.16),
        Math.floor(h * 0.12),
        Math.floor(w * 0.08),
        Math.floor(h * 0.68)
      );

      const wedgeW = Math.floor(w * 0.4);
      const wedgeX = w - wedgeW - 24;
      const wedgeY = h - 24;
      const steps = 10;
      const sw = Math.floor(wedgeW / steps);
      for (let s = 0; s < steps; s += 1) {
        const v = Math.round(18 + (s / (steps - 1)) * (237 - 18));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(wedgeX + s * sw, wedgeY, sw, 10);
      }
      ctx.strokeStyle = fg;
      ctx.strokeRect(wedgeX, wedgeY, sw * steps, 10);

      ctx.fillStyle = accent;
      ctx.fillRect(vpX - 4, horizon - 4, 8, 8);
    }
  }
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv)(\?.*)?$/i;

function isVideoSource(
  src?: string,
  mediaType?: "image" | "video"
): boolean {
  if (!src) return false;
  if (mediaType === "video") return true;
  if (mediaType === "image") return false;
  return VIDEO_EXT_RE.test(src);
}

export function ProjectPlate({
  item,
  projectTitle,
  compact = false,
  fillHeight = false,
  ditherBackdrop = false,
  animate = true,
  className = "",
}: ProjectPlateProps) {
  const { polarity, reducedMotion } = useSystem();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [inView, setInView] = useState(true);
  const [pausedKey, setPausedKey] = useState<string | null>(null);
  const [activeAudio, setActiveAudio] = useState<{
    key: string;
    index: number;
  } | null>(null);

  const compositeFrames =
    item.items && item.items.length > 0 ? item.items : null;
  const hasRealMedia = Boolean(compositeFrames || item.src);
  const videoCount = compositeFrames
    ? compositeFrames.filter((f) => isVideoSource(f.src, f.mediaType)).length
    : isVideoSource(item.src, item.mediaType)
      ? 1
      : 0;
  const hasVideo = videoCount > 0;
  const slideKey = compositeFrames
    ? compositeFrames.map((f) => f.src).join("|")
    : (item.src ?? null);
  const paused = slideKey !== null && pausedKey === slideKey;
  const unmutedIndex =
    slideKey !== null && activeAudio?.key === slideKey
      ? activeAudio.index
      : null;

  // Observe visibility to pause generative canvas or videos when scrolled off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || (hasRealMedia && !hasVideo)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? false);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasRealMedia, hasVideo]);

  // Sync video playback across single or composite videos with visibility and reduced motion
  useEffect(() => {
    if (!hasVideo) return;
    const videos = videoRefs.current.filter(
      (v): v is HTMLVideoElement => v !== null
    );
    for (const video of videos) {
      if (!inView || paused || reducedMotion) {
        video.pause();
      } else {
        void video.play().catch(() => {
          // Ignore autoplay promise rejections if browser blocks playback
        });
      }
    }
  }, [hasVideo, slideKey, inView, paused, reducedMotion]);

  useEffect(() => {
    if (hasRealMedia) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue("--bg").trim() || "#f2f2f2";
    const fg = styles.getPropertyValue("--fg").trim() || "#121212";
    const muted = styles.getPropertyValue("--muted").trim() || "#565656";
    const line = styles.getPropertyValue("--line").trim() || "#c8c8c8";
    const accent = styles.getPropertyValue("--accent").trim() || "#ff3b00";

    const resizeAndDraw = (tickVal: number) => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(160, Math.floor(rect.width));
      const height = Math.max(90, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawPlateFrame(
        ctx,
        width,
        height,
        item.plateVariant,
        item.plateMode,
        tickVal,
        bg,
        fg,
        muted,
        line,
        accent
      );
    };

    resizeAndDraw(0);

    const shouldAnimate = animate && !reducedMotion && inView;
    if (!shouldAnimate) {
      const ro = new ResizeObserver(() => resizeAndDraw(0));
      ro.observe(container);
      return () => ro.disconnect();
    }

    let rafId = 0;
    let lastTime = 0;
    let tick = 0;
    const STEP_INTERVAL_MS = compact ? 320 : 240;

    const loop = (now: number) => {
      if (now - lastTime >= STEP_INTERVAL_MS) {
        lastTime = now;
        tick += 1;
        resizeAndDraw(tick);
      }
      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);

    const ro = new ResizeObserver(() => resizeAndDraw(tick));
    ro.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [
    hasRealMedia,
    item.plateVariant,
    item.plateMode,
    polarity,
    animate,
    reducedMotion,
    inView,
    compact,
  ]);

  const toggleAudioIndex = (idx: number) => {
    if (!slideKey) return;
    setActiveAudio((prev) =>
      prev && prev.key === slideKey && prev.index === idx
        ? null
        : { key: slideKey, index: idx }
    );
  };

  const hasTileLabels = Boolean(
    compositeFrames && !compact && compositeFrames.some((f) => f.label)
  );

  const backdropSources = useMemo<BayerBackdropSource[]>(() => {
    if (!ditherBackdrop) return [];
    if (item.items && item.items.length > 0) {
      const list: BayerBackdropSource[] = [];
      for (const frame of item.items) {
        const frameIsVideo = isVideoSource(frame.src, frame.mediaType);
        const src = frameIsVideo ? frame.poster : frame.src;
        if (src) {
          list.push({
            src,
            weight: frame.height > 0 ? frame.width / frame.height : 1,
          });
        }
      }
      return list;
    }
    if (item.src) {
      const singleIsVideo = isVideoSource(item.src, item.mediaType);
      const src = singleIsVideo ? item.poster : item.src;
      return src ? [{ src, weight: 1 }] : [];
    }
    return [];
  }, [ditherBackdrop, item]);

  // Full-stage fill (DISPLAY window) or uniform 16:9 frame, always uncropped object-contain
  return (
    <div
      ref={containerRef}
      data-plate-stage="true"
      className={`relative overflow-hidden bg-surface ${
        fillHeight
          ? "h-full w-full"
          : "aspect-[16/9] w-full border border-line"
      } ${className}`}
    >
      {ditherBackdrop && backdropSources.length > 0 && (
        <BayerBackdrop sources={backdropSources} />
      )}

      {compositeFrames ? (
        <>
          <div className="relative z-10 flex h-full w-full divide-x divide-line">
            {compositeFrames.map((frame, idx) => {
              const frameIsVideo = isVideoSource(frame.src, frame.mediaType);
              const aspectRatioWeight =
                frame.height > 0 ? frame.width / frame.height : 1;

              return (
                <div
                  key={frame.src}
                  style={{ flexGrow: aspectRatioWeight, flexBasis: 0 }}
                  className={`relative flex h-full min-w-0 flex-col overflow-hidden ${
                    ditherBackdrop ? "bg-transparent" : "bg-surface"
                  }`}
                >
                  <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
                    {frameIsVideo ? (
                      <video
                        key={frame.src}
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                        }}
                        src={frame.src}
                        poster={frame.poster}
                        aria-label={`${projectTitle} — ${frame.alt}`}
                        autoPlay={!reducedMotion}
                        muted={unmutedIndex !== idx}
                        loop
                        playsInline
                        preload="metadata"
                        className="block h-full w-full object-contain object-center"
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={frame.src}
                        src={frame.src}
                        alt={frame.alt}
                        width={frame.width}
                        height={frame.height}
                        loading={compact ? "eager" : "lazy"}
                        decoding="async"
                        className="block h-full w-full object-contain object-center"
                      />
                    )}
                  </div>

                  {hasTileLabels && (
                    <div className="flex h-7 shrink-0 items-center justify-center border-t border-line bg-bg px-2 text-[10px] tracking-[0.12em] text-muted uppercase">
                      <span className="truncate">{frame.label ?? ""}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {hasVideo && !compact && (
            <div
              className={`absolute right-2 z-20 flex items-stretch border border-line bg-bg/95 text-[11px] tracking-[0.12em] uppercase ${
                hasTileLabels ? "bottom-9" : "bottom-2"
              }`}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setPausedKey((prev) =>
                    prev === slideKey ? null : slideKey
                  );
                }}
                className="cursor-pointer px-2.5 py-1 text-fg hover:bg-fg hover:text-bg"
              >
                {paused ? "PLAY" : "PAUSE"}
              </button>
              {compositeFrames.map((frame, idx) => {
                if (!isVideoSource(frame.src, frame.mediaType)) return null;
                const isUnmuted = unmutedIndex === idx;
                return (
                  <button
                    key={frame.src}
                    type="button"
                    aria-pressed={isUnmuted}
                    aria-label={
                      isUnmuted
                        ? `Mute clip ${idx + 1}`
                        : `Unmute clip ${idx + 1}: ${frame.label ?? frame.alt}`
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleAudioIndex(idx);
                    }}
                    className={`cursor-pointer border-l border-line px-2.5 py-1 tabular-nums ${
                      isUnmuted
                        ? "bg-accent text-accent-fg font-semibold"
                        : "text-fg hover:bg-fg hover:text-bg"
                    }`}
                  >
                    SOUND {idx + 1}
                  </button>
                );
              })}
            </div>
          )}
        </>
      ) : item.src && hasVideo ? (
        <>
          <video
            key={item.src}
            ref={(el) => {
              videoRefs.current[0] = el;
            }}
            src={item.src}
            poster={item.poster}
            aria-label={`${projectTitle} — ${item.alt}`}
            autoPlay={!reducedMotion}
            muted={unmutedIndex !== 0}
            loop
            playsInline
            preload="metadata"
            className="relative z-10 block h-full w-full object-contain object-center"
          />
          {!compact && (
            <div className="absolute bottom-2 right-2 z-20 flex items-stretch border border-line bg-bg/95 text-[11px] tracking-[0.12em] uppercase">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setPausedKey((prev) =>
                    prev === slideKey ? null : slideKey
                  );
                }}
                className="cursor-pointer px-2.5 py-1 text-fg hover:bg-fg hover:text-bg"
              >
                {paused ? "PLAY" : "PAUSE"}
              </button>
              <button
                type="button"
                aria-pressed={unmutedIndex === 0}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  toggleAudioIndex(0);
                }}
                className={`cursor-pointer border-l border-line px-2.5 py-1 ${
                  unmutedIndex === 0
                    ? "bg-accent text-accent-fg font-semibold"
                    : "text-fg hover:bg-fg hover:text-bg"
                }`}
              >
                {unmutedIndex === 0 ? "SOUND" : "MUTED"}
              </button>
            </div>
          )}
        </>
      ) : item.src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={item.src}
          src={item.src}
          alt={item.alt}
          width={item.width}
          height={item.height}
          loading={compact ? "eager" : "lazy"}
          decoding="async"
          className="relative z-10 block h-full w-full object-contain object-center"
        />
      ) : (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${projectTitle} — ${item.alt}`}
          className="relative z-10 block h-full w-full"
        />
      )}
    </div>
  );
}
