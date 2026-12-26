---
id: TASK-6
title: Choose Earth or the dynamic gradient in clock settings
status: Done
assignee:
  - '@codex'
created_date: '2026-12-26 17:12'
updated_date: '2026-12-26 17:19'
labels:
  - earth-backdrop
dependencies: []
references:
  - TASK-3
  - TASK-5
  - src/brightness.js
  - src/script.js
  - src/earth.js
  - src/index.html
  - src/style.css
  - test/check-brightness.cjs
modified_files:
  - src/index.html
  - src/style.css
  - src/script.js
  - src/brightness.js
  - src/earth.js
  - test/check-production-earth.cjs
  - test/check-production-cache.cjs
  - test/check-brightness.cjs
  - docs/brightness.md
  - docs/current-state.md
  - docs/hosting.md
  - docs/earth-integration.md
type: feature
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
After extended use of earth-view, the user wants to keep Earth and the configuration panel while retaining the original main branch background for the merge.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The hidden settings panel clearly selects Earth or Gradient and switches immediately, without restarting the clock.
- [x] #2 The choice survives reload, preserves existing day/night brightness profiles and manual or automatic selection, and works for the session if storage fails.
- [x] #3 Gradient follows the original local-time palette with no Earth rendering or image loading while inactive. Earth retains its black surround, illumination, resume and fallbacks.
- [x] #4 Desktop regression checks cover switching and persistence. Document use and outstanding iPad checks.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add a single saved background choice alongside the existing profiles and reuse the iPad-friendly pressed buttons. Keep the Clock slider shared and show Earth intensity only for Earth.
2. Restore the original clock palette. Use a black surround for Earth and suspend its image loads and redraws in Gradient, including across page lifecycle events.
3. Bump asset URLs, exercise switching, reload, fallback and time progression in browser tests, and refresh the settings and acceptance documentation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Earth is the confirmed default. A single background field in nightstand-brightness-v1 preserves both profiles. The clock script now matches main. CSS keeps Earth black, and the renderer observes changes to pause and resume independently. Chrome 159 passed the settings and cache regression checks, including old and unavailable storage, reload, morning and noon colors, both orientations and the upgrade path. Inspected both backgrounds in the panel.

Chrome 159 also passed check-production-earth.cjs with 1,441 draws and two map requests over a simulated day, no redraws in Gradient after resume, reuse on return, still and failure cases, and two real-time 65-second runs. The settings runner also passed switching during a delayed night image request. Production script syntax and git diff --check passed. No physical iPad testing, merge or deployment.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The hidden panel now saves Earth (default) or the original local-time Gradient independently of brightness. Switching keeps the dial running and pauses Earth work when unused. Updated the settings and hosting guides and verified all three production browser suites. TASK-2.4 covers device testing.
<!-- SECTION:FINAL_SUMMARY:END -->
