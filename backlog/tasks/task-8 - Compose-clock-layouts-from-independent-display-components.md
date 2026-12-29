---
id: TASK-8
title: Compose clock layouts from independent display components
status: To Do
assignee: []
created_date: '2026-12-26 20:00'
updated_date: '2026-12-29 16:00'
labels:
  - clock-layouts
dependencies:
  - TASK-14
references:
  - TASK-6
  - docs/description.md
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
- [ ] #1 The current layout can be assembled from an analog dial with hands, a choice of Earth or Gradient, a digital time readout and a separate day/date readout.
- [ ] #2 A second example rearranges the readouts and demonstrates that either can be omitted independently, without editing the component implementations or duplicating clock logic.
- [ ] #3 Both layouts work with either background. The hands, digital time and day/date agree across a midnight rollover wherever they are shown.
- [ ] #4 Regression checks cover the original layout, smooth hand motion, background switching and saved brightness settings. The clock remains statically hostable for iPad 2 Safari.
- [ ] #5 A short example shows how to assemble another layout and swap its background.
<!-- AC:END -->
