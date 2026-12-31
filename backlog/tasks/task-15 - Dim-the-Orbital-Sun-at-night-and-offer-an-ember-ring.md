---
id: TASK-15
title: Dim the Orbital Sun at night and offer an ember ring
status: Done
assignee:
  - '@codex'
created_date: '2026-12-31 13:49'
updated_date: '2026-12-31 13:54'
labels:
  - orbital-backdrop
dependencies: []
references:
  - TASK-9
  - src/components/orbital.ts
  - src/components/preferences.ts
  - src/components/display.ts
  - src/components/settings.ts
  - src/style.css
  - test/check-brightness.cjs
modified_files:
  - src/components/preferences.ts
  - src/components/settings.ts
  - src/components/display.ts
  - src/style.css
  - src/index.html
  - docs/hosting.md
  - src/components/orbital.ts
  - test/check-brightness.cjs
  - docs/brightness.md
type: enhancement
ordinal: 19000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Reduce the bright spot at the center of the nightstand clock on iPad 2 while retaining the existing daytime Sun and its size.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Orbital defaults to burnt orange with a very faint glow at night and retains the original Sun by day.
- [x] #2 Orbital settings offer a persistent Ember ring alternative with no nighttime glow. Manual profiles preview either endpoint immediately.
- [x] #3 Auto changes Sun appearance gradually over 30 minutes at each profile boundary, including after resume, using the existing clock sample.
- [x] #4 Verify day and night rendering, timing and storage in the built app and document controls and timing.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Store the night Sun choice alongside existing settings, with Orbital-only buttons and safe defaults. 2. Use the existing minute sample to blend the Sun, glow and pivot across the 30 minutes centered on 08:00 and 20:00. Respect immediate manual profile previews and keep layer brightness settings independent. 3. Bump the shared cache revision, test built settings and timing including resume, visually compare with the current daytime Sun and document usage.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Verified npm test, production brightness and cache checks in Chrome. Compared the daytime Sun and glow at the same instant against the preceding build with zero pixel differences in the central area. Inspected both nighttime styles and the settings panel. Checked legacy profiles and all 31 evening samples on both local previews, plus both fade boundaries, resume and saved selection in the browser regression. Restarted the port 8000 preview to refresh response lengths.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Orbital now defaults to a burnt-orange Sun with 14% glow at night and offers Ember ring with no glow. The original daytime Sun and radius are preserved. Auto fades in minute steps around 08:00 and 20:00, manual profiles preview immediately. Desktop checks passed. Physical iPad 2 comfort remains to be assessed.
<!-- SECTION:FINAL_SUMMARY:END -->
