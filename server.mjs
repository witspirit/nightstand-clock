import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import sirv from 'sirv';

const listen = (handler, port) => {
    const host = '127.0.0.1';
    createServer(handler).listen(port, host, () => console.log(`http://${host}:${port}/`));
};

if (process.argv.includes('--dev')) {
    const { watch } = await import('rollup');
    const { default: configs } = await import('./rollup.config.mjs');
    const dir = 'node_modules/.cache/nightstand-clock';
    const serve = sirv(dir, { dev: true });
    const clients = new Set();

    const watcher = watch(configs.map(config => ({
        ...config,
        output: {
            ...config.output, dir, sourcemap: true,
            footer: config.input === 'src/script.ts' ? "new EventSource('/reload').onmessage = function () { location.reload(); };" : ''
        }
    })));

    let started = false;
    let failed = false;
    watcher.on('event', async event => {
        await event.result?.close();
        if (event.code === 'START') failed = false;
        if (event.code === 'ERROR') {
            failed = true;
            console.error(event.error);
        }
        if (failed || event.code !== 'END') return;

        console.log('Build complete');
        if (!started) {
            started = true;
            listen((request, response) => {
                if (request.url !== '/reload') return serve(request, response);
                response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
                response.flushHeaders();
                clients.add(response);
                response.on('close', () => clients.delete(response));
            }, 5173);
        }
        for (const client of clients) client.write('data: reload\n\n');
    });
} else {
    if (!existsSync('dist/index.html')) throw new Error('Run npm run build before preview.');
    listen(sirv('dist'), 8000);
}
