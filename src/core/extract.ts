import type {
  ExtractProgress,
  PageText,
  PdfLoader,
  PdfTextItem,
} from "./types";

interface RawTextItem {
  str: string;
  transform: number[];
  width: number;
  height: number;
  fontName: string;
  hasEOL: boolean;
}

function isRawTextItem(item: unknown): item is RawTextItem {
  return (
    typeof item === "object" &&
    item !== null &&
    "str" in item &&
    typeof item.str === "string" &&
    "transform" in item &&
    Array.isArray(item.transform) &&
    "width" in item &&
    typeof item.width === "number" &&
    "height" in item &&
    typeof item.height === "number"
  );
}

/**
 * Load a PDF through an injected loader and collect its positioned text.
 * Keeping the loader injectable lets the browser use a local worker and lets
 * Node tests use PDF.js's legacy build without bundling it into the app.
 */
export async function extractPages(
  loadPdf: PdfLoader,
  data: Uint8Array,
  onProgress?: ExtractProgress,
): Promise<PageText[]> {
  const pdf = await loadPdf(data);

  try {
    const pages: PageText[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      let page;
      try {
        page = await pdf.getPage(pageNumber);
      } catch (cause) {
        throw new Error(`Page ${pageNumber} could not be read. The PDF may be damaged.`, {
          cause,
        });
      }

      const view = page.view;
      const left = Math.min(view[0], view[2]);
      const bottom = Math.min(view[1], view[3]);
      const right = Math.max(view[0], view[2]);
      const top = Math.max(view[1], view[3]);
      const width = right - left;
      const height = top - bottom;
      const content = await page.getTextContent();
      const items: PdfTextItem[] = [];

      for (const raw of content.items) {
        if (!isRawTextItem(raw)) continue;
        if (raw.str.trim().length === 0) continue;
        if (raw.transform.length < 6) continue;

        items.push({
          text: raw.str,
          x: raw.transform[4] - left,
          y: top - raw.transform[5],
          width: Math.abs(raw.width),
          height: Math.abs(raw.height),
          fontName: raw.fontName,
          hasEOL: raw.hasEOL,
        });
      }

      pages.push({ pageNumber, width, height, items });
      onProgress?.(pageNumber, pdf.numPages);
    }

    return pages;
  } finally {
    await pdf.destroy();
  }
}
