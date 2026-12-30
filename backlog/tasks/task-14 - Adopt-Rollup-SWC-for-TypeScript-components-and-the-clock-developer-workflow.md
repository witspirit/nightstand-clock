---
id: TASK-14
title: Adopt Rollup + SWC for TypeScript components and the clock developer workflow
status: Done
assignee:
  - '@codex'
created_date: '2026-12-29 16:00'
updated_date: '2026-12-30 21:36'
labels:
  - build
dependencies: []
references:
  - TASK-13
  - TASK-8
  - build.mjs
  - package.json
  - tsconfig.json
  - src/index.html
  - src/components/readouts.ts
  - rollup.config.mjs
  - server.mjs
  - src/components/digital-time.ts
  - package-lock.json
  - test/check-brightness.cjs
documentation:
  - docs/components.md
  - docs/hosting.md
modified_files:
  - package.json
  - package-lock.json
  - tsconfig.json
  - src/components/digital-time.ts
  - src/components/readouts.ts
  - src/index.html
  - test/check-brightness.cjs
  - rollup.config.mjs
  - build.mjs
  - server.mjs
  - docs/components.md
  - docs/hosting.md
type: chore
ordinal: 18000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-8 will reuse components across layouts. The current single-file transform rejects static imports, and developers must rebuild and refresh manually. TASK-13 found little runtime difference but demonstrated that Rollup + SWC can preserve the classic script boundary. We now expect separate component files, so easy composition, debugging and a short feedback loop justify adopting Rollup. Keep this task focused on tooling and leave the layout refactor to TASK-8. Defer minification, code splitting and deployment.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A small declarative Rollup + SWC configuration replaces the hand-written script wrapper. Demonstrate importing a TypeScript component from a separate file without registering it in the build configuration or adding browser script tags.
- [x] #2 npm run dev starts a local HTTP server with a persistent watcher and TypeScript source maps. Editing an imported component, HTML or CSS updates the browser automatically. The clock runs as compiled classic JavaScript.
- [x] #3 npm run build recreates a clean, standalone dist/ with readable classic ES5 scripts, correct execution order, relative assets, image credits and updated cache revision. It contains no development client or test files. Missing readouts still allow the analog clock to run.
- [x] #4 npm run preview serves the production dist/ alone over HTTP without development injection or watch mode.
- [x] #5 npm run check runs strict TypeScript and checks all final browser scripts including Rollup-generated code for ES5 syntax without changing dist/. Production builds enforce the same checks. Review browser API compatibility separately for iPad 2 Safari on iOS 9.3.5 (13G36).
- [x] #6 npm test runs the fast readout and fallback checks. npm run test:regression runs the brightness, cache and Earth suites. Both commands exercise freshly built production output, pass on the migrated clock and return a nonzero exit code on failure.
- [x] #7 Document clean installation, the six npm commands, debugging and adding an imported component. Verify the workflow from a clean install and keep the existing static hosting and local test pages usable.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Use Rollup and SWC to bundle a separate DigitalTime import behind the existing classic global. Keep the static file list, check the generated output and bump the shared cache revision.

2. Use persistent Rollup watch and TypeScript maps for a loopback dev server with reload. Serve dist alone for preview.

3. Document the six commands and component workflow. Verify clean installation, reload and map behavior, production isolation, syntax and type failure paths, local test pages, API usage and both browser suites.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Clean npm ci --ignore-scripts, check and npm test passed with Node 24.22.0 and local Chrome 159. The production IIFE exposes mountClockReadouts directly. Brightness and cache regressions passed, Earth in progress.

Verified from a second clean installation in a temporary copy. DevTools showed a full reload on each separate edit to digital-time.ts, index.html and style.css. Rollup reported 54, 33 and 31 ms builds respectively. The map resolved getHours and getDay to the correct TypeScript lines. Preview stayed unchanged, served all ten production files byte-for-byte, and returned 404 for source, test, map and reload paths. Both local manual pages rendered 60 ticks and time, including the Earth preview frame.

Strict null assignment, modern syntax in brightness.js and a modern Rollup footer each failed both check and build without touching the previous dist. A successful build removed stale files. Both test commands rebuilt and returned exit code 1 with a deliberately missing browser. The full regression run passed, including 1,441 Earth draws with two image requests and one output buffer. Final rebuild files matched the regression output byte for byte.

Reviewed all five production scripts. The new IIFE uses the existing DOM, array and Date operations. No module loader, dev connection, maps or new browser APIs ship. Existing guarded storage, Canvas and Float32Array paths and WebKit hand animation properties are unchanged. Physical iPad validation remains under TASK-2.4.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Rollup and SWC now bundle TypeScript imports into the classic readouts script. The isolated development server reloads on save and exposes TypeScript maps. Production preview serves dist alone. Documented all six commands, debugging and component imports. Clean installs, strict checks, browser reloads, failure handling and both production test suites passed on desktop Chrome. Layout composition remains in TASK-8. No deployment or physical device test.
<!-- SECTION:FINAL_SUMMARY:END -->
