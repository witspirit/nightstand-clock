# TASK-7 · Functional clock readouts

The isolated trial is preserved at commit `17272aa`. TASK-11 integrated the readouts into the static clock and retired the trial build and patch. See [the current component guide](../../docs/components.md) for the source, layout options and tests. The measurements below describe the original trial.

## Why the components helped

In the previous controller, omitting the date required tracing the DOM selectors, a shared minute key and unconditional writes to both elements. A missing date could interrupt gradient updates. The trial bound only the elements present and ran minute and day callbacks independently. The integrated version goes one step further by giving each component ownership of its element.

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
