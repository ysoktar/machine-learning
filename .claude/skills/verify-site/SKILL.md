---
name: verify-site
description: Build this study site and drive the built pages in a real browser to prove a change works. Use after any change to site/ or scripts/build.mjs, and before pushing to main (main deploys to GitHub Pages).
---

# Verify the study site

Unit tests read files; they do not load the site in a browser. A broken script or a module loaded twice
can still pass them, so a change counts as verified only when the built `dist/` has been driven in Chromium.

## Launch

```bash
npm run build
```

`dist/` is what GitHub Pages serves. Cache-busting tags (`?v=<sha>`) exist only in `dist/`, so a bug
in them shows up nowhere else. Check `dist/`, not `site/`.

## Doctor

- `node -e "require('playwright')"` must work. Chromium is pre-installed; do not run `playwright install`.
- `npm test` must pass first; it includes a parse check of every script in `site/js/`.
- `npm run lint` (oxlint, pinned; no install in the repo) must report 0 errors.

## Drive

```bash
node .claude/skills/verify-site/verify.cjs <evidence-dir> [page.html ...]
```

The script serves `dist/` on a random port from 8790 to 8889. It opens every page (or only the ones named) at 1280 and
390 px, and fails when a page has:

- more or fewer than one `.site-header` and one `.sidebar` (the double-layout bug);
- a console error or uncaught exception;
- a `[data-widget]` placeholder that was never mounted, or an `.err` box;
- a document wider than the viewport.

For a feature-level check, follow the matching file in `features/` and drive it with Playwright by
the selectors given there.

## Evidence

`<evidence-dir>/report.txt` holds the result: `ok: N pages at 1280 and 390 px` or one line per
problem. Screenshots are `index-1280.png` and `index-390.png`, or one pair for each page named on the command line. Look
at the screenshots before claiming a visual change works. Keep the evidence directory outside the
repo (the scratchpad), or delete `verify-evidence/` before committing.

## Cleanup

The script kills only the server it started. Delete `dist/` afterwards if it should not linger
(`rm -rf dist`); it is in `.gitignore` either way.

## Helpers

- `npm run verify` builds and runs the script with evidence in `verify-evidence/`.
- After pushing to main, wait for the "Build and deploy to GitHub Pages" run to finish, then open
  the live GitHub Pages site and check the same things there.

## Features

See `features/README.md`.
