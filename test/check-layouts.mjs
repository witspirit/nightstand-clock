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
        for (const background of ['earth', 'gradient']) {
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
        document.querySelector('button[data-background="earth"]').click();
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
    assert.deepEqual(errors, []);
    console.log('PASS continuous CSS hands across a backdrop switch');
} finally {
    await browser.close();
}
