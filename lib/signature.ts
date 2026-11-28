/**
 * Deterministic procedural signature generator.
 * Hashes a project's title and year into a reproducible 1D barcode,
 * 2D pixel matrix, hex digest, and binary telemetry readout.
 */

export interface BarcodeBar {
  /** Horizontal x offset in grid units */
  x: number;
  /** Bar width in grid units (1, 2, or 3) */
  w: number;
  /** Whether this bar is the single signal-accent bar */
  accent: boolean;
}

export interface ProceduralSignatureData {
  /** Deterministic seed integer */
  seed: number;
  /** Formatted 16-character hex fingerprint */
  hex: string;
  /** 32-bit binary sequence */
  binary: string;
  /** 1D variable-width barcode bars */
  bars: BarcodeBar[];
  /** Total horizontal units of the 1D barcode */
  barcodeWidth: number;
  /** 2D pixel matrix rows (0 = off, 1 = on, 2 = single accent cell) */
  matrix: number[][];
  /** Matrix dimensions */
  cols: number;
  rows: number;
  /** Ratio of active cells (0.000 - 1.000) */
  density: string;
}

/** 32-bit FNV-1a string hash */
function fnv1a32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Deterministic xorshift32 PRNG */
function createPrng(seed: number): () => number {
  let state = seed === 0 ? 0x9e3779b9 : seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0xffffffff;
  };
}

/**
 * Derive a unique, stable visual signature from title + year.
 * Changing either string produces a distinct barcode and matrix.
 */
export function generateSignature(
  title: string,
  year: string | number,
  cols = 20,
  rows = 6
): ProceduralSignatureData {
  const canonical = `${title.trim().toUpperCase()}::${String(year).trim()}`;
  const h1 = fnv1a32(canonical);
  const h2 = fnv1a32(`${canonical}::PHASE_B`);
  const rand = createPrng(h1 ^ (h2 << 1));

  // Build 16-char grouped hex digest
  const hexRaw =
    h1.toString(16).padStart(8, "0").toUpperCase() +
    h2.toString(16).padStart(8, "0").toUpperCase();
  const hex = `${hexRaw.slice(0, 4)}-${hexRaw.slice(4, 8)}-${hexRaw.slice(8, 12)}-${hexRaw.slice(12, 16)}`;

  // 32-bit binary sequence from primary hash
  const binary = h1.toString(2).padStart(32, "0");

  // Build 1D barcode with guard rails and deterministic bar/gap cadence
  const bars: BarcodeBar[] = [];
  let cursor = 0;

  // Start guard
  bars.push({ x: cursor, w: 1, accent: false });
  cursor += 2;
  bars.push({ x: cursor, w: 1, accent: false });
  cursor += 3;

  const barCount = 26;
  const accentBarIndex = 3 + (h2 % (barCount - 6));

  for (let i = 0; i < barCount; i += 1) {
    const rW = rand();
    const w = rW < 0.56 ? 1 : rW < 0.86 ? 2 : 3;
    bars.push({
      x: cursor,
      w,
      accent: i === accentBarIndex,
    });
    const rGap = rand();
    const gap = rGap < 0.52 ? 1 : rGap < 0.86 ? 2 : 3;
    cursor += w + gap;
  }

  // End guard
  cursor += 1;
  bars.push({ x: cursor, w: 1, accent: false });
  cursor += 2;
  bars.push({ x: cursor, w: 1, accent: false });
  cursor += 1;

  // Build 2D pixel bit-matrix with structured column cadence
  const matrix: number[][] = [];
  let activeCount = 0;
  const accentRow = h1 % rows;
  const accentCol = 2 + (h2 % (cols - 4));

  for (let r = 0; r < rows; r += 1) {
    const row: number[] = [];
    for (let c = 0; c < cols; c += 1) {
      if (r === accentRow && c === accentCol) {
        row.push(2);
        activeCount += 1;
        continue;
      }
      // Subtle edge framing bit on first and last columns
      if (c === 0 || c === cols - 1) {
        const edgeOn = (r + (h1 & 1)) % 2 === 0 ? 1 : 0;
        row.push(edgeOn);
        activeCount += edgeOn;
        continue;
      }
      const threshold = r === 0 || r === rows - 1 ? 0.56 : 0.48;
      const val = rand() > threshold ? 1 : 0;
      row.push(val);
      activeCount += val;
    }
    matrix.push(row);
  }

  const density = (activeCount / (cols * rows)).toFixed(3);

  return {
    seed: h1,
    hex,
    binary,
    bars,
    barcodeWidth: cursor,
    matrix,
    cols,
    rows,
    density,
  };
}
