---
id: TASK-9
title: 'Add an Orbital Sun, Earth and Moon clock backdrop'
status: Done
assignee:
  - '@codex'
created_date: '2026-12-26 20:00'
updated_date: '2026-12-31 13:03'
labels:
  - orbital-backdrop
dependencies: []
references:
  - TASK-2.5
  - docs/earth-integration.md
  - docs/description.md
  - src/components/display.ts
  - src/components/settings.ts
  - src/components/preferences.ts
  - src/style.css
  - src/earth-math.js
  - test/layouts.html
modified_files:
  - src/components/preferences.ts
  - src/components/settings.ts
  - src/components/earth.ts
  - src/index.html
  - src/components/display.ts
  - src/style.css
  - src/components/orbital.ts
  - test/layouts.html
  - test/check-brightness.cjs
  - test/check-layouts.mjs
  - docs/components.md
  - docs/hosting.md
  - docs/current-state.md
  - docs/brightness.md
type: feature
ordinal: 13000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Show the passing year, local day and lunar cycle at a glance. The Sun shares the pivot of the hands. Circular paths and exaggerated sizes and distances are welcome if they make the relationships clear and keep the clock easy to read. Offer Orbital as an isolated background setting in the main app alongside Gradient and Earth.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A reviewable clock preview shows Earth orbiting the central Sun once per year. Dates three months apart show roughly a quarter turn, and the orbit continues smoothly across New Year.
- [x] #2 Earth rotates so the chosen location, initially Brasschaat, Belgium, faces toward the Sun around local solar noon and away around solar midnight. The location is identifiable in the preview.
- [x] #3 The Moon orbits Earth with its sunlit side facing the Sun. Its position relative to Earth and the Sun agrees with known dates for new, first-quarter, full and last-quarter moons, including the waxing and waning order.
- [x] #4 Reviewers can inspect representative dates and times without waiting for real cycles. The hands, digital time and day/date remain legible as the bodies move.
- [x] #5 Record visual approximations, readability and iPad 2 performance concerns and a recommendation for review. Orbital is selectable in the main application and existing backgrounds retain their behavior.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add an isolated, lazily drawn SVG backdrop using the shared minute sample, Brasschaat solar math and a short lunar longitude approximation. 2. Integrate with display lifecycle, saved background and existing profile opacity, leaving Earth as default. 3. Extend the layout preview with fixed instants and verify geometry, transitions, persistence, readability, builds and cache revision. 4. Document approximations and iPad review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Built the inline SVG and saved selector, with a shared day/night backdrop slider. Desktop Chrome showed the full Moon near the 6 o'clock tick and a close approach to long dates. Adjusted Orbital-only ticks and readout placement and rechecked both orientations. Added layout preview presets and automated phase, solar, calendar, settings and animation checks. No external runtime data.

npm test passed including both layouts, quarter-year positions, leap-year rollover, solar noon and midnight, eight 2026 phase times within one degree and sunward lighting. Browser settings, cache and full Earth regression passed including simulated day and real-time checks. Verified both localhost pages in Chrome, all time presets, switching, pause and resume. See docs/brightness.md for approximations and iPad review.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Orbital to the main clock alongside Earth and Gradient. The shared minute sample positions Earth, the Brasschaat marker and Moon around the central Sun. The layout preview includes fixed UTC examples. Build, desktop visual checks and browser regressions passed. Physical iPad 2 brightness, SVG repainting and overnight behavior still need device review. No deployment.
<!-- SECTION:FINAL_SUMMARY:END -->
