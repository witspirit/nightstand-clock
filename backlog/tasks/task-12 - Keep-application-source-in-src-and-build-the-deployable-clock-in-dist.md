---
id: TASK-12
title: Keep application source in src/ and build the deployable clock in dist/
status: To Do
assignee: []
created_date: '2026-12-26 22:00'
labels:
  - build
dependencies: []
references:
  - TASK-11
  - build.mjs
  - package.json
  - tsconfig.json
  - components/readouts.ts
  - src/index.html
  - AGENTS.md
documentation:
  - docs/hosting.md
  - docs/components.md
  - docs/current-state.md
type: chore
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The clock currently splits authored code between components/ and src/, writes generated readouts.js into src/, and publishes that mixed tree to S3. This makes it unclear which files to edit, review and upload. Give developers one application source tree and a reproducible static site they can preview and deploy.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 All authored clock code, HTML, styles and assets live under src/, including the TypeScript components in src/components/. The top-level components/ directory and generated src/readouts.js are gone.
- [ ] #2 After dependency installation on a clean checkout, npm run build produces a self-contained dist/ with index.html at its root, all required scripts, styles, Earth imagery and attribution. Serving dist/ alone runs the clock without TypeScript sources, test pages or development tools.
- [ ] #3 Builds leave src/ and tracked files unchanged. Git ignores dist/ and rebuilding removes obsolete output so stale files cannot be deployed.
- [ ] #4 Strict TypeScript and ES5 checks remain in place for iPad 2 Safari on iOS 9.3.5. The readout, brightness, cache and Earth regression tests exercise the built site, and the development and Earth previews work with the new paths.
- [ ] #5 Deployment instructions cover building, previewing and publishing only dist/, including the corrected AWS S3 sync example and cache guidance. AGENTS.md and current development documentation consistently describe the new workflow.
<!-- AC:END -->
