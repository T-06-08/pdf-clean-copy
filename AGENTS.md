# AGENTS.md

Instructions for AI coding agents working in this repository. Human contributors should start with [CONTRIBUTING.md](CONTRIBUTING.md); users should start with [README.md](README.md).

## Product contract

- PDF Clean Copy is a focused, local-first browser tool that extracts plain text from a text-layer PDF and repairs a basic human reading order.
- The app must work from a static site with no required backend, server, domain, account, paid service, or runtime API.
- A normal user should be able to open the live app, drop in a PDF, and copy the result without reading developer documentation.
- Privacy is a product feature: do not add uploads, server-side processing, accounts, analytics, telemetry, or third-party runtime services. The file must be parsed locally.
- Be honest about limits: no OCR, no table/equation/chart extraction, no three-plus-column layouts, no rotated text, and best-effort reading order. Do not advertise guarantees the tests do not support.

## Non-negotiable engineering rules

- Keep `src/core/` free of DOM, browser-only APIs, and network calls. It is pure TypeScript tested in Node.
- Keep the browser layer thin. PDF.js parses the file; `src/core` owns reading-order decisions.
- Generated PDF.js assets in `public/pdfjs/` are not committed. They are copied by `npm run prepare:pdfjs`, which runs automatically before `dev` and `build`.
- Do not edit generated fixture PDFs by hand. `npm run fixtures` regenerates them with PDFKit; committed expected text lives under `tests/fixtures/expected/`.
- Keep the English UI English-first. Update `README.md`, `README.zh-CN.md`, and any affected docs when user-visible behavior or limits change.
- Preserve the 50 MB guard and the clear error messages for non-PDF, encrypted, and no-text PDFs.
- Do not include real sensitive PDFs, personal data, tokens, or private credentials in the repository, tests, issues, or screenshots.

## Commands

```sh
npm ci              # install from the lockfile
npm run dev         # Vite dev server
npm test            # Vitest unit + generated PDF integration tests
npm run typecheck   # strict TypeScript
npm run build       # typecheck, production build, PDF.js asset copy
npm run preview     # serve the production build
npm run fixtures    # regenerate synthetic PDF fixtures
```

Requires Node.js 22.13+ (CI covers Node 22 and 24).

## Source map

- `src/core/types.ts` — shared positioned-text types.
- `src/core/lines.ts` — visual line grouping and reading-order column separation.
- `src/core/running-lines.ts` — repeated header/footer detection.
- `src/core/layout.ts` — two-column gutter detection and band ordering.
- `src/core/assemble.ts` — blocks, paragraphs, hyphen repair, CJK spacing.
- `src/core/extract.ts` — PDF.js text-item extraction into page text.
- `src/core/pipeline.ts` — orchestrates the core pipeline.
- `src/core/errors.ts` — user-facing errors for unsupported inputs.
- `src/core/pdfjs-browser.ts` — browser PDF.js loader, worker, CMaps, fonts.
- `src/main.ts` — UI state, file reading, copy/download.
- `src/style.css` — responsive static-site styling.
- `tests/` — unit tests and generated-fixture integration tests.
- `scripts/copy-pdfjs-assets.mjs` — copies worker/CMaps/fonts into `public/pdfjs/`.
- `scripts/generate-fixtures.mjs` — creates synthetic sample/test PDFs.
- `docs/design.md` — algorithms, thresholds, and trade-offs.
- `llms.txt` — compact project brief for LLM/agent discovery.

## Verification expectations

Before claiming a change is complete, run:

```sh
npm test
npm run typecheck
npm run build
```

For UI behavior changes, verify the built app in a browser (file picker, drag-and-drop, sample button, copy, download, error paths) and confirm the upload path makes no PDF-carrying request. For reading-order changes, add or update unit tests, then regenerate fixtures and review expected output. Do not tune a heuristic against only one fixture.

## Release rules

- Update the version, `CHANGELOG.md`, and the release record in `docs/publishing-checklist.md`.
- Tag releases as `vX.Y.Z`, push the tag, and create a GitHub release.
- Wait for both CI and the Pages workflow to pass before declaring a release complete.
- Keep the implementation compliant with `vite.config.ts`'s relative base so GitHub Pages subpath deployment continues to work.
