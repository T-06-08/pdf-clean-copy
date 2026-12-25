# Roadmap

PDF Clean Copy is a small tool with a narrow promise: clean text from a
text-based PDF, read in the right order, without uploading it. The roadmap is a
direction, not a delivery contract. Priorities will be set by real bug reports
and real use cases.

## Shipped in v0.1.0 — 2026-12-25

- Local text extraction with PDF.js; no upload, account, or backend.
- Single-column and two-column reading order, including full-width headings
  inside a two-column page.
- Paragraph merging with geometry-based gap detection.
- Removal of repeated running headers/footers and repeated page-number lines.
- Hyphenation repair and CJK-aware spacing.
- Copy, download as `.txt`, preview, file picker, drag and drop, and a bundled
  sample.
- Clear errors for non-PDF files, password-protected PDFs, empty pages, and
  no-text-layer PDFs.
- Unit tests, generated PDF fixtures, strict TypeScript, CI, and a GitHub Pages
  deployment.

## Next — v0.1.x (maintenance and trust)

These are the kinds of changes that are most likely to happen first, usually
because a user reported a real document:

- Reading-order fixes for specific, reproducible layouts.
- Better paragraph-gap handling for unusual leading and dense forms.
- More synthetic fixtures: CJK pages, ligatures, mixed full-width and column
  bands, and pages with figures/captions that should not be merged.
- Browser and accessibility fixes from real use.
- Dependency bumps and clearer diagnostics for parser failures.

## Later — only if users ask

These are deliberately not in v0.1. They should be driven by repeated requests
with concrete examples, not added for completeness:

- An option to keep page breaks or insert page markers.
- A paragraph-sensitivity control for unusually dense or loose layouts.
- A browser extension that opens on a PDF URL, if the hosted page's file picker
  is a real friction point.
- OCR as a separate, explicit, optional mode. It would be a much larger project
  and is not part of the local-only text-layer promise.
- Word/ODT export. The current `.txt` output is intentionally plain.
- Additional language-specific spacing and hyphenation rules.

## Not planned

- Cloud storage, accounts, sharing links, or analytics.
- A server-side conversion service or any path that uploads the selected PDF.
- PDF editing, annotation, form filling, or a general PDF toolkit.
- A promise to perfectly reconstruct complex multi-column magazines, tables,
  equations, or charts.

## How to influence it

Open an issue with the problem you actually hit, not just the feature name.
If you can share a layout description or a synthetic sample, that is most
useful. A small pull request with a failing test is even better.
