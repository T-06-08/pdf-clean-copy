# PDF Clean Copy — Design

Status: v0.1 MVP
Last updated: 2026-12-25

## 1. The problem

Copying text out of a PDF is supposed to be the easy part. It often is not:

- A two-column paper copies as a checkerboard: the left and right columns are
  interleaved line by line.
- Hard line wraps arrive as real line breaks, so a paragraph has to be
  reassembled by hand.
- Running headers, footers, and page numbers are mixed into the body.
- The usual fix is to upload a private document to an online converter, which
  is a bad trade for a contract, a medical letter, or an unpublished draft.

The browser already has a PDF parser. The missing piece is a small, trustworthy
layer that turns positioned text fragments into the order a person would read.

## 2. Product promise

**Drop a PDF, get clean text, keep the file on your computer.**

The first version is deliberately narrow:

- Text-layer PDFs only. No OCR.
- One or two text columns per page.
- Single pages and multi-page documents.
- Copy and download as plain text.
- Everything runs in the browser. No upload, no account, no server.

It is not a PDF editor, a converter to Word, a table extractor, a formula
extractor, or a replacement for a reference manager.

## 3. Who it is for

- Students copying a passage from a two-column paper.
- Researchers who want notes without reflowing every line.
- Office workers who receive a PDF and need a paragraph in an email.
- Anyone who does not want to install Python, create an account, or upload a
  document to a stranger's server.

The UI and primary documentation are in English because the project is aimed at
GitHub users worldwide. A Simplified Chinese README is included for the
maintainer's original audience.

## 4. Success criteria

The MVP is successful when all of these are true:

1. A real two-column PDF is copied in left-column-then-right-column order.
2. Hard wraps inside a paragraph are joined; a visibly larger vertical gap
   starts a new paragraph.
3. Repeated running headers, footers, and page numbers are removed on a
   multi-page document.
4. A hyphenated word split across two lines is rejoined.
5. The page works with the network disabled after first load.
6. The browser network panel shows no request containing the PDF.
7. `npm test` and `npm run build` pass from a clean checkout.
8. The on-page labels make "open page, choose PDF, copy" understandable without
   reading the README. This has not yet been measured with external testers.

## 5. Non-goals for v0.1

- OCR of scanned PDFs.
- Tables, equations, charts, or image extraction.
- Three or more columns.
- Rotated text or unusual page rotations.
- Editing the PDF or preserving fonts and styling.
- Cloud storage, accounts, or sharing links.
- Chrome/Firefox extensions.

Those are roadmap items only if real users ask for them.

## 6. Architecture

```text
                         ┌──────────────────────────────┐
  PDF file (local) ─────▶│  Browser main thread          │
                         │  UI + drag/drop + clipboard   │
                         └──────────────┬───────────────┘
                                        │ ArrayBuffer
                                        ▼
                         ┌──────────────────────────────┐
                         │  PDF.js (bundled worker)      │
                         │  extract text + positions     │
                         └──────────────┬───────────────┘
                                        │ positioned text items
                                        ▼
                         ┌──────────────────────────────┐
                         │  src/core (pure functions)    │
                         │  lines → running lines →      │
                         │  columns → blocks → paragraphs│
                         └──────────────┬───────────────┘
                                        │ plain text
                                        ▼
                         ┌──────────────────────────────┐
                         │  preview / copy / .txt        │
                         └──────────────────────────────┘
```

The core has no DOM, no PDF.js import, and no network access. It receives plain
objects and returns plain objects, which makes the reading-order rules easy to
test with synthetic pages and with real PDF fixtures.

### Modules

| Module | Responsibility |
| --- | --- |
| `src/core/types.ts` | Shared page, line, block, option, and result types |
| `src/core/lines.ts` | Group positioned text items into visual lines |
| `src/core/running-lines.ts` | Find repeated top/bottom lines across pages |
| `src/core/layout.ts` | Detect a two-column gutter and order lines into blocks |
| `src/core/assemble.ts` | Merge lines into paragraphs and produce text |
| `src/core/pipeline.ts` | Run the full pure transformation on extracted pages |
| `src/core/extract.ts` | Load a PDF through an injected loader and collect items |
| `src/core/pdfjs-browser.ts` | Configure the local PDF.js worker and CMaps |
| `src/main.ts` | UI state, drag/drop, clipboard, download, errors |
| `src/style.css` | Responsive local-only styling |

## 7. Core algorithm

### 7.1 Coordinates

PDF.js gives text items a transform matrix in PDF user space. The extraction
adapter converts the baseline to a top-down coordinate:

```text
x = transform[4]
y = pageTop - transform[5]
```

All layout code therefore sorts from small `y` (top) to large `y` (bottom).

### 7.2 Visual lines

Items are grouped by baseline. The tolerance is half the median item height,
clamped to at least 2 PDF units. Items on a line are sorted by `x`.

Words are joined from geometry, not from PDF.js's `hasEOL` flag:

- A gap larger than `0.15 × font height` becomes a space.
- A gap below that threshold is a word continuation.
- Two CJK characters are joined without a space.
- A very large gap is still a space; the paragraph pass decides whether it is a
  paragraph break.

### 7.3 Running headers and footers

Only lines in the top or bottom 12% of a page are candidates. The text is
normalized for comparison:

```text
lowercase → collapse whitespace → replace digits with #
```

So `Page 1 of 3` and `Page 2 of 3` share the key `page # of #`. A candidate is
removed when the same key appears in the same zone on at least
`max(2, ceil(pageCount / 2))` pages. A one-page document never has running lines
removed.

This is a heuristic. It intentionally favors keeping body text over aggressive
cleanup.

### 7.4 Column detection

Full-width lines (wider than 62% of the page) are excluded from gutter
detection so a title cannot hide the gap between columns.

The remaining line intervals are merged. A candidate gutter is a gap:

- between 25% and 75% of the page width,
- at least 4% of the page width,
- with at least two lines on each side.

The widest qualifying gap with the best center score wins. No qualifying gap
means single-column output.

This deliberately does not guess at three-column pages. If a page has a more
complex layout, the text is still returned, but the UI does not yet show a
per-page warning; the static limitations panel is the only notice.

### 7.5 Reading order

With a gutter, lines are placed into bands. A full-width line ends the band
above it and starts the next one. Within each band the left column is emitted
top-to-bottom, then the right column, then the next full-width line.

Example:

```text
Full-width title
Left column (all lines)
Right column (all lines)
Full-width section heading
Left column (all lines)
Right column (all lines)
```

Without a gutter, lines are emitted top-to-bottom.

### 7.6 Paragraphs

Consecutive lines in one block are merged unless the vertical gap is clearly
larger than normal line spacing. The threshold is based on the median line
height and median gap of the block, so it adapts to font size and leading.

Joining rules:

- Remove a trailing hyphen and join when the next line starts lowercase.
- Keep the hyphen when the next line starts uppercase or a digit.
- Do not insert spaces between CJK characters.
- Otherwise insert one space.

Paragraphs from separate columns/pages are kept as separate blocks. This is a
conservative choice: a blank line between a column break is easy to remove, but
an incorrectly merged paragraph is hard to notice.

### 7.7 Output

`cleanPages` returns:

- `text`: paragraphs separated by a blank line,
- `pageCount`,
- `removedRepeatedLines`,
- `layoutWarnings` (reserved; it is currently always empty),
- basic statistics.

No page numbers or page markers are added to the text. The user can see how
many pages were processed in the UI.

## 8. Error handling

| Situation | User-facing behavior |
| --- | --- |
| Not a PDF | "That file is not a PDF." |
| Password protected | "This PDF is password-protected. Remove the password and try again." |
| Scanned PDF / no text layer | "No selectable text found. Scanned PDFs need OCR, which this tool does not do." |
| Empty document | "This PDF has no pages." |
| File over 50 MB | "This file is larger than 50 MB. Try a smaller file or split it." |
| Malformed PDF | "The PDF could not be read. It may be damaged." |
| Unexpected failure | A short message plus a "copy details" affordance; never a blank page. |

Errors are shown in an aria-live region. The selected file is not sent anywhere.

## 9. Privacy and security

- No backend, no analytics, no third-party fonts or scripts.
- PDF.js, its worker, CMaps, and standard fonts are served from the same origin.
- No `fetch` of the selected file; it is read with `File.arrayBuffer()`.
- No `localStorage` or `IndexedDB` persistence of document text.
- The only storage is the browser's normal download/clipboard behavior initiated
  by the user.
- Third-party links in the README are documentation links only.

The project cannot promise that a browser or extension is trustworthy. The
README says "after the page has loaded, disconnect the network and it still
works" as a property the user can verify.

## 10. UX states

1. **Idle**: drop zone, short explanation, "Try a sample" button.
2. **Reading**: file name, progress text, disabled main action, cancel by
   reloading if needed.
3. **Ready**: stats, "copy" and "download .txt" actions, preview, layout note if
   any.
4. **Error**: clear message and "choose another file".

The successful state keeps the drop zone available so another PDF can be
dropped without reloading.

## 11. Accessibility

- Semantic heading structure and landmarks.
- Drop zone is a labelled `<label>`/`<input type="file">`, not a div-only click
  target.
- Buttons have accessible names and visible focus rings.
- The result is in a labelled textarea.
- Status and errors use `role="status"` / `aria-live`.
- Motion is limited to short opacity/transform transitions and respects
  `prefers-reduced-motion`.

## 12. Testing strategy

- Pure unit tests for line grouping, running-line removal, gutter detection,
  ordering, and paragraph assembly.
- PDF integration tests use five generated fixtures and PDF.js's legacy Node
  build. Expected files are committed so a regression is visible.
- A build test runs `tsc --noEmit` and Vite production build.
- Manual browser checks cover drag/drop, file picker, sample, copy, download,
  error states, keyboard navigation, and a network-disabled reload.
- The final verification runs the full test suite and production build from a
  clean dependency state.

## 13. Deployment

- GitHub Pages, deployed by a GitHub Actions workflow on `main`.
- Vite `base: './'` so the same build works at a project subpath and from a
  local static server.
- A release zip contains the built `dist/` directory for offline use.
- No custom domain is required.

## 14. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Reading order is wrong for a complex layout | Show a layout note; keep the original PDF accessible; document limits; add fixtures for regressions |
| "Clean copy" is interpreted as OCR | Name the limitation in the first screen and README |
| The app feels like a generic PDF tool | One job only; no editing, no conversion, no accounts |
| A PDF with non-embedded CJK fonts extracts poorly | Bundle PDF.js CMaps/standard fonts; document the ToUnicode limitation |
| A user uploads a private file anyway | No upload path exists; privacy claim is testable in DevTools |
| The project looks abandoned | Roadmap, issue templates, CONTRIBUTING, CI, and a clear "what we will not build" section |

## 15. Future, only if users ask

- Optional "keep page breaks" toggle.
- A small option to adjust paragraph sensitivity.
- More fixture languages.
- A browser extension that opens on a PDF URL.
- OCR as an explicit, separate, optional mode.
- Word/ODT export.

None of these are part of the v0.1 promise.
