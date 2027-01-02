# Crimson Queen's Requiem, browser version

Plain HTML, CSS and JavaScript. No engine, no build step, no downloads: open `index.html` in a browser.

| File | What it holds |
| --- | --- |
| `js/data.js` | All tuning: classes, upgrades, skill tree, enemies, waves, the map |
| `js/game.js` | Rules and simulation |
| `js/render.js` | Camera, depth sorting, lighting, effects |
| `js/art.js` | Every in-game sprite, building and prop, drawn in code |
| `js/scenery.js` | Large set pieces: city gate, graveyard fronts, cathedral inside and out |
| `js/audio.js` | Every sound and the music, synthesised |
| `js/ui.js` | Screens, HUD, controls |
| `js/title.js` | Title screen. The `ROOM` block at the top holds the background picture and every position that depends on it |
| `img/` | The queen's walk and idle sheets, and the Fang, Hunt and Hex attack sheets, Title screen layers (throne room 1024x576, queen on her throne) and class cards (128x128) |
| `fonts/` | Pirata One, used for lettering (SIL Open Font License) |

Cathedral Steps follows one route, The Ascent: city gate, main street, graveyard, then the boss inside the cathedral.
The map is laid out by `CQ.makeMap` in `js/data.js`. `L` and `XL` there set how long the street and graveyard are, and `W` and `H` how wide.

Built so far: class choice, Cathedral Steps, the elite crusader, in-run weapon upgrades, and the permanent skill tree.
Not built: Lantern Ward, High Sanctum, the other two bosses, and the sunrise ending.

For the jam, zip the contents of this folder with `index.html` at the top level.
