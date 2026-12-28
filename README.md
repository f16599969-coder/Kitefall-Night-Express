# Kitefall · Night Express

A white fox has one last letter to deliver before dawn. Run across tiled roofs, ride the teal platforms and dash through blue flames. Each of the eight stops has three wax seals. Collect all three to open the mail gate.

**Play offline** by downloading [Kitefall.html](Kitefall.html) and opening the saved file in a desktop browser. Choose **Start run** or press **Enter**. No server, account, install or internet connection is required. On GitHub, use the release download or the file's **Download raw file** button.

![The courier and a red kite crossing the valley at moonrise](preview/01_invitation.png)

## Your first delivery

Hold **Right** to get a running start. Jump just before the roof ends and keep holding Jump as you cross the gap. Land beside the first gold seal. A flag will save your place if you have every seal behind you. Falling keeps your seals. Restarting clears them.

On **Thorn Bridge**, jump before the spikes. From **Tailwind** onward, dash near the top of a jump to cross wide gaps. On **Foxfire**, dash through a blue flame, release the button and press again. For a slow walkthrough, choose **Stages → Daybreak → Watch demo → Half speed**. The lit keys show each input. Demos leave scores and unlocks untouched.

| Action | Keyboard | Touch |
|---|---|---|
| Move | ← → or A D | Hold a direction with your left thumb |
| Jump | Space, ↑ or Z. Release early for a short hop | Hold or tap Jump |
| Air dash | X or Shift | Tap Dash while airborne |
| Pause or retry | P or Esc to pause, R to restart | Pause in the upper right, then Restart |
| Sound | M | Speaker button |
| Continue | Enter | Next stage |

Each delivery earns one star. Finish without a death for two. Beat or match par without a death for three. Your best time and stars are stored separately in this browser. A private window, disabled storage or a different file path can affect what persists.

## Use this as a development task

| Goal | Start here |
|---|---|
| Assign the exercise | [Original brief](docs/brief.md) and [starter guide](start/README.md). The [workshop](Workshop.html) has geometry, input and a clock. Movement is left for the developer. |
| Inspect the solution | [Rules](solution/model.mjs), [scene and controls](solution/app.mjs), [artwork](solution/paint.mjs) and [input tapes](solution/routes.json) |
| Rebuild or run checks | [Tested environment and commands](docs/run.md) |
| Grade the submission | [Agent playtest and 100-point rubric](docs/acceptance.md) with [browser evidence](evidence/sessions.json) |
| Review design decisions and usage rights | [Development notes](docs/process.md) and [sources and permissions](docs/rights.md) |

For a blind exercise, distribute the **starter-only archive** from the release. Its contents are the brief, workshop, `start/`, `vendor/`, `tools/build.cjs`, the two package manifests and line-ending rules. Keep the full reference package for the evaluator.

The browser implementation uses Cocos2d-JS v3.17. The Cocos scene, layer and four scheduled drawing nodes run the game through the Canvas renderer. No Cocos Creator editor is needed.

[Daybreak demo](preview/02_eighth.png) · [Stage selection](preview/03_portrait.png) · [Touch controls](preview/04_touch.png) · [Workshop](preview/05_starter.png) · [Campaign ending](preview/06_finish.png)

English edition 1.1.0 · XiaomanMotionAI · AI-assisted development
