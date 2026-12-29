import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
const errors = [];

const exercise = async (time, date) => {
    const page = await browser.newPage({ timezoneId: 'Europe/Brussels' });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });

    // Isolate the real controller from the independent Earth and brightness timers.
    const html = readFileSync('dist/index.html', 'utf8').split('<script')[0];
    await page.setContent(html.replace(/<link[^>]+>/g, ''));
    await page.addScriptTag({ path: 'dist/readouts.js' });
    await page.addScriptTag({ path: 'dist/script.js' });

    const result = await page.evaluate(readouts => {
        const host = document.getElementById('digital-container');
        if (host.childElementCount) throw new Error('The layout should supply an empty host');
        const text = id => document.getElementById(id)?.textContent;
        const display = () => [text('digital-time'), text('digital-date')];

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
            readouts,
            timeProvider: () => { samples++; return now; },
            onHandResync: event => resyncs.push(event.reason)
        });

        const writes = { 'digital-time': 0, 'digital-date': 0 };
        const descriptor = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
        const elements = Array.from(host.children);
        for (const element of elements) {
            Object.defineProperty(element, 'textContent', {
                get: descriptor.get,
                set: value => {
                    writes[element.id]++;
                    descriptor.set.call(element, value);
                }
            });
        }

        clock.start();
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
        if (elements.some((node, i) => host.children[i] !== node)) throw new Error('Readout replaced during updates');

        const next = window.initNightstandClock('clock-container', { timeProvider: () => start });
        next.start();
        const remounted = Array.from(host.children, element => element.id);
        const defaultText = display();
        next.stop();
        return { initial, midnight, dayRun, jump, backward, resumed, before, writes, resyncs, remounted, defaultText };
    }, { time, date });
    await page.close();

    const expected = (hhmm, day) => [time ? hhmm : undefined, date ? day : undefined];
    assert.deepEqual(result.initial, expected('00:00', 'Thursday, Dec 31'));
    assert.deepEqual(result.midnight, expected('00:00', 'Friday, Jan 1'));
    assert.deepEqual(result.dayRun, {
        'digital-time': time ? 1441 : 0, 'digital-date': date ? 2 : 0,
        samples: 86401, resyncs: ['start']
    });
    assert.deepEqual(result.jump, expected('00:00', 'Monday, Feb 1'));
    assert.deepEqual(result.backward, expected('23:59', 'Thursday, Dec 31'));
    assert.deepEqual(result.resumed, expected('07:03', 'Tuesday, Feb 29'));
    assert.deepEqual(result.resyncs, ['start', 'clock-jump-forward', 'clock-moved-backward', 'start', 'manual-update']);
    assert.deepEqual(result.writes, result.before);
    assert.deepEqual(result.remounted, ['digital-time', 'digital-date']);
    assert.deepEqual(result.defaultText, ['00:00', 'Thursday, Dec 31']);
    console.log('PASS readouts', { time, date }, result.dayRun);
};

const checkAnalogFallback = async () => {
    const page = await browser.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/readouts.js*', route => route.abort());
    await page.goto(new URL('../dist/index.html', import.meta.url).href);
    assert.equal(await page.locator('#digital-container > *').count(), 0);
    assert.equal(await page.locator('.tick').count(), 60);
    const hand = page.locator('#second-hand');
    const before = await hand.evaluate(element => getComputedStyle(element).transform);
    await page.waitForFunction(previous =>
        getComputedStyle(document.getElementById('second-hand')).transform !== previous, before);
    await page.close();
    console.log('PASS analog fallback with unavailable readouts');
};

try {
    await checkAnalogFallback();
    for (const time of [true, false]) {
        for (const date of [true, false]) await exercise(time, date);
    }
    assert.deepEqual(errors, []);
} finally {
    await browser.close();
}
