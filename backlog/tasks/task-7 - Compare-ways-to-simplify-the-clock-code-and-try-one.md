---
id: TASK-7
title: Compare ways to simplify the clock code and try one
status: Done
assignee:
  - '@codex'
created_date: '2026-12-26 20:00'
updated_date: '2026-12-26 21:13'
labels:
  - maintainability
dependencies: []
references:
  - docs/current-state.md
  - docs/description.md
  - src/script.js
  - src/index.html
  - test/test.js
  - test/check-production-earth.cjs
  - docs/earth-backdrop-feasibility.md
  - test/check-brightness.cjs
  - test/check-production-cache.cjs
documentation:
  - test/readouts/README.md
modified_files:
  - test/readouts/.gitignore
  - test/readouts/package.json
  - test/readouts/package-lock.json
  - test/readouts/tsconfig.json
  - test/readouts/readouts.ts
  - test/readouts/clock.patch
  - test/readouts/build.mjs
  - test/readouts/regression.mjs
  - test/readouts/check.mjs
  - test/readouts/README.md
type: spike
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The clock code is becoming hard to follow. Use one real maintenance problem to judge which changes would make the code easier to understand before extending a refactor across the application.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Identify a concrete change that is hard to trace today and show where a reader has to follow control or state across the code.
- [x] #2 Compare at least two approaches to that problem before choosing one for a small trial. Explain the trade-offs in readability, change scope and compatibility with iPad 2 Safari.
- [x] #3 A working trial applies the chosen approach to one bounded part of the clock. Relevant regression checks demonstrate that its observable behavior is preserved.
- [x] #4 Walk through the same change before and after the trial, identify any new complexity and recommend whether to adopt, revise or abandon the approach.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Approved trial of approach A. Build an isolated static copy under test/readouts using the existing controller and a small integration patch, leaving production src/ untouched. Bind functional TypeScript components to optional time and date elements, with explicit onMinute/onDay callbacks driven by the existing time sample. Type-check and compile to classic JS for iOS 9.3.5, check ES5 syntax and audit runtime calls. Compare both builds for DOM writes, timing, layout variants, clock corrections, resume and existing browser regressions. Document trade-offs and distinguish desktop results from outstanding device validation.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The user wants TypeScript and composable components, is familiar with React and open to a build step, and prioritizes iPad 2 Safari control and sustained performance. The installed OS is unconfirmed. Treat iOS 9.3 as provisional.

Example change — omit the date or move it independently. The HTML supplies both IDs. In src/script.js the initializer looks them up, performMaintenance shares one minute key for both, and updateDigitalTime unconditionally writes both nodes. The same maintenance pass coordinates CSS hand synchronization and gradient updates. The current test page injects time through the controller. Preserve this seam.

Plain TypeScript components give direct control over each DOM write and require explicit wiring. Build-time React TSX can compose layouts into static HTML without shipping React, at the cost of keeping generated markup and browser bindings aligned. Client-side React or Preact offers declarative interactive state but adds runtime and compatibility checks. Preact 11 lists Safari 12.1 as its unpolyfilled minimum. No framework performance comparison has been measured. See https://react.dev/reference/react-dom/server/renderToStaticMarkup and https://preactjs.com/guide/v11/upgrade-guide/.

Confirmed by the user, superseding the provisional target above. The nightstand iPad 2 reports model MC979FD/A and iOS 9.3.5 (13G36). Target Safari on iOS 9.3 and verify on that device. A separate Safari version was not reported. Keep the browser runtime as light as possible and preserve explicit refresh timing. The current options are functional TypeScript components and optional build-time React TSX for static composition. No framework choice has been made.

User chose functional TypeScript with explicit lifecycle callbacks. The original shared minute key triggers two DOM writes and misses a month jump to the same day and time. Omitting either readout could interrupt maintenance. In the trial, remove its HTML element alone. The binding creates only present components, dispatches local onMinute/onDay changes from one existing sample and preserves the controller. See test/readouts/README.md for the change walkthrough, trade-offs and reproduction steps.

Strict TypeScript and ES5 parsing passed. Chrome 159 passed npm test, the existing brightness, cache and Earth suites and full-page rollover checks on all three previews. The dial screenshot matched. Over 86,401 samples each version made 1,441 time writes. Date writes fell from 1,441 to 2. A ten-second desktop observation gave a 7 ms p95 frame interval for each. The gzipped clock script grew by 291 bytes. No physical iPad testing or deployment.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Completed the isolated readout experiment in test/readouts. Recommend the functional TypeScript model for these components. It separates changes to time and date and avoids redundant writes without extra browser dependencies or timers. The trial-only integration patch and selector contract add complexity. Replace the patch with direct integration and verify performance on the iPad before any production rollout. Production src/ remains unchanged.
<!-- SECTION:FINAL_SUMMARY:END -->
