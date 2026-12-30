# Clock components

[DigitalTime](../src/components/digital-time.ts) and [DayDate](../src/components/readouts.ts) are functional TypeScript components. Each arrow function creates one element, sets its initial contents and returns the element with the callbacks that update it. A closure retains the element for the lifetime of the clock. The browser runs classic JavaScript with no framework or component timers.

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

Use Node.js 24 and npm from the repository root. Start a clean checkout with the locked dependencies.

```sh
npm ci --ignore-scripts
npm run dev
```

Open [the development clock](http://127.0.0.1:5173/). Save a component, HTML, CSS or another runtime file to rebuild and reload the page. Rollup watches the import graph and writes into `node_modules/.cache/nightstand-clock/`, so you can run a production build alongside it. Stop the server with Ctrl+C.

| Command | What it does |
| --- | --- |
| `npm run dev` | Serves the compiled classic clock with automatic reload and TypeScript source maps. SWC transpiles on save. Run the separate type check before shipping. |
| `npm run check` | Runs strict TypeScript and generates the production bundle in memory. Acorn parses every final script, including Rollup's wrapper, as ES5. Leaves `dist/` untouched. |
| `npm run build` | Runs the same checks and recreates the standalone `dist/` with readable scripts, styles, images and credits. |
| `npm run preview` | Serves the last build at [port 8000](http://127.0.0.1:8000/) without watching or injecting a client. Build first. |
| `npm test` | Rebuilds production and checks analog fallback, readout combinations, DOM writes, timing, rollovers, clock corrections, restart and reinitialization. |
| `npm run test:regression` | Rebuilds production and checks brightness, cached assets and Earth. Allow several minutes for the simulated day and two 65-second runs. |

Both test commands need a browser. Install Chromium with `npx playwright install chromium` or set `BROWSER_EXECUTABLE` to an existing Chrome executable. For example, use `$env:BROWSER_EXECUTABLE = (Get-Command chrome.exe).Source` in PowerShell.

### Debug a component

In browser developer tools, enable JavaScript source maps and open `digital-time.ts` in Sources. Set a breakpoint on the `element.textContent` assignment inside `onMinute` and reload. Inspect the shared `now` sample. The browser executes the compiled `readouts.js`. If a save fails, check the terminal and correct the error to resume automatic reloads.

### Add an imported component

Follow [DigitalTime](../src/components/digital-time.ts). Export an arrow function from its own file under `src/components/`. Return the element and any lifecycle callbacks. For example, a component in `weekday.ts` could return a weekday number.

```ts
export const Weekday = () => {
    const element = document.createElement("div");
    return {
        element,
        onDay: (now: Date) => {
            element.textContent = String(now.getDay());
        }
    };
};
```

Add `import { Weekday } from "./weekday.ts";` at the top of [readouts.ts](../src/components/readouts.ts) and `components.push(Weekday());` where the layout chooses display order. Include the `.ts` extension. Rollup follows the import automatically. Only separate static files such as new images need entries in [staticFiles](../rollup.config.mjs).

### Check the iPad boundary

The HTML loads brightness settings, readouts, the clock controller, Earth math and the Earth renderer in that order. Rollup exposes only the default export as `mountClockReadouts`. If that script fails to load, the controller still starts the analog clock.

Review browser APIs separately from ES5 syntax. The bundled readouts use the same DOM creation, text updates, local `Date` methods and array operations as before. The generated wrapper adds no runtime loader or polyfills. The reload connection and source maps are development-only. Continue to verify animation, sleep and overnight behavior on iPad 2 Safari, iOS 9.3.5 (13G36), using the [device checks](earth-integration.md).

Commit source changes only. Bump the shared cache revision when shipped CSS or JavaScript changes. See [hosting](hosting.md) for versioning, local test pages and the production file boundary.
