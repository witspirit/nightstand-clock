import { readFileSync } from 'node:fs';
import swc from '@rollup/plugin-swc';
import { parse } from 'acorn';

const staticFiles = [
    'index.html', 'style.css', 'earth-math.js',
    'assets/earth/day.jpg', 'assets/earth/night.jpg', 'assets/earth/ATTRIBUTION.md',
    'assets/earth/polar-day.jpg', 'assets/earth/polar-night.jpg',
    'assets/earth/plane-day.jpg', 'assets/earth/plane-night.jpg'
];

const entry = (input, name, assets = []) => ({
    input,
    output: { dir: 'dist', format: 'iife', name, generatedCode: 'es5' },
    plugins: [
        swc({ swc: { jsc: { target: 'es5' } } }),
        {
            name: 'clock-site',
            buildStart() {
                for (const fileName of assets) {
                    const path = 'src/' + fileName;
                    this.addWatchFile(path);
                    this.emitFile({ type: 'asset', fileName, source: readFileSync(path) });
                }
            },
            generateBundle(_, bundle) {
                for (const file of Object.values(bundle)) {
                    if (!file.fileName.endsWith('.js')) continue;
                    const code = file.type === 'chunk' ? file.code : file.source.toString();
                    try {
                        parse(code, { ecmaVersion: 5, sourceType: 'script' });
                    } catch (error) {
                        this.error(`${file.fileName} is not ES5: ${error.message}`);
                    }
                }
            }
        }
    ]
});

// Separate classic scripts keep the dial usable if the optional readouts fail to load.
export default [
    entry('src/components/readouts.ts', 'ClockReadouts'),
    entry('src/script.ts', undefined, staticFiles)
];
