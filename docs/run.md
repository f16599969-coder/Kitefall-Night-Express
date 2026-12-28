# Running and rebuilding Kitefall

## Play immediately

Open the downloaded [Kitefall.html](../Kitefall.html) with a current desktop browser. Each HTML file contains its own Cocos engine, application and styles. The [starter](../Workshop.html) runs independently. Neither page fetches scripts, fonts or media. On mobile, use a browser that executes local HTML. Some file viewers display only a static preview.

## Tested toolchain

| Component | Verified version |
|---|---|
| Host | Windows x64 |
| Cocos web runtime | Cocos2d-JS v3.17, Canvas |
| Browser | Microsoft Edge 159.0.4402.78 |
| JavaScript runtime | Node.js 26.15.0 |
| Package manager | npm 11.21.3 |
| Build tool | esbuild 0.28.2 |
| Browser driver | playwright-core 1.62.1 |

The reproducible unit is the source tree, lockfile and engine bytes. System font rendering, particle patterns and wall-clock test durations can vary. Touch coverage uses a simulated Edge touch device. Physical phones were not tested.

## Rules and input replay

Run these commands from the full package root. They use Node's built-in modules and need no npm installation.

~~~sh
node --test --test-reporter=spec test/rules.test.mjs
node tools/replay.mjs
~~~

The first command covers individual mechanics, negative cases and each route. The second compares the collision functions with independent integer-product and segment-edge tests. It replays all eight tapes, validates every platform visit and checkpoint, and computes a motion digest for each route. Read the [rule output](../evidence/rules.txt) and [replay output](../evidence/replay.txt).

## Clean build

Use a new working directory. Install the locked tools from npm or an existing cache. Use `--offline` on the first line only when that cache is populated.

~~~sh
npm ci --ignore-scripts --no-audit --no-fund
node tools/build.cjs --start
node tools/build.cjs
node tools/browser.cjs
~~~

For this release, the two builds were repeated in a fresh copy of the sources without the prebuilt pages, installed modules or a shared `NODE_PATH`. Here is the recorded install and build output. Each build line gives the filename, byte count and SHA-256.

~~~text
$ npm ci --offline --ignore-scripts --no-audit --no-fund
added 3 packages in 604ms
$ node tools/build.cjs --start
Workshop.html 1396880 14fdbe7aaa0f007b131d1697dfd937ee828bfc3ed894462d24e38a00a2e329ac
$ node tools/build.cjs
Kitefall.html 1449345 90fcb43b1c6ceb7dc5351236b85f36661729cd4fb0fbb79882e1f3fdb227e0a8
~~~

Both rebuilt files matched the distributed files byte for byte. Keep LF endings for the engine bundle. The build checks its digest before packaging. If Git or an editor rewrites those bytes, restore the exact bundle from the tagged release.

## Browser checks

The browser suite needs an installed Microsoft Edge. Set `KITE_BROWSER=chrome` in the environment to use an installed Chrome instead. It runs five new, offline contexts, uses local file URLs and blocks service workers. For a single scenario append `keyboard`, `touch`, `desktop`, `recovery` or `workshop` to `node tools/browser.cjs`. Set `KITE_CAPTURE` to a fresh output directory to save screenshots and the session summary.

The keyboard run drives the browser clock and sends ordinary key events. The Cocos scheduler still advances the simulation. The other sessions cover three simultaneous touch points and rotation, demo playback and audio settings, a fall and restart, and the starter director. See [browser output](../evidence/browser.txt) and [session data](../evidence/sessions.json). The keyboard line fields are stage, result, ticks, jumps, dashes, seal mask, deaths and final whole-pixel X.

## Optional regeneration

- In a working copy, `node tools/routes.mjs` searches for fresh input tapes and writes `solution/routes.json`. Rebuild the game and rerun both test suites after regenerating the routes.
- To audit the runtime, obtain the [official upstream repository at the recorded commit](https://github.com/cocos2d/cocos2d-html5/tree/c0324ad511b7e327a597d9a0d27e5a7d9f4fbc07) separately. Run `node tools/vendor.cjs PATH_TO_LOCAL_GIT_REPOSITORY` in a working copy. The tool reads Git blobs and writes the vendored files. Compare them with the [manifest](../vendor/source.json). It collects the boot script and dependencies of the actions module, including core, and omits the unused Base64Images.js. Retain both license files and upstream headers.
