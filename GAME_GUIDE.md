# The Caucasus Incident — prototype guide

This is a playable horror-adventure prototype set in a fictional Caucasus region. It is not yet a finished hour-long game, a photorealistic production, or a native Xbox title. The terrain, characters, trees, sabre, rain, snow and lightning use 3D geometry or spatial particles; menus and HUD are 2D. Filip still uses a simple placeholder model; NPCs, animals and the creature use generic textured models. The creature is a static source mesh with a simple procedural stride, rather than a fully rigged or cinematic character. The prototype needs further story, art, animation, lighting, performance and device testing.

## Run on a computer

1. Get the whole repository: `git clone https://github.com/RisticAndjela/caucasus-xbox-game.git`, or on [GitHub](https://github.com/RisticAndjela/caucasus-xbox-game) choose **Code → Download ZIP** and extract it. Do not double-click `index.html`: the JavaScript modules require a local HTTP server.
2. On Windows, install Python 3 with the `py` launcher and double-click `START_WINDOWS.bat`. Keep its console open. If the browser does not open, visit `http://localhost:8000/`.
3. On macOS or Linux, open a terminal in the game folder, run `./start.sh`, and visit `http://localhost:8000/`. Alternatively, run `python3 tools/serve.py` in that folder.
4. Select **ENTER THE MOUNTAINS** or press Enter. Click the game to capture the mouse. C switches between third- and first-person views; Escape releases the mouse and/or pauses. Click the game again when needed.
5. Stop the server with Ctrl+C. If port 8000 is occupied, run `python tools/serve.py 8001` and open port 8001 instead.

A WebGL-compatible browser is required. The game is not designed primarily for phones.

## The intro

A new expedition begins at night, in a small plane. Look around, walk to the cockpit, turn on the flashlight, read the flight list and hold on by the open door; each step uses one of the controls. Filip falls, and wakes up on the trail in the morning. There the remaining controls are shown one at a time, and each disappears once it has been used. Hold Enter, or press and hold the right stick (R3), to skip the intro or the lessons; the pause menu has the same choice. The intro does not load or change saved progress. With a saved expedition it can be played again from the main menu: **Intro and controls**.

## Controls

| Action | Keyboard / mouse | Standard Xbox controller |
|---|---|---|
| Move | W A S D or arrow keys | Left stick |
| Look | Mouse after clicking the game | Right stick |
| Jump | Space | A |
| Sprint | Hold Shift while moving | Press left stick and move |
| Sneak | Hold Ctrl | Hold LT |
| Interact / begin marked rope route | E | RB |
| Start a rock climb | Hold Ctrl and press Space near a ledge | Hold LT and press A near a ledge |
| Conversation | 1 to 6, arrows and Enter, or click | D-pad and A (X for the second choice) |
| Rock handholds | Hold W and tap A / D alternately | Hold stick forward and alternate it left / right |
| Cancel a rock climb | Space | B |
| Marked rope: advance / cancel | Hold W / E | Hold stick forward / RB |
| Throw a stone | Q | LB |
| Flashlight → night vision → off | R | RT |
| Quick sabre swing | Tap F | Tap X or B |
| Heavy sabre swing | Hold F about 0.55 seconds | Hold X or B about 0.55 seconds |
| Break a grab | Tap F three separate times | Tap X or B three separate times |
| First-aid kit / energy bar / water | H / Z / V | D-pad down / left / right |
| Switch camera | C | Y |
| Map | M or Tab | D-pad up or View; B closes |
| Journal and missions | J | Open the map, then Y, or use the pause menu; B returns. Turn pages with the arrows, LB / RB or D-pad |
| Pause / resume | Esc | Press the right stick (R3) or Menu; B resumes. Arrows or D-pad choose, Enter or A confirms |

**Watch trailer** in the main menu plays the trailer. Space or A pauses it, Esc or B closes it.

**Settings** are in the main menu and in the pause menu. **Buttons shown** decides which names the game writes: keyboard, Xbox controller or PlayStation controller (✕ ○ □ △); Automatic follows what is connected. The controls themselves stay the same. The rest sets the look speed, the sound, the wind, rain and night on their own, brightness, on-screen information and softer lightning. Choices are kept on this device, apart from saved progress.

Face a climbable rock and hold Ctrl while pressing Space, or hold LT and press A. Then hold forward and alternate A / D, or alternate the left stick left / right while keeping it forward. Each alternating grip moves Filip up; repeating the same side does not. Rest if stamina is low, and press Space / B to cancel back to the start. Marked rope routes still use E / RB to start and hold forward to advance. Walls over roughly 3.8 m cannot be climbed in a single move; rock collision uses approximate height maps. The sabre damages and can kill a creature: three light hits or two heavy hits defeat one at full health. Hits must connect within reach while facing it; repeated quick swings cycle between three motions, and a held swing is heavier and uses more stamina.

## People, animals and choices

Filip can meet villagers in the village, wrestlers at the camp, a child near the village and hikers on the trails. A horse and a cow also stand near the routes. Approach and press E / RB; pick what to say with the number keys, the mouse, or D-pad and A. B / E closes the conversation. Dialogue pauses the game. Some choices give supplies, others change what happens next, and some figures may not be what they seem. A dangerous reveal closes the conversation and the game resumes immediately. A choice is normally final; you can reconsider leaving the child hidden. The journal records encounters and the family story.

People and animals make short patrols near their original locations; they pause during conversations. Humans and the cow use locally bundled animated 3D models. The horse uses a detailed static model with a simple procedural walking motion. Human models are reused and the child uses a scaled adult model. They have no voice acting, escort animations or realistic facial animation. Some encounters trigger a short transformation with body distortion, darkness and sampled creature sounds before the creature begins the chase; this is a stylized prototype effect, not a cinematic character morph. The mother-and-child reunion happens as a saved story event, not an animated escort. Creatures can pursue, attack and consume nearby villagers and animals while leaving Filip alone. Their prey is briefly knocked down during an attack; interrupt the creature to save them. Consumed characters disappear and stay gone after reload. Nino, Elene, Vakho, Tamar and the story impostors are protected, as is the camp horse until its story ends, so their story can still be played. The encounter uses a simple posed animation rather than a realistic eating animation. Story choices and mission progress remain saved.

## Asking questions

Every person can be asked several things. The first two lines are a decision and may be final; the questions below them are not, and asking never uses up the decision. Answers reveal the story, open new questions for other people, and are written into the journal under that person's name. Some places are marked on your map. “Ask what to do next” gives a hint that follows your missions, and each person knows different things: Nino and Dato the village, Luka and Ana the camp, Maia the weather station and the old tower, Vakho the grove, Tamar the shelters by the lake.

## Two-faced characters and being watched

Some people and animals sincerely help Filip and sincerely harm him. Speak to them more than once: their conversations continue after you have done something elsewhere. They are Vakho the shepherd (trail to the village, near the torn backpack), Tamar (by the alpine lake), the saddled horse at the wrestling camp, the cow in the village, and a child on the trail beyond the silent grove once Elene is home. Their help is real and so is its price: a warning can also attract, healing can cost hours, and a favour can be repaid later. The journal records what Filip has understood, and eventually lines he did not write.

A distant figure sometimes stands and watches. It does not attack and is never announced by a message or a sound. It arrives and leaves while Filip is looking elsewhere and fades if approached; over time it stands closer. Footsteps behind Filip can continue for a moment after he stops. Crows leaving the trees mean that an encounter is near. Headphones are recommended, because these sounds are quiet and positioned left or right.

## Missions

Press J, or open the map and press Y, to see objectives, progress and rewards. Missions can be completed in any order; previously discovered clues and equipment count. Rewards are granted once and saved with progress.

- **A Voice in the Fog:** find the child near the village and tell Nino where she is. Reward: one first-aid kit.
- **The Missing Hiker:** search the abandoned backpack and inspect the camera in the abandoned village. Reward: one first-aid kit. The backpack itself also contains one kit and one energy bar, collected only once.
- **Shelter in the Mountains:** activate the wrestling camp checkpoint and enter any bunker. Reward: one water bottle.
- **The Last Set:** locate the abandoned stage and inspect the decks. Then something in the trees claps three times and waits. Clap back with E / RB, or stay quiet; both finish the mission, differently. Reward: one spare battery.
- **The Lost Route:** find the map fragment and climbing equipment around the weather station, then get away from it while somebody calls you. Reward: one energy bar.
- **The Signal:** read the old tower log, interact with the damaged radio, then reach a bunker after something answers. Reward: one spare battery. This is a small story interaction, not a rescue ending.
- **Across the Ridge:** use the marked northern rope with climbing equipment and complete the crossing, then find the passenger seat of the plane beyond the summit, a little to the west. Reward: one first-aid kit.
- **Do Not Turn Around:** Vakho asks you to walk the closed lane in the silent grove to its last tree and out again without looking back. Both outcomes complete the mission, and he will know which it was. Reward: one spare battery.
- **The Horse That Waits:** follow the horse from the camp, then speak to it again. It waits if you fall behind. Reward: one energy bar.
- **Count the Knocks:** stay in a bunker at night (or at any hour after three completed missions). Someone knocks. Press E / RB to answer or simply stay quiet; both are valid. Reward: one energy bar.
- **The Last Frame:** opens after the broken camera. Find the three places where its other photographs were taken. Reward: one first-aid kit.
- **The Other Elene:** opens after Elene is home. Reward: one water bottle.
- **A Name for the Mountain:** opens through Vakho. Meet Tamar, return to him and decide. Reward: one spare battery.
- **Last Night:** look around the place where Filip woke up, then ask somebody whether they saw the plane come down. Reward: one energy bar.
- **The Man Who Came Back:** opens once someone has told you about the plane. Keep asking people about it, about your name and about the song. Reward: one first-aid kit.
- **A Mountain Remembered:** inspect the Gran Paradiso photograph near the beginning. It turns up twice more, on the trail to the village and on the summit, and is not quite the same. Reward: one energy bar.
- **The Long Winter:** opens at the first of four things that somebody has laid out along the trails: a table, a scale, a letter and a seat. Reward: one first-aid kit and one energy bar.
- **Four Stories:** Nino, Dato, Vakho and Tamar each tell a different story about the man from the plane. Ask all of them, then choose “That is not what happened” and show them something you have found. When two lies have ended, tell Luka at the camp whom you believe. Whoever it is will help you from then on, each in a different way. Reward: one first-aid kit.

Eleven clues stand beside the trails and tell the story of that winter without anybody being asked. What Filip finds is kept in the journal and gives people new things to talk about.

Each mission also has story-related horror beats. For example, the camera may reveal a brief shadow, the memento or tower log may start something following you, a bunker has a knocking sound, the weather station can vanish into fog, and some discoveries can trigger a nearby creature. A creature or silhouette only appears when there is a suitable visible location and the encounter will not override an active threat; otherwise the sound and fog still play. These are simple in-engine events, using the existing placeholder models and synthesized sounds.

Story beats wait until an inspection screen has closed and never interrupt a climb or a grab. Outside threats wait while Filip is inside a bunker, where he remains safe. Pending and completed beats are saved with mission progress. Older completed objectives stay completed; to experience beats tied to already-collected equipment, start a new expedition. Re-examining an old readable clue may also trigger its new beat.

### What the others left

- **Things of his:** some things along the trails are Filip's own, and older than he is. They go into the journal.
- **Faces:** a creature that has been knocked down lies still for a moment. Stand close and press E or RB to look at its face.
- **Standing still:** now and then one of them stops and looks. Whoever stands still may be left alone; whoever runs is hunted.
- **Knocking from inside:** an empty house may knock. Knock back the same number of times (E or RB at the door) and it opens. After a wrong answer it goes quiet, and the knocking waits in another house.
- **The house with the table:** a light burns in the westernmost house of the village. Press E or RB at its door to go in. The door stays shut until all five name cards stand where they belong. Look at the things in the room, take the cards from their box on the table, then look at a place to put a card there. Cards that are wrong come back; right ones stay. Nothing hunts Filip inside. Whoever is stuck gets small signs.
- **The bed:** after the first visit, a shelter may have a made bed and warm soup in it.
- **On the path:** on a long walk there may be something beside the trail, with a candle. Each one asks for a decision.
- **The camera:** once you have picked it up, some places you have already examined can be looked at again through it with E / RB. The picture can serve as evidence.
- **What I have worked out:** a page in the journal that puts the story together in order. Lines with a question mark are missing pieces, and say where to ask or look.
- **The end:** the journal leads to it. Progress is saved before it starts, and it can be played again.

### Low doors

Every shelter has a low door in its back wall; the village and the weather station have cellar doors. Below them, passages join all nine places. Once a place is known, walk there underground instead of over the hills: open the door with E / RB and choose. One choice always leads somewhere not yet seen, until everything is known. Each walk takes a little over half an hour of game time.

### The sledge

A child's sledge stands on the trail between the old tower and the northern summit. Press E or RB, choose to sit down on it, and it goes all the way into the valley with the black fog behind it. Get off again with E or RB before it starts moving.

- **Steer:** A and D, or the left stick. Strips of red cloth mark the way.
- **Jump:** Space or A, over the trunks that lie across it. Boards laid over a stone throw it into the air by themselves.
- **Faster, slower:** W or stick up to lie low, S, Ctrl, stick down or LT to put the heels in the snow.

Hitting a tree or a trunk costs speed. If the fog catches up, the ride begins again on the ridge. The sledge can be ridden as often as you like.

### The black fog

Sometimes it goes black. Something is in there and cannot be seen, only heard. There are six different visits and none returns before all the others have been. Nothing in the fog kills, but whoever does the wrong thing is touched, loses some health and is watched more closely afterwards. A post on the trail to the camp says what to do. A shelter always ends it. Creatures that attack also arrive hidden in black fog.

The current missions provide objectives and rewards within the prototype; they do not yet form a complete ending or guarantee an hour of play.

The map includes **ABANDONED STAGE** and **THE SILENT GROVE**. The stage has a still DJ, abandoned equipment and occasional faint electronic pulses; the body and stage use simple prototype graphics. Its back wall, console, speakers and columns block movement; the front is open. The grove contains a dead-end lane and a narrow route between tree trunks. The dead end can be exited by returning to its entrance. These are additions to the fictional map; mountain views and major routes remain open.

## The phone

A cracked phone lies beside the trail from the starting point to the abandoned stage. It lights up and buzzes now and then, and can be heard before it is seen. Pick it up with E / RB. Afterwards open it with P, or from the pause menu with a controller. Choose with the arrow keys or D-pad, open with Enter / A, go back with Esc / B. The world waits while it is open.

It has one contact, Andjela; calling her ends in **No signal**. There are also photos, a video from the stage, notes, a step counter and an app for meeting people nearby. Nothing on it is needed to finish a mission. Whether it has been picked up is saved with progress.

## Map pins

Open the large map with M / Tab, D-pad up or View. With a mouse, click a location; click an existing pin to edit it. On a controller, move the map cursor with the left stick and press A to create or edit a pin. Arrow keys move the cursor on a keyboard, and Enter opens the editor.

Type a name and select **Save pin**. On a controller, the on-screen keyboard uses the D-pad to select a character, A to type, X to erase, Y to save and B to cancel. When editing an existing pin, LB deletes it. The mouse controls include a **Delete pin** button. Names are limited to 24 characters and the map supports up to 30 pins. Pins and their names are saved locally, and pins also appear as small crosses on the compass line. Weather previews do not save pins.

## Survival and enemies

The screen stays empty until something matters: a meter appears when Filip is hurt, tired or low on battery, and supplies appear when they change. Wounds and nearby danger darken the edges of the picture. To keep every meter, the mini-map and the danger text visible, choose **On-screen information** in the settings. The movement indicator shows whether Filip is standing, walking, running or sneaking. Hold Shift while moving, or press the left stick while moving, to sprint. On level ground sprinting is about 1.9 times as fast as walking; a chasing creature is faster than walking but slower than a healthy sprint. Filip can always sprint. His sprinting speed follows his health, from full speed down to half; below about 46 health a chasing creature is faster, so hide, throw a stone or use a first-aid kit. Sprinting makes louder footsteps. Stamina is spent on climbing and the sabre, and returns while resting, walking and, slowest, sprinting. Slopes also slow Filip down, and sprinting does not bypass steep uphill movement. A first-aid kit takes 2.5 seconds to apply and is interrupted by an attack. A battery is consumed automatically when the current battery empties. The light may attract creatures. The sabre only buys time: it can interrupt an attack and stun a creature, and three light hits, two heavy hits or a mix of at least 100 damage (light: 40, heavy: 70) put it down for nine seconds. Then it gets up again. Reach and facing matter.

Fog scares and dangerous encounters can involve one, two or three creatures. Before a director or mission creature appears, a local patch of dark ground fog builds for about four seconds. It fades after that creature retreats, is killed, or is called away; other environmental fog is independent. Creature encounters favor more distant visible locations; occasional story silhouettes and lightning can still appear suddenly. Encounters alternate between a creature that shows itself and a black fog in which nothing is seen. Creatures arrive in three ways in turn: they come for Filip, wait looking like a person, or cross ahead of him without a glance. After a dangerous encounter, the director waits about two minutes before attempting another, and waits longer when conditions are unsafe; this does not guarantee an encounter at an exact time. The large map shows creatures during active pursuit or attacks. When an active pursuer is behind Filip, a red dot also appears on the mini-map; a distant pursuer is shown at its edge. A creature targeting another character does not appear as a pursuer. Creatures can strike, lunge or grab. Failure to escape a grab causes damage and, the first time, permanently costs Filip his left arm for this expedition. The injury stays after healing, death, checkpoint respawn and reload; starting a new expedition resets it. Rock climbing then takes seven alternating grips rather than five and each grip costs more stamina. The first-person climbing view shows one arm and the third-person placeholder shows the missing arm. When health reaches zero, Filip returns to the last activated camp checkpoint, or the starting point. Eating uses a brief prototype feeding pose and disappearance, not a detailed cinematic animation. In approximately 10% of dangerous encounters, a synthetic distant horn interrupts the threat and draws the creatures away.

Use your surroundings to escape:

- **Hide in a wardrobe:** wardrobes stand beside every trail. Press E or RB to get in and again to step out. A creature that saw Filip get in from nearby opens the door. One that lost him comes looking: it walks around, stops and listens. Hold Ctrl or LT to hold Filip's breath whenever it has stopped close by. A breath lasts nine seconds, and running out of air is loud. A burning flashlight makes him easier to find. One wardrobe is already taken.
- **Throw a stone:** press Q or LB to throw it in the direction you face. Once it lands, its sound can draw even a pursuing creature away for several seconds. The trick is unreliable at close range: a creature that gets very close can notice Filip and resume the chase. While it investigates, change direction and break its line of sight.
- **Break line of sight:** get behind a rock, tree trunk, house, bunker, terrain or cover. If a creature cannot see or hear Filip for a few seconds, it loses his trail and retreats for a while instead of tracking him through the obstacle. A creature that is already on its way around an obstacle keeps going to the last place it saw Filip for up to six seconds, unless he is crouched and hidden in cover. A prolonged continuous chase also ends after about 45 seconds, though a creature can return later. Sprinting close by makes it easier to hear you; crouching behind cover can help.
- **Watch the rocks:** some encounters begin with a creature disguised as an ordinary stone. It reveals itself if Filip or a thrown stone comes close. Its appearance and reveal are simple prototype graphics.
- **Dodge the leap:** a pursuing creature can pause briefly, then jump toward a point ahead of a moving Filip. Change direction during the warning or use cover; it recovers for a moment after landing. Obstacles and unsuitable ground can prevent the leap or block its path.
- **Find a bunker:** the creatures cannot attack Filip inside. Use the opening to get in.

Seven bunkers are marked by small open squares on the large map. Walk through the opening: monsters cannot attack while Filip is inside, and the walls block both the player and creatures. The open doorway stays closed to creatures as well. A bunker is not automatically a checkpoint. Creatures find a route around rocks, trees, houses, towers and bunkers when something blocks the straight line. Routes are planned over roughly 45 m at a time, so a very large obstacle can still delay them. Houses, the old tower, signposts, people, animals and creatures are solid.

## Saves

The game attempts to save locally in the browser after important actions and approximately every 20 seconds during active play. Progress includes conversation choices, missions, named pins, discovered clues, collected items, inventory, health, the game clock, weather and the activated camp checkpoint. **CONTINUE EXPEDITION** loads the last checkpoint; position between checkpoints is not preserved. Older saves without mission or pin data can be loaded; supported earlier discoveries count toward missions. Some new actions, such as visiting a bunker, must be performed in this version.

The save belongs to the same browser and address. Changing the port, using another computer, clearing site data or private browsing may make it unavailable. If the browser blocks storage, changes cannot persist. **NEW EXPEDITION** deletes the saved progress after confirmation.

## Day, weather and previews

A full day/night cycle takes 45 minutes of active play, starting at 09:00 for a new expedition. Continuing preserves the saved time. Weather transitions between clear, cloudy, rain, thunderstorms and snow with longer calm periods. A lightning flash can briefly reveal a creature silhouette; this visual event is separate from the enemy AI. The settings offer **Softer lightning**, which reduces but does not completely remove flashes.

To replay the transformation without affecting existing progress, keep the game server running and open `http://localhost:8000/?scare=transformation`, then select **START SCARE PREVIEW**. The scene begins immediately; make sure your sound is on. This preview does not load or change your normal save. To return to your expedition, open `http://localhost:8000/` without the query. If you use a different port, change 8000 in the address.

For weather previews, open one of these URLs and select **START WEATHER PREVIEW**. These previews also do not read or overwrite normal progress:

- `http://localhost:8000/?weather=day`
- `http://localhost:8000/?weather=sunset`
- `http://localhost:8000/?weather=night`
- `http://localhost:8000/?weather=storm`
- `http://localhost:8000/?weather=snow`

## Environment and assets

The village includes simple stone towers inspired by Upper Svaneti and a small chapel inspired by Lamaria at Ushguli. These are original, simplified 3D interpretations on a fictional 3 km map, not accurate models or geographically accurate locations. Their solid footprints block movement; the chapel does not have an enterable interior. Information markers beside them describe the inspiration. References: [UNESCO: Upper Svaneti](https://whc.unesco.org/en/list/709/) and [Georgia Travel: Lamaria](https://georgia.travel/lamaria-ushguli-mother-of-god-church).

The world is lit by a low sun or moon with real shadows, and by a torch that throws its own shadows and shows up in the mist. Fog, sky, wet ground, forest and undergrowth are drawn by `src/renderer.js`, `src/shaders.js`, `src/atmosphere.js` and `src/nature.js`. Small unannounced things at the edge of attention are in `src/unease.js`; none of them attack.

The game lowers picture quality by itself if frames stay slow. To choose a level, add `?quality=high`, `?quality=medium` or `?quality=low` to the address. Speed has not been measured on a real graphics card or on Xbox. Filip and the villagers still use generic low-detail models.

## Xbox Series S and USB

This is an HTML/WebGL prototype, not an installable Xbox game. Copying the game folder to a USB drive does not install or launch it on Xbox. It can be opened in Microsoft Edge on the console once it is hosted over HTTPS; no hosted link has been created yet.

1. In Edge, the left stick first moves a cursor. Hold **Menu ☰**, choose **Use game controls** and press A. The game shows this until the controller reaches it. Holding Menu again returns to the cursor.
2. Everything can be played without Menu and View: press the right stick (R3) to pause, D-pad up for the map, and D-pad up then Y for the journal.
3. Edge may take the controller away when View is pressed. Press the Xbox button twice to get it back. The game pauses when it notices the loss.
4. If it runs slowly, switch off **Apps can add a border** in the console's TV and display settings; other browser games report that it helps.

Edge behavior, controller, audio and performance have not been verified on a physical Series S.

## Tests and previews

With Node.js 18 or newer installed, run `npm test`. Automated tests use simulated keyboard, mouse, controller and browser behavior. They cover creature damage and death, saved deaths and victims, animal hunting, pursuit timeout, rear-map markers and ground-fog state, plus the isolated scare preview, sound event playback, rear encounter selection, persistent arm loss and reload, active rock grips, stage access, navigable forest passages, local actor assets, NPC movement and the transformation-to-pursuit sequence, as well as NPC placement, dialogue choices, their story and mission persistence, new landmark collision, walking and sprinting, decoy stones, visibility, disguised enemies, long jumps and collision, as well as gameplay, horror mission events and saves, map coordinates and pin persistence, previous saves, climbing, routes, shelters, creatures, weather and materials. They do not replace playing the complete map in a real browser and on the target console.

Images in `screenshots/` are reconstructions of the game's WebGL calls in OpenGL ES, without the browser window or HTML interface. Weather is set for the previews; `mimic_rock.png` shows a disguised creature rendered as a rock. `screenshots/climbing_preview.mp4` is an archival preview of the old controls and does not show the current rock-climbing mechanic. The appearance on a real device may differ.
