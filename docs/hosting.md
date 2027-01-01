# Hosting

## Build and preview

Use Node.js 24 and npm from the repository root.

```sh
npm ci --ignore-scripts
npm run build
npm run preview
```

Open [the production preview](http://127.0.0.1:8000/). The server exposes only `dist/`, with `index.html` at its root. Stop it with Ctrl+C and rebuild before previewing changes. The site includes the compiled readouts, styles, bundled controller with settings, Earth and Orbital renderers, solar math, all three pairs of JPEGs and `assets/earth/ATTRIBUTION.md`. Keep the credits with the images. Any static HTTP server can serve this directory.

For live editing, run `npm run dev` and open [the development clock](http://127.0.0.1:5173/). See [component development and debugging](components.md#build-and-verify). This server leaves `dist/` alone.

### Local test pages

After `npm run build`, serve the repository root locally with `python3 -m http.server 8014 --bind 127.0.0.1` (use `py -3` on Windows). The [layout preview](http://127.0.0.1:8014/test/layouts.html), [clock controls](http://127.0.0.1:8014/test/) and [Earth previews](http://127.0.0.1:8014/test/earth/) load their shared files from [the built site](http://127.0.0.1:8014/dist/). Rebuild and refresh these pages manually. Keep them local. See [iPad validation](earth-integration.md).

## Publish to S3

Upload only the contents of `dist/` to the dedicated website bucket. Review the destination with `--dryrun` first because `--delete` removes remote files absent from the build. Run the following commands only for an authorized deployment.

```sh
aws s3 sync dist/ s3://nightstand-clock.witspirit.be/ --delete --profile witspirit
aws s3 cp dist/index.html s3://nightstand-clock.witspirit.be/index.html --cache-control no-cache --content-type text/html --profile witspirit
```

The second command explicitly sets HTML revalidation so clients can discover updated resource URLs. When shipped CSS or JavaScript changes, bump the shared `?v=orbital-4` revision in [the source HTML](../src/index.html) and [the brightness regression](../test/check-brightness.cjs) together before building. See the [cached-resource regression](earth-integration.md#cached-resource-upgrade-correction--2026-11-04).

S3 static website hosting serves the [website endpoint](http://nightstand-clock.witspirit.be.s3-website-eu-west-1.amazonaws.com/) and its [DNS alias](http://nightstand-clock.witspirit.be/).
