# Publishing checklist

> **v0.1.1 release record (2026-12-25).** Documentation-only patch: adds
> `llms.txt`, `AGENTS.md`, and links from both READMEs. Application code and the
> live demo behavior are unchanged. Verified: `npm ci`, `npm test` (44 tests),
> `npm run typecheck`, and `npm run build`; CI and Pages passed on docs commit
> `849bacb`; both new files are present on GitHub; their relative README links
> resolve; and the live Pages URL returns HTTP 200. The release is tagged from
> this verification commit after its own CI and Pages runs pass.
>
> **v0.1.0 release record (2026-12-25).** The public release is at
> <https://github.com/T-06-08/pdf-clean-copy/releases/tag/v0.1.0>, with the live
> demo at <https://t-06-08.github.io/pdf-clean-copy/>. Verified for this release:
> `npm ci`, 44 tests in 7 files, typecheck, production build, `npm run preview`,
> browser flows for the sample, local upload, copy, download, and drag-and-drop,
> clear errors for non-PDF, encrypted, and no-text files, no PDF network request
> in the upload path, the live Pages sample, and a narrow (~480 px) layout spot
> check. Not separately verified: an exact 320 px layout, keyboard-only traversal,
> reduced-motion rendering, an instrumented console-error sweep, a live
> issue-form/CoC click-through, optional branch protection, or real
> assistive-technology testing. Unchecked boxes below are manual, optional, or
> ongoing checks for future releases; they are not release blockers for v0.1.0.

This is the operator checklist for a public release. It assumes the project is
at <https://github.com/T-06-08/pdf-clean-copy> and the site is at
<https://t-06-08.github.io/pdf-clean-copy/>. No server, domain, paid service, or
account beyond GitHub is required.

The checklist is written so a maintainer can run it before every release. The
checked items below were verified for v0.1.0; the unchecked items are manual,
optional, or ongoing.

## 1. Local verification

- [x] `npm ci` installs from the lockfile without modifying it.
- [x] `npm test` passes all unit and generated-PDF integration tests.
- [x] `npm run typecheck` passes.
- [x] `npm run build` succeeds and `dist/` contains the app, the PDF.js worker,
      CMaps, standard fonts, and `samples/`.
- [x] `npm run preview` serves the production build locally.
- [x] The public deployment processes the sample PDF successfully.
- [x] A local PDF can be selected and processed; the result is editable.
- [x] Copy and `.txt` download both work.
- [x] Drag and drop works.
- [x] A non-PDF file, a password-protected PDF, and a scanned/no-text PDF show
      clear errors rather than a blank result.
- [x] The upload path makes no network request containing the selected PDF;
      only static app assets (and the sample, if chosen) are requested.
- [ ] Loading the page, processing a file, and reloading works without
      console errors.
- [ ] Mobile/320 px-ish layout, keyboard focus, and reduced-motion preference
      look reasonable.
- [x] The "limitations" text in the UI matches the README and design document.

## 2. Repository safety and metadata

- [x] `git status` is clean; no `.npm-cache/`, `dist/`, `.edge-headless/`,
      temp screenshots, or real user documents are staged.
- [x] No secrets, tokens, private PDFs, personal names, or private email
      addresses are in the tree. Search with `git grep -nEi 'token|secret|password|BEGIN .* PRIVATE KEY'`.
- [x] `package.json` has the public `name`, `license: MIT`, repository URL,
      and the intended version. `private: true` is intentional here: it prevents
      an accidental npm publish and does not affect a public GitHub repository.
- [x] `README.md`, `README.zh-CN.md`, screenshot, and all relative links render
      correctly on GitHub.
- [x] `LICENSE`, `THIRD_PARTY_NOTICES.md`, and
      `third_party/pdfjs-LICENSE.txt` are present.
- [x] `CHANGELOG.md` has an entry for the version being released.
- [x] Issue forms and the pull request template parse and render.
- [x] `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md` have a working
      contact route; no placeholder text remains.

## 3. GitHub configuration (web UI)

- [x] Create the public repository `T-06-08/pdf-clean-copy` with `main` as the
      default branch. Do not initialize with a README (the local tree already
      has one).
- [x] Push `main` and the tags.
- [x] **Settings → Pages:** Source = **GitHub Actions** (not "Deploy from a
      branch").
- [x] **Settings → Actions → General:** Workflow permissions allow
      read/write so the Pages workflow can deploy.
- [x] **Settings → Security:** enable private vulnerability reporting so the
      link in `SECURITY.md` works. If the link is not available yet, update the
      policy before announcing the release.
- [ ] **Settings → Branches:** optional protection for `main` (require the CI
      check before merge); not required for a first release.
- [x] Add topics: `pdf`, `text-extraction`, `privacy`, `browser`, `typescript`,
      `static-site`, `open-source`.
- [x] Confirm **Settings → Actions → General** allows the workflows in
      `.github/workflows`.
- [x] Enable Dependabot alerts (or choose to leave them on the default).
- [x] Add labels used by the issue forms (`bug`, `enhancement`, `question`).

## 4. Publish and verify

- [x] Push a version tag (`git tag -a v0.1.0 -m "v0.1.0"` and
      `git push origin v0.1.0`), or publish through **Releases**.
- [x] Wait for the **Pages** workflow to finish green.
- [x] Open <https://t-06-08.github.io/pdf-clean-copy/> and confirm:
      - the hero and styles load;
      - the sample button produces the expected text;
      - a selected PDF still makes no upload request;
      - the README screenshot and links resolve;
      - no mixed-content or 404 errors.
- [x] Confirm the GitHub release points at the tag and mentions the known
      limitations.
- [ ] Check the issue forms' links and the CoC contact channel once from the
      live repository.

## 5. After publishing

- [x] Add a short "Live demo" link check (the README already links to Pages).
- [x] Monitor Actions for the first Pages run and Dependabot/CI status.
- [ ] Respond to privacy or security reports privately; never ask a user to
      attach a real sensitive PDF publicly.
- [ ] If Pages has a bad deploy, roll back by re-running the last good workflow
      or disabling Pages until fixed. There is no server to restore.

## Honest limitations for the release notes

- Text-layer PDFs only; no OCR.
- Tables, equations, figures, and three-plus columns are best effort.
- Rotated text and unusual page rotations are not supported.
- The layout heuristic can merge or split paragraphs differently from the
  original document.
- A synthetic 50 MB file-size guard exists; it is not a performance guarantee.
- The first use may fetch the PDF.js worker; after cache, local processing can
  work offline, but completely offline setup means self-hosting the built site.
