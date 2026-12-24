# Working on this game

Dependency-free WebGL game in plain JavaScript modules. No build step; the repository root is the web root, so keep asset paths relative (`assets/...`).

- Run: `./start.sh`, then `http://localhost:8000/`. The server is `tools/serve.py`; it forbids caching so an updated game always loads. Keep the host and port: saves belong to that address. Test: `npm test`.
- Browser check: `/?weather=day` (also `sunset`, `night`, `storm`, `snow`) does not touch saves; state is in `window.__caucasus`. `?quality=high|medium|low` fixes picture quality. The full look (`high`) is made for the Xbox Series S; other computers start at a level guessed from the graphics card and adapt (`startingLevel`, `governQuality` in `src/renderer.js`). Load pictures with `loadPicture` (`src/textures.js`).
- In-game text is English.

## Tone

The aim is dread, not jumpscares. The watcher and the effects in `src/unease.js` never attack and are never announced by text or sound. Two-faced characters both help and harm sincerely; never tell the player which side is real.

## Story

Conversations are in `src/talk.js` (questions, hints, journal notes), decisions in `src/npcs.js` and `src/bonds.js`. Filip remembers falling last night; everyone remembers him from last autumn. No line may settle what he is. A new mission needs a hint in some person's `next` list.

Clues that need no conversation, and the low doors that join the shelters, are in `src/winter.js` (props in `src/winter-geometry.js`). They tell of a hungry winter in the village and a man from the plane called Filip. Say it only by what was left behind and tidied up; never show the act, never say outright that he is this Filip. What happens inside the black fog is in `src/blackness.js`: whatever is in there is heard and never drawn, and no visit repeats before all the others have come.

## Hiding

Wardrobes, breath and the search are in `src/hiding.js`; the creature's `search` state runs from `src/enemy.js`. The model is Outlast: Filip cannot win a fight. `SABRE_KILLS` in `src/combat.js` decides whether the sabre kills (false: it only puts a creature down for a while).

## Rules that are easy to break

- A new building or wall-sized object must also go in `LANDMARK_SOLIDS` (`src/landmarks.js`) with a height. Movement, creature routes, sight lines, camera and spawn checks use it.
- New `hasClearSight` calls in `src/game.js` need `blocked:throughBuilding`, or characters see through houses.
- Houses, towers and the chapel are built in `src/buildings.js`. A corner carries light and how the picture lies instead of a color (`paint`); draw such geometry only with materials 3 to 6. Scanned things (furniture, barrels, what can be picked up, the wardrobes) are placed in `src/things.js`; barrels and chests outside are solid through `THING_SOLIDS`, furniture in shelters through `bunkerFurniture`. Plain box props are drawn with `crafted()`, which lays wood grain over brown.
- Creatures never enter bunkers. Houses cannot be entered; the old tower can, by its south door.
- New HUD text needs a key label for both keyboard and controller (`.key` / `.pad-key`). Show things only when they matter. The main target is Edge on Xbox Series S (`src/console.js`): no action may depend only on Menu or View.
- Light and fog colors belong in `src/atmosphere.js`, rendering passes in `src/renderer.js`, trees and grass in `src/nature.js`. What is in sight, ground chunks and grass tiles are in `src/view.js`; new things drawn far away need an `inView` check.
- The black fog's movement is `src/black-fog.js`, its look `blackAmount` in `src/shaders.js`; what calls it is in `src/game.js` and `src/blackness.js`. The forest has over 15,000 trees: search it with `treeWithin` or `treesIn` (`src/foliage.js`), never with a plain loop per step.
- Conifers are scans cut to size by `tools/forest/`: real trunks and limb cards in `assets/nature/trees.bin`, unpacked in `src/nature.js`. Far ones are eight ready pictures per kind (`far.webp`, baked from the same trees); change both together. `*_nh.webp` keep height in blue: height decides where grounds mix, where moss sits and where puddles stand. The lighter levels compile the shaders with `PLAIN` and draw the `_lite` trees. Peaks get sharp crags in `cragAt` (`src/world.js`), kept away from trails and landmarks.
- Through Filip's own eyes the sleeve is cut from his model (`forearm` in `src/actor-assets.js`) and the fist is a scan of its own (`assets/actors/hand`, u_outfit 2, written in the space of the grip); both hold the same sabre as outside. The sabre is carried low and comes up (`raised` in `src/game.js`) only when the HUD already says that something is close, or in a fight.
- A creature's heavy blow marks Filip for the rest of the game (`takeWound`, `woundLook` in `src/injury.js`, painted by `wound` in `src/shaders.js`). First aid only ties a rag over it. The order of `WOUND_PLACES` is the order of `u_wounds`.
- Filip is not baked: he has a skeleton. `src/filip-moves.js` decides his pose (recorded clips mixed by speed, crouch, air, climb, fight, wounds; feet set on the slope, hands on the rock) and `src/skeleton.js` does the sums and lays the skin; drawing uses `posedPart`. Clips are in `motion.bin/json`, made by `tools/motion/` (extract, then build). How far a stride carries him is `strideAt`; change it together with `src/movement.js`. His feet follow `walkableHeight`. His two baked poses (0 the arm held out, 1 standing) are only for the view through his eyes and the marks of wounds. In the view through his eyes, climbing shows his real arms and the eyes go with his head (`climbingEyes`).
- Baked characters are in `assets/actors/<name>/`, listed in `packed` (`src/actor-assets.js`) and packed with `tools/pack_actor.py`; which pose of the others shows is decided in `src/actor-motion.js`. Those marked `near` are loaded only while Filip is in their part of the map (`loadNeighbours`). People are scans with a painted face (`tools/people/`); their head follows Filip first and the body later (`attend` in `src/npc-motion.js`, `u_gaze` in the shader). `stranger` stands in for anybody without a name. Animals are in `src/wildlife.js`: Vakho's flock with its dog and goat stays, the others visit and leave when something is near, without any text or sound.
- The intro is `src/prologue.js` (story steps), `src/plane.js` (the plane) and `src/lessons.js` (controls taught on the ground). The hull, floor and pipes are drawn with material 16 (primer, rivets, scuffs made in the shader), cloth and belts with 17, its cargo is `CARGO`. It runs in its own mode, `intro`, and must not touch saves. What falls beside Filip and the lights that wait below are never mentioned. The voice on the radio and the tick beside his name are never explained. He wakes facing `plane_door`, the first clue; no text there names a date or a season.
- The phone beside the trail to the stage: what is on it and how its pages change is `src/phone.js`; `src/game.js` only opens it, draws it and takes the picture from behind Filip (from the second opening on). Its video is filmed inside the game by `tools/film_last_set.mjs` (shots in `tools/last_set_shots.js`) and finished with sound by `tools/score_last_set.py` (real CC0 recordings only, nothing synthesized).
- Walking, running and creature speeds are in `src/movement.js`; a chase must stay between walking and healthy running. Running never uses stamina; health sets its speed (`runFactor` in `src/survival.js`, never below half).
- Sounds are real CC0 recordings, never synthesized. `tools/make_sounds.py` cuts them (several takes each, all equally loud) and writes `src/sound-list.js`; which recording an event plays and how loud is the `EVENTS` table in `src/audio.js`. A new event name needs a line there. Night animals go silent when a creature is near and the weather goes silent in the black fog; never explain either.
- Record the source and license of every new asset in `ASSET_SOURCES.md`.
