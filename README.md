# Siemens NX Guide

A dependency-free HTML/CSS/JavaScript command reference. GitHub is the source of truth. GitHub Pages hosts production; Google Sites embeds the stable Pages URL.

## Preview

Open `index.html` locally, or serve this directory with `python -m http.server 8000` and visit `http://localhost:8000`.

The v1.1.0 release candidate adds method maps to all 94 existing command groups. Expand a card, then choose a method. Search includes method descriptions. Pattern Feature includes independently authored 3D layout concepts. These concepts and notes are not an exhaustive reproduction of version-specific NX dialogs.

## Files

- `index.html`: original command data, diagrams, filtering and base styles.
- `option-data.js`: independently authored method notes keyed by diagram family; two line/arc groups intentionally share notes.
- `keychron-shortcuts.js`: 152-row snapshot of the Keychron reference table and explicit associations with 48 guide groups. A badge shows layer/key; expand it for the exact NX shortcut. Groups without a listed mapping are marked. This table differs from `keymap.c` and does not prove which firmware or NX bindings are currently installed.
- `enhancements.js`, `enhancements.css`: progressive method panels and 3D concepts.
- `validate.cjs`: data, dependency and syntax validation.
- `browser-test.cjs`: real Chrome behavior checks and review screenshots.
- `CHANGELOG.md`: version history, limits and release gate.
- `refresh-preview.cjs`: bundle the current guide for the local review server, using `node refresh-preview.cjs`.

## Checks

Run `node validate.cjs` and `node browser-test.cjs`. No package installation is needed. Chrome is required for the browser checks. The browser test uses a temporary Chrome profile and localhost debugging port 9237, then closes the test browser. `build.cjs` is the idempotent migration used to add the enhancement hooks to the original page; ordinary content edits do not require a build.

## Public technical references

New notes are original practical guidance. The following Siemens material provides background on pattern layouts and freeform workflows; it does not establish exhaustive dialog parity across NX releases.

- [Siemens: NX 8 pattern layouts and boundary filling](https://blogs.sw.siemens.com/news/whats-new-in-nx-8-product-design/)
- [Siemens: Freeform modeling walkthrough](https://blogs.sw.siemens.com/designcenter/freeform-modeling-walk-through/)
- [Siemens: X-Form](https://blogs.sw.siemens.com/designcenter/nx-tips-and-tricks-x-form/)
- [Siemens: Curve on Surface](https://blogs.sw.siemens.com/designcenter/nx-tips-and-tricks-curve-on-surface/)

For exact command availability and labels, use installed NX Help for the relevant NX 2000 or NX 2306 configuration. Advanced tools can require additional licenses. No employer data is included.

## Publishing

Review the release candidate on `development/v1.1.0`. Obtain owner approval before merging significant changes into the production branch. Retain `https://selvanin.github.io/NX-Guide/` as the production URL and `https://sites.google.com/view/nxguide/home` as the portal. A development preview must not replace the Google Sites embed.
