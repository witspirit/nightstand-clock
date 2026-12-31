import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { rollup } from 'rollup';
import configs from './rollup.config.mjs';

const files = [];
for (const config of configs) {
    const bundle = await rollup(config);
    try {
        const { output } = await bundle.generate(config.output);
        files.push(...output);
    } finally {
        await bundle.close();
    }
}

// Only replace production after all classic scripts passed ES5 validation.
if (!process.argv.includes('--check')) {
    rmSync('dist', { recursive: true, force: true });
    for (const file of files) {
        const path = 'dist/' + file.fileName;
        mkdirSync(path.slice(0, path.lastIndexOf('/')), { recursive: true });
        writeFileSync(path, file.type === 'chunk' ? file.code : file.source);
    }
}
