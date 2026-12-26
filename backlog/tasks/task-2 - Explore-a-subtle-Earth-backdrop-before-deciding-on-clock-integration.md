---
id: TASK-2
title: Evaluate the Earth backdrop and verify it on the nightstand iPad
status: To Do
assignee: []
created_date: '2026-11-01T19:45:00Z'
updated_date: '2026-12-26 17:19'
labels:
  - earth-backdrop
dependencies: []
references:
  - docs/description.md
  - docs/hosting.md
  - docs/earth-backdrop-feasibility.md
  - TASK-6
  - TASK-3
documentation:
  - docs/earth-backdrop-feasibility.md
type: spike
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The original experiments explored an Earth backdrop that keeps the clock readable on an iPad 2. The user chose the stationary Brasschaat day/night globe. TASK-3 integrated it separately and TASK-6 restores the original gradient as a choice. The remaining work is to document actual device behavior for the combined clock in TASK-2.4.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The experiment tasks provide reviewable visual alternatives and documented compatibility and performance evidence, clearly distinguishing actual iPad 2 observations from desktop results and unverified assumptions.
- [x] #2 The user is presented with the results and an explicit choice to proceed, revise the experiments, or retain the current background; any decision received is recorded.
- [x] #3 Keep the experimental pages and tools under test/. Any production change follows separate approval and tracking, with no deployment as part of the experiments.
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Git history shows that the experiments through 9e73d0b did not change src/. The first production changes came in 7d19f70 after user approval under TASK-3. TASK-2.4 remains open for actual iPad evidence.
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

User review after TASK-2.3 (2026-11-03): revise the experiment direction. Preferred backdrop is a stationary globe with the user location approximately centered, while geographically appropriate day/night illumination moves over it. Use distinct daytime and nighttime Earth imagery on the respective sides rather than merely dimming a daytime photograph. Clouds and other data layers are possible later work, outside the initial revised experiment. Retain the preferred centered 90%-diameter composition and 28% starting opacity unless subsequent review changes them. Exact location requested and pending. This is a request to revise the prototype, not approval of production integration.

---

author: @codex
created: 2026-11-03T15:45:00Z

---

User confirmed the normal/default location is Brasschaat, Belgium. User is exploring optional adaptation to the display device location; this is a feasibility question, not yet an instruction to implement continuous tracking. Candidate behavior: explicit Use device location action, approximate low-power fix, retained manual Brasschaat fallback on denial/error, refresh on request or appropriate resume rather than continuous high-accuracy tracking. Browser geolocation requires permission and normally HTTPS on modern browsers; docs/hosting.md currently describes HTTP S3 website hosting, so hosting and old-iPad Safari behavior must be checked before relying on it. Location would determine globe orientation; date/time would determine illumination independently.

---

author: @codex
created: 2026-11-04T16:54:00Z

---

User review 2026-11-04: likes the Brasschaat-centered Blue Marble/Black Marble transition and explicitly requests moving toward the main implementation on earth-view, with a later acceptable version going to mainline. Integration is now authorized on the feature branch; actual iPad acceptance remains pending. Prioritize sustained hand smoothness, periodic redraw cost and days/weeks of stable operation. Startup-only loading and modest fixed memory are secondary; avoid resolution above useful display detail. User is considering fixed black instead of the time palette.

---

author: @codex
created: 2026-12-26 17:13

---

2026-12-26 user review after extended use of earth-view: happy with Earth and wants to retain it alongside the original dynamic gradient. The decision to integrate is settled (TASK-3), with a persistent switch tracked in TASK-6. Actual iPad follow-up remains in TASK-2.4.

---
<!-- COMMENTS:END -->
