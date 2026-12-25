# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [0.1.1] — 2026-12-25

### Added

- `llms.txt`, a compact project brief for LLM and agent discovery.
- `AGENTS.md`, repository conventions for AI coding agents.
- Links to both files from the English and Simplified Chinese READMEs.

## [0.1.0] — 2026-12-25

### Added

- Static, local-first browser app that turns a text-layer PDF into clean plain
  text without an upload, account, or server.
- Pure TypeScript pipeline: visual lines, repeated running-line removal,
  two-column gutter detection and band ordering, paragraph assembly, hyphenation
  repair, and CJK-aware spacing.
- PDF.js loader using a bundled Web Worker and locally served CMaps and standard
  fonts; 50 MB file guard and specific messages for unsupported/empty/encrypted
  PDFs.
- File picker, drag and drop, a bundled two-column sample, editable preview,
  copy, `.txt` download, and layout limitations shown in the UI.
- Unit tests, generated PDF integration fixtures, strict TypeScript, Vite
  production build, CI workflow, and GitHub Pages deployment workflow.
- English README, Simplified Chinese README, design document, roadmap,
  contributing guide, code of conduct, security policy, issue forms, and pull
  request template.

[0.1.1]: https://github.com/T-06-08/pdf-clean-copy/releases/tag/v0.1.1
[0.1.0]: https://github.com/T-06-08/pdf-clean-copy/releases/tag/v0.1.0
