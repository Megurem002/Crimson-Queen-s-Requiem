# Working on Crimson Queen's Requiem

The current game is the browser version in `web/` on branch `browser-version`. `web/README.md` says what each file holds.
Everything else here (`project.godot`, `scenes/`, `scripts/`, `assets/`) is the older Godot build. Leave it alone and don't read it.

## Before changing anything

- Read only the files the task needs. Tuning is in `web/js/data.js`; drawing and rules are separate files.
- For anything bigger than a tweak, write down what "done" looks like in a line or two that can be checked: a number, or what should be visible on screen. If the request can be read two ways, start on the likeliest reading and say which one you chose. Ask first only when a wrong guess is costly or hard to undo, such as spending art credits or starting a new level.
- Build the smallest playable version first, get the owner's reaction, then extend it.

## Checking work

Match the checking to the change:

| Change | Check |
| --- | --- |
| Text, a colour, one number | One `look.js` run where it shows |
| Art, animation, effects, camera | `look.js` at each place it shows, then open `strip.png` and look at it |
| Play or menus | `check.cjs flow` or `check.cjs title` |
| Damage, health, timings, spawns | `sim.cjs` for the affected class and part only, and `check.cjs dodge dash` if the boss or the dash changed |
| New level, boss or system | All of the above, all three classes, then a separate review (below) |

The scripts are in `tools/web-test/`; its README says what each one does and how long it takes. Two to start with:

    node tools/web-test/look.js --class fang --at boss    (3 s: one second of play as a strip of frames)
    node tools/web-test/check.cjs flow                    (21 s: pass or fail on a whole run)

Run the slow ones (`way`, `walk`) only for map changes. Don't rerun a check when nothing has changed since it passed.

- A passing check is not proof that it looks right. Look at the picture before saying a visual change works.
- For performance, the goal is 60 frames a second: a 17 ms median in `perf.cjs`.
- After two failed fixes for the same problem, stop and find the cause, or say the approach may be wrong. Don't keep patching.
- Say what was checked and what was not.

## Getting a change to the owner

Once the checks pass, commit and push to `browser-version`, then update the existing play link with every changed file, including new images. Never create a second link. The link is in project memory.

## Separate review, for big changes only

For a new level, boss or system, start one fresh agent on a cheaper model to look for faults. Give it the owner's own words and the diff, not a summary. It reports problems and changes nothing. Fix what is real, then have it check again, three rounds at most. Tell the owner about anything serious still left.
Otherwise do the work in one session. Starting agents costs usage too, and two agents must never edit the same file at once.

## Leaving things for the next session

- Put test scripts worth reusing in `tools/web-test/`, not only on the machine that wrote them.
- Record the owner's decisions, and why, in project memory. Update a line that has changed instead of adding another.
