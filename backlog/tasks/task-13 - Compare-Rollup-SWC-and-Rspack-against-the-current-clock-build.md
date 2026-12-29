---
id: TASK-13
title: Compare Rollup + SWC and Rspack against the current clock build
status: To Do
assignee: []
created_date: '2026-12-29 14:57'
labels:
  - build
dependencies: []
references:
  - TASK-12
  - build.mjs
  - package.json
  - tsconfig.json
  - src/index.html
  - src/components/readouts.ts
documentation:
  - docs/components.md
  - docs/hosting.md
  - docs/current-state.md
type: spike
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-12 separated authored sources from the deployable site. As more TypeScript components arrive, we want to know whether a bundler would simplify development while preserving control of what runs on an iPad 2 with Safari on iOS 9.3.5 (13G36). This clock runs for days or weeks, so sustained smoothness and stability matter more than small startup savings. This spike informs a decision. Keep the current default build and deployment unchanged.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The current build, Rollup + SWC and Rspack have reproducible trials using the same clock features and assets. Record versions, environment, commands and any differences necessary for a fair comparison.
- [ ] #2 Compare developer experience for adding or importing a TypeScript component, local HTTP serving, watch and reload, debugging, previewing the production site and running tests. Report setup and maintenance effort and measured clean build and edit-to-preview times.
- [ ] #3 Compare the actual dist outputs for control over classic script format, execution order, bundling, tree shaking, minification, runtime helpers, polyfills, asset paths and cache versioning. Identify effects on standalone static hosting and fallback behavior.
- [ ] #4 Report strict TypeScript and final ES5 syntax checks for each build, including generated runtime code. Review browser API support separately and record readout, brightness, cache and Earth regression results against each production output, including any failures or blockers.
- [ ] #5 Compare raw and gzipped JavaScript sizes, request counts and startup under consistent conditions. Assess hand motion, minute redraws and memory or buffer reuse during sustained operation. Distinguish desktop or simulated results from physical iPad evidence and list remaining device checks.
- [ ] #6 Provide a side-by-side comparison and an evidence-based recommendation to retain the current build or adopt either candidate, with trade-offs, migration effort and unresolved risks.
<!-- AC:END -->
