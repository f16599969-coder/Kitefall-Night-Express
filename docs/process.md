# Development and playtest notes

XiaomanMotionAI used AI assistance for implementation, playtesting and the English edition. The observations below come from development tests. No external player study was conducted.

## What changed during playtesting

**The second route taught a skill too early.** The first layout left gaps of 101 and 121 pixels after two spike roofs. The route finder relied on two dashes before the player had been taught that move. Reducing the gaps to 73 and 76 pixels, then restricting the first two searches to Right and Jump, produced a clean 1,047-tick Thorn Bridge run with seven jumps and no dashes. Tailwind now introduces the dash.

**A broken tile could leave an invisible pickup.** The renderer hid the seal when the roof crumbled, but the collision routine still allowed collection. Both now check whether the roof is active. A separate check prevents a flag from activating when an earlier seal is missing.

**A locked demo had an ambiguous retry action.** Pressing R during a paused demo now starts that demo again. The recovery test opens the locked eighth route, pauses it, retries it and checks the seven locks again. It then walks off the first roof, observes the fall message and verifies a clean restart.

**Portrait controls were cramped.** A four-column route menu left little space for labels on a 390 × 844 display. A two-column portrait menu gives each route its own play and demo targets. The touch run holds Right, Jump and Dash with three contacts before releasing them and switching to landscape.

**English labels needed a second layout pass.** The workshop, stage names, help, feedback, finish panels, tests and documentation now use English. An envelope marks the gate and cracks identify fragile tiles. A layout pass at eight viewport sizes from 320 × 568 to 1280 × 720 caught the title seal extending slightly beyond its text box. The label now has extra space. The eight input tapes still clear the same routes.

## Implementation trail

1. The [brief](brief.md) and [charts](../start/charts.mjs) define the problem independently of the reference. The [Cocos layer](../start/engine.mjs) owns updates and four drawing nodes. The starter exposes a clock and a keyboard mask.
2. The [simulation](../solution/model.mjs) uses fixed steps. The [route search](../tools/routes.mjs) tries key timings from the normal spawn, keeps candidates that land alive on the intended roof with the necessary seals, and replays the selected route from the start. A successful route proves reachability. It need not be the fastest route.
3. [Painting](../solution/paint.mjs), [controls](../solution/app.mjs) and [effects](../solution/effects.mjs) follow the rules. Landing edges are brighter than the scenery. The courier's scarf, paws, tail and shadow change with motion. The charge indicator uses text and a bolt as well as color.
4. A clean rebuild reproduced both HTML files. [All 29 rule cases](../evidence/rules.txt) passed. The [independent geometry checks](../evidence/replay.txt) covered 166,980 one-way landing cases and 38,416 segment-box cases. Eight input tapes visited all 73 roofs in 9,531 ticks, with 65 jumps, 45 dashes, 24 collected seals and zero deaths.
5. [Five offline browser sessions](../evidence/sessions.json) covered keyboard play through the ending, simulated multi-touch, desktop menus, recovery and the starter. The keyboard run retained 24 stars after reload. On Sky Ferries it finished at 1,114 ticks compared with 1,115 in the exact replay. Browser events land on frame boundaries. The two runs agreed on the route, seals, jumps, dashes, deaths and stars.
