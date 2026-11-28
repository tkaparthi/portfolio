"use client";

import React, { useMemo } from "react";
import { generateSignature } from "@/lib/signature";

interface ProceduralSignatureProps {
  title: string;
  year: string | number;
  variant?: "compact" | "strip" | "specimen";
  className?: string;
}

/**
 * Deterministic procedural barcode + binary pixel matrix derived from title + year.
 */
export function ProceduralSignature({
  title,
  year,
  variant = "compact",
  className = "",
}: ProceduralSignatureProps) {
  const sig = useMemo(() => generateSignature(title, year, 20, 6), [title, year]);

  if (variant === "strip") {
    return (
      <div className={`w-full ${className}`} aria-hidden="true">
        <svg
          viewBox={`0 0 ${sig.barcodeWidth} 16`}
          preserveAspectRatio="none"
          className="block h-4 w-full"
          shapeRendering="crispEdges"
        >
          {sig.bars.map((bar, i) => (
            <rect
              key={i}
              x={bar.x}
              y={0}
              width={bar.w}
              height={bar.accent ? 16 : i % 5 === 0 ? 16 : 12}
              fill={bar.accent ? "var(--accent)" : "currentColor"}
            />
          ))}
        </svg>
      </div>
    );
  }

  if (variant === "specimen") {
    const cell = 6;
    const gap = 2;
    const matrixW = sig.cols * (cell + gap) - gap;
    const matrixH = sig.rows * (cell + gap) - gap;

    return (
      <div
        className={`border border-line bg-bg p-3 ${className}`}
        aria-label={`Procedural signature ${sig.hex} for ${title} (${year})`}
      >
        <div className="mb-2 text-[10px] tracking-[0.12em] text-muted uppercase">
          {sig.hex}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <svg
            viewBox={`0 0 ${sig.barcodeWidth} 28`}
            preserveAspectRatio="none"
            className="block h-9 w-full"
            shapeRendering="crispEdges"
          >
            {sig.bars.map((bar, i) => (
              <rect
                key={i}
                x={bar.x}
                y={0}
                width={bar.w}
                height={bar.accent ? 28 : i % 4 === 0 ? 28 : 22}
                fill={bar.accent ? "var(--accent)" : "currentColor"}
              />
            ))}
          </svg>

          <svg
            viewBox={`0 0 ${matrixW} ${matrixH}`}
            className="block h-9 w-auto shrink-0"
            shapeRendering="crispEdges"
          >
            {sig.matrix.map((row, r) =>
              row.map((val, c) =>
                val === 0 ? null : (
                  <rect
                    key={`${r}-${c}`}
                    x={c * (cell + gap)}
                    y={r * (cell + gap)}
                    width={cell}
                    height={cell}
                    fill={val === 2 ? "var(--accent)" : "currentColor"}
                  />
                )
              )
            )}
          </svg>
        </div>
      </div>
    );
  }

  const cell = 3;
  const gap = 1;
  const matrixW = sig.cols * (cell + gap) - gap;
  const matrixH = sig.rows * (cell + gap) - gap;

  return (
    <div
      className={`flex items-center gap-2.5 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${sig.barcodeWidth} 18`}
        preserveAspectRatio="none"
        className="block h-[18px] w-[96px] shrink-0"
        shapeRendering="crispEdges"
      >
        {sig.bars.map((bar, i) => (
          <rect
            key={i}
            x={bar.x}
            y={0}
            width={bar.w}
            height={bar.accent ? 18 : i % 4 === 0 ? 18 : 14}
            fill={bar.accent ? "var(--accent)" : "currentColor"}
          />
        ))}
      </svg>

      <svg
        viewBox={`0 0 ${matrixW} ${matrixH}`}
        className="hidden h-[18px] w-auto shrink-0 xl:block"
        shapeRendering="crispEdges"
      >
        {sig.matrix.map((row, r) =>
          row.map((val, c) =>
            val === 0 ? null : (
              <rect
                key={`${r}-${c}`}
                x={c * (cell + gap)}
                y={r * (cell + gap)}
                width={cell}
                height={cell}
                fill={val === 2 ? "var(--accent)" : "currentColor"}
              />
            )
          )
        )}
      </svg>
    </div>
  );
}
