# Kitefall · Night Express

**Development brief** · Expert platformer · Cocos · Single player

A white fox carries the last letter of the night across eight mountain mail routes. At each stop, collect three wax seals and deliver the letter to the gate at the far right. Early jumps should teach the player how to read a roof. By dawn, the player must judge a moving landing, time a dash through a flame and avoid a spinning blade in the same run.

Build the game from the [starter project](../start/README.md). Keep all eight routes, their order, par times and pickup positions. Make the difference between a safe roof, a hazard and a distant silhouette clear while the camera moves. Show what went wrong after a miss and let the player study a difficult jump without changing their score.

## Requirements

| ID | What the finished game must do |
|---|---|
| R1 | Run offline in a desktop browser with a live Cocos scene and scheduled updates. Simulate at 120 fixed steps per second. Replaying the same stage and inputs must reproduce the same gameplay outcome. |
| R2 | Support horizontal steering, braking, short and full jumps, a small grace window after leaving a ledge, a queued jump just before landing and one horizontal dash in the air. A held button must not repeat a dash. Landing restores one charge. |
| R3 | Allow passage upward through a roof and catch the player when their feet cross its top on descent. Carry a stationary rider on horizontal and vertical platforms. Crumbling tiles must disappear, release the rider and return. Resolve fast crossings between ticks for pickups and hazards. |
| R4 | Distinguish a fall, spikes and a moving blade on screen. A blue flame restores a spent dash once per crossing. Save a checkpoint only after all earlier seals have been collected. Respawn there with the current seals, or at the start if the flag is inactive. A restart clears the run. |
| R5 | Make all eight routes winnable with regular controls and three seals per route. The gate must reject every incomplete set. Teach jumping before requiring a dash. Supply one reproducible, death-free input sequence per stage. |
| R6 | Show the time and best results. Unlock stages in order. Include stage selection, pause, restart, results and a campaign ending. Retain progress across reloads when storage is available. Remain playable with a damaged save or restricted storage. |
| R7 | Offer keyboard and simultaneous touch controls. Keep menus and controls usable in portrait and landscape. Pause on focus loss, release held inputs, provide a mute switch and keep landings visually distinct from the scenery. |
| R8 | Offer full-speed and half-speed demonstrations for each route, including locked stages. Run them through the normal input and physics path. A demonstration must never save a record, award stars or unlock a stage. Document how to verify the game and trace the origin and permissions of all content. |

## Reference tuning and scoring

Count time in simulation ticks. A short tap should rise less than 35 logical pixels and a full jump more than 121. Allow 11 ticks of ledge grace and a 14-tick jump buffer. A fragile tile breaks 86 ticks after first contact and returns 313 ticks after that original contact. The first two routes must be clearable without dashing.

Award one star for a delivery, a second for no deaths and a third for a death-free time at or below par. There are 24 stars in total. Save the fastest time and highest star count independently. A miss costs time. A pause does not.

## Inputs

Use **← / →** or **A / D** to move. Use **Space**, **↑** or **Z** to jump. Release early for a short hop. Use **X** or **Shift** to dash. **P / Esc** pauses, **R** retries, **M** toggles sound and **Enter** advances after a delivery. Provide equivalent touch actions through the controls and menus.

## What to turn in

Submit the editable source, a standalone playable HTML build, build instructions with pinned tools, executable checks, an agent playtest with a scoring rubric and a short history of design changes. Identify sources and licenses, including permission for the client's model training, evaluation and adaptation work. Use original artwork and sound effects. Keep accounts, credentials, third-party commercial material and real production data out of the package.

The [workshop](../Workshop.html) supplies the scene, the clock, input bits and route geometry. Movement, scoring and the rest of the game are the assignment.
