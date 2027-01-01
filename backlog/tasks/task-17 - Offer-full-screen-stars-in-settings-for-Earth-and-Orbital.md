---
id: TASK-17
title: Offer full-screen stars in settings for Earth and Orbital
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01 08:48'
updated_date: '2027-01-01 08:58'
labels: []
dependencies: []
references:
  - TASK-9
  - src/components/settings.ts
  - src/components/preferences.ts
  - src/components/display.ts
  - src/components/orbital.ts
  - src/style.css
modified_files:
  - src/components/preferences.ts
  - src/components/starfield.ts
  - src/components/display.ts
  - src/components/background-settings.ts
  - src/components/settings.ts
  - src/style.css
  - src/index.html
  - docs/hosting.md
  - src/components/orbital.ts
  - test/check-brightness.cjs
  - docs/brightness.md
  - docs/components.md
  - docs/current-state.md
type: feature
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The iPad owner likes the Orbital sky and wants to extend it to the edges of the screen behind either globe.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Earth and Orbital have separate persistent star options in background-specific settings. Defaults preserve the black Earth surround and dial-only Orbital sky.
- [x] #2 Full-screen stars cover both orientations behind the clock and globe, respect backdrop brightness and never appear on Gradient.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Move stars to one reusable layer behind the clock. Add a background settings component with independent saved Earth and Orbital star controls and test visibility, brightness, persistence and orientation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Tested full-screen coverage and profile opacity at both iPad dimensions, reload, independent preferences, switching to Gradient, and default black and dial-only surrounds. Inspected full-screen Earth and Orbital captures.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a shared static SVG star field and reusable per-background settings sections. Earth and Orbital save their full-screen choice independently. Desktop settings and cache regression checks passed.
<!-- SECTION:FINAL_SUMMARY:END -->
