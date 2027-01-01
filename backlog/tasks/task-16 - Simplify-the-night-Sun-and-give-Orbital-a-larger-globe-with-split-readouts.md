---
id: TASK-16
title: Simplify the night Sun and give Orbital a larger globe with split readouts
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01 08:48'
updated_date: '2027-01-01 08:57'
labels: []
dependencies: []
references:
  - TASK-15
  - src/components/display.ts
  - src/components/layout.ts
  - src/components/orbital.ts
  - src/components/settings.ts
  - src/components/preferences.ts
  - src/style.css
modified_files:
  - src/components/preferences.ts
  - src/script.ts
  - src/components/layout.ts
  - src/components/display.ts
  - src/components/settings.ts
  - src/style.css
  - src/index.html
  - docs/hosting.md
  - src/components/orbital.ts
  - test/layouts.html
  - test/check-brightness.cjs
  - test/check-layouts.mjs
  - docs/brightness.md
  - docs/components.md
  - docs/current-state.md
type: enhancement
ordinal: 20000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The iPad trial confirmed burnt orange works well and the orbital globe would benefit from more space.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Remove Ember ring, including for previously saved selections, keeping the burnt-orange fade and daytime Sun.
- [x] #2 The main app switches to Split on Orbital and Classic on Earth and Gradient without restarting the hands. Explicit preview layouts still work.
- [x] #3 Enlarge Earth and bring the orbit inward while keeping the Moon, ticks and readouts legible in both orientations.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Retire the ring and ignore its saved key. Default to Split on Orbital only, preserving explicit layout overrides and dial nodes. Increase globe radius, adjust orbital clearance and readout positions, then check switching and fade timing.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified old ring storage, the unchanged Sun fade, automatic layout switching, explicit preview overrides and uninterrupted CSS hands in Chrome. Globe radius 44 to 62 and orbit radius 363 to 346 in a 1000-unit dial. Daily samples at 08:08 in 2027 at 1024x768 and 768x1024 cleared the readout glyphs and ticks. Hands can still briefly cross the marker.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Kept burnt orange after the iPad trial and retired the ring. Orbital uses Split with a 41% wider globe, Earth and Gradient retain Classic. Build, layout and brightness checks passed. New sizing still merits an iPad check.
<!-- SECTION:FINAL_SUMMARY:END -->
