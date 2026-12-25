import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { PdfLoader } from "./types";

GlobalWorkerOptions.workerSrc = workerUrl;

function pdfjsAssetUrl(path: string): string {
  return new URL(`pdfjs/${path}`, document.baseURI).href;
}

/**
 * Browser PDF.js adapter. The worker, CMaps, and standard fonts are all served
 * from the same origin, so extraction does not depend on a CDN.
 */
export const loadPdf: PdfLoader = async (data) => {
  const loadingTask = getDocument({
    data,
    cMapUrl: pdfjsAssetUrl("cmaps/"),
    cMapPacked: true,
    standardFontDataUrl: pdfjsAssetUrl("standard_fonts/"),
  });
  const pdf = await loadingTask.promise;

  return {
    numPages: pdf.numPages,
    getPage: (pageNumber) => pdf.getPage(pageNumber),
    destroy: () => loadingTask.destroy(),
  };
};
