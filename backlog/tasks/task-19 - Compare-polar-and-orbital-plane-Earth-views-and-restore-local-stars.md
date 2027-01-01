---
id: TASK-19
title: Compare polar and orbital-plane Earth views and restore local stars
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01 09:53'
updated_date: '2027-01-01 10:01'
labels: []
dependencies: []
references:
  - src/components/orbital-earth.ts
  - src/components/orbital.ts
  - src/components/settings.ts
  - src/components/preferences.ts
  - src/components/display.ts
  - src/components/starfield.ts
  - test/earth/render-polar.mjs
modified_files:
  - src/components/preferences.ts
  - src/components/settings.ts
  - src/components/background-settings.ts
  - src/components/display.ts
  - src/components/starfield.ts
  - src/style.css
  - src/index.html
  - test/earth/render-polar.mjs
  - src/assets/earth/plane-day.jpg
  - src/assets/earth/plane-night.jpg
  - rollup.config.mjs
  - src/components/orbital.ts
  - src/components/orbital-earth.ts
  - src/components/plane-earth.ts
  - test/check-brightness.cjs
  - test/check-layouts.mjs
  - docs/brightness.md
  - docs/components.md
  - docs/current-state.md
  - docs/hosting.md
  - src/assets/earth/ATTRIBUTION.md
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The polar globe shifts the seasonal day boundary. The owner wants to compare that aesthetic with the perspective of the orbit diagram and prefers stars confined to Orbital.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Full-screen stars and their setting are removed, including for saved preferences. Original orbital stars remain.
- [x] #2 Orbital settings switch between the existing polar marble and a persistent orbital-plane view.
- [x] #3 The new view keeps half the globe sunlit while the map and Brasschaat rotate together around the tilted axis across seasons.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Restore the original SVG dial stars and replace the coverage controls with a saved Polar or Orbital plane choice. Use the existing NASA sources to make small local longitude/latitude textures. Project them and the marker onto the tilted globe with a straight sunward boundary at minute cadence. Keep the existing polar renderer. Check solar geometry, storage, lifecycle, both orientations and the built site, then update the guides.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The original 230 stars are inside the Orbital SVG again. Legacy full-screen values are ignored. Polar remains the default. Verified both NASA source checksums and generated 61,512 bytes of local map data for the tilted projection. In Chrome, inspected winter and summer in both orientations, exercised touch switching and reload, and measured the rendered pole, marker, day boundary and map alignment at 120 hourly samples. npm test, npm run test:regression, npm run build and git diff --check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a saved Orbital Earth view selector. Orbital plane keeps the sunward half illuminated while Earth and Brasschaat rotate about the tilted axis. Removed full-screen stars. Verified on desktop Chrome. Physical iPad 2 performance and appearance remain unverified.
<!-- SECTION:FINAL_SUMMARY:END -->
