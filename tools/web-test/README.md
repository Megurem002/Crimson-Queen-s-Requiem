# Browser game checks

Node scripts that play the game in `web/`. They need Node and Playwright with Chromium. Pictures go to the system's temporary folder.

**`node tools/web-test/check.cjs flow title`** runs any of these together and exits 1 if one fails. Each script's pictures are joined into one `sheet.png`.

| Script | Checks | Run it after | Time |
| --- | --- | --- | --- |
| flow | One run in a real browser: dash, aim, blood pools, gate, pause, cards, boss, points, save, death | Changes to play | 21 s |
| title | Menus, settings, keyboard, class cards before every run, 5 screen sizes | Menu changes | 6 s |
| dodge | How often boss attacks hit someone walking away and someone dashing. Up to about 22% of dashes are hit on the angry sweep, because the shortest way out can run through the boss, who stops her. Fails above 25% | Boss timing changes | 1 s |
| dash | Dash rules: projectiles pass through her, enemies stop and hurt her, marked ground still hurts | Dash or collision changes | 1 s |
| calm | She attacks only when an enemy is near or the mouse is held, for each class | Attack or aiming changes | 20 s |
| way | The whole route is walkable with every prop in place | Map changes only | 36 s |
| walk, wide | Pictures of every area; of ultrawide and phone screens | Map or camera changes | 31 s, 12 s |
| wpn, fang, fight | Pictures of weapons in 8 directions; the painted parasol strike; real fighting per class | Weapon or queen art changes | 6 to 10 s |

On their own:

- `look.js --class fang --at street|yard|boss` plays to that moment in about 3 seconds and saves one second of play as a strip of frames. Fails on page errors, missing files, broken numbers and flicker. The same options give the same run.
- `perf.cjs` measures real frame times in 16 s. Run nothing else beside it. The median should be 17 ms.
- `sim.cjs <class> <full|short> <runs> <skill 0-1> <push 0-1>` has simulated players play. `BOSS=1` in front starts at the boss. Results vary a lot: use at least 12 boss runs, and compare with the previous commit. People play better than it does, so it compares versions and does not predict difficulty.

## Worth knowing

- `file://` pages can't read their canvas back. To compare pixels, serve `web/` over http, as `look.js` does.
- Timing many `CQ.draw()` calls in one loop shows false pauses. Measure real frames, as `perf.cjs` does.
- Wait for a state (`CQ.uiState()`), not a fixed time. Up to four scripts at once is fine.
- Test hooks: `CQ.god`, `CQ.S` (the run), `CQ.P2W(px,py)` (map pixels to world), `CQ.MAP`, `CQ.uiState()`, `CQ.bot`.
- The map differs by hunt length. Read positions from `CQ.MAP`; never write them in.
- Never mirror the queen's sheets, because her cape is on one shoulder. Rows: down, down-left, left, up-left, up, up-right, right, down-right.
