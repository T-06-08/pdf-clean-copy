# PDF Clean Copy

**Copy clean text out of a PDF, in the right order, without uploading it.**

[Open the live app](https://t-06-08.github.io/pdf-clean-copy/) ·
[中文说明](README.zh-CN.md) ·
[Design](docs/design.md) ·
[Roadmap](ROADMAP.md)

![PDF Clean Copy showing a cleaned two-column PDF](docs/screenshots/app.png)

## Why this exists

Copying a paragraph out of a PDF should not be a project. It often is:

- A two-column paper pastes as a checkerboard, with the columns interleaved.
- Hard line wraps become real line breaks, so the paragraph has to be repaired by hand.
- Running headers, footers, and page numbers land in the middle of the text.
- The usual "fix" is to upload a private document to an online converter. That is a bad trade for a contract, a medical letter, or an unpublished draft.

PDF Clean Copy is a small static web app that does one job: turn a **text-based** PDF into plain text that reads in the order a person would read it. The file is parsed in the browser. There is no upload endpoint, no account, and no server-side processing.

## Try it

1. Open the [live app](https://t-06-08.github.io/pdf-clean-copy/).
2. Drop in a PDF, or click **Try a sample PDF**.
3. Check the preview, then use **Copy text** or **Download .txt**.

The bundled sample is the synthetic two-column page at [`public/samples/two-column.pdf`](public/samples/two-column.pdf). A typical result looks like this:

```text
A Full-Width Heading Spanning Both Columns

Left column starts here and continues on a third line.

A second left paragraph.

Right column starts on its own side. It must come after the whole left column.
```

### Run it locally

Requires Node.js 22.13+ and npm. CI tests Node.js 22 and 24.

```sh
git clone https://github.com/T-06-08/pdf-clean-copy.git
cd pdf-clean-copy
npm ci
npm run dev
```

Open the URL Vite prints, usually <http://localhost:5173>.

For a production build:

```sh
npm run build
npm run preview
```

`npm run build` copies the PDF.js worker, CMaps, and standard fonts into the build. The produced `dist/` directory is a static site; it can be served by GitHub Pages or any static file server.

## What it fixes

- **Two-column reading order.** Lines are grouped into bands around full-width titles and headings; each band is emitted left column first, then right column.
- **Line wraps.** Lines inside a paragraph are joined with the right spacing; a visibly larger vertical gap starts a new paragraph.
- **Line-break hyphenation.** A word split as `exam-` / `ple` is rejoined when the continuation starts lowercase.
- **Running headers, footers, and page numbers.** Repeated edge lines are removed only when they repeat on enough pages, and only in the top/bottom margins.
- **CJK spacing.** Adjacent CJK characters are joined without inserting English spaces.
- **A private result.** The text preview can be copied or downloaded as `.txt`; no document text is stored by the app.

## What it does not do

- **No OCR.** Scanned pages are images without a text layer and will be rejected with a clear message.
- **No table, equation, or chart extraction.** Complex layouts are returned as best-effort text; check the order before pasting.
- **No three-or-more-column layouts.** The layout pass is deliberately conservative and may fall back to top-to-bottom reading.
- **No rotated/unusual page text, editing, annotations, or conversion to Word.**
- **No accounts, cloud storage, analytics, or sharing links.**
- **No upload.** The app cannot send your PDF to a server; there is no server-side endpoint.

The limit is 50 MB per file. It is chosen to keep accidental giant files from freezing the tab, not because larger PDFs are inherently unsupported.

## How it works

```text
PDF file (local)
   │ File.arrayBuffer()
   ▼
PDF.js in a bundled Web Worker
   │ positioned text items
   ▼
src/core (pure TypeScript, no DOM/network)
   lines → running lines → columns → blocks → paragraphs
   │
   ▼
editable preview → clipboard / .txt download
```

The reader-order logic lives in `src/core` and is tested with synthetic pages and generated PDF fixtures. The browser layer is intentionally thin; PDF.js supplies the parser, and the core supplies the reading-order heuristics. See [`docs/design.md`](docs/design.md) for the algorithms, thresholds, and trade-offs.

## Privacy

The selected file is read with `File.arrayBuffer()` and parsed in the page. No request carries the PDF, and no analytics or telemetry are included. PDF.js, its worker, CMaps, and standard fonts are served from the same static site as the app.

The hosted app still needs an initial page load from GitHub Pages. The PDF.js worker may be fetched on first use; after it is cached, a local file can be processed while the network is disconnected. For a fully local setup, use the production build on your own machine.

To check the upload claim yourself: open DevTools → **Network**, choose a PDF, and confirm that no request contains the file. The only network requests should be static app assets and the bundled sample (if you use the sample button).

## Development

```sh
npm ci              # install exact dependencies
npm run dev         # Vite dev server with HMR
npm test            # Vitest: unit + generated PDF integration tests
npm run typecheck   # TypeScript, strict
npm run build       # production build + PDF.js asset copy
npm run preview     # serve the production build
npm run fixtures    # regenerate the synthetic PDF fixtures (pdfkit)
```

Project layout:

```text
src/
  core/             pure extraction, line, layout, and paragraph logic
  main.ts           browser UI and job state
  style.css         responsive, local-only styling
public/
  samples/          synthetic example PDFs
  favicon.svg
scripts/
  copy-pdfjs-assets.mjs
  generate-fixtures.mjs
tests/
  fixtures/expected/  committed expected text
  *.test.ts           unit + integration tests
docs/
  design.md
  publishing-checklist.md
  screenshots/
```

The sample PDFs are generated by `npm run fixtures`; `pdfkit` is a dev dependency and is not shipped to the browser. The integration tests read the generated PDFs with the PDF.js legacy Node build.

## For AI agents

[`llms.txt`](llms.txt) is a compact project brief for LLM discovery, and [`AGENTS.md`](AGENTS.md) records repository conventions for coding agents. If you change product behavior, limits, or workflows, update those files along with the READMEs.

## Contributing

Contributions are welcome, especially reports of real PDFs where the reading order is wrong. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) first and use the issue templates. **Do not attach a PDF containing personal or confidential data** — issues are public. A short description or a synthetic sample is much better.

Security issues should be reported privately; see [`SECURITY.md`](SECURITY.md).

## Status

**v0.1.1**. The MVP is a focused, local-first command-line-free tool, not a general PDF platform. The planned direction is in [`ROADMAP.md`](ROADMAP.md); future work will be driven by real bug reports and real use cases rather than by adding features for their own sake.

## License

[MIT](LICENSE). Third-party notices are in [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Built with [PDF.js](https://github.com/mozilla/pdf.js); PDF fixtures generated with [PDFKit](https://pdfkit.org/).
