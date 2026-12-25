# Security policy

## What this project is

PDF Clean Copy is a static browser app. The PDF is read locally with
`File.arrayBuffer()` and parsed by PDF.js in the browser. There is no backend,
no upload endpoint, no account system, and no analytics. The production build is
served from GitHub Pages, with all runtime assets served from the same origin.

## Reporting a vulnerability

Please report security issues privately through GitHub's private vulnerability
reporting:

**<https://github.com/T-06-08/pdf-clean-copy/security/advisories/new>**

If you cannot use that form, open a public issue that says only that you have a
security concern and ask for a private channel. **Do not include exploit code,
a malicious PDF, or a private document in a public issue.**

Include in the private report:

- the affected version and browser;
- a description of the issue and the impact you expect;
- steps to reproduce, ideally with a minimal synthetic PDF;
- whether the issue is in this project's code, in a dependency, or in how the
  page is deployed.

Please remove personal data from any sample. Do not send a document you are not
authorized to share.

## In scope

- A way for a malicious PDF or a crafted filename to execute script, read
  document text from another origin, or cause the page to contact a third party.
- A way for the selected PDF to be transmitted anywhere.
- A dependency vulnerability that affects the bundled browser code and has a
  practical mitigation.
- Clipboard or download behavior that exposes content the user did not choose
  to copy or save.

## Out of scope

- Vulnerabilities in the browser, the operating system, or a browser extension
  that the user has installed.
- A compromised GitHub Pages account or a compromised maintainer device.
- Upstream PDF.js parser bugs with no project-specific mitigation; the project
  will still help coordinate an update, but the upstream advisory is the primary
  report.
- Denial of service caused only by opening a deliberately enormous PDF in a
  browser tab, unless it bypasses the 50 MB guard.

## Supported versions

This is a small MVP. Security fixes are applied to the latest `0.1.x` release
and the `main` branch. Older snapshots are not separately supported.

There is no bug bounty. The project will acknowledge a valid report and make a
good-faith effort to fix it, but cannot promise a particular response time.
