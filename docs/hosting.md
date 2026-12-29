# Hosting

## Build and preview

Use Node.js 24 for the build and Python 3 for the local server. On Windows, use `py -3` in place of `python3`. Run these commands from the repository root.

```sh
npm ci --ignore-scripts
npm run build
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the clock](http://127.0.0.1:8000/). The server exposes only `dist/`, with `index.html` at its root. The build recreates this directory from `src/` and includes the compiled readouts, styles, clock and settings scripts, Earth renderer, both JPEGs and `assets/earth/ATTRIBUTION.md`. Keep the credits with the images. Rebuild after source changes and publish only after a successful build.

For development, stop that server and run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root. The [clock controls](http://127.0.0.1:8000/test/) and [Earth previews](http://127.0.0.1:8000/test/earth/) load their shared files from [the built site](http://127.0.0.1:8000/dist/). Keep these test pages local. See [component checks](components.md) and [iPad validation](earth-integration.md).

## Publish to S3

Upload only the contents of `dist/` to the dedicated website bucket. Review the destination with `--dryrun` first because `--delete` removes remote files absent from the build. Run the following commands only for an authorized deployment.

```sh
aws s3 sync dist/ s3://nightstand-clock.witspirit.be/ --delete --profile witspirit
aws s3 cp dist/index.html s3://nightstand-clock.witspirit.be/index.html --cache-control no-cache --content-type text/html --profile witspirit
```

The second command explicitly sets HTML revalidation so clients can discover updated resource URLs. When shipped CSS or JavaScript changes, bump the shared `?v=readouts-1` revision in [the source HTML](../src/index.html) and [the brightness regression](../test/check-brightness.cjs) together before building. See the [cached-resource regression](earth-integration.md#cached-resource-upgrade-correction--2026-11-04).

S3 static website hosting serves the [website endpoint](http://nightstand-clock.witspirit.be.s3-website-eu-west-1.amazonaws.com/) and its [DNS alias](http://nightstand-clock.witspirit.be/).
