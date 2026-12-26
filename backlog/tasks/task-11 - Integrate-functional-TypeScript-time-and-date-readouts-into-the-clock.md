---
id: TASK-11
title: Integrate functional TypeScript time and date readouts into the clock
status: Done
assignee:
  - '@codex'
created_date: '2026-12-26 21:38'
updated_date: '2026-12-26 21:46'
labels:
  - clock-layouts
dependencies: []
references:
  - TASK-7
  - TASK-8
  - src/index.html
  - src/script.js
  - test/index.html
  - test/check-brightness.cjs
  - test/check-production-cache.cjs
  - docs/current-state.md
  - AGENTS.md
  - components/readouts.ts
documentation:
  - docs/components.md
modified_files:
  - .gitignore
  - package.json
  - tsconfig.json
  - package-lock.json
  - components/readouts.ts
  - build.mjs
  - src/readouts.js
  - src/script.js
  - src/index.html
  - test/index.html
  - test/earth/solar.html
  - test/earth/motion.html
  - test/earth/preview.html
  - test/check-brightness.cjs
  - test/check-production-cache.cjs
  - test/check-readouts.mjs
  - groma/systems/nightstand-clock/components/readouts.md
  - >-
    groma/systems/nightstand-clock/containers/nightstand-clock-build/components/build.md
  - >-
    groma/systems/nightstand-clock/containers/nightstand-clock-build/container.md
  - test/readouts/build.mjs
  - test/readouts/check.mjs
  - test/readouts/clock.patch
  - test/readouts/package.json
  - test/readouts/package-lock.json
  - test/readouts/readouts.ts
  - test/readouts/regression.mjs
  - test/readouts/tsconfig.json
  - test/readouts/.gitignore
  - AGENTS.md
  - docs/components.md
  - docs/hosting.md
  - docs/current-state.md
  - test/readouts/README.md
  - docs/brightness.md
type: enhancement
ordinal: 15000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The readout experiment on feature/structure was approved for the main source. A developer should be able to see what each readout renders and when it changes in one place. Keep runtime costs low on iPad 2 Safari and preserve the static clock and existing preview pages.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Functional TypeScript arrow components own their elements and update logic. The layout can omit either readout without changes to the components.
- [x] #2 Time and day/date share the existing clock sample and handle startup, rollovers, jumps, restart and repeated initialization without duplicate elements or timers.
- [x] #3 The deployable clock and preview pages use the integrated readouts. Verify the legacy build, default appearance, cache, settings and Earth behavior.
- [x] #4 Document the component convention, build and compatibility limits. Retire the separate experiment implementation.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Promote the strict TypeScript and ES5 checks to the project root and replace the experimental patch with direct integration. Keep src/ immediately deployable by tracking one generated classic script alongside the existing controller. The layout supplies an empty host. Arrow function components create their elements once and receive minute or day callbacks from the existing scheduler. Share the setup across production and test pages, version the assets and adapt the browser checks. Compare with the pre-integration dial, run regressions and document the conventions and remaining device checks.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
DigitalTime and DayDate are functional arrow components that own their elements. The mount function chooses them through readouts.time and readouts.date and subscribes them to the existing sample. All five pages use the same generated readouts.js. The root build replaces the trial patch and verifies strict TypeScript, classic ES5 syntax and output freshness. The tracked output preserves static src/ hosting. Groma linked src/readouts.js and the build automatically. Its current scanners do not cover components/readouts.ts.

Chrome 159 showed byte-identical fixed dial screenshots versus 17272aa at 1024 by 768 and 768 by 1024. The main and four test pages showed both lines. npm test passed the blocked-script analog fallback, all four readout combinations, 86,401 samples with 1,441 time and 2 date writes when enabled, jumps, leap-day restart and reinitialization. With separate gzip compression, controller plus readouts grew by 777 bytes over the former controller. One local script request was added. No framework or new timer was added.

Final npm run test:regression passed brightness and settings, cached asset upgrade and Earth rendering, including a simulated day and two 65-second runs. git diff --check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Integrated the functional arrow components in the main clock on feature/structure. Each creates its own DOM and updates only on relevant local time changes. Replaced the experimental build with a checked ES5 asset, documented the conventions and preserved the original experiment report. Type checks, browser regressions, screenshot comparisons and all preview checks passed. The iPad 2 still needs physical validation. No deployment or merge.
<!-- SECTION:FINAL_SUMMARY:END -->
