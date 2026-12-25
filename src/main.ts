import "./style.css";
import { describeError, PdfUserError } from "./core/errors";
import { extractPages } from "./core/extract";
import { loadPdf } from "./core/pdfjs-browser";
import { cleanPages } from "./core/pipeline";
import type { CleanResult } from "./core/types";

const MAX_FILE_BYTES = 50 * 1024 * 1024;

function element<T extends HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (!found) throw new Error(`Missing element: ${selector}`);
  return found;
}

const fileInput = element<HTMLInputElement>("#file-input");
const dropzone = element<HTMLElement>("#dropzone");
const selectedFile = element<HTMLElement>("#selected-file");
const sampleButton = element<HTMLButtonElement>("#sample-button");
const resultPanel = element<HTMLElement>(".result-panel");
const announcer = element<HTMLElement>("#announcer");

const states = {
  idle: element<HTMLElement>("#state-idle"),
  reading: element<HTMLElement>("#state-reading"),
  ready: element<HTMLElement>("#state-ready"),
  error: element<HTMLElement>("#state-error"),
};

const readingFile = element<HTMLElement>("#reading-file");
const progressTrack = element<HTMLElement>("#progress-track");
const progressBar = element<HTMLElement>("#progress-bar");
const progressLabel = element<HTMLElement>("#progress-label");

const resultFile = element<HTMLElement>("#result-file");
const statPages = element<HTMLElement>("#stat-pages");
const statParagraphs = element<HTMLElement>("#stat-paragraphs");
const statWords = element<HTMLElement>("#stat-words");
const layoutWarning = element<HTMLElement>("#layout-warning");
const resultText = element<HTMLTextAreaElement>("#result-text");
const copyButton = element<HTMLButtonElement>("#copy-button");
const downloadButton = element<HTMLButtonElement>("#download-button");
const resetButton = element<HTMLButtonElement>("#reset-button");

const errorTitle = element<HTMLElement>("#error-title");
const errorMessage = element<HTMLElement>("#error-message");
const errorDetails = element<HTMLElement>("#error-details");
const errorReset = element<HTMLButtonElement>("#error-reset");
const errorCopyDetails = element<HTMLButtonElement>("#error-copy-details");

type Phase = keyof typeof states;

let runId = 0;
let currentFileName = "";
let currentResult: CleanResult | null = null;

function announce(message: string): void {
  announcer.textContent = "";
  window.setTimeout(() => {
    announcer.textContent = message;
  }, 20);
}

function setPhase(phase: Phase): void {
  for (const [name, state] of Object.entries(states)) {
    state.hidden = name !== phase;
  }
  resultPanel.setAttribute("aria-busy", phase === "reading" ? "true" : "false");
}

function setSelectedFile(name: string | null): void {
  if (name) {
    selectedFile.hidden = false;
    selectedFile.textContent = name;
  } else {
    selectedFile.hidden = true;
    selectedFile.textContent = "";
  }
}

function setProgress(done: number, total: number): void {
  const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
  progressBar.style.width = `${percentage}%`;
  progressTrack.setAttribute("aria-valuenow", String(percentage));
  progressLabel.textContent = `Read page ${done} of ${total}`;
}

function resetProgress(): void {
  progressBar.style.width = "0%";
  progressTrack.setAttribute("aria-valuenow", "0");
  progressLabel.textContent = "Opening the file…";
}

function looksLikePdf(data: Uint8Array): boolean {
  const header = new TextDecoder("latin1").decode(
    data.subarray(0, Math.min(data.byteLength, 1024)),
  );
  return header.includes("%PDF-");
}

function renderResult(result: CleanResult, fileName: string): void {
  resultFile.textContent = fileName;
  resultFile.title = fileName;
  statPages.textContent = String(result.pageCount);
  statParagraphs.textContent = String(result.stats.paragraphs);
  statWords.textContent = result.stats.words.toLocaleString("en-US");
  resultText.value = result.text;

  layoutWarning.hidden = result.layoutWarnings.length === 0;
  layoutWarning.textContent = result.layoutWarnings.join(" ");

  copyButton.textContent = "Copy text";
  copyButton.disabled = false;
}

function showError(error: unknown): void {
  const description = describeError(error);
  errorTitle.textContent = description.title;
  errorMessage.textContent = description.message;
  errorDetails.textContent = description.details || "No additional details.";
  errorCopyDetails.textContent = "Copy details";
  sampleButton.disabled = false;
  setPhase("error");
  announce(`${description.title} ${description.message}`);
}

async function writeClipboard(
  text: string,
  fallbackArea?: HTMLTextAreaElement,
): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the selection-based path for older or restricted
      // browsers.
    }
  }

  const temporary = !fallbackArea;
  const area = fallbackArea ?? document.createElement("textarea");
  if (temporary) {
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.append(area);
  }

  area.focus();
  area.select();
  const copied = document.execCommand("copy");
  if (temporary) area.remove();
  if (!copied) throw new Error("The browser blocked clipboard access.");
}

async function runJob(
  name: string,
  loadData: () => Promise<Uint8Array>,
  run: number,
): Promise<void> {
  setSelectedFile(name);
  readingFile.textContent = name;
  resetProgress();
  setPhase("reading");
  sampleButton.disabled = true;
  announce(`Reading ${name}`);

  try {
    const data = await loadData();
    if (run !== runId) return;
    if (data.byteLength > MAX_FILE_BYTES) {
      throw new PdfUserError(
        "This file is larger than 50 MB.",
        "Try a smaller file or split it.",
      );
    }
    if (!looksLikePdf(data)) {
      throw new PdfUserError(
        "That file is not a PDF.",
        "Choose a .pdf file and try again.",
      );
    }

    const pages = await extractPages(loadPdf, data, (done, total) => {
      if (run === runId) setProgress(done, total);
    });
    if (run !== runId) return;
    if (pages.length === 0) {
      throw new PdfUserError(
        "This PDF has no pages.",
        "The file looks empty. Try another PDF.",
      );
    }

    const result = cleanPages(pages);
    if (run !== runId) return;
    if (result.pagesWithText === 0) {
      throw new PdfUserError(
        "No selectable text found.",
        "Scanned PDFs need OCR, which this tool does not do.",
      );
    }
    if (!result.text.trim()) {
      throw new PdfUserError(
        "No usable text found.",
        "The pages may contain only headers, footers, or images.",
      );
    }

    currentFileName = name;
    currentResult = result;
    renderResult(result, name);
    sampleButton.disabled = false;
    setPhase("ready");
    announce(
      `Clean text ready. ${result.pageCount} pages, ${result.stats.paragraphs} paragraphs.`,
    );
  } catch (error) {
    if (run !== runId) return;
    showError(error);
  }
}

function handleFile(file: File): void {
  const run = ++runId;
  if (file.size > MAX_FILE_BYTES) {
    setSelectedFile(file.name);
    showError(
      new PdfUserError(
        "This file is larger than 50 MB.",
        "Try a smaller file or split it.",
      ),
    );
    fileInput.value = "";
    return;
  }
  if (file.size === 0) {
    setSelectedFile(file.name);
    showError(
      new PdfUserError(
        "That file is not a PDF.",
        "The file is empty. Choose a .pdf file and try again.",
      ),
    );
    fileInput.value = "";
    return;
  }

  void runJob(
    file.name || "document.pdf",
    async () => new Uint8Array(await file.arrayBuffer()),
    run,
  );
  fileInput.value = "";
}

function resetToIdle(): void {
  runId += 1;
  currentFileName = "";
  currentResult = null;
  fileInput.value = "";
  setSelectedFile(null);
  resultText.value = "";
  resetProgress();
  sampleButton.disabled = false;
  setPhase("idle");
  announce("Ready for another PDF.");
  fileInput.focus();
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (file) handleFile(file);
});

sampleButton.addEventListener("click", () => {
  const run = ++runId;
  const name = "two-column-sample.pdf";
  void runJob(
    name,
    async () => {
      const response = await fetch(
        new URL("samples/two-column.pdf", document.baseURI),
      );
      if (!response.ok) {
        throw new PdfUserError(
          "The sample could not be loaded.",
          "Choose a PDF from your computer instead.",
        );
      }
      return new Uint8Array(await response.arrayBuffer());
    },
    run,
  );
});

function hasFiles(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

dropzone.addEventListener("dragenter", (event) => {
  if (hasFiles(event)) {
    event.preventDefault();
    dropzone.classList.add("dragging");
  }
});

dropzone.addEventListener("dragover", (event) => {
  if (hasFiles(event)) {
    event.preventDefault();
    dropzone.classList.add("dragging");
  }
});

dropzone.addEventListener("dragleave", (event) => {
  if (!dropzone.contains(event.relatedTarget as Node | null)) {
    dropzone.classList.remove("dragging");
  }
});

dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  event.stopPropagation();
  dropzone.classList.remove("dragging");
  const file = event.dataTransfer?.files?.[0];
  if (file) handleFile(file);
});

window.addEventListener("dragover", (event) => {
  if (hasFiles(event)) event.preventDefault();
});

window.addEventListener("drop", (event) => {
  if (!hasFiles(event)) return;
  event.preventDefault();
  dropzone.classList.remove("dragging");
  const file = event.dataTransfer?.files?.[0];
  if (file) handleFile(file);
});

copyButton.addEventListener("click", async () => {
  const text = resultText.value;
  if (!text) return;
  try {
    await writeClipboard(text, resultText);
    copyButton.textContent = "Copied";
    announce("Copied clean text to the clipboard.");
    window.setTimeout(() => {
      copyButton.textContent = "Copy text";
    }, 1800);
  } catch {
    copyButton.textContent = "Copy failed";
    announce("Clipboard access was blocked. Select the text and copy it manually.");
    window.setTimeout(() => {
      copyButton.textContent = "Copy text";
    }, 2200);
  }
});

downloadButton.addEventListener("click", () => {
  const text = resultText.value;
  if (!text) return;
  const stem =
    (currentFileName || "pdf-clean-copy")
      .replace(/\.pdf$/i, "")
      .replace(/[\\/:*?"<>|]+/g, "-")
      .trim() || "pdf-clean-copy";
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${stem}-clean.txt`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  announce(`Downloaded ${stem}-clean.txt`);
});

resetButton.addEventListener("click", resetToIdle);
errorReset.addEventListener("click", resetToIdle);

errorCopyDetails.addEventListener("click", async () => {
  const details = [
    errorTitle.textContent,
    errorMessage.textContent,
    "",
    errorDetails.textContent,
  ].join("\n");
  try {
    await writeClipboard(details);
    errorCopyDetails.textContent = "Copied";
    announce("Technical details copied.");
    window.setTimeout(() => {
      errorCopyDetails.textContent = "Copy details";
    }, 1800);
  } catch {
    errorCopyDetails.textContent = "Copy failed";
  }
});

setPhase("idle");
setSelectedFile(null);
