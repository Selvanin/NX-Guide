# Change log

## 1.1.0-rc.1 - 2026-12-11

- Add collapsible method maps to all 94 command groups, with 288 practical method and decision notes.
- Add selectable pattern layout diagrams and linear/circular worked examples.
- Add independently drawn isometric solid, sheet and helix concepts. Retain existing command diagrams and tutorial links elsewhere.
- Include method text in search, stable command links, accessible labels and result announcements.
- Make theme persistence tolerate blocked browser storage in embedded contexts.
- Improve narrow-screen controls and print all method notes for the currently filtered commands.
- Link the existing Keychron repository without assigning or changing keyboard shortcuts.

This is a release candidate. Method maps describe useful workflows, not exhaustive NX dialog options. NX 2000 / NX 2306 compatibility has not been verified in installed NX software. Existing technical descriptions and external tutorial links remain inherited content and need a separate technical audit. The new 3D drawings are construction concepts, not screenshots or exact feature-result simulations.

### Validation

Run `node validate.cjs` and `node browser-test.cjs`. The latter requires Chrome on Windows (or CHROME_PATH pointing to a Chrome executable). Both passed on December 11, 2026. Browser checks exercised all 94 panels and every method choice, search, empty results, category and gem filters, theme persistence, command links, print state restoration and a 390 px viewport. Review screenshots were inspected. These checks do not replace NX application verification or live Google Sites embed acceptance.

### Release gate

Production publishing requires owner approval. Keep the existing GitHub Pages URL and Google Sites embed unchanged until that approval. After publishing, verify the Google Sites desktop/mobile embed, focus entry/exit, tutorial links and printing.
