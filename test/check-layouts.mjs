import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
const errors = [];

try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, timezoneId: 'Europe/Brussels' });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.addInitScript(() => { window.__TEST_MODE__ = true; });
    // Serve the build at an HTTP origin so canvas pixel reads use same-origin images.
    await page.route('http://clock.test/**', route => {
        const path = new URL(route.request().url()).pathname;
        return route.fulfill({ path: 'dist' + path });
    });
    await page.goto('http://clock.test/index.html');

    for (const layout of ['classic', 'split']) {
        for (const background of ['earth', 'gradient', 'orbital']) {
            for (const readouts of [{}, { date: false }, { time: false }, { date: false, time: false }]) {
                await page.evaluate(options => {
                    window.now = new Date(2026, 11, 31, 23, 59, 59, 500);
                    window.clock = initNightstandClock('clock-container', {
                        ...options, settings: true, animateHands: false, timeProvider: () => window.now
                    });
                    clock.start();
                }, { layout, background, readouts });
                assert.equal(await page.locator('#clock-face').count(), 1);
                assert.equal(await page.locator('#brightness-panel').count(), 1);
                assert.equal(await page.locator('.tick-hour').count(), 12);
                assert.equal(await page.locator('.tick-minute').count(), 48);
                assert.equal(await page.locator('body').getAttribute('data-background'), background);
                await page.locator('#earth-surface').waitFor({ state: background === 'earth' ? 'visible' : 'hidden' });

                assert.equal(await page.locator('#orbital-backdrop').isVisible(), background === 'orbital');

                const snapshot = () => page.evaluate(() => {
                    const get = id => document.getElementById(id);
                    const center = element => {
                        const rect = element.getBoundingClientRect();
                        return rect.y + rect.height / 2;
                    };
                    const pivot = center(get('clock-face'));
                    const time = get('digital-time');
                    const date = get('digital-date');
                    return {
                        time: time?.textContent,
                        date: date?.textContent,
                        timeAbove: time && center(time) < pivot,
                        dateBelow: date && center(date) > pivot,
                        hands: ['hour', 'minute', 'second'].map(name =>
                            parseFloat(get(name + '-hand').style.transform.slice(7)))
                    };
                });
                const before = await snapshot();
                assert.equal(before.time, readouts.time === false ? undefined : '23:59');
                assert.equal(before.date, readouts.date === false ? undefined : 'Thursday, Dec 31');
                if (before.time) assert.equal(before.timeAbove, layout === 'split');
                if (before.date) assert.equal(before.dateBelow, true);
                const expected = [360 - 1 / 240, 359.95, 357];
                before.hands.forEach((angle, i) => assert(Math.abs(angle - expected[i]) < 0.001));

                await page.evaluate(() => {
                    window.now = new Date(2027, 0, 1);
                    clock.updateNow();
                });
                const after = await snapshot();
                assert.equal(after.time, readouts.time === false ? undefined : '00:00');
                assert.equal(after.date, readouts.date === false ? undefined : 'Friday, Jan 1');
                assert.deepEqual(after.hands, [0, 0, 0]);
            }
            console.log('PASS midnight and optional readouts', layout, background);
        }
    }

    // Background switching must preserve the same running CSS animations.
    const motion = await page.evaluate(async () => {
        clock.setAnimatedHands(true);
        const hands = Array.from(document.querySelectorAll('.hand'));
        const animations = hands.map(hand => hand.getAnimations()[0]);
        const before = getComputedStyle(hands[2]).transform;
        document.getElementById('brightness-toggle').click();
        for (const name of ['gradient', 'orbital', 'earth']) {
            document.querySelector('button[data-background="' + name + '"]').click();
        }
        await Promise.all(animations.map(animation => animation.ready));
        const deadline = performance.now() + 2000;
        while (getComputedStyle(hands[2]).transform === before && performance.now() < deadline) {
            await new Promise(resolve => requestAnimationFrame(resolve));
        }
        return {
            moving: getComputedStyle(hands[2]).transform !== before,
            continuous: hands.every((hand, i) => hand.getAnimations()[0] === animations[i]),
            durations: animations.map(animation => animation.effect.getTiming().duration),
            easing: hands.map(hand => getComputedStyle(hand).animationTimingFunction)
        };
    });
    assert.deepEqual(motion, {
        moving: true, continuous: true,
        durations: [43200000, 3600000, 60000], easing: ['linear', 'linear', 'linear']
    });
    console.log('PASS continuous CSS hands across backdrop switches');

    // Read the rendered geometry in screen coordinates, independently of the model.
    await page.evaluate(() => {
        window.clock = initNightstandClock('clock-container', {
            background: 'orbital', animateHands: false, timeProvider: () => window.now
        });
        clock.start();
    });
    const observe = iso => page.evaluate(iso => {
        window.now = new Date(iso);
        clock.updateNow();
        const point = (id, x = 0) => {
            const node = document.getElementById(id);
            return new DOMPoint(x, 0).matrixTransform(node.getScreenCTM());
        };
        const sun = point('orbital-sun');
        const earth = point('orbital-earth');
        const pin = point('brasschaat', document.getElementById('brasschaat').cx.baseVal.value);
        const moon = point('orbital-moon');
        const angle = (a, b) => Math.atan2(a.y - b.y, b.x - a.x) * 180 / Math.PI;
        return {
            pivot: [sun.x, sun.y],
            year: angle(sun, earth),
            local: angle(earth, pin) - angle(earth, sun),
            phase: angle(earth, moon) - angle(earth, sun),
            light: angle(moon, point('orbital-moon', -1)) - angle(moon, sun)
        };
    }, iso);
    const near = (angle, expected, tolerance) => {
        const error = Math.abs((angle - expected + 900) % 360 - 180);
        assert(error < tolerance, `Expected ${expected}° ±${tolerance}°, got ${angle}°`);
    };
    for (const [month, angle] of [['01', 90], ['04', 180], ['07', 270], ['10', 360]]) {
        const frame = await observe('2026-' + month + '-01T00:00:00Z');
        assert.deepEqual(frame.pivot, [512, 384]);
        near(frame.year, angle, 2);
    }
    const before = await observe('2028-12-31T23:59:00Z');
    const after = await observe('2029-01-01T00:00:00Z');
    near(after.year, before.year, .001);
    near((await observe('2026-03-20T11:50:00Z')).local, 0, 1);
    near((await observe('2026-03-20T23:50:00Z')).local, 180, 1);

    // https://astropixels.com/almanac/almanac21/almanac2026gmt.html
    for (const [instant, phase] of [
        ['01-18T19:52', 0], ['01-26T04:47', 90], ['02-01T22:09', 180], ['02-09T12:43', 270],
        ['06-15T02:54', 0], ['06-21T21:55', 90], ['06-29T23:57', 180], ['07-07T19:29', 270]
    ]) {
        const frame = await observe('2026-' + instant + ':00Z');
        near(frame.phase, phase, 1);
        near(frame.light, 0, .01);
    }
    // Compare the actual SVG daylight mask under the moving marker with the
    // independent local elevation from the Brasschaat-centered Earth renderer.
    await page.waitForSelector('#polar-day[visibility="visible"]');
    await page.waitForSelector('#polar-night[visibility="visible"]');
    const lighting = await page.evaluate(() => {
        const mask = document.getElementById('polar-boundary');
        const pin = document.getElementById('brasschaat');
        const day = document.getElementById('polar-day');
        const night = document.getElementById('polar-night');
        const radius = day.width.baseVal.value / 2;
        const check = iso => {
            window.now = new Date(iso);
            clock.updateNow();
            const location = new DOMPoint(pin.cx.baseVal.value, 0).matrixTransform(pin.transform.baseVal.getItem(0).matrix);
            const elevation = Math.asin(EarthSolar.sun(now).vector[2]) * 180 / Math.PI;
            const lit = mask.isPointInFill(location);
            if (Math.abs(elevation) > .1 && lit !== (elevation > 0)) throw Error('Wrong lighting ' + iso);
            for (const map of [day, night]) {
                if (map.getAttribute('transform') !== pin.getAttribute('transform')) throw Error('Map alignment');
            }
            return lit;
        };
        for (const month of [0, 2, 5, 8, 11]) {
            for (let hour = 0; hour < 24; hour++) check(Date.UTC(2027, month, 21, hour));
        }
        return {
            radius, pinRadius: -pin.cx.baseVal.value,
            winter: check('2027-01-01T07:00:00Z'),
            afterSunrise: check('2027-01-01T08:00:00Z'),
            summer: check('2027-06-21T06:00:00Z')
        };
    });
    assert(lighting.radius > 44);
    assert(Math.abs(lighting.pinRadius / lighting.radius - Math.cos(51.293 * Math.PI / 180)) < .0001);
    assert.equal(lighting.winter, false);
    assert.equal(lighting.afterSunrise, true);
    assert.equal(lighting.summer, true);
    console.log('PASS polar projection and seasonal lighting at Brasschaat');
    // Use contrasting maps with a white polar cap to measure the projection
    // directly in the rendered pixels, independent of the marker calculation.
    const texture = async color => Buffer.from(await page.evaluate(color => {
        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 240;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, 6);
        // Patch centered on Brasschaat, wide enough to surround the pin.
        ctx.fillStyle = '#008000';
        ctx.fillRect(337, 57, 64, 41);
        return canvas.toDataURL().split(',')[1];
    }, color), 'base64');
    for (const [map, color] of [['day', 'red'], ['night', 'blue']]) {
        const body = await texture(color);
        await page.route('**/plane-' + map + '.jpg', route => route.fulfill({ contentType: 'image/png', body }));
    }
    await page.evaluate(() => {
        localStorage.clear();
        window.clock = initNightstandClock('clock-container', {
            background: 'orbital', settings: true, animateHands: false, timeProvider: () => window.now
        });
        clock.start();
        document.querySelector('[data-view="plane"]').click();
    });
    await page.waitForFunction(() => {
        const ctx = document.querySelector('#plane-earth').getContext('2d');
        const row = ctx.getImageData(0, 96, 192, 1).data;
        return row[4 * 75] === 255 && row[4 * 120 + 2] === 255;
    });
    await page.evaluate(() => {
        const canvas = document.querySelector('#plane-earth');
        const ctx = canvas.getContext('2d');
        const size = canvas.width, radius = size / 2;
        for (const month of [0, 2, 5, 8, 11]) {
            for (let hour = 0; hour < 24; hour++) {
                window.now = new Date(Date.UTC(2027, month, 21, hour));
                clock.updateNow();
                const data = ctx.getImageData(0, 0, size, size).data;
                let x = 0, y = 0, gold = 0, px = 0, py = 0, cap = 0;
                for (let i = 0; i < data.length; i += 4) {
                    const col = i / 4 % size, row = Math.floor(i / 4 / size);
                    const r = data[i], g = data[i + 1], b = data[i + 2];
                    if (r === 255 && g === 205 && b === 86) {
                        x += col + .5;
                        y += row + .5;
                        gold++;
                    } else if (r === 255 && g === 255 && b === 255) {
                        px += col + .5;
                        py += row + .5;
                        cap++;
                    } else if (g === 0 && (r === 255 || b === 255) && (col < radius) !== (r === 255)) {
                        throw Error('Daylight crossed the diameter');
                    }
                }
                x = x / gold - radius;
                y = y / gold - radius;
                px = px / cap - radius;
                py = py / cap - radius;
                if (!gold || !cap || Math.abs(Math.hypot(px, py) / radius - .398) > .01)
                    throw Error('Unexpected axial tilt ' + now);
                if (Math.abs(x + radius * EarthSolar.sun(now).vector[2]) > .3)
                    throw Error('Marker disagrees with solar elevation ' + now);
                const angle = new DOMMatrix(getComputedStyle(canvas).transform);
                if (px * angle.b + py * angle.d > -radius * .37)
                    throw Error('North pole changed direction on the dial ' + now);
                // The green patch should surround the pin even as its projected
                // size changes. Sample along the tangent to the globe's rim.
                for (const sign of [-1, 1]) {
                    const step = sign * 11 / Math.hypot(x, y);
                    const col = Math.floor(radius + x - y * step);
                    const row = Math.floor(radius + y + x * step);
                    if (data[4 * (row * size + col) + 1] !== 128) throw Error('Map slipped under marker ' + now);
                }
            }
        }
    });
    console.log('PASS orbital-plane tilt, half illumination and Brasschaat alignment');
    assert.deepEqual(errors, []);
    console.log('PASS Orbital year, solar noon/midnight, lunar phases and lighting');
} finally {
    await browser.close();
}
