# Publishing checklist

This is the operator checklist for a public release. It assumes the project is
at <https://github.com/T-06-08/pdf-clean-copy> and the site is at
<https://t-06-08.github.io/pdf-clean-copy/>. No server, domain, paid service, or
account beyond GitHub is required.

The checklist is written so a maintainer can run it before every release. The
first release (v0.1.0) is expected to satisfy every item.

## 1. Local verification

- [ ] `npm ci` installs from the lockfile without modifying it.
- [ ] `npm test` passes all unit and generated-PDF integration tests.
- [ ] `npm run typecheck` passes.
- [ ] `npm run build` succeeds and `dist/` contains the app, the PDF.js worker,
      CMaps, standard fonts, and `samples/`.
- [ ] `npm run preview` serves the production build locally.
- [ ] The sample PDF processes successfully in a fresh browser profile.
- [ ] A local PDF can be selected and processed; the result is editable.
- [ ] Copy and `.txt` download both work.
- [ ] Drag and drop works.
- [ ] A non-PDF file, a password-protected PDF, and a scanned/no-text PDF show
      clear errors rather than a blank result.
- [ ] The network panel shows no request containing the selected PDF. Only
      static app assets (and the sample, if chosen) are requested.
- [ ] Loading the page, processing a file, and reloading works without
      console errors.
- [ ] Mobile/320 px-ish layout, keyboard focus, and reduced-motion preference
      look reasonable.
- [ ] The "limitations" text in the UI matches the README and design document.

## 2. Repository safety and metadata

- [ ] `git status` is clean; no `.npm-cache/`, `dist/`, `.edge-headless/`,
      temp screenshots, or real user documents are staged.
- [ ] No secrets, tokens, private PDFs, personal names, or private email
      addresses are in the tree. Search with `git grep -nEi 'token|secret|password|BEGIN .* PRIVATE KEY'`.
- [ ] `package.json` has the public `name`, `license: MIT`, repository URL,
      and the intended version. `private: true` is intentional here: it prevents
      an accidental npm publish and does not affect a public GitHub repository.
- [ ] `README.md`, `README.zh-CN.md`, screenshot, and all relative links render
      correctly on GitHub.
- [ ] `LICENSE`, `THIRD_PARTY_NOTICES.md`, and
      `third_party/pdfjs-LICENSE.txt` are present.
- [ ] `CHANGELOG.md` has an entry for the version being released.
- [ ] Issue forms and the pull request template parse and render.
- [ ] `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, and `SECURITY.md` have a working
      contact route; no placeholder text remains.

## 3. GitHub configuration (web UI)

- [ ] Create the public repository `T-06-08/pdf-clean-copy` with `main` as the
      default branch. Do not initialize with a README (the local tree already
      has one).
- [ ] Push `main` and the tags.
- [ ] **Settings → Pages:** Source = **GitHub Actions** (not "Deploy from a
      branch").
- [ ] **Settings → Actions → General:** Workflow permissions allow
      read/write so the Pages workflow can deploy.
- [ ] **Settings → Security:** enable private vulnerability reporting so the
      link in `SECURITY.md` works. If the link is not available yet, update the
      policy before announcing the release.
- [ ] **Settings → Branches:** optional protection for `main` (require the CI
      check before merge); not required for a first release.
- [ ] Add topics: `pdf`, `text-extraction`, `privacy`, `browser`, `typescript`,
      `static-site`, `open-source`.
- [ ] Confirm **Settings → Actions → General** allows the workflows in
      `.github/workflows`.
- [ ] Enable Dependabot alerts (or choose to leave them on the default).
- [ ] Add labels used by the issue forms (`bug`, `enhancement`, `question`).

## 4. Publish and verify

- [ ] Push a version tag (`git tag -a v0.1.0 -m "v0.1.0"` and
      `git push origin v0.1.0`), or publish through **Releases**.
- [ ] Wait for the **Pages** workflow to finish green.
- [ ] Open <https://t-06-08.github.io/pdf-clean-copy/> and confirm:
      - the hero and styles load;
      - the sample button produces the expected text;
      - a selected PDF still makes no upload request;
      - the README screenshot and links resolve;
      - no mixed-content, 404, or console errors.
- [ ] Confirm the GitHub release points at the tag and mentions the known
      limitations.
- [ ] Check the issue forms' links and the CoC contact channel once from the
      live repository.

## 5. After publishing

- [ ] Add a short "Live demo" link check (the README already links to Pages).
- [ ] Monitor Actions for the first Pages run and Dependabot/CI status.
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
