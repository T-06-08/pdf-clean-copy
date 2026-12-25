import type { Gutter, TextBlock, TextLine } from "./types";

interface Interval {
  start: number;
  end: number;
}

function mergeIntervals(intervals: Interval[]): Interval[] {
  const sorted = [...intervals].sort((a, b) => a.start - b.start || a.end - b.end);
  const merged: Interval[] = [];

  for (const interval of sorted) {
    const current = merged.at(-1);
    if (current && interval.start <= current.end) {
      current.end = Math.max(current.end, interval.end);
    } else {
      merged.push({ ...interval });
    }
  }

  return merged;
}

/**
 * Find a vertical gutter between two text columns. The test is intentionally
 * conservative: it refuses to guess when there is not enough evidence.
 */
export function detectGutter(lines: TextLine[], pageWidth: number): Gutter | null {
  if (!Number.isFinite(pageWidth) || pageWidth <= 0) return null;

  const maxLineWidth = pageWidth * 0.62;
  const intervals = lines
    .map((line) => ({ start: line.x, end: line.xEnd }))
    .filter((interval) => interval.end - interval.start <= maxLineWidth);

  if (intervals.length < 4) return null;

  const merged = mergeIntervals(intervals);
  const candidates: Gutter[] = [];

  for (let index = 0; index < merged.length - 1; index += 1) {
    const start = merged[index].end;
    const end = merged[index + 1].start;
    const width = end - start;
    const center = (start + end) / 2;

    if (width < pageWidth * 0.04) continue;
    if (start < pageWidth * 0.25 || end > pageWidth * 0.75) continue;

    const leftLines = intervals.filter((interval) => interval.end <= start).length;
    const rightLines = intervals.filter((interval) => interval.start >= end).length;
    if (leftLines < 2 || rightLines < 2) continue;

    candidates.push({ start, end, center });
  }

  candidates.sort((a, b) => {
    const widthDifference = b.end - b.start - (a.end - a.start);
    if (widthDifference !== 0) return widthDifference;
    return (
      Math.abs(a.center - pageWidth / 2) - Math.abs(b.center - pageWidth / 2)
    );
  });

  return candidates[0] ?? null;
}

/**
 * Convert top-to-bottom lines into reading-order blocks. Full-width lines
 * break a two-column band; inside each band the left column is emitted first.
 */
export function orderPageBlocks(lines: TextLine[], gutter: Gutter | null): TextBlock[] {
  const sorted = [...lines].sort((a, b) => a.y - b.y || a.x - b.x);
  if (sorted.length === 0) return [];

  if (!gutter) {
    return [{ kind: "full", lines: sorted }];
  }

  const blocks: TextBlock[] = [];
  let left: TextLine[] = [];
  let right: TextLine[] = [];

  const flushBand = () => {
    if (left.length > 0) blocks.push({ kind: "left", lines: left });
    if (right.length > 0) blocks.push({ kind: "right", lines: right });
    left = [];
    right = [];
  };

  for (const line of sorted) {
    const crossesGutter = line.x < gutter.end && line.xEnd > gutter.start;

    if (crossesGutter) {
      flushBand();
      const previous = blocks.at(-1);
      if (previous?.kind === "full") {
        previous.lines.push(line);
      } else {
        blocks.push({ kind: "full", lines: [line] });
      }
      continue;
    }

    const center = (line.x + line.xEnd) / 2;
    if (center < gutter.center) {
      left.push(line);
    } else {
      right.push(line);
    }
  }

  flushBand();
  return blocks;
}
