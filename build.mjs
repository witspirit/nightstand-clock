import { readFileSync, writeFileSync } from 'node:fs';
import { transformSync } from '@swc/core';
import { parse } from 'acorn';

const read = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const output = 'src/readouts.js';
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

for (const source of [script, read('src/script.js')]) {
    parse(source, { ecmaVersion: 5, sourceType: 'script' });
}
if (process.argv.includes('--check')) {
    if (read(output) !== script) throw new Error('Stale src/readouts.js. Run npm run build.');
} else {
    writeFileSync(output, script);
}
