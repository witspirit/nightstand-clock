# Clock settings

The built `dist/index.html` page includes background and brightness controls for use in the iPad Home Screen app. Tap the invisible **64 × 64 pixel target in the top-right corner** to show or hide the panel. The panel also has a Hide button; Escape closes it on a keyboard. It starts closed after every launch. The closed target has no icon, border, background or tap highlight, including when both intensity settings are zero.

## Background

Choose **Earth**, **Gradient** or **Orbital**. The choice applies immediately and stays the same across Day and Night. Earth is the default, including for devices with saved brightness settings from earlier versions. An unknown background also falls back to Earth without discarding valid brightness settings.

- **Earth** shows the Brasschaat globe against black, with sunlight calculated from the current date and time.
- **Gradient** uses the original colors for the local time of day. The Clock slider still applies. The Earth slider is hidden and keeps its saved values for the next time you select Earth.
- **Orbital** shows the Sun at the hands’ pivot. It shares the saved Earth brightness in each profile. Adjusting either backdrop also changes the other.

### Stars and readouts

Stars appear only inside the Orbital dial and follow its brightness. Earlier full-screen preferences are ignored.

Earth and Gradient use Classic, with both readouts below the pivot. Orbital uses Split, with time above and the date below.

## Reading Orbital

Earth starts at the top on January 1 UTC and travels counterclockwise, reaching the left in April, the bottom in July and the right in October. The twelve small marks divide the year evenly. The gold dot on the rotating map marks Brasschaat, Belgium. The clock still shows device time.

Choose **Orbital** in Clock settings, then use **Earth view** to compare the two perspectives. The choice applies immediately and is saved on this device.

- **Polar** (default) looks down the North Pole. The dot traces a circle around the center. The daylight boundary curves to put the pole in darkness in northern winter and sunlight in summer.
- **Orbital plane** looks straight down on the orbit. The half facing the Sun stays lit. Earth rotates about its tilted axis, so the pole appears off-center and the dot traces an ellipse. In northern summer the dot spends more of each turn in sunlight.

The Moon always has one bright half facing the Sun. Read the phase from its **position**. New Moon is between Earth and the Sun. Follow the small orbit counterclockwise through first quarter to full Moon on the far side, then last quarter. Use the [layout preview](components.md#try-a-layout) to step through these positions. The UTC instants come from the [2026 phase table](https://astropixels.com/almanac/almanac21/almanac2026gmt.html).

[Orbital](../src/components/orbital.ts) uses circular paths, exaggerated bodies and distances, [NASA day and night maps](../src/assets/earth/ATTRIBUTION.md#orbital-polar-maps) and a year measured as the fraction of the current UTC calendar year. Both views use a geometric horizon without refraction, terrain or a twilight band. If solar math is unavailable, the fallback uses mean solar time at 4.494° E and an equinox boundary. Lunar elongation uses the largest longitude terms from Meeus, *Astronomical Algorithms*, chapters 25 and 47. Treat it as a visual guide.

The [layout preview](components.md#try-a-layout) includes 08:00 in Brasschaat on January 1 and June 21, 2027. Compare the **center** of the gold dot with the boundary. The calculated solar elevations are about −6.9° and +20.6°. The January marker is in darkness even though the brightness profile switches to Day at 08:00. The [published sunrise](https://www.timeanddate.com/astronomy/%402801117) around 08:46 uses the apparent upper edge of the Sun. The geometric center reaches the horizon several minutes later.

Each view loads its two local textures on first use. Polar rotates SVG images. Orbital plane redraws a small canvas on visible minutes and resume. A missing texture leaves its side a solid color. Without canvas or solar math, Orbital uses Polar. The larger Earth and its Moon fit between the readouts and ticks. Hands may briefly cover the marker. Check the revised maps, view switching and hand motion on the iPad after sleep and an overnight run.

### Night Sun

Select **Night** to preview the burnt-orange Sun with a faint glow at 14% of its daytime opacity. **Day** restores the original Sun immediately. The radius stays constant. Older Ember ring selections are ignored.

Return to **Auto** for a 30-minute fade from 07:45 to 08:15 and from 19:45 to 20:15 local time. The Sun, pivot and glow update once a minute and pick up the current color after sleep. The clock and backdrop brightness sliders still follow their usual profile schedule.

## Brightness

Clock and backdrop sliders independently control their layer opacity from 0–100%. Zero hides that layer; Earth 40% matches the preceding production appearance, and Clock 100% matches the original dial/hands. Percentages describe opacity, not measured luminance or the iPad hardware brightness setting. Dim hands can reveal the underlying Earth, so evaluate the two settings together. Controls have their own dark styling so they stay usable even with both layers hidden.

## Profiles

| Profile | Initial clock | Initial Earth |
| --- | ---: | ---: |
| Day | 100% | 100% |
| Night | 12% | 40% |

Auto is the default and selects Day from **08:00 inclusive to 20:00 exclusive**, using the device's local clock. It selects Night otherwise. This fixed schedule is separate from the Earth renderer's astronomical sunlight calculations: Black Marble remains naturally darker than the daylight image. Day uses 100% Earth opacity by default; Night retains 40%. Existing saved profiles are preserved, so an already configured iPad must be adjusted once to adopt the new Day preference.

Use the three Auto / Day / Night buttons to select a profile. The selected button has an underline and a brighter border/background; the text below names the profile being adjusted. These plain buttons replace the native dropdown after the first iPad trial reported that its selected value was not visible. Select Day or Night to preview and edit that profile at any time. This is a persistent manual override; select **Auto again** to restore timed switching. In Auto, sliders edit whichever profile is currently active, named in the panel. Changes apply immediately and save locally, including the selected mode. The schedule is checked each minute and when the app resumes; automatic changes are discrete. There is no continuously running brightness animation or additional Earth redraw.

Settings belong to the browser/Home Screen app and website origin, rather than an account. Moving between the S3 endpoint and DNS alias can therefore use different saved settings. If local storage is blocked or full, changes still work for the session and the panel explains that they cannot save. Invalid saved data falls back to defaults. The page starts with a dim clock while assets load to avoid an initial full-white dial flash.

## iPad trial and deployment

Run `npm run build` and upload only the contents of **`dist/`**, including the settings component bundled into `script.js`. The HTML retains `apple-mobile-web-app-capable=yes` and the `black` status bar style. Serve HTML with revalidation so a normal reload discovers the versioned clock assets. See [hosting](hosting.md). These changes do not themselves upload the bundle or replace the deployed website.

1. Open the updated production URL from the iPad Home Screen to use standalone mode. If creating the shortcut, use Safari's Add to Home Screen. Confirm the browser chrome is absent and the status bar is black on the actual iPad.
2. Disable the accessibility dimming filter and set hardware brightness low. Tap the top-right corner, select Night, and tune Clock first. Adjust Earth separately; hide the panel between comparisons.
3. Repeat for Day. Switch to Gradient and check readability. Select Auto, then relaunch and confirm Gradient persists and controls stay hidden. Switch back to Earth and verify the saved intensities.
4. Review portrait and landscape, resume after backgrounding, and clock-hand smoothness across an Earth minute redraw. Compare both day and night imagery during actual use. Repeat an overnight trial after selecting comfortable values.

Desktop checks cannot establish physical brightness comfort, old-Safari compatibility, status bar behavior or sustained iPad performance. Actual-device acceptance remains with TASK-2.4.

## Desktop verification

On 2026-12-26, Chrome 159 passed the settings and cache checks. The settings check covers touch switching, morning and noon palette colors, reload without Earth image requests in Gradient, saved profiles, and storage errors. Both backgrounds and the portrait and landscape panel layouts were inspected.

On 2026-11-08, the production brightness browser check passed in Chromium 156.0.8078.4. It covers touch opening/closing (including with both layers at zero), independent intensity, profile persistence, local 08:00/20:00 boundaries, resume, malformed and blocked storage, black background, standalone metadata, real CSS hand movement and versioned resource URLs. Portrait and landscape captures were inspected. The existing browser cache/layout regression also passed in three viewport sizes.

The full production Earth regression also passed: four illumination instants in both orientations, a simulated day of minute redraws with reused buffers and image requests, hide/resume cycles, renderer/image fallbacks, and two actual 65-second observations across clock/Earth updates. Results are in `/tmp/production-earth-results.json` for this run. No production rendering changes were needed; the brightness runner's animation assertion was corrected to observe real CSS animation time separately from simulated JavaScript time.

Run `npm run build` before `node test/check-brightness.cjs` with Playwright available. As with the other browser runners, `PLAYWRIGHT_MODULE` and `BROWSER_EXECUTABLE` can point to an existing external installation. Results and captures are written to the system temporary directory with the prefix `brightness-`. These desktop checks do not replace the iPad trial above.

On 2026-11-08, the first actual iPad 2 trial reported working controls, a dropdown display issue, and suitable Day clock/Earth settings of 100% each. Nighttime assessment is still pending. After replacing the selector with buttons, the focused brightness and cache/layout browser checks passed again; portrait and landscape captures were inspected. The full Earth regression above belongs to the preceding release; its illumination expectations now follow the active profile defaults.
