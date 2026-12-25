import type { PageText, PdfTextItem, TextLine } from "./types";

export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
}

function lineHeightOf(items: PdfTextItem[]): number {
  return median(items.map((item) => Math.max(item.height, 1)));
}

export function joinLineItems(items: PdfTextItem[]): TextLine {
  const parts = items
    .filter((item) => item.text.trim().length > 0)
    .sort((a, b) => a.x - b.x);

  if (parts.length === 0) {
    return { items: [], text: "", x: 0, xEnd: 0, y: 0, height: 0 };
  }

  const height = lineHeightOf(parts);
  const spaceThreshold = Math.max(0.15 * height, 0.5);
  let text = parts[0].text;
  let previousEnd = parts[0].x + parts[0].width;

  for (let index = 1; index < parts.length; index += 1) {
    const part = parts[index];
    const gap = part.x - previousEnd;
    const alreadySeparated =
      /\s$/.test(text) || /^\s/.test(part.text);

    if (gap > spaceThreshold && !alreadySeparated) {
      text += " ";
    }
    text += part.text;
    previousEnd = Math.max(previousEnd, part.x + part.width);
  }

  return {
    items: parts,
    text: text.replace(/\s+/g, " ").trim(),
    x: Math.min(...parts.map((part) => part.x)),
    xEnd: Math.max(...parts.map((part) => part.x + part.width)),
    y: median(parts.map((part) => part.y)),
    height,
  };
}

/**
 * Turn positioned text runs into visual lines. Input coordinates are expected
 * to be top-down PDF units, so smaller y means higher on the page.
 */
export function buildLines(page: PageText): TextLine[] {
  const items = page.items
    .filter((item) => item.text.trim().length > 0)
    .sort((a, b) => a.y - b.y || a.x - b.x);

  if (items.length === 0) return [];

  const tolerance = Math.max(2, median(items.map((item) => item.height)) * 0.5);
  const groups: PdfTextItem[][] = [];

  for (const item of items) {
    const current = groups.at(-1);
    if (current && Math.abs(item.y - median(current.map((part) => part.y))) <= tolerance) {
      current.push(item);
    } else {
      groups.push([item]);
    }
  }

  const segments: PdfTextItem[][] = [];
  for (const group of groups) {
    const sorted = [...group].sort((a, b) => a.x - b.x);
    const height = lineHeightOf(sorted);
    // A wide horizontal gap on one baseline is a column boundary or a table
    // cell, not a word space. Splitting here lets the layout pass see both
    // columns as separate lines even when their baselines align.
    const splitThreshold = Math.max(height * 1.8, 8);
    let segment: PdfTextItem[] = [];
    let previousEnd = Number.NEGATIVE_INFINITY;

    for (const part of sorted) {
      if (segment.length > 0 && part.x - previousEnd > splitThreshold) {
        segments.push(segment);
        segment = [];
      }
      segment.push(part);
      previousEnd = Math.max(previousEnd, part.x + part.width);
    }
    if (segment.length > 0) segments.push(segment);
  }

  return segments
    .map((segment) => joinLineItems(segment))
    .filter((line) => line.text.length > 0)
    .sort((a, b) => a.y - b.y || a.x - b.x);
}
