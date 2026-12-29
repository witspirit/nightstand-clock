---
id: TASK-14
title: Adopt Rollup + SWC for TypeScript components and the clock developer workflow
status: To Do
assignee: []
created_date: '2026-12-29 16:00'
updated_date: '2026-12-29 16:03'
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
documentation:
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
- [ ] #1 A small declarative Rollup + SWC configuration replaces the hand-written script wrapper. Demonstrate importing a TypeScript component from a separate file without registering it in the build configuration or adding browser script tags.
- [ ] #2 npm run dev starts a local HTTP server with a persistent watcher and TypeScript source maps. Editing an imported component, HTML or CSS updates the browser automatically. The clock runs as compiled classic JavaScript.
- [ ] #3 npm run build recreates a clean, standalone dist/ with readable classic ES5 scripts, correct execution order, relative assets, image credits and updated cache revision. It contains no development client or test files. Missing readouts still allow the analog clock to run.
- [ ] #4 npm run preview serves the production dist/ alone over HTTP without development injection or watch mode.
- [ ] #5 npm run check runs strict TypeScript and checks all final browser scripts including Rollup-generated code for ES5 syntax without changing dist/. Production builds enforce the same checks. Review browser API compatibility separately for iPad 2 Safari on iOS 9.3.5 (13G36).
- [ ] #6 npm test runs the fast readout and fallback checks. npm run test:regression runs the brightness, cache and Earth suites. Both commands exercise freshly built production output, pass on the migrated clock and return a nonzero exit code on failure.
- [ ] #7 Document clean installation, the six npm commands, debugging and adding an imported component. Verify the workflow from a clean install and keep the existing static hosting and local test pages usable.
<!-- AC:END -->
