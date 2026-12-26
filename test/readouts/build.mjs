import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { transformSync } from '@swc/core';
import { parse } from 'acorn';
import { applyPatch } from 'diff';

const read = file => readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const original = read('../../src/script.js');
// Keep the trial separate without maintaining a second copy of the controller.
const controller = applyPatch(original, read('clock.patch'));
if (controller === false) throw new Error('Review clock.patch against the current src/script.js');

const { code } = transformSync(read('readouts.ts'), {
    isModule: false,
    // Require conservative syntax even where iOS 9.3 supports individual ES2015 features.
    jsc: { parser: { syntax: 'typescript' }, target: 'es5' }
});
const script = '(function () {\n' + code + '\n' + controller + '\n})();\n';
parse(script, { ecmaVersion: 5, sourceType: 'script' });

cpSync('../../src', 'dist/src', { recursive: true, filter: path => !path.endsWith('script.js') });
writeFileSync('dist/src/script.js', script);

// These previews use exactly the same bundle. Only the markup changes.
const html = read('dist/src/index.html');
for (const [variant, omit] of [['time-only', 'date'], ['date-only', 'time']]) {
    const line = html.split('\n').find(line => line.includes('id="digital-' + omit + '"'));
    if (!line) throw new Error('Review the readout markup in src/index.html');
    writeFileSync('dist/src/' + variant + '.html', html.replace(line, ''));
}

for (const [label, js] of Object.entries({ original, trial: script })) {
    console.log(label, Buffer.byteLength(js), 'bytes,', gzipSync(js).length, 'gzip');
}
