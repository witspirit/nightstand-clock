import { rollup } from 'rollup';
import config from './rollup.config.mjs';

const bundle = await rollup(config);
try {
    if (process.argv.includes('--check')) await bundle.generate(config.output);
    else await bundle.write(config.output);
} finally {
    await bundle.close();
}
