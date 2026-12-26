---
id: TASK-2.4
title: Verify Earth and Gradient on the nightstand iPad 2
status: To Do
assignee: []
created_date: '2026-11-01T19:46:00Z'
updated_date: '2026-12-26 17:14'
labels:
  - earth-backdrop
dependencies:
  - TASK-2.2
  - TASK-2.3
  - TASK-2.5
references:
  - docs/ipad2_observations.md
  - docs/hosting.md
  - test/index.html
  - docs/earth-backdrop-feasibility.md
  - TASK-2.5
  - TASK-6
  - docs/brightness.md
  - docs/earth-integration.md
  - TASK-3
documentation:
  - docs/earth-backdrop-feasibility.md
parent_task_id: TASK-2
type: spike
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The user chose the stationary Brasschaat Earth, approved integration in TASK-3 and requested both backgrounds in TASK-6. Check the combined clock in daily use on the target iPad. Desktop tests cannot establish low-light comfort, old Safari behavior or sustained device stability.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Record the device, OS/browser, settings and a timed run of at least 30 minutes. Compare the integrated Earth and Gradient views for loading, clock-hand smoothness across minute updates, control responsiveness and stability.
- [ ] #2 Check both orientations, low-light readability, hide/resume, and whether background and brightness choices survive a Home Screen relaunch.
- [ ] #3 Record overnight or longer observations, issues and any remaining limits, distinguishing subjective feedback from measurements. Keep unverified device results pending.
- [x] #4 Record the integration decision and link the selected experiment, production implementation and follow-up for background selection.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2026-11-08 first integrated brightness trial reported by user on actual iPad 2: controls seem to work, but profile dropdown does not visibly show its selected profile. Day clock and Earth can both be set to 100 percent. Night brightness still awaits actual nighttime evaluation. TASK-5 addresses the selector display and Day defaults. Device/browser version, timed stability and remaining acceptance checks are not established by this report.

2026-12-26: User reports running earth-view for a while and being happy with it. TASK-3 already delivered the chosen experiment. Focus remaining device checks on the integrated clock with both backgrounds (TASK-6). No specific OS, duration or measurements were reported.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @codex
created: 2026-11-01T20:11:00Z

---

Before planning or executing this work, read docs/earth-backdrop-feasibility.md from TASK-2.1. It provides rendering comparisons, imagery attribution guidance, experiment recommendations, and the baseline comparison protocol. Device-specific findings remain pending; confirm the current implementation against source and docs/current-state.md.

---

author: @codex
created: 2026-11-03T15:42:00Z

---

User preference changed after TASK-2.3: evaluate a stationary location-centered day/night backdrop rather than treating globe rotation as the desired candidate. The next prototype should use time/date-based geographical illumination with distinct day/night imagery, retaining still/off fallbacks and old-iPad cost evidence. Current TASK-2.3 lighting remains illustrative and does not satisfy this new direction. Exact center location is pending. Clouds/extra data layers are deferred. Preserve the production integration approval boundary.

---

author: @codex
created: 2026-11-03T15:50:00Z

---

TASK-2.5 now captures the revised stationary Brasschaat-centered day/night experiment and should complete before device evaluation. Brasschaat is confirmed; HTTPS hosting and device geolocation are deferred, as are clouds and other live layers.

---

author: @codex
created: 2026-11-04T16:54:00Z

---

2026-11-04: user approved moving the chosen TASK-2.5 visual into a production candidate on earth-view before device evaluation is complete. Integration approval is recorded on TASK-2. Actual iPad criteria remain pending. Evaluate the integrated candidate with emphasis on minute redraw/hand smoothness, low-light readability, resume and sustained stability; startup-only costs are secondary. This updates the original evaluate-before-integration ordering without claiming device acceptance or authorizing merge/deployment.

---
<!-- COMMENTS:END -->
