import { readFileSync, rmSync } from 'node:fs';
import swc from '@rollup/plugin-swc';
import { parse } from 'acorn';

const staticFiles = [
    'index.html', 'style.css', 'brightness.js', 'script.js', 'earth-math.js', 'earth.js',
    'assets/earth/day.jpg', 'assets/earth/night.jpg', 'assets/earth/ATTRIBUTION.md'
];

export default {
    input: 'src/components/readouts.ts',
    output: {
        dir: 'dist',
        format: 'iife',
        name: 'mountClockReadouts',
        generatedCode: 'es5'
    },
    plugins: [
        swc({ swc: { jsc: { target: 'es5' } } }),
        {
            name: 'clock-site',
            buildStart() {
                for (const fileName of staticFiles) {
                    const path = 'src/' + fileName;
                    this.addWatchFile(path);
                    this.emitFile({ type: 'asset', fileName, source: readFileSync(path) });
                }
            },
            generateBundle({ dir }, bundle, isWrite) {
                for (const file of Object.values(bundle)) {
                    if (!file.fileName.endsWith('.js')) continue;
                    const code = file.type === 'chunk' ? file.code : file.source.toString();
                    try {
                        parse(code, { ecmaVersion: 5, sourceType: 'script' });
                    } catch (error) {
                        this.error(`${file.fileName} is not ES5: ${error.message}`);
                    }
                }
                // Only clear production after every output passed validation.
                if (isWrite && dir === 'dist') rmSync(dir, { recursive: true, force: true });
            }
        }
    ]
};
