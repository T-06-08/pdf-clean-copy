# Third-party notices

This document lists third-party software that is included in, or used to build
and test, PDF Clean Copy. The project's own code is licensed under [MIT](LICENSE).

## Bundled in the production site

### PDF.js

- Project: <https://github.com/mozilla/pdf.js>
- Package: `pdfjs-dist` (see `package-lock.json` for the exact version)
- License: Apache License 2.0
- Copyright: 2012 Mozilla Foundation and contributors

PDF.js is used to parse PDF files and to extract text with positions. The
browser build, Web Worker, CMaps, and standard font data are copied into the
production site by `scripts/copy-pdfjs-assets.mjs`. A copy of PDF.js's license is
included at [`third_party/pdfjs-LICENSE.txt`](third_party/pdfjs-LICENSE.txt).

The CMaps and standard fonts are part of the PDF.js distribution and are
included under the same license. The PDF.js source is available at
<https://github.com/mozilla/pdf.js>; the exact source revision corresponding to
the installed package is recorded in `package-lock.json`.

## Development and test only

These packages are not separate files served to users. They are used to build
or test the project; their license metadata is available in `node_modules` and
`package-lock.json` after `npm ci`.

- [PDFKit](https://pdfkit.org/) — generates the synthetic PDF fixtures. MIT.
- [Vite](https://vite.dev/) — development server and production bundler. MIT.
- [Vitest](https://vitest.dev/) — test runner. MIT.
- [TypeScript](https://www.typescriptlang.org/) — type checking. Apache-2.0.
- `@types/node` — type definitions. MIT.

The project does not redistribute the source of these development packages.

## Sample PDFs

All PDFs under `public/samples/` and `tests/fixtures/` are synthetic documents
created by `scripts/generate-fixtures.mjs` using PDFKit. They contain invented
text and do not contain real personal data. The fixtures are distributed under
the same MIT license as the rest of the project.
