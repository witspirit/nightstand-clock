---
id: TASK-13
title: Compare Rollup + SWC and Rspack against the current clock build
status: Done
assignee:
  - '@codex'
created_date: '2026-12-29 14:57'
updated_date: '2026-12-29 16:03'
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
modified_files:
  - test/build-comparison/package.json
  - test/build-comparison/package-lock.json
  - test/build-comparison/build.mjs
  - test/build-comparison/trial.mjs
  - test/build-comparison/benchmark.mjs
  - test/build-comparison/README.md
type: spike
ordinal: 17000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-12 separated authored sources from the deployable site. As more TypeScript components arrive, we want to know whether a bundler would simplify development while preserving control of what runs on an iPad 2 with Safari on iOS 9.3.5 (13G36). This clock runs for days or weeks, so sustained smoothness and stability matter more than small startup savings. This spike informs a decision. Keep the current default build and deployment unchanged.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The current build, Rollup + SWC and Rspack have reproducible trials using the same clock features and assets. Record versions, environment, commands and any differences necessary for a fair comparison.
- [x] #2 Compare developer experience for adding or importing a TypeScript component, local HTTP serving, watch and reload, debugging, previewing the production site and running tests. Report setup and maintenance effort and measured clean build and edit-to-preview times.
- [x] #3 Compare the actual dist outputs for control over classic script format, execution order, bundling, tree shaking, minification, runtime helpers, polyfills, asset paths and cache versioning. Identify effects on standalone static hosting and fallback behavior.
- [x] #4 Report strict TypeScript and final ES5 syntax checks for each build, including generated runtime code. Review browser API support separately and record readout, brightness, cache and Earth regression results against each production output, including any failures or blockers.
- [x] #5 Compare raw and gzipped JavaScript sizes, request counts and startup under consistent conditions. Assess hand motion, minute redraws and memory or buffer reuse during sustained operation. Distinguish desktop or simulated results from physical iPad evidence and list remaining device checks.
- [x] #6 Provide a side-by-side comparison and an evidence-based recommendation to retain the current build or adopt either candidate, with trade-offs, migration effort and unresolved risks.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Isolate pinned trial tools and copy the clock into disposable workspaces. Keep the existing five classic scripts and split a TS readout into an imported module only in candidate fixtures. 2. Run strict checks, parse every final script as ES5, compare shipped files and run all four existing browser checks against each production site. 3. Measure clean builds, edit through HTTP reload, requests, startup and sustained behavior. Document output inspection, API risks, migration effort and recommendation without changing deployment.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Times are medians of nine runs with the observed range in parentheses, rounded to milliseconds. The current build had the shortest median edit loop. Rollup added about 323 ms per save and Rspack about 68 ms. Startup ranges overlap widely. A spread of hundreds of milliseconds within the same build makes the small differences between startup medians inconclusive.

Windows 10 Home 10.0.19045 x64, i7-6700K, Node 24.22.0, npm 11.19.1, headless Chrome 159.0.8154.113 via Playwright 1.66.1, 2026-12-29. Source at `1a2a0e5`. TypeScript 7.1.2 and Acorn 8.19.2 throughout. Current and Rollup use @swc/core 1.16.32. Rspack uses the SWC loader shipped with @rspack/core, so its compiler is tied to that release.

| Production output | Current | Rollup 5.2.1 + SWC | Rspack 2.3.7 |
| --- | ---: | ---: | ---: |
| Five JS files, raw / gzip bytes | 32,139 / 8,773 | 32,102 / 8,760 | 32,866 / 9,139 |
| Of which readouts.js | 2,976 / 959 | 2,939 / 946 | 3,703 / 1,325 |
| Earth startup requests | 9 | 9 | 9 |
| Clean build, ms | 829 (772–1,022) | 1,111 (1,035–1,146) | 877 (860–921) |
| Save to checked preview, ms | 932 (879–1,166) | 1,255 (1,171–1,389) | 1,000 (939–1,099) |
| DOMContentLoaded end, ms | 316 (33–336) | 328 (34–338) | 325 (35–334) |
| First Earth draw, ms | 362 (72–531) | 371 (67–492) | 366 (75–373) |

Gzip totals sum level 9 compression of each file separately and exclude HTTP headers. The copied scripts used CRLF for brightness and both Earth files, LF for script.js. Checkout line endings can move absolute sizes. Measurements use readable builds without source maps or minification.

Each candidate bundled a real DigitalTime import into the existing classic readouts.js and kept the other scripts, assets, order and missing-readout fallback unchanged. Rollup generated a direct global wrapper. Rspack added export helpers and retained an unused export until minification. The baseline rejected static imports. For TASK-14, keep checking both SWC output and the generated wrapper for ES5 syntax and review browser APIs separately.

Nine rotating rounds on loopback HTTP measured a fresh npm run build, then a watched source edit, full checked rebuild and reload through visible text change. Startup measured navigation through the first Canvas submission in fresh browser contexts. Persistent bundler watch mode was not benchmarked.

All three passed strict TypeScript, final ES5 parsing and the readout, brightness, cache and Earth suites. The initial port 8003 conflict cleared on serial rerun. Each simulated day used two image requests, two pixel reads and one output buffer for 1,441 draws. In 65-second desktop windows the hands moved and the minute changed. Peak callback gaps with images blocked and with Earth were 24.0 / 30.8 ms for the baseline, 24.0 / 23.9 for Rollup and 119.9 / 79.5 for Rspack, falling to 30.8 / 23.9 on repeat. These runs cannot rank sustained smoothness. Physical iPad checks remain under TASK-2.4.

The temporary trial scripts, fixtures and isolated dependencies were removed after the decision at the user's request. The original timing experiment is no longer runnable from this checkout.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The current build had the shortest checked edit loop. No meaningful runtime advantage emerged. The initial recommendation was to retain it until separate TypeScript modules were needed. With TASK-8 now expected to use them, the developer workflow and simpler generated wrapper tipped the decision toward Rollup + SWC, tracked in TASK-14. The spike left the production build and deployment unchanged.
<!-- SECTION:FINAL_SUMMARY:END -->
