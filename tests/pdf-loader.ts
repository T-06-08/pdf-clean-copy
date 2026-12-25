import path from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { PdfLoader } from "../src/core/types";

function directoryUrl(target: string): string {
  return `${path.resolve(target).replace(/\\/g, "/")}/`;
}

export const loadPdf: PdfLoader = async (data) => {
  const loadingTask = getDocument({
    data,
    useWorkerFetch: false,
    disableFontFace: true,
    cMapUrl: directoryUrl("node_modules/pdfjs-dist/cmaps"),
    cMapPacked: true,
    standardFontDataUrl: directoryUrl("node_modules/pdfjs-dist/standard_fonts"),
  });
  const pdf = await loadingTask.promise;

  return {
    numPages: pdf.numPages,
    getPage: (pageNumber) => pdf.getPage(pageNumber),
    destroy: () => loadingTask.destroy(),
  };
};
