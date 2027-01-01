---
id: TASK-18
title: Correct seasonal illumination and show NASA maps on the orbiting Earth
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01 08:48'
updated_date: '2027-01-01 08:58'
labels: []
dependencies: []
references:
  - TASK-9
  - src/components/orbital.ts
  - src/earth-math.js
  - src/assets/earth/ATTRIBUTION.md
  - rollup.config.mjs
modified_files:
  - src/index.html
  - docs/hosting.md
  - test/earth/render-polar.mjs
  - src/assets/earth/polar-day.jpg
  - src/assets/earth/polar-night.jpg
  - rollup.config.mjs
  - src/components/earth.ts
  - src/components/orbital-earth.ts
  - src/components/orbital.ts
  - test/layouts.html
  - test/check-brightness.cjs
  - test/check-layouts.mjs
  - src/assets/earth/ATTRIBUTION.md
  - docs/brightness.md
  - docs/components.md
  - docs/current-state.md
type: enhancement
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
At 08:00 in midwinter the Brasschaat marker appeared near daylight despite local darkness. Verify the projection and replace schematic geography with the Blue and Black Marble maps.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Explain and test the 08:00 winter observation, align marker and illumination with seasonal solar declination and geographic coordinates, and verify summer and equinox cases.
- [x] #2 Orbital uses aligned local NASA day and night imagery with documented projection, provenance and a usable fallback. No ongoing network or animation work.
- [x] #3 Build, exercise real clock switching, and inspect fixed dates in both orientations.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Reproject the verified NASA sources offline onto a north-polar disc. Rotate both textures with the marker, clip daylight to the projected terminator using solar declination, and verify seasonal geometry, assets, fallback, browser performance and documentation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The old straight boundary assumed equinox conditions. At 08:00 local on 1 January 2027 Brasschaat solar elevation was about -6.9 degrees. Verified the new SVG mask against EarthSolar at 120 hourly samples plus January and June 08:00. NASA originals matched existing hashes, reduced maps total 22,404 bytes. Two requests across switching and resume. Verified missing textures and missing math fallback, both local previews, full Earth regression and cache tests.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added north-polar Blue Marble and Black Marble maps, a latitude-based marker and a daylight mask derived from solar declination. Added winter and summer previews, rendering tests, reproducible projection and credits. The boundary uses the geometric horizon. Updated rendering remains to be checked on the actual iPad.
<!-- SECTION:FINAL_SUMMARY:END -->
