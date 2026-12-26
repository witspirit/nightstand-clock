# TASK-7 · Functional clock readouts

**Recommendation** — use functional TypeScript for the readouts. Keep the existing clock as the sole source of time and leave the hands on CSS animation. Verify the built page on the iPad before migrating production. This trial leaves [the deployed source tree](../../src/) unchanged.

## Try it

Run from `test/readouts/` with Node.js 24 and npm. The build and test dependencies stay here.

```sh
npm ci --ignore-scripts
npm run build
```

Serve `dist/src/` as a static directory. For example, run `python -m http.server 8017 --bind 127.0.0.1 --directory dist/src` and open [both readouts](http://127.0.0.1:8017/), [time only](http://127.0.0.1:8017/time-only.html) or [date only](http://127.0.0.1:8017/date-only.html). All three load the same script. Only the HTML changes.

For browser checks, set `BROWSER_EXECUTABLE` to an installed Chrome executable or run `npx playwright install chromium`. On this Windows machine, PowerShell can use `$env:BROWSER_EXECUTABLE = (Get-Command chrome).Source`.

- `npm test` rebuilds and compares the controller in both versions, including an analog-only case, a dial screenshot and two ten-second observations.
- `npm run test:regression` rebuilds and runs the existing brightness, cache and Earth checks against the trial. Allow several minutes. These checks use loopback ports 8003–8005 and write their usual evidence to the system temporary directory.

## Walkthrough · omit the date

In [the original controller](../../src/script.js), removing the date element alone leaves a missing DOM reference. Follow the selectors in `initNightstandClock`, the shared minute key in `performMaintenance` and the unconditional writes in `updateDigitalTime`. Updating the absent date throws inside maintenance and can skip the gradient update.

With [the trial](readouts.ts), remove the element with ID `digital-date`. That is the entire layout change. At initialization, `bindReadouts` constructs only the components with matching elements. Each function receives a typed element prop and returns its clock callbacks. The controller calls the returned update function with the same local `Date` it uses for hand synchronization.

- `DigitalTime.onMinute` receives the first sample and each change of local hour or minute.
- `DayDate.onDay` receives the first sample and each change of local year, month or day. It skips a write when the formatted label is identical.
- A jump or restart displays the current values on the next sample. There is no replay of missed minutes. The binding holds two numeric keys and adds no timers, listeners or animation loops.

The selectors still couple the markup and the binding. An accidental ID typo looks like an intentionally omitted readout, so keep a full-layout test. There is no general component framework or support for changing the set of mounted elements after startup.

## Build and compatibility

[The build](build.mjs) uses strict TypeScript with ES5 and DOM declarations, SWC for ES5 output, and Acorn to reject newer syntax in the assembled classic script. Targeting iOS 9.3 alone initially retained object method shorthand. The stricter syntax check caught it. The generated readouts use ordinary local Date getters, strings, arrays, element queries and textContent. They require no framework, module loader or polyfills. The DOM declarations do not establish browser API support.

[The integration patch](clock.patch) replaces just the old readout logic in the build copy. This isolates the comparison but adds maintenance when the production controller changes. For production, integrate the binding directly, drop the patch and its diff dependency, and give the shipped bundle its own cache revision. The trial uses a separate URL path and preserves the existing production asset names.

## Desktop evidence · 26 December 2026

Chrome 159.0.8154.113 on Windows, Europe/Brussels local time. Counts include startup and the next midnight, with one sample per second.

| Measurement | Original | Trial |
| --- | ---: | ---: |
| Samples in 24 hours | 86,401 | 86,401 |
| Time text writes | 1,441 | 1,441 |
| Date text writes | 1,441 | 2 |
| Clock script bytes, LF | 15,805 | 16,738 |
| Clock script bytes, gzip | 3,620 | 3,911 |

The default 1024 × 768 dial screenshots matched byte for byte at 07:03:10. Both second hands moved across midnight in the live comparison. The 95th percentile frame interval was 7 ms for both in a ten-second sample. This short desktop observation cannot establish an iPad performance improvement.

The trial passed with both, either or neither readout, including New Year, a backward correction, restart on leap day and a repeated manual refresh. Jumping from 1 January to 1 February 2027 at 00:00 exposed a stale January label in the original because its key omitted month and year. The trial displayed Monday, Feb 1.

Brightness, cache and Earth regressions passed. The simulated day with Earth used 1,441 draws, two image requests and one output buffer. Two 65-second runs also showed advancing time and hand movement with and without Earth imagery.

**Device check still pending.** Compare against the original on the iPad 2 MC979FD/A running iOS 9.3.5 (13G36). Use a separate static path. Check both backgrounds, the minute change during an Earth redraw, hand smoothness, date rollover, returning from sleep and overnight stability. Desktop tests and ES5 parsing cannot verify these device characteristics.
