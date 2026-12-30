import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import sirv from 'sirv';

const listen = (handler, port) => {
    const host = '127.0.0.1';
    createServer(handler).listen(port, host, () => console.log(`http://${host}:${port}/`));
};

if (process.argv.includes('--dev')) {
    const { watch } = await import('rollup');
    const { default: config } = await import('./rollup.config.mjs');
    const dir = 'node_modules/.cache/nightstand-clock';
    const serve = sirv(dir, { dev: true });
    const clients = new Set();

    const watcher = watch({
        ...config,
        output: {
            ...config.output, dir, sourcemap: true,
            footer: "new EventSource('/reload').onmessage = function () { location.reload(); };"
        }
    });

    let started = false;
    watcher.on('event', async event => {
        await event.result?.close();
        if (event.code === 'ERROR') console.error(event.error);
        if (event.code !== 'BUNDLE_END') return;

        console.log(`Built in ${event.duration} ms`);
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
