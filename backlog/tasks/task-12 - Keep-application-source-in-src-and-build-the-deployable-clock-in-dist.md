---
id: TASK-12
title: Keep application source in src/ and build the deployable clock in dist/
status: Done
assignee:
  - '@codex'
created_date: '2026-12-26 22:00'
updated_date: '2026-12-29 14:05'
labels:
  - build
dependencies: []
references:
  - TASK-11
  - build.mjs
  - package.json
  - tsconfig.json
  - src/index.html
  - AGENTS.md
  - test/check-readouts.mjs
  - test/check-brightness.cjs
  - test/check-production-cache.cjs
  - test/check-production-earth.cjs
  - test/index.html
  - test/earth/preview.html
  - test/earth/motion.html
  - test/earth/solar.html
  - src/components/readouts.ts
documentation:
  - docs/hosting.md
  - docs/components.md
  - docs/current-state.md
modified_files:
  - components/readouts.ts
  - src/components/readouts.ts
  - src/readouts.js
  - .gitignore
  - tsconfig.json
  - build.mjs
  - package.json
  - test/check-production-earth.cjs
  - test/check-production-cache.cjs
  - test/check-brightness.cjs
  - test/check-readouts.mjs
  - test/index.html
  - test/earth/index.html
  - test/earth/preview.html
  - test/earth/motion.html
  - test/earth/solar.html
  - test/earth/preview.css
  - AGENTS.md
  - docs/components.md
  - docs/hosting.md
  - docs/current-state.md
  - docs/brightness.md
  - docs/earth-integration.md
  - docs/earth-backdrop-feasibility.md
  - test/earth/README.md
  - test/earth/MOTION.md
  - test/earth/SOLAR.md
type: chore
ordinal: 16000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The clock currently splits authored code between components/ and src/, writes generated readouts.js into src/, and publishes that mixed tree to S3. This makes it unclear which files to edit, review and upload. Give developers one application source tree and a reproducible static site they can preview and deploy.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 All authored clock code, HTML, styles and assets live under src/, including the TypeScript components in src/components/. The top-level components/ directory and generated src/readouts.js are gone.
- [x] #2 After dependency installation on a clean checkout, npm run build produces a self-contained dist/ with index.html at its root, all required scripts, styles, Earth imagery and attribution. Serving dist/ alone runs the clock without TypeScript sources, test pages or development tools.
- [x] #3 Builds leave src/ and tracked files unchanged. Git ignores dist/ and rebuilding removes obsolete output so stale files cannot be deployed.
- [x] #4 Strict TypeScript and ES5 checks remain in place for iPad 2 Safari on iOS 9.3.5. The readout, brightness, cache and Earth regression tests exercise the built site, and the development and Earth previews work with the new paths.
- [x] #5 Deployment instructions cover building, previewing and publishing only dist/, including the corrected AWS S3 sync example and cache guidance. AGENTS.md and current development documentation consistently describe the new workflow.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Move the readouts under src/components and point strict TypeScript there. Keep SWC and ES5 validation, then rebuild an ignored dist directory with only the runtime files and Earth credits. 2. Build before browser checks, serve dist as the production root, and repoint the developer and Earth previews. 3. Update authoring and S3 guidance. Verify a clean install, stale output removal, source integrity, browser regressions and previews.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Moved the unchanged component under src and switched both npm test entry points and all previews to dist. A clean temporary install, no-write check, build, readout combinations, brightness and cache checks passed. The generated script matches the previous tracked file byte for byte, so the shared asset revision stays readouts-1.

Verified an isolated npm ci --ignore-scripts build with exactly ten deployable files, including both Earth JPEGs and attribution. A nested obsolete file disappeared on rebuild and output bytes were identical. Git ignores dist and all 118 project input files retained their hashes through check, build and readout tests. Chrome 159 loaded dist alone, the development controls and the still, motion and solar previews with 60 ticks and live or preset readouts. npm run test:regression passed, including 1,441 Earth draws, two image requests and one output buffer over a simulated day, plus both 65-second runs. git diff --check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
All clock sources now live under src/. The build validates strict TypeScript and ES5 syntax, then recreates a standalone dist/ for preview, tests and S3. Updated the development, hosting and agent guides. Clean build, output integrity and Chrome checks passed. No deployment or physical iPad testing was performed.
<!-- SECTION:FINAL_SUMMARY:END -->
