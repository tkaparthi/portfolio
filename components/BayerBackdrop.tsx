"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useSystem, type Polarity } from "@/components/SystemProvider";

export interface BayerBackdropSource {
  src: string;
  weight?: number;
}

interface BayerBackdropProps {
  sources: BayerBackdropSource[];
  className?: string;
}

// Standard 8x8 ordered Bayer threshold matrix (values 0..63)
const BAYER_8X8: readonly (readonly number[])[] = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

// Offset achromatic palette colors matching app/globals.css (no pure #000000 or #FFFFFF)
const PALETTE: Record<
  Polarity,
  {
    surface: readonly [number, number, number];
    fg: readonly [number, number, number];
    dotOpacity: number;
  }
> = {
  light: {
    surface: [232, 232, 232], // --surface #E8E8E8
    fg: [18, 18, 18], // --fg #121212
    dotOpacity: 0.17,
  },
  dark: {
    surface: [27, 27, 27], // --surface #1B1B1B
    fg: [237, 237, 237], // --fg #EDEDED
    dotOpacity: 0.15,
  },
};

const MAX_DITHER_CACHE_ENTRIES = 120;
const imageCache = new Map<string, Promise<HTMLImageElement | null>>();
const ditherCache = new Map<string, ImageData>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = "async";
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        resolve(img);
      } else {
        resolve(null);
      }
    };
    img.onerror = () => {
      imageCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

function drawCoverSlice(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  if (dw <= 0 || dh <= 0) return;
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  if (sw <= 0 || sh <= 0) return;

  const targetRatio = dw / dh;
  const sourceRatio = sw / sh;

  let sx = 0;
  let sy = 0;
  let cropW = sw;
  let cropH = sh;

  if (sourceRatio > targetRatio) {
    cropW = sh * targetRatio;
    sx = (sw - cropW) * 0.5;
  } else {
    cropH = sw / targetRatio;
    sy = (sh - cropH) * 0.5;
  }

  ctx.drawImage(img, sx, sy, cropW, cropH, dx, dy, dw, dh);
}

function computeGridSize(width: number, height: number): [number, number] {
  const gridW = width >= 640 ? 160 : 88;
  const aspect = height / Math.max(1, width);
  const gridH = Math.max(32, Math.min(200, Math.round(gridW * aspect)));
  return [gridW, gridH];
}

function buildBayerImageData(
  loaded: { img: HTMLImageElement; weight: number }[],
  gridW: number,
  gridH: number,
  polarity: Polarity
): ImageData | null {
  const scratch = document.createElement("canvas");
  scratch.width = gridW;
  scratch.height = gridH;
  const sctx = scratch.getContext("2d", { willReadFrequently: true });
  if (!sctx) return null;

  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = "medium";

  const totalWeight = loaded.reduce((acc, item) => acc + item.weight, 0) || 1;
  let cursorX = 0;

  for (let i = 0; i < loaded.length; i += 1) {
    const entry = loaded[i];
    const nextX =
      i === loaded.length - 1
        ? gridW
        : Math.round(
            cursorX + (entry.weight / totalWeight) * gridW
          );
    const sliceW = Math.max(1, nextX - cursorX);
    drawCoverSlice(sctx, entry.img, cursorX, 0, sliceW, gridH);
    cursorX = nextX;
  }

  let srcPixels: Uint8ClampedArray;
  try {
    srcPixels = sctx.getImageData(0, 0, gridW, gridH).data;
  } catch {
    return null;
  }

  const pixelCount = gridW * gridH;
  const luma = new Float32Array(pixelCount);
  const hist = new Uint32Array(256);

  for (let i = 0; i < pixelCount; i += 1) {
    const off = i * 4;
    const yVal =
      (0.299 * srcPixels[off] +
        0.587 * srcPixels[off + 1] +
        0.114 * srcPixels[off + 2]) /
      255;
    luma[i] = yVal;
    const bin = Math.max(0, Math.min(255, Math.round(yVal * 255)));
    hist[bin] += 1;
  }

  // Gentle 5th..95th percentile contrast normalization so dark or high-key frames still carry rich Bayer texture
  const lowTarget = Math.floor(pixelCount * 0.05);
  const highTarget = Math.floor(pixelCount * 0.95);
  let cumulative = 0;
  let pLowBin = 0;
  let pHighBin = 255;
  let foundLow = false;

  for (let b = 0; b < 256; b += 1) {
    cumulative += hist[b];
    if (!foundLow && cumulative >= lowTarget) {
      pLowBin = b;
      foundLow = true;
    }
    if (cumulative >= highTarget) {
      pHighBin = b;
      break;
    }
  }

  const pLow = Math.min(pLowBin / 255, 0.35);
  const pHigh = Math.max(pHighBin / 255, pLow + 0.25);
  const invRange = 1 / (pHigh - pLow);

  const { surface, fg, dotOpacity } = PALETTE[polarity];
  const dotR = Math.round(surface[0] + (fg[0] - surface[0]) * dotOpacity);
  const dotG = Math.round(surface[1] + (fg[1] - surface[1]) * dotOpacity);
  const dotB = Math.round(surface[2] + (fg[2] - surface[2]) * dotOpacity);

  const out = sctx.createImageData(gridW, gridH);
  const dst = out.data;
  const isLight = polarity === "light";

  for (let y = 0; y < gridH; y += 1) {
    const bayerRow = BAYER_8X8[y & 7];
    const rowOffset = y * gridW;

    for (let x = 0; x < gridW; x += 1) {
      const idx = rowOffset + x;
      let norm = (luma[idx] - pLow) * invRange;
      if (norm < 0) norm = 0;
      else if (norm > 1) norm = 1;

      // Subtle gamma + tone clamp so neither shadows nor highlights collapse into solid blocks
      const toned = 0.08 + Math.pow(norm, 0.95) * 0.84;
      const density = isLight ? 1 - toned : toned;
      const threshold = (bayerRow[x & 7] + 0.5) / 64;

      const outOff = idx * 4;
      if (density > threshold) {
        dst[outOff] = dotR;
        dst[outOff + 1] = dotG;
        dst[outOff + 2] = dotB;
      } else {
        dst[outOff] = surface[0];
        dst[outOff + 1] = surface[1];
        dst[outOff + 2] = surface[2];
      }
      dst[outOff + 3] = 255;
    }
  }

  return out;
}

function storeInCache(key: string, data: ImageData) {
  if (ditherCache.size >= MAX_DITHER_CACHE_ENTRIES) {
    const oldestKey = ditherCache.keys().next().value;
    if (oldestKey !== undefined) {
      ditherCache.delete(oldestKey);
    }
  }
  ditherCache.set(key, data);
}

export function BayerBackdrop({
  sources,
  className = "",
}: BayerBackdropProps) {
  const { polarity } = useSystem();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const sourcesKey = useMemo(
    () =>
      sources
        .map((s) => `${s.src}@${(s.weight ?? 1).toFixed(3)}`)
        .join("|"),
    [sources]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sources.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let lastGridKey = "";

    const paintImageData = (data: ImageData, gridW: number, gridH: number) => {
      if (canvas.width !== gridW || canvas.height !== gridH) {
        canvas.width = gridW;
        canvas.height = gridH;
      }
      ctx.putImageData(data, 0, 0);
    };

    const renderForCurrentSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;

      const [gridW, gridH] = computeGridSize(rect.width, rect.height);
      const cacheKey = `${sourcesKey}::${polarity}::${gridW}x${gridH}`;
      if (cacheKey === lastGridKey) return;

      const cached = ditherCache.get(cacheKey);
      if (cached) {
        lastGridKey = cacheKey;
        paintImageData(cached, gridW, gridH);
        return;
      }

      void Promise.all(
        sources.map(async (s) => ({
          img: await loadImage(s.src),
          weight: s.weight && s.weight > 0 ? s.weight : 1,
        }))
      ).then((results) => {
        if (cancelled) return;
        const loaded = results.filter(
          (r): r is { img: HTMLImageElement; weight: number } => r.img !== null
        );
        if (loaded.length === 0) return;

        // Re-check latest size in case container resized while images loaded
        const latestRect = canvas.getBoundingClientRect();
        if (latestRect.width < 4 || latestRect.height < 4) return;
        const [latestW, latestH] = computeGridSize(
          latestRect.width,
          latestRect.height
        );
        const latestKey = `${sourcesKey}::${polarity}::${latestW}x${latestH}`;

        const alreadyCached = ditherCache.get(latestKey);
        if (alreadyCached) {
          lastGridKey = latestKey;
          paintImageData(alreadyCached, latestW, latestH);
          return;
        }

        const rendered = buildBayerImageData(
          loaded,
          latestW,
          latestH,
          polarity
        );
        if (!rendered || cancelled) return;

        storeInCache(latestKey, rendered);
        lastGridKey = latestKey;
        paintImageData(rendered, latestW, latestH);
      });
    };

    renderForCurrentSize();

    const ro = new ResizeObserver(() => {
      renderForCurrentSize();
    });
    ro.observe(canvas);

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [sources, sourcesKey, polarity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-bayer-backdrop="true"
      style={{ imageRendering: "pixelated" }}
      className={`pointer-events-none absolute inset-0 z-0 h-full w-full select-none ${className}`}
    />
  );
}
