/* Exercise the actual production page; uses the same external Playwright setup as other checks. */
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('assert'), fs = require('fs'), http = require('http'), path = require('path');
const tmp = require('os').tmpdir();
const origin = 'http://127.0.0.1:8005', root = path.resolve('dist');
const key = 'nightstand-brightness-v1';
const server = http.createServer((req, res) => {
    let file = path.join(root, new URL(req.url, origin).pathname);
    if (file.endsWith(path.sep)) file += 'index.html';
    fs.readFile(file, (error, body) => {
        if (error) { res.writeHead(404); res.end(); return; }
        res.setHeader('Content-Type', ({html:'text/html', css:'text/css', js:'text/javascript', jpg:'image/jpeg'})[file.split('.').pop()] || 'text/plain');
        res.end(body);
    });
});
(async () => {
    await new Promise(resolve => server.listen(8005, '127.0.0.1', resolve));
    const browser = await chromium.launch({headless:true, executablePath:process.env.BROWSER_EXECUTABLE || undefined});
    const context = await browser.newContext({viewport:{width:1024,height:768}, timezoneId:'Europe/Brussels', hasTouch:true});
    const errors = [], requests = [];
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    async function opacity(id) { return Number(await page.locator(id).evaluate(el => getComputedStyle(el).opacity)); }
    async function slide(id, value) {
        await page.locator(id).evaluate((el, value) => { el.value = value; el.dispatchEvent(new Event('input', {bubbles:true})); }, String(value));
    }
    async function selectBackground(name, target = page) {
        await target.locator('#background-mode [data-background="' + name + '"]').tap();
        const pressed = target.locator('#background-mode [aria-pressed="true"]');
        assert.equal(await pressed.count(), 1);
        assert.equal(await pressed.getAttribute('data-background'), name);
        assert.equal(await target.locator('#earth-brightness').isVisible(), name !== 'gradient');
        assert.equal(await target.locator('#digital-container.split').count(), name === 'orbital' ? 1 : 0);
        assert.equal(await target.locator('#orbital-options').isVisible(), name === 'orbital');
        assert.equal(await target.locator('#earth-options').count(), 0);
    }
    async function selectProfile(name, target = page) {
        await target.locator('#brightness-mode [data-profile="' + name + '"]').tap();
        assert.equal(await target.locator('#brightness-mode [aria-pressed="true"]').count(), 1);
        assert.equal(await target.locator('#brightness-mode [aria-pressed="true"]').getAttribute('data-profile'), name);
    }
    try {
        // November: Brussels is UTC+1. Start just before local 20:00.
        await page.clock.install({time:new Date('2026-11-07T18:59:58Z')});
        await page.goto(origin + '/');
        await page.locator('#earth-surface').waitFor({state:'visible'});
        assert(await page.locator('#brightness-panel').isHidden());
        assert.equal(await opacity('#clock-container'), 1);
        assert.equal(await opacity('#earth-backdrop'), 1);
        assert.equal(await page.locator('meta[name="apple-mobile-web-app-capable"]').getAttribute('content'), 'yes');
        assert.equal(await page.locator('meta[name="apple-mobile-web-app-status-bar-style"]').getAttribute('content'), 'black');
        await page.clock.runFor(2100);
        assert.equal(await opacity('#clock-container'), .12);
        await page.locator('#brightness-toggle').tap();
        assert(await page.locator('#brightness-panel').isVisible());
        await slide('#clock-brightness', 5);
        await slide('#earth-brightness', 75);
        assert.equal(await opacity('#clock-container'), .05);
        assert.equal(await opacity('#earth-backdrop'), .75);
        await selectProfile('day');
        assert.equal(await opacity('#clock-container'), 1);
        await slide('#clock-brightness', 62);
        await slide('#earth-brightness', 55);
        await page.locator('#brightness-toggle').tap();
        assert(await page.locator('#brightness-panel').isHidden());
        const target = await page.locator('#brightness-toggle').evaluate(el => {
            const s = getComputedStyle(el); return {background:s.backgroundColor,border:s.borderTopWidth,highlight:s.webkitTapHighlightColor};
        });
        assert.equal(target.background, 'rgba(0, 0, 0, 0)');
        assert.equal(target.border, '0px');
        assert.equal(target.highlight, 'rgba(0, 0, 0, 0)');
        await page.reload();
        assert(await page.locator('#brightness-panel').isHidden());
        assert.equal(await opacity('#clock-container'), .62);
        assert.equal(await opacity('#earth-backdrop'), .55);
        assert.equal(await page.locator('#brightness-mode [aria-pressed="true"]').getAttribute('data-profile'), 'day');
        await page.locator('#brightness-toggle').tap();
        await selectProfile('auto');
        assert.equal(await opacity('#clock-container'), .05);
        assert.equal(await opacity('#earth-backdrop'), .75);
        // Both off must still leave the corner target and controls operable.
        await slide('#clock-brightness', 0); await slide('#earth-brightness', 0);
        await page.locator('#brightness-close').tap();
        await page.locator('#brightness-toggle').tap();
        assert(await page.locator('#brightness-panel').isVisible());
        await selectProfile('day');
        await page.setViewportSize({width:768,height:1024});
        const bounds = await page.locator('#brightness-panel').boundingBox();
        assert(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= 768 && bounds.y + bounds.height <= 1024);
        await page.screenshot({path:path.join(tmp,'brightness-panel-portrait.png')});
        await page.keyboard.press('Escape');
        assert(await page.locator('#brightness-panel').isHidden());
        await page.screenshot({path:path.join(tmp,'brightness-hidden-portrait.png')});
        await page.setViewportSize({width:1024,height:768});
        await page.locator('#brightness-toggle').tap();
        await page.screenshot({path:path.join(tmp,'brightness-panel-landscape.png')});
        await selectProfile('auto');
        // Hidden and repeated resume events must not duplicate timers or miss morning switching.
        await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
        await page.clock.setSystemTime(new Date('2026-11-08T06:59:59Z'));
        for (let i = 0; i < 4; i++) await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
        await page.clock.runFor(1100);
        assert.equal(await opacity('#clock-container'), .62);
        assert.equal(await opacity('#earth-backdrop'), .55);
        assert.equal(await page.locator('.tick').count(), 60);
        assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(0, 0, 0)');
        const hand = await page.locator('#second-hand').evaluate(el => getComputedStyle(el).transform);
        // CSS animations use the browser animation timeline, not the mocked JS timers.
        await page.clock.resume();
        await page.waitForFunction(previous => getComputedStyle(document.getElementById('second-hand')).transform !== previous, hand);
        for (const resource of ['style.css','readouts.js','script.js','earth-math.js']) {
            assert(requests.some(url => url.endsWith('/' + resource + '?v=orbital-4')));
        }
        // Changing the background leaves the dial and both profiles intact.
        const dialTick = await page.locator('.tick').first().elementHandle();
        const previous = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
        await selectBackground('gradient');
        assert(await page.locator('#earth-backdrop').isHidden());
        assert(await dialTick.evaluate(el => el.isConnected));
        assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key),
            {...previous, background:'gradient'});
        const waitForColor = color => page.waitForFunction(expected =>
            getComputedStyle(document.body).backgroundColor === expected, color);
        await waitForColor('rgb(135, 206, 235)'); // 08:00 local
        await page.screenshot({path:path.join(tmp,'brightness-gradient.png')});
        await page.clock.setSystemTime(new Date('2026-11-08T11:00:00Z'));
        await page.clock.runFor(1100);
        await waitForColor('rgb(100, 180, 255)'); // Noon
        await selectProfile('night');
        assert.equal(await opacity('#clock-container'), 0);
        const imageCount = () => requests.filter(url => /\/assets\/earth\/(day|night)\.jpg$/.test(url)).length;
        const beforeReload = imageCount();
        await page.reload();
        assert(await page.locator('#brightness-panel').isHidden());
        assert.equal(await page.locator('#background-mode [aria-pressed="true"]').getAttribute('data-background'), 'gradient');
        assert.equal(await opacity('#clock-container'), 0);
        await waitForColor('rgb(100, 180, 255)');
        assert.equal(imageCount(), beforeReload);
        await page.locator('#brightness-toggle').tap();
        await selectProfile('auto');
        await selectBackground('orbital');
        assert.equal(await opacity('#orbital-backdrop'), .55);
        assert.equal(await page.locator('#backdrop-name').textContent(), 'Orbital');
        assert(await page.locator('#orbital-key').isVisible());
        const stars = page.locator('#starfield');
        const dialStars = async () => {
            assert.equal((await stars.getAttribute('d')).split('M').length - 1, 230);
            const box = await page.locator('#orbital-backdrop').boundingBox();
            assert(Math.abs(box.width - 768 * .94) < 1 && box.width === box.height);
            assert(await stars.isVisible());
        };
        await dialStars();
        const view = () => page.locator('#orbital-options [aria-pressed="true"]').getAttribute('data-view');
        assert.equal(await view(), 'polar');
        assert.equal(requests.filter(url => url.includes('/plane-')).length, 0);
        await page.locator('[data-view="plane"]').tap();
        assert.equal(await view(), 'plane');
        assert(await page.locator('#plane-earth').isVisible());
        assert(await page.locator('#polar-day').isHidden());
        await page.setViewportSize({width:768,height:1024});
        await dialStars();
        await page.setViewportSize({width:1024,height:768});
        await page.reload();
        await page.locator('#plane-earth').waitFor({state:'visible'});
        assert.equal(await view(), 'plane');
        await dialStars();
        assert.equal(await page.locator('#digital-container.split').count(), 1);
        assert.equal(imageCount(), beforeReload);
        assert.equal(await opacity('#orbital-backdrop'), .55);
        assert(await page.locator('#earth-backdrop').isHidden());
        await page.locator('#brightness-toggle').tap();
        // Compare both manual previews at the same instant, then let Auto
        // follow local time. November in Brussels is UTC+1.
        const sun = () => page.evaluate(() => ({
            stops: Array.from(document.querySelectorAll('#sunlight stop'), s => s.getAttribute('stop-color')),
            glow: Number(document.querySelector('#orbital-glow').getAttribute('opacity')),
            radius: document.querySelector('#orbital-sun').getAttribute('r'),
            pivot: getComputedStyle(document.querySelector('#center-dot')).backgroundColor
        }));
        const day = await sun();
        assert.deepEqual(day, {
            stops: ['#fffad2', '#ffcc47', '#ff8826', '#fa501b'],
            glow: 1, radius: '44', pivot: 'rgb(255, 243, 189)'
        });
        assert.equal(await page.locator('#night-sun').count(), 0);
        await selectProfile('night');
        const orange = await sun();
        assert.equal(orange.stops[0], '#bd602a');
        assert.equal(orange.glow, .14);
        assert.equal(orange.radius, day.radius);
        // A saved ember-ring preference from the preceding version is ignored.
        await page.evaluate(key => {
            const saved = JSON.parse(localStorage.getItem(key));
            saved.fullScreenStars = {earth: true, orbital: true};
            saved.nightSun = 'ring';
            localStorage.setItem(key, JSON.stringify(saved));
        }, key);
        await page.reload();
        assert.deepEqual(await sun(), orange);
        await dialStars();
        await page.locator('#brightness-toggle').tap();
        await selectProfile('day');
        assert.deepEqual(await sun(), day);
        await selectProfile('auto');

        const at = async utc => {
            await page.clock.setSystemTime(new Date('2026-11-08T' + utc + ':00Z'));
            await page.clock.runFor(1100);
            return sun();
        };
        assert.deepEqual(await at('06:45'), orange);
        const dawn = await at('07:00');
        assert(Math.abs(dawn.glow - .57) < .001);
        assert.equal(dawn.stops[0], 'rgb(222,173,126)');
        assert.deepEqual(await at('07:15'), day);
        assert.deepEqual(await at('18:45'), day);
        await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
        assert.deepEqual(await at('19:00'), day);
        await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
        assert.deepEqual(await sun(), dawn);
        assert.deepEqual(await at('19:15'), orange);
        assert.deepEqual(await at('11:00'), day);
        await selectBackground('earth');
        assert(await stars.isHidden());
        await selectBackground('orbital');
        assert.equal(await view(), 'plane');
        await page.locator('[data-view="polar"]').tap();
        assert.equal(await view(), 'polar');
        assert(await page.locator('#plane-earth').isHidden());
        await page.waitForSelector('#polar-day[visibility="visible"]');
        await dialStars();
        await selectBackground('gradient');
        assert(await stars.isHidden());
        await selectBackground('earth');
        await page.reload();
        assert(await stars.isHidden());
        assert.equal(await page.locator('#digital-container.split').count(), 0);
        await page.locator('#brightness-toggle').tap();
        assert(await page.locator('#orbital-backdrop').isHidden());
        assert(await page.locator('#orbital-key').isHidden());
        await page.locator('#earth-surface').waitFor({state:'visible'});
        assert.equal(await opacity('#clock-container'), .62);
        assert.equal(await opacity('#earth-backdrop'), .55);
        await waitForColor('rgb(0, 0, 0)');
        // Corrupt and hostile saved values must never leave a broken or over-range UI.
        for (const saved of ['{broken', 'null', JSON.stringify({background:'unknown',mode:'invalid', day:{clock:null, earth:'white'}}), JSON.stringify({mode:'night',night:{clock:-20,earth:500}}), JSON.stringify({mode:'day',day:{clock:100,earth:40}})]) {
            await page.evaluate(({key,saved}) => localStorage.setItem(key,saved), {key,saved});
            await page.reload();
            assert.equal(await page.locator('body').getAttribute('data-background'), 'earth');
            const expected = saved.includes('500') ? [0,1] : saved.includes('day":{"clock":100') ? [1,.4] : [1,1];
            assert.equal(await opacity('#clock-container'), expected[0]);
            assert.equal(await opacity('#earth-backdrop'), expected[1]);
        }
        // Switch away while the second map is still loading. Its late response
        // must not restore Earth over Gradient or break a later switch back.
        const loading = await context.newPage();
        loading.on('pageerror', error => errors.push(error.message));
        let pendingRoute;
        const nightMap = '**/assets/earth/night.jpg';
        await loading.route(nightMap, route => { pendingRoute = route; }, {times:1});
        const nightPending = loading.waitForRequest(nightMap);
        await loading.goto(origin + '/', {waitUntil:'domcontentloaded'});
        await nightPending;
        await loading.locator('#brightness-toggle').tap();
        await selectBackground('gradient', loading);
        await pendingRoute.continue();
        await loading.waitForLoadState('networkidle');
        assert(await loading.locator('#earth-backdrop').isHidden());
        await selectBackground('earth', loading);
        await loading.locator('#earth-surface').waitFor({state:'visible'});
        await loading.close();
        // Old Safari private mode can allow reads and reject writes; also test blocked reads.
        for (const readsBlocked of [false,true]) {
            const blocked = await context.newPage();
            blocked.on('pageerror', error => errors.push(error.message));
            await blocked.addInitScript(readsBlocked => {
                Storage.prototype.setItem = function () { throw Error('storage blocked'); };
                if (readsBlocked) Storage.prototype.getItem = function () { throw Error('storage blocked'); };
            }, readsBlocked);
            await blocked.goto(origin + '/');
            await blocked.locator('#brightness-toggle').tap();
            await selectBackground('gradient', blocked);
            assert(await blocked.locator('#earth-backdrop').isHidden());
            await selectProfile('night', blocked);
            await blocked.locator('#clock-brightness').evaluate(el => { el.value = '7'; el.dispatchEvent(new Event('change')); });
            assert.equal(await blocked.locator('#clock-container').evaluate(el => Number(el.style.opacity)), .07);
            assert((await blocked.locator('#brightness-storage').textContent()).includes('unavailable'));
            await blocked.close();
        }
        assert.deepEqual(errors, []);
        fs.writeFileSync(path.join(tmp,'brightness-results.json'),JSON.stringify({browser:browser.version(),checks:'background switching, dial stars and Earth views, automatic layouts, burnt-orange fade, time palette, profiles, schedule boundaries, resume, opacity independence, persistence, corrupt/blocked storage, touch toggle, hidden target, layout, metadata, animation, versioned assets',errors},null,2)+'\n');
        console.log('PASS production brightness controls; screenshots and results under', tmp);
    } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); server.close(); process.exitCode = 1; });
