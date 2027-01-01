// Offline only. Inputs are the two equirectangular NASA downloads in ATTRIBUTION.md.
// Use the project's Chromium for JPEG decoding, supersampling and encoding.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';

const [day, night, output] = process.argv.slice(2);
if (!output) throw Error('Usage: node test/earth/render-polar.mjs DAY.jpg NIGHT.jpg OUTDIR');
const browser = await chromium.launch({ executablePath: process.env.BROWSER_EXECUTABLE || undefined });
try {
    const page = await browser.newPage();
    for (const [name, file] of [['polar-day', day], ['polar-night', night]]) {
        const { polar, plane } = await page.evaluate(async data => {
            const image = new Image();
            image.src = 'data:image/jpeg;base64,' + data;
            await image.decode();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const w = canvas.width = image.width;
            const h = canvas.height = image.height;
            ctx.drawImage(image, 0, 0);
            const source = ctx.getImageData(0, 0, w, h).data;

            // The orbital-plane view needs all longitudes down to 23.44° S.
            // Retain 90° N to 30° S, at two pixels per degree.
            const small = document.createElement('canvas');
            const target = small.getContext('2d');
            small.width = 720;
            small.height = 240;
            target.imageSmoothingQuality = 'high';
            target.drawImage(image, 0, 0, w, h * 2 / 3, 0, 0, 720, 240);
            const encode = () => small.toDataURL('image/jpeg', .91).split(',')[1];
            const plane = encode();

            // Orthographic view from the North Pole. At zero rotation the
            // Brasschaat meridian points left and east is counterclockwise.
            const size = 192;
            const scale = 6;
            const radius = size * scale / 2;
            canvas.width = canvas.height = radius * 2;
            const result = ctx.createImageData(canvas.width, canvas.height);
            for (let row = 0; row < canvas.height; row++) {
                for (let col = 0; col < canvas.width; col++) {
                    const x = (col + .5 - radius) / radius;
                    const y = (row + .5 - radius) / radius;
                    const lon = Math.atan2(y, -x) / (2 * Math.PI) + 4.494 / 360;
                    const lat = Math.acos(Math.min(1, Math.hypot(x, y)));
                    const u = Math.floor((lon + 1.5) % 1 * w);
                    const v = Math.floor((.5 - lat / Math.PI) * h);
                    const from = (v * w + u) * 4;
                    const to = (row * canvas.width + col) * 4;
                    for (let k = 0; k < 4; k++) result.data[to + k] = source[from + k];
                }
            }
            ctx.putImageData(result, 0, 0);
            small.width = small.height = size;
            target.imageSmoothingQuality = 'high';
            target.drawImage(canvas, 0, 0, size, size);
            return { polar: encode(), plane };
        }, readFileSync(file).toString('base64'));
        writeFileSync(join(output, name + '.jpg'), Buffer.from(polar, 'base64'));
        writeFileSync(join(output, name.replace('polar-', 'plane-') + '.jpg'), Buffer.from(plane, 'base64'));
    }
} finally {
    await browser.close();
}
