import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { transformSync } from '@swc/core';
import { parse } from 'acorn';

const read = file => readFileSync('src/' + file, 'utf8').replace(/\r\n/g, '\n');
const scripts = ['brightness.js', 'script.js', 'earth-math.js', 'earth.js'];
const assets = ['assets/earth/day.jpg', 'assets/earth/night.jpg', 'assets/earth/ATTRIBUTION.md'];
const { code } = transformSync(read('components/readouts.ts'), {
    isModule: false,
    jsc: { parser: { syntax: 'typescript' }, target: 'es5' }
});

// Keep component helpers private and expose one entry point to the classic clock script.
const script = [
    '// Generated from components/readouts.ts by npm run build.',
    'var mountClockReadouts = (function () {',
    code.trimEnd().split('\n').map(line => '    ' + line).join('\n'),
    '    return mountReadouts;',
    '})();',
    ''
].join('\n');

for (const source of [script, ...scripts.map(read)]) {
    parse(source, { ecmaVersion: 5, sourceType: 'script' });
}
if (!process.argv.includes('--check')) {
    rmSync('dist', { recursive: true, force: true });
    mkdirSync('dist/assets/earth', { recursive: true });
    for (const file of ['index.html', 'style.css', ...scripts, ...assets]) {
        copyFileSync('src/' + file, 'dist/' + file);
    }
    writeFileSync('dist/readouts.js', script);
}
