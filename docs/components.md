# Clock components

[DigitalTime and DayDate](../src/components/readouts.ts) are functional TypeScript components. Each arrow function creates one element, sets its initial contents and returns the element with the callbacks that update it. A closure retains the element for the lifetime of the clock. The browser runs classic JavaScript with no framework or component timers.

## Compose a readout

The layout in [index.html](../src/index.html) supplies the position using an empty `<div id="digital-container"></div>`. The controller calls `mountClockReadouts` once for that host. The layout in `mountReadouts` chooses the components and appends their elements in display order. [CSS](../src/style.css) controls the placement, typography and visual styling.

Both lines are enabled by default. To show just the time, pass the following options at initialization in place of the default clock startup.

```js
var clock = window.initNightstandClock('clock-container', {
    readouts: { date: false }
});
clock.start();
```

Set `time: false` for the date alone. Disable both or omit the host for an analog-only layout. For manual initialization, set `window.__TEST_MODE__ = true` before loading the controller as in [the test page](../test/index.html). Stop an existing controller before initializing a replacement. Mounting replaces the contents of the dedicated host.

## Refresh timing

The controller passes one local `Date` to the hands and readouts on each maintenance tick. Both readouts render on the first sample. After that, `onMinute` runs when the displayed hour or minute changes and `onDay` runs when the local calendar date changes. After sleep or a clock correction, only the current values matter. The year and month are part of the day comparison, so jumping between months at the same day and time updates the date.

For a new component, create its DOM once, supply only the callbacks it needs and register it in the layout. Prefer typed props for variation. Keep rendering details inside the component and shared scheduling outside it.

## Build and verify

Run from the repository root. Node.js 24 and npm were used for this integration.

```sh
npm ci --ignore-scripts
npm run check
npm run build
```

`npm run check` runs strict TypeScript, transforms the readouts with SWC in memory and checks every browser script for ES5 syntax with Acorn. It writes no files. `npm run build` runs the same checks, recreates the ignored `dist/` directory, writes `dist/readouts.js` and copies the runtime files listed in [build.mjs](../build.mjs). Add new runtime files to that list. Commit only the sources. Keep the shared asset revision in [index.html](../src/index.html) and [the brightness regression](../test/check-brightness.cjs) in sync when changing shipped assets.

Rebuild after editing `src/`. Follow [hosting](hosting.md) to preview `dist/` alone or run the development and Earth pages alongside it. The HTML loads `readouts.js` before `script.js`. If that request fails, the analog clock can still start. No TypeScript tools are needed on the server or iPad.

For browser tests, point `BROWSER_EXECUTABLE` at Chrome or install Chromium with `npx playwright install chromium`. On Windows with Chrome on the path, use `$env:BROWSER_EXECUTABLE = (Get-Command chrome).Source` in PowerShell.

Both test commands rebuild the site first.

- `npm test` checks missing-script fallback, readout combinations, DOM writes, timing, rollovers, clock corrections, restart and reinitialization.
- `npm run test:regression` runs the brightness, cached-resource and Earth checks. Allow several minutes for the simulated day and two 65-second runs.

The target is iPad 2 Safari on iOS 9.3.5 (13G36). ES5 parsing and desktop tests cannot establish API availability, animation smoothness or overnight stability on that device. See [the device checks](earth-integration.md).
