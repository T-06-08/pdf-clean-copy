import type { PageLines, TextLine } from "./types";

function normalize(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\d+/g, "#");
}

function candidateKey(line: TextLine, pageHeight: number): string | null {
  const topLimit = pageHeight * 0.12;
  const bottomLimit = pageHeight * 0.88;

  if (line.y <= topLimit) {
    return `top|${normalize(line.text)}`;
  }
  if (line.y + line.height >= bottomLimit) {
    return `bottom|${normalize(line.text)}`;
  }
  return null;
}

/**
 * Remove repeated top/bottom running lines (headers, footers, page numbers).
 * The pass is deliberately conservative: body text is never a candidate, and a
 * key must appear on at least half of the pages (minimum two).
 */
export function removeRepeatedRunningLines(pages: PageLines[]): {
  pages: PageLines[];
  removedCount: number;
} {
  const pageCount = pages.length;
  const threshold = Math.max(2, Math.ceil(pageCount / 2));
  const pagesByKey = new Map<string, Set<number>>();

  pages.forEach((page, pageIndex) => {
    for (const line of page.lines) {
      const key = candidateKey(line, page.height);
      if (!key) continue;

      const seen = pagesByKey.get(key) ?? new Set<number>();
      seen.add(pageIndex);
      pagesByKey.set(key, seen);
    }
  });

  const removable = new Set<string>();
  for (const [key, seen] of pagesByKey) {
    if (seen.size >= threshold) removable.add(key);
  }

  let removedCount = 0;
  const output = pages.map((page) => {
    const lines = page.lines.filter((line) => {
      const key = candidateKey(line, page.height);
      return !key || !removable.has(key);
    });
    removedCount += page.lines.length - lines.length;
    return { ...page, lines };
  });

  return { pages: output, removedCount };
}
