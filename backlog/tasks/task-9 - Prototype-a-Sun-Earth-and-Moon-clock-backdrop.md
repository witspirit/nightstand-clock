---
id: TASK-9
title: 'Prototype a Sun, Earth and Moon clock backdrop'
status: To Do
assignee: []
created_date: '2026-12-26 20:00'
labels:
  - orbital-backdrop
dependencies: []
references:
  - TASK-2.5
  - docs/earth-integration.md
  - docs/description.md
type: spike
ordinal: 13000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Use the clock face to show the passing year, local day and lunar cycle at a glance. The Sun shares the pivot of the hands. Circular paths and exaggerated sizes and distances are welcome if they make the relationships clear and keep the clock easy to read. Explore this as a separate visual prototype alongside the existing Earth and Gradient choices.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A reviewable clock preview shows Earth orbiting the central Sun once per year. Dates three months apart show roughly a quarter turn, and the orbit continues smoothly across New Year.
- [ ] #2 Earth rotates so the chosen location, initially Brasschaat, Belgium, faces toward the Sun around local solar noon and away around solar midnight. The location is identifiable in the preview.
- [ ] #3 The Moon orbits Earth with its sunlit side facing the Sun. Its position relative to Earth and the Sun agrees with known dates for new, first-quarter, full and last-quarter moons, including the waxing and waning order.
- [ ] #4 Reviewers can inspect representative dates and times without waiting for real cycles. The hands, digital time and day/date remain legible as the bodies move.
- [ ] #5 Record the visual approximations, any readability or iPad 2 performance concerns and a recommendation for the next experiment or integration. Leave the production backgrounds unchanged.
<!-- AC:END -->
