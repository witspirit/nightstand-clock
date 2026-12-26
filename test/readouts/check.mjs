import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
const errors = [];

async function load(root, layout = 'index') {
    const page = await browser.newPage({ timezoneId: 'Europe/Brussels', viewport: { width: 1024, height: 768 } });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    // Isolate just the controller so we can count its timers and use a controlled time source.
    const html = readFileSync(root + '/' + layout + '.html', 'utf8').split('<script')[0];
    await page.setContent(html.replace(/<link[^>]+>/g, ''));
    await page.addStyleTag({ path: root + '/style.css' });
    await page.addScriptTag({ path: root + '/script.js' });
    return page;
}

async function exercise(root, time, date) {
    const layout = time === date ? 'index' : time ? 'time-only' : 'date-only';
    const page = await load(root, layout);
    const result = await page.evaluate(analogOnly => {
        if (analogOnly) document.getElementById('digital-container').remove();
        const text = id => document.getElementById(id)?.textContent;
        const display = () => [text('digital-time'), text('digital-date')];

        const writes = { 'digital-time': 0, 'digital-date': 0 };
        const descriptor = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
        for (const id of Object.keys(writes)) {
            const element = document.getElementById(id);
            if (element) Object.defineProperty(element, 'textContent', {
                get: descriptor.get,
                set(value) { writes[id]++; descriptor.set.call(this, value); }
            });
        }

        let tick, samples = 0;
        window.setInterval = (callback, ms) => {
            if (tick || ms !== 1000) throw new Error('Expected one maintenance interval');
            tick = callback;
            return 1;
        };
        window.clearInterval = () => { tick = null; };
        window.setTimeout = () => { throw new Error('Unexpected extra timer'); };

        const start = new Date(2026, 11, 31, 0, 0);
        let now = start;
        const resyncs = [];
        const clock = window.initNightstandClock('clock-container', {
            timeProvider: () => { samples++; return now; },
            onHandResync: event => resyncs.push(event.reason)
        });
        clock.start();
        const initial = display();
        for (let second = 1; second <= 86400; second++) {
            now = new Date(start.getTime() + second * 1000);
            tick();
        }
        const midnight = display();
        const dayRun = { ...writes, samples, resyncs: resyncs.slice() };

        // Same day number and time, different month. A day-of-month key misses this.
        now = new Date(2027, 1, 1, 0, 0);
        tick();
        const jump = display();
        now = new Date(2026, 11, 31, 23, 59);
        tick();
        const backward = display();
        clock.stop();
        if (tick) throw new Error('Clock still running');
        now = new Date(2028, 1, 29, 7, 3);
        clock.start();
        const resumed = display();
        const before = { ...writes };
        clock.updateNow();
        clock.stop();
        return { initial, midnight, dayRun, jump, backward, resumed, before, writes, resyncs };
    }, !time && !date);
    await page.close();

    const baseline = root === '../../src';
    const expected = (hhmm, day) => [time ? hhmm : undefined, date ? day : undefined];
    assert.deepEqual(result.initial, expected('00:00', 'Thursday, Dec 31'));
    assert.deepEqual(result.midnight, expected('00:00', 'Friday, Jan 1'));
    assert.deepEqual(result.dayRun, {
        'digital-time': time ? 1441 : 0, 'digital-date': date ? (baseline ? 1441 : 2) : 0,
        samples: 86401, resyncs: ['start']
    });
    if (!baseline) assert.deepEqual(result.jump, expected('00:00', 'Monday, Feb 1'));
    assert.deepEqual(result.backward, expected('23:59', 'Thursday, Dec 31'));
    assert.deepEqual(result.resumed, expected('07:03', 'Tuesday, Feb 29'));
    assert.deepEqual(result.resyncs, ['start', 'clock-jump-forward', 'clock-moved-backward', 'start', 'manual-update']);
    assert.deepEqual(result.writes, result.before);
    console.log(root, result.dayRun, 'after month jump', result.jump);
}

async function capture(root) {
    const page = await load(root);
    await page.addStyleTag({ content: '* { transition: none !important; } #clock-container { opacity: 1 !important; }' });
    await page.evaluate(() => {
        window.initNightstandClock('clock-container', {
            timeProvider: () => new Date(2026, 11, 26, 7, 3, 10),
            animateHands: false
        }).updateNow();
    });
    const image = await page.locator('#clock-face').screenshot();
    await page.close();
    return image;
}

// Observe the CSS second hand across a real minute boundary. Desktop timing is diagnostic only.
async function observe(root) {
    const page = await load(root);
    const result = await page.evaluate(async () => {
        const start = Date.now();
        const epoch = new Date(2026, 11, 31, 23, 59, 55).getTime();
        const clock = window.initNightstandClock('clock-container', {
            timeProvider: () => new Date(epoch + Date.now() - start)
        });
        clock.start();
        const hand = document.getElementById('second-hand');
        const first = getComputedStyle(hand).transform;
        const gaps = [];
        let previous = performance.now();
        while (Date.now() - start < 10000) {
            const frame = await new Promise(resolve => requestAnimationFrame(resolve));
            gaps.push(frame - previous);
            previous = frame;
        }
        gaps.sort((a, b) => a - b);
        return {
            moved: getComputedStyle(hand).transform !== first,
            time: document.getElementById('digital-time').textContent,
            date: document.getElementById('digital-date').textContent,
            frames: gaps.length, p95: gaps[Math.floor(gaps.length * .95)], max: gaps.at(-1)
        };
    });
    await page.close();
    assert(result.moved);
    assert.equal(result.time, '00:00');
    assert.equal(result.date, 'Friday, Jan 1');
    console.log(root, '10s across midnight', result);
}

try {
    console.log('Chromium', browser.version());
    await exercise('../../src', true, true);
    for (const time of [true, false]) {
        for (const date of [true, false]) await exercise('dist/src', time, date);
    }
    const original = await capture('../../src');
    assert(original.equals(await capture('dist/src')), 'The default dial changed visually');
    console.log('Identical default dial screenshots at 07:03:10');
    await observe('../../src');
    await observe('dist/src');
    assert.deepEqual(errors, []);
} finally {
    await browser.close();
}
