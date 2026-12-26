import { execFileSync } from 'node:child_process';
import { cpSync } from 'node:fs';
import { createRequire } from 'node:module';

// The existing checks serve ./src and the Earth check also reads a reference fixture.
cpSync('../earth/solar-math.js', 'dist/test/earth/solar-math.js');
const env = { ...process.env, PLAYWRIGHT_MODULE: createRequire(import.meta.url).resolve('playwright') };
for (const suite of ['brightness', 'production-cache', 'production-earth']) {
    execFileSync(process.execPath, ['../../check-' + suite + '.cjs'], {
        cwd: 'dist', env, stdio: 'inherit'
    });
}
