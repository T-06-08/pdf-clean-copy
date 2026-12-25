import { median } from "./lines";
import type {
  CleanOptions,
  PageBlocks,
  TextBlock,
  TextLine,
} from "./types";

const CJK_CHARACTER =
  /[\u3000-\u303F\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uAC00-\uD7AF]/u;

export function joinTextLines(
  previous: string,
  next: string,
  options: CleanOptions = {},
): string {
  const joinHyphenatedWords = options.joinHyphenatedWords ?? true;
  const left = previous.replace(/\s+$/u, "");
  const right = next.replace(/^\s+/u, "");

  if (!left) return right.trim();
  if (!right) return left;

  // A soft hyphen is invisible in the PDF. It marks a word continuation.
  if (/\u00AD$/u.test(left)) {
    return left.slice(0, -1) + right;
  }

  if (/-$/u.test(left)) {
    if (!joinHyphenatedWords) {
      return left + right;
    }
    if (/^\p{Ll}/u.test(right)) {
      return left.slice(0, -1) + right;
    }
    if (/^[\p{Lu}\p{N}]/u.test(right)) {
      return left + right;
    }
    return `${left} ${right}`;
  }

  const leftLast = left.at(-1) ?? "";
  const rightFirst = right.at(0) ?? "";
  if (CJK_CHARACTER.test(leftLast) && CJK_CHARACTER.test(rightFirst)) {
    return left + right;
  }

  return `${left} ${right}`;
}

function blockParagraphs(block: TextBlock, options: CleanOptions): string[] {
  const lines = block.lines
    .filter((line) => line.text.trim().length > 0)
    .sort((a, b) => a.y - b.y || a.x - b.x);

  if (lines.length === 0) return [];

  const height = median(lines.map((line) => Math.max(line.height, 1)));
  const gaps: number[] = [];
  for (let index = 1; index < lines.length; index += 1) {
    gaps.push(Math.max(0, lines[index].y - lines[index - 1].y));
  }
  const paragraphThreshold = Math.max(
    height * 1.55,
    median(gaps) * 1.7 + 0.5,
  );

  const paragraphs: string[] = [];
  let current = lines[0].text;

  for (let index = 1; index < lines.length; index += 1) {
    const previous = lines[index - 1];
    const line = lines[index];
    const gap = line.y - previous.y;

    if (gap > paragraphThreshold) {
      paragraphs.push(current);
      current = line.text;
    } else {
      current = joinTextLines(current, line.text, options);
    }
  }

  paragraphs.push(current);
  return paragraphs;
}

export function assembleText(
  pages: PageBlocks[],
  options: CleanOptions = {},
): { text: string; layoutWarnings: string[] } {
  const paragraphs: string[] = [];
  const warnings = new Set<string>();

  for (const page of pages) {
    for (const warning of page.warnings) warnings.add(warning);
    for (const block of page.blocks) {
      paragraphs.push(...blockParagraphs(block, options));
    }
  }

  return {
    text: paragraphs.join("\n\n").trim(),
    layoutWarnings: [...warnings],
  };
}
