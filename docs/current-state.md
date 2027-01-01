# Nightstand Clock - Current State

Last updated: 2027-01-01. Based on source inspection; this is not a record of target-device validation or the currently uploaded deployment.

## What is implemented

- All application sources live in `src/`, including `src/components/readouts.ts`. `npm run build` recreates `dist/` as a standalone static site with no external runtime dependencies. See [hosting](hosting.md) for preview and deployment.
- A circular analog dial with 60 generated tick marks: 12 large hour marks and smaller minute marks, without dial digits.
- Three hands animated with linear, repeating CSS keyframes. The second, minute, and hour hands complete a rotation in 60 seconds, 60 minutes, and 12 hours respectively.
- A digital 24-hour `HH:MM` readout and English weekday/month/day date. Orbital places the time above the pivot and date below. Earth and Gradient place both below. CSS displays the date in uppercase. The [component guide](components.md) shows how to switch to the Split arrangement, omit either readout and preview another layout.
- Three backgrounds in [Clock settings](brightness.md). Earth (default) shows a stationary Brasschaat-centered globe on black. Gradient restores the original colors that change with local time. [Orbital](brightness.md#reading-orbital) shows the year, solar day and lunar phase around the pivot. Only the Orbital dial shows stars. Orbital remembers the chosen Earth view. The saved background applies across all brightness profiles.
- Local 512² NASA Blue Marble (September 2004) and Black Marble (2016) maps, identically projected north-up at approximate Brasschaat town center (51.293°N, 4.494°E). Globe diameter is 90vmin, default opacity 100% by day and 40% at night. Solar illumination varies with UTC date/time and season; twilight softness is artistic.
- Tap the invisible top-right corner to choose a background or adjust brightness. Clock opacity applies to all backgrounds. Earth and Orbital share a second slider, hidden in Gradient. Saved Day/Night profiles can be selected with explicit Auto / Day / Night buttons, or automatically at local 08:00/20:00. Initial Clock intensity is 100% by day and 12% at night; Earth defaults to 100% by day and 40% at night. Existing saved settings take precedence. The first iPad trial confirmed working controls and the 100% Day preference; nighttime evaluation remains pending. Settings apply before clock startup; the page initially uses a dim clock to avoid a bright flash. Controls and settings are included in the deployable `dist/` bundle.

## Timing and control

`src/script.ts` exposes `initNightstandClock(containerId, options)`. The production page initializes and starts the clock on DOMContentLoaded. Test pages can suppress automatic initialization with `window.__TEST_MODE__` and supply their own time provider.

JavaScript maintenance runs every 1000 ms by default. The time readout and palette normally update when the visible minute changes. The date readout uses changes in the local calendar date. The clock maintains the original palette. Earth and Orbital use a black CSS background so switching modes leaves the clock and hand animations running. Hand motion runs through CSS animations rather than a JavaScript requestAnimationFrame loop. Negative animation delays align each hand with the supplied time, including milliseconds.

Hand animations resynchronize at startup, on a manual update or palette change, and when maintenance detects time moving backward or a forward jump greater than the maintenance interval plus the default 4000 ms threshold. The clock maintenance detects time jumps when it next runs. The shared timer pauses on visibility-hidden/page-hide. Resume synchronizes the hands and redraws current sunlight. Actual resume behavior remains to be checked on the iPad.

The returned controller supports start, stop, immediate update, enabling/disabling hand animation, and reading, changing, or resetting the color palette. An optional callback reports hand resynchronizations. With animation disabled, hands use directly assigned transforms.

## Layout and current style values

The dial is centered in the viewport. Both dial dimensions use `calc(100vmin - (2 * var(--clock-padding)))`, with `--clock-padding: 3vmin`. Hands pivot from the center of the dial. The face has a translucent dark fill, a light border, and shadows.

| Element | Current values in `src/style.css` |
| --- | --- |
| Digital container | `width: 72%`, `top: 68%`, `left: 50%`, `transform: translate(-50%, -50%)` |
| Digital time | `font-size: 14vmin`, weight 300, letter spacing 2px |
| Digital date | `font-size: 5vmin`, weight 400, letter spacing 1px, opacity 0.8 |
| Hour hand | Width 12px, height 25%, white by default |
| Minute hand | Width 8px, height 38%, `#eee` |
| Second hand | Width 4px, height 42%, accent `#ff3b30` by default |

Orbital alone uses shorter ticks, a warm pivot, 11.6vmin time and 3.25vmin date. Its enlarged Earth has a radius of 62 on a 1000-unit dial and an orbital radius of 346. The digital text has a shadow and no separate background panel. Font sizes currently follow the viewport's smaller dimension; there are no font-size caps or text-fitting calculations. Tick sizes, hand widths, and borders include fixed pixel values.

## Test page

After a build, `test/index.html` and `test/test.js` reuse the stylesheet, readouts and clock initializer from `dist/`, with a separate test layout and controls. They provide real/mock time selection, editable mock time with keyboard stepping, clock scaling, and the last hand-resynchronization reason/time. Mock mode disables hand animation for fixed-time previews.

The palette panel shows the daily color timeline and current-time marker, offers presets and editable stops, and supports JSON import/export and resetting the default palette. These controls are outside the `dist/` deployment bundle. This is an interactive test page, not an automated test suite.

## Compatibility and validation limits

The intended target is old Safari on an iPad 2. Prefixed transform, flex, and animation declarations are present, but they do not establish full compatibility. The production layout and colors depend on CSS custom properties; there is no complete fallback for browsers without them. The test layout additionally uses Flexbox `gap` and CSS `min()`, which are newer than the iOS 9.3.5 target; see the linked feasibility research for compatibility sources.

The user reports being happy with Earth after extended use. The user confirmed an iPad 2 MC979FD/A running iOS 9.3.5 (13G36). Performance with the selector and integrated readouts still needs device verification. [Earlier device observations](ipad2_observations.md) mention oversized digital text and imperfect second-hand smoothness; these are historical reports, not measurements of the current source.

## Earth backdrop implementation and acceptance

TASK-2.5 established the preferred stationary day/night appearance. The user approved moving toward the main implementation on the `earth-view` branch; TASK-3 integrates it into the normal clock entry point. See [candidate acceptance and checks](earth-integration.md).

`earth-math.js` implements the validated NOAA approximate solar direction in the fixed view basis. `src/components/earth.ts` prepares day/night pixel buffers once and blends on a 512² Canvas once per minute, with no continuous Earth draw loop, new image requests during ordinary updates, or clock-hand animation changes. A hidden page pauses the shared clock timer and pending load callbacks; resume uses current time without catch-up. A missing renderer/night image falls back to the local daytime still; a missing day image leaves the black clock. Source maps, transformations, terms and credits are bundled in [the deployed attribution file](../src/assets/earth/ATTRIBUTION.md).

Gradient loads no maps. In Polar, Orbital rotates two 192² NASA projections with the Brasschaat marker and clips the daylight map using seasonal declination. Orbital plane projects two 720 × 240 maps onto a 192² canvas with a tilted axis and a straight day/night boundary. Each pair loads on first use. The January 2027 iPad feedback confirmed the burnt-orange Sun. The automatic fade remains and the Ember ring choice is retired. Switching away from Earth cancels pending loads and redraws. Switching back reuses prepared images and draws current sunlight, or restores the still fallback. The palette editor and isolated experiments remain under `test/`.

The user's operating model is a dedicated iPad clock running continuously for days/weeks. Priorities are hand smoothness during the minute redraw, low-light readability, bounded retained state and sustained stability. Startup-only download/decoding is secondary. Fixed working memory is an implementation estimate, not a reason by itself to reject the candidate.

TASK-2.4 tracks both backgrounds on the actual iPad, including a Home Screen relaunch and overnight use. Simulation and desktop observations do not prove old-Safari compatibility or days of physical-device stability. Mainline merge and deployment require acceptance of the branch candidate. Deployment uses only the contents of `dist/`.
