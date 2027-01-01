# Clock components

## Try a layout

Run `npm run build` and [serve the repository locally](hosting.md#local-test-pages). Open the [layout preview](http://127.0.0.1:8014/test/layouts.html). Switch between Classic and Split, then uncheck Time or Day and date independently. Uncheck both for the analog dial alone. Tap the top-right corner to choose Earth, Gradient or [Orbital](brightness.md#reading-orbital) in the real settings panel. The local **Instant** menu freezes the hands, readouts and backdrop together for solar, lunar and annual comparisons. Pick **Day** in settings to compare all samples at the same brightness, then restore **Auto** and **Live** when finished. **Hide controls** collapses the preview menu.

The production entry point in [script.ts](../src/script.ts) lets the background choose the layout. Orbital uses Split, while Earth and Gradient use Classic. Choose **By background** in the preview for this behavior. An explicit layout takes precedence. To try Split with just the time above the pivot, replace the startup options there or run this in the preview console.

```js
var clock = window.initNightstandClock("clock-container", {
    layout: "split",
    readouts: { date: false },
    background: "gradient",
    settings: false
});
clock.start();
```

Change `background` to `"earth"` or `"orbital"` to swap backdrops. Use `readouts: { time: false }` for the date alone. With `settings: true`, the saved choice takes precedence over the initial background. Reinitializing the same container stops the old clock and replaces its components. A custom page can set `window.__TEST_MODE__ = true` before loading the scripts to skip automatic startup.

## Where to make a change

| Responsibility | Source |
| --- | --- |
| Arrange the readouts on the dial | [layout.ts](../src/components/layout.ts) and [style.css](../src/style.css) |
| Compose the dial, backdrops and optional settings, then dispatch updates | [display.ts](../src/components/display.ts) |
| Draw ticks and synchronize the CSS hands | [dial.ts](../src/components/dial.ts) |
| Format digital time or the local day and date | [digital-time.ts](../src/components/digital-time.ts) and [day-date.ts](../src/components/day-date.ts) |
| Blend the maps or interpolate the daily palette | [earth.ts](../src/components/earth.ts) and [gradient.ts](../src/components/gradient.ts) |
| Draw the orbits and project seasonal sunlight onto the polar maps | [orbital.ts](../src/components/orbital.ts) and [orbital-earth.ts](../src/components/orbital-earth.ts) |
| Render the shared star field and set its coverage per background | [starfield.ts](../src/components/starfield.ts) and [background-settings.ts](../src/components/background-settings.ts) |
| Edit profiles and background, or load and save preferences | [settings.ts](../src/components/settings.ts) and [preferences.ts](../src/components/preferences.ts) |

Each arrangement returns the components to mount in display order. For example, add this function alongside `classic` and `split` in [layout.ts](../src/components/layout.ts), include `dateFirst` in the `layouts` object and select `layout: "dateFirst"` at startup.

```ts
const dateFirst: Arrangement = (host, { time, date }) => [date, time];
```

A layout can set a class on the host for its own positioning rules, as Split does. Only returned components with a value get mounted and registered for updates.

## Refresh timing

The controller passes one local `Date` to the display on every maintenance tick. Both readouts render on the first sample. After that, `onMinute` updates the time when the local hour or minute changes and `onDay` updates the calendar date, including month and year changes. Settings, the palette and the visible backdrop use the same sample on minute or date changes. CSS advances the hands continuously. Hiding the page suspends the timer and cancels pending map loads. Resume samples once and skips missed ticks.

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
| `npm test` | Rebuilds production and checks both layouts and all three backgrounds at midnight, orbital geometry and lunar phases, analog fallback, readout combinations, DOM writes, timing, rollovers, clock corrections, restart and reinitialization. |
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

Import `Weekday` in [layout.ts](../src/components/layout.ts) and return it from the desired arrangement, for example `[time, Weekday()]`. Include the `.ts` extension. Rollup follows the import automatically. Only separate static files such as new images need entries in [staticFiles](../rollup.config.mjs).

### Check the iPad boundary

The HTML loads the optional `ClockReadouts` factories from [readouts.ts](../src/components/readouts.ts), Earth math and the clock controller as classic scripts. If the readouts script fails to load, the analog clock still starts. If Earth math or canvas is unavailable, Earth uses the daytime still.

Review browser APIs separately from ES5 syntax. The bundled readouts use the same DOM creation, text updates, local `Date` methods and array operations as before. The generated wrapper adds no runtime loader or polyfills. The reload connection and source maps are development-only. Continue to verify animation, sleep and overnight behavior on iPad 2 Safari, iOS 9.3.5 (13G36), using the [device checks](earth-integration.md).

Commit source changes only. Bump the shared cache revision when shipped CSS or JavaScript changes. See [hosting](hosting.md) for versioning, local test pages and the production file boundary.
