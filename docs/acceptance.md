# Acceptance tests and agent playtest

**Objective** · Verify that a player can complete all eight deliveries offline with ordinary controls, and that an evaluator can reproduce each result. The [brief](brief.md) defines R1–R8.

## Playtest with a fresh profile

Use a disposable browser context with networking off. Open the saved game file. Use only menus, keyboard events or touch gestures for these checks. Record the initial star count, time, level, failure message and stars after each step.

1. **Test a locked stage.** Select **Stages**. Only Lantern Walk should accept a scored run. On Daybreak choose **Watch demo**. Select **Half speed** and check the key highlights. Restore **Full speed**. Pause with P and press R to replay. Let it finish. The result should read **Demo complete**. Return to Stages. Seven stages must remain locked and the score must still be zero.
2. **Recover from a fall.** Enter Lantern Walk. Hold Right without jumping. Release on **Fell off the roof**. Check that the courier returns to the first roof. Press R. On the new run, jump near the edge while holding Right. Try a tap and then a long press. Collect the first seal, pass the flag and deliberately miss a landing. The courier should return to the flag with that seal. Restart and check that the seal and flag reset.
3. **Read the surfaces.** Clear Thorn Bridge without dashing. On Tailwind, jump and tap X near the apex. Hold the button to verify it does not fire twice. Wait on each type of teal roof in Sky Ferries. In Clay Tiles, stand still on orange tiles and watch one give way. Compare a spike hit and a blade hit with the fall message.
4. **Chain charges.** At the first 346-pixel gap in Foxfire, run right, jump and dash through the blue flame. Release X after the first dash. When the bolt lights up, press X again before landing. In Night Watch, wait for the moving blade to pass before committing. Use the demo to study the last crossings in Daybreak.
5. **Finish and reload.** Each delivery requires all three seals. Complete Daybreak, check **All letters delivered** and reload in the same browser at the same path. Inspect unlocked stages and stars. Pause for several seconds during a replay. The stage clock must stay still. Complete a slower attempt and verify the faster record remains.
6. **Use touch.** In a fresh touch context at 390 × 844, start the first route. Hold Right and add Jump and Dash with separate fingers. Release and rotate to 844 × 390. Verify the movement buttons release. Pause and restart. Mute, reload and check the speaker state. Switch away while moving and verify that returning shows a paused game.

## Scoring

The two checks in each row carry equal weight. Award a check's full half only if every condition in it passes. For example, one successful R3 check earns 7 points. Mark an untested check **unverified** and withhold its points. Suggested acceptance requires **85/100** and all four gates below. The score is for the project, separate from the player's stars.

- A real Cocos scene must be running.
- Each of the eight stages must be finishable with regular input.
- Demo playback must preserve scores and locks.
- Sources, licenses and the client's usage permissions must be documented.

| ID | Points | Check A | Check B | Evidence |
|---|---:|---|---|---|
| R1 | 10 | Launch offline and verify the Cocos director, layer and four drawing nodes. | Run the same input twice at 120 Hz and compare gameplay state. | [Runtime](run.md) · [sessions](../evidence/sessions.json) |
| R2 | 16 | Reverse, brake, jump under 35 px on a tap and over 121 px on a hold. | Verify the 11-tick grace window, 14-tick buffer, one dash per press and recharge on landing. | [Rule cases](../test/rules.test.mjs) |
| R3 | 14 | Rise through one-way roofs, land from above and ride both platform axes. | Confirm break at elapsed tick 86, return at 313 and no mismatches in the geometry checks. | [Geometry tests](../tools/replay.mjs) |
| R4 | 12 | Distinguish falls, spikes and blades. Consume each flame at most once before landing. | Refuse the flag with an earlier seal missing. Preserve collected seals on respawn and clear them on restart. | [Rule output](../evidence/rules.txt) |
| R5 | 16 | Reject all seven incomplete seal masks and accept all three seals together. | Clear every stage without death, visit all 73 platforms and clear the first two without a dash. | [Replay output](../evidence/replay.txt) |
| R6 | 12 | Unlock in sequence, pause time, earn 24 stars and retain the fastest result independently. | Retain local progress on reload. Keep the game playable when storage fails or is corrupt. | [Journal](../solution/journal.mjs) · [browser output](../evidence/browser.txt) |
| R7 | 10 | Move, jump and dash by keyboard and simultaneous touch. Rotate the viewport with usable controls and visible landing edges. | Pause and clear input on blur. Persist mute with working storage. Observe zero remote requests and page errors. | [Browser suite](../tools/browser.cjs) |
| R8 | 10 | Inspect both demo speeds and replay a locked route. Verify unchanged stars, best times and locks. | Trace the original brief, starter data, build, reference, provenance and licenses. | [Demos](../solution/routes.json) · [rights](rights.md) |
| **Total** | **100** | | | |

## Reproduce a route exactly

Each pair in the [input tapes](../solution/routes.json) gives a tick count and a held-button mask. For instance, the opening of Lantern Walk is `[[102,2],[53,6],[79,2]]`. Hold Right for 102 ticks, add Jump for 53, then continue right for 79. A tick is 1/120 second. Left, Right, Jump and Dash are 1, 2, 4 and 8. The mask combines bits. The tape contains no coordinates, teleports, score edits or checkpoint overrides.

| Route | Ticks | Jumps | Dashes | Flame refills | Roofs | Stars |
|---|---:|---:|---:|---:|---:|---:|
| 1 · Lantern Walk | 1072 | 7 | 0 | 0 | 8 | 3 |
| 2 · Thorn Bridge | 1047 | 7 | 0 | 0 | 8 | 3 |
| 3 · Tailwind | 1147 | 7 | 6 | 0 | 8 | 3 |
| 4 · Sky Ferries | 1115 | 8 | 4 | 0 | 9 | 3 |
| 5 · Clay Tiles | 1204 | 9 | 7 | 0 | 10 | 3 |
| 6 · Foxfire | 1271 | 8 | 10 | 3 | 9 | 3 |
| 7 · Night Watch | 1213 | 9 | 8 | 0 | 10 | 3 |
| 8 · Daybreak | 1462 | 10 | 10 | 2 | 11 | 3 |

Each row finished with all three seals and zero deaths in the model replay. A seal mask of **7** means bits **1 + 2 + 4**. The browser driver sends keyboard events on frame boundaries, so compare success, deaths, seals and stars before comparing exact ticks. For an anomaly, retain the stage number, input pair, last platform, tick and seal mask. Use the [recorded commands](run.md) to isolate physics from event timing.
