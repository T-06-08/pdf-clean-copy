export interface PdfTextItem {
  text: string;
  /** Left edge in PDF units, measured from the page's left edge. */
  x: number;
  /** Baseline position in PDF units, measured from the page's top edge. */
  y: number;
  width: number;
  height: number;
  fontName?: string;
  hasEOL?: boolean;
}

export interface PageText {
  pageNumber: number;
  width: number;
  height: number;
  items: PdfTextItem[];
}

export interface TextLine {
  items: PdfTextItem[];
  text: string;
  x: number;
  xEnd: number;
  y: number;
  height: number;
}

export interface PageLines {
  pageNumber: number;
  width: number;
  height: number;
  lines: TextLine[];
}

export interface Gutter {
  start: number;
  end: number;
  center: number;
}

export type BlockKind = "full" | "left" | "right";

export interface TextBlock {
  lines: TextLine[];
  kind: BlockKind;
}

export interface PageBlocks {
  pageNumber: number;
  width: number;
  height: number;
  blocks: TextBlock[];
  gutter: Gutter | null;
  warnings: string[];
}

export interface CleanOptions {
  /**
   * Rejoin a word that was hyphenated at a line break.
   * Defaults to true.
   */
  joinHyphenatedWords?: boolean;
}

export interface CleanStats {
  characters: number;
  words: number;
  paragraphs: number;
}

export interface CleanResult {
  text: string;
  pageCount: number;
  pagesWithText: number;
  removedRepeatedLines: number;
  layoutWarnings: string[];
  stats: CleanStats;
}

export interface PdfTextContentLike {
  items: unknown[];
}

export interface PdfPageLike {
  pageNumber: number;
  view: number[];
  rotate: number;
  getTextContent(): Promise<PdfTextContentLike>;
}

export interface PdfDocumentLike {
  numPages: number;
  getPage(pageNumber: number): Promise<PdfPageLike>;
  destroy(): Promise<void>;
}

export type PdfLoader = (data: Uint8Array) => Promise<PdfDocumentLike>;

export type ExtractProgress = (pageNumber: number, pageCount: number) => void;
