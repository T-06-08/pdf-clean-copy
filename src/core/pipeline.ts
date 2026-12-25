import { assembleText } from "./assemble";
import { buildLines } from "./lines";
import { detectGutter, orderPageBlocks } from "./layout";
import { removeRepeatedRunningLines } from "./running-lines";
import type {
  CleanOptions,
  CleanResult,
  PageBlocks,
  PageLines,
  PageText,
} from "./types";

function countWords(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

function countParagraphs(text: string): number {
  return text ? text.split(/\n\s*\n/u).filter((part) => part.trim()).length : 0;
}

/**
 * Run the complete pure transformation: page text → lines → de-duplicated
 * running lines → reading-order blocks → paragraphs.
 */
export function cleanPages(
  pages: PageText[],
  options: CleanOptions = {},
): CleanResult {
  const linePages: PageLines[] = pages.map((page) => ({
    pageNumber: page.pageNumber,
    width: page.width,
    height: page.height,
    lines: buildLines(page),
  }));

  const { pages: cleanedPages, removedCount } =
    removeRepeatedRunningLines(linePages);

  const pageBlocks: PageBlocks[] = cleanedPages.map((page) => {
    const gutter = detectGutter(page.lines, page.width);
    return {
      pageNumber: page.pageNumber,
      width: page.width,
      height: page.height,
      blocks: orderPageBlocks(page.lines, gutter),
      gutter,
      warnings: [],
    };
  });

  const { text, layoutWarnings } = assembleText(pageBlocks, options);

  return {
    text,
    pageCount: pages.length,
    pagesWithText: pages.filter((page) => page.items.length > 0).length,
    removedRepeatedLines: removedCount,
    layoutWarnings,
    stats: {
      characters: text.length,
      words: countWords(text),
      paragraphs: countParagraphs(text),
    },
  };
}
