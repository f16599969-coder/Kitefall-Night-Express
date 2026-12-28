# Starter workshop

Read the [development brief](../docs/brief.md) first. Open [Workshop.html](../Workshop.html) in a desktop browser and look at the counter. Hold **Right** for an input value of **2**. Add **Space** for **6**. Release both for **0**. The orange marker stays put until you implement movement.

## Build your copy

Run these commands from the directory containing `package.json`. The reference toolchain uses Node.js 26.15.0 and npm 11.21.3. A first installation needs npm registry access or a populated cache.

~~~sh
npm ci --ignore-scripts --no-audit --no-fund
node tools/build.cjs --start
~~~

Reopen `Workshop.html` after each build. Use the `--start` switch throughout the assignment. The default build and the package scripts for grading belong to the full reference distribution.

## Where to begin

1. [engine.mjs](engine.mjs) starts the Cocos scene and calls `stage({advance, draw})`. The scheduler passes elapsed seconds to `advance(dt)`. Each of the four nodes calls `draw(layer, ctx)` with a layer index from 0 to 3 and a 1088 × 612 logical coordinate space. The top-left corner is the origin. Positive Y points down.
2. [app.mjs](app.mjs) already collects the arrow keys, Space and X. It advances one tick per 1/120 second. Combine **Left = 1**, **Right = 2**, **Jump = 4** and **Dash = 8** with bitwise OR. Keep the previous mask to distinguish a new press from a held key.
3. [model.mjs](model.mjs) exposes `create(id)` and `step(state, mask)`. Start with acceleration and landing on a flat roof. Then try a jump with an early release. Add moving surfaces, hazards, checkpoints and collectibles before building the camera, menus, touch controls and replays.
4. For a simple regression check, start from `create(0)` twice and feed both runs the same input sequence. Compare position, clock, collected seals and result after every step. Keep particle randomness out of the physics.

## Route data

Each entry in [charts.mjs](charts.mjs) holds a stage name, a hint, a par time in seconds and a list of platform tuples. A tuple gives the **gap from the preceding right edge**, **width**, **top Y**, optional **flags**, optional **travel radius** and optional **period in ticks**. For example, `[135,168,409,'H',45,338]` describes a horizontal platform 168 pixels wide that moves 45 pixels to either side of its base position.

| Flag | Meaning |
|---|---|
| S | Wax seal above this roof |
| C | Checkpoint flag |
| H / V | Horizontal or vertical movement |
| B | Crumbling tile |
| A | Spikes near the far edge |
| K | Blue dash recharge in the preceding gap |
| W | Moving blade in the preceding gap |

## Provenance

This starter was created for Kitefall with AI assistance. The bundled Cocos2d-JS v3.17 web runtime is drawn from the [official source](https://github.com/cocos2d/cocos2d-html5/tree/c0324ad511b7e327a597d9a0d27e5a7d9f4fbc07). See the [source manifest](../vendor/source.json), [web license](../vendor/LICENSE_cocos2d-html5.txt) and [underlying engine license](../vendor/LICENSE_cocos2d-x.txt). Retain both license notices with the runtime. The commissioning client may use and adapt the original starter material for model training and evaluation under the order terms.
