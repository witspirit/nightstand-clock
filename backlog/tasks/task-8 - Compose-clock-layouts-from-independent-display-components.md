---
id: TASK-8
title: Compose clock layouts from independent display components
status: Done
assignee:
  - '@codex'
created_date: '2026-12-26 20:00'
updated_date: '2026-12-31 11:01'
labels:
  - clock-layouts
dependencies:
  - TASK-14
references:
  - TASK-6
  - docs/description.md
  - docs/current-state.md
  - src/components/readouts.ts
  - src/index.html
  - src/style.css
  - rollup.config.mjs
  - src/script.ts
  - src/components/layout.ts
  - src/components/display.ts
  - src/components/earth.ts
  - src/components/settings.ts
modified_files:
  - src/components/dial.ts
  - src/components/gradient.ts
  - src/components/day-date.ts
  - src/components/readouts.ts
  - src/components/earth.ts
  - src/components/preferences.ts
  - src/components/settings.ts
  - src/components/layout.ts
  - src/components/display.ts
  - src/script.ts
  - src/index.html
  - src/style.css
  - tsconfig.json
  - rollup.config.mjs
  - build.mjs
  - server.mjs
  - src/brightness.js
  - src/earth.js
  - src/script.js
  - test/check-brightness.cjs
  - test/check-production-cache.cjs
  - test/index.html
  - test/check-readouts.mjs
  - test/check-production-earth.cjs
  - test/check-layouts.mjs
  - package.json
  - test/layouts.html
  - docs/components.md
  - docs/hosting.md
  - docs/brightness.md
  - docs/earth-integration.md
  - docs/current-state.md
type: enhancement
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Trying a different arrangement or backdrop should be a small layout experiment. A developer should be able to reuse the parts of the existing clock without having to understand or duplicate their timing, drawing or settings logic.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The current layout can be assembled from an analog dial with hands, a choice of Earth or Gradient, a digital time readout and a separate day/date readout.
- [x] #2 A second example rearranges the readouts and demonstrates that either can be omitted independently, without editing the component implementations or duplicating clock logic.
- [x] #3 Both layouts work with either background. The hands, digital time and day/date agree across a midnight rollover wherever they are shown.
- [x] #4 Regression checks cover the original layout, smooth hand motion, background switching and saved brightness settings. The clock remains statically hostable for iPad 2 Safari.
- [x] #5 A short example shows how to assemble another layout and swap its background.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Extract the dial, Gradient, Earth and settings into functional TypeScript components. Keep the optional readouts bundle, shared clock sample, CSS hand motion, existing settings key and fallback behavior.
2. Compose the original and split layouts from these parts. Support either readout independently, keep the local test controls working and update the static build and asset revision.
3. Exercise both arrangements and backgrounds across midnight, verify motion, persistence, Earth and cached upgrades, and document a small layout example and device limits.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Extracted the dial, settings, Earth, Gradient and separate readouts. Clock time now drives all minute updates. Fixed resume scheduling after the 08:00 test caught the previous timer phase persisting. Chrome matched the original fixed-time Gradient screenshots byte for byte in both orientations. Brightness and cached upgrades passed.

Chrome 159 passed all 16 layout, background and readout combinations at New Year midnight. Verified running CSS animation identity across a switch, fallback behavior, saved profiles, cache upgrade, two 65-second runs and 1,441 Earth draws with two map requests and one output buffer over a simulated day. Exercised test/layouts.html, the documented example with both backgrounds, local test controls and dev source maps. npm run check, npm test, npm run test:regression and git diff --check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Composed Classic and Split from a dial, independent readouts, Earth and Gradient, and optional settings. The local layout preview and component guide show how to rearrange or omit readouts. Both layouts share clock samples and CSS motion. Static ES5 build and desktop regressions passed. Physical iPad 2 and overnight checks remain with TASK-2.4.
<!-- SECTION:FINAL_SUMMARY:END -->
