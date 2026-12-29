# 3D models and texture sources

The models and textures below are from [Poly Haven](https://polyhaven.com/) and are available under its [CC0 license](https://polyhaven.com/license). The photogrammetry meshes were simplified for WebGL and use bundled 1K diffuse maps. Their original normal maps light the close-range meshes; the ARM maps are included but not used. `tools/simplify_scans.py` makes the close and distant versions.

Bunkers and bare trees use local 2K diffuse and 1K OpenGL normal maps. The renderer uses approximate triplanar lighting rather than full PBR: the normal maps affect lighting but do not change the 3D geometry.  All assets needed to run this version are included in the package.

- [Rock 09](https://polyhaven.com/a/rock_09)
- [Boulder 01](https://polyhaven.com/a/boulder_01)
- [Mountainside](https://polyhaven.com/a/mountainside)
- [Dead Tree Trunk 02](https://polyhaven.com/a/dead_tree_trunk_02)
- [Rock Face](https://polyhaven.com/a/rock_face) — an included older texture
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) — an included older texture
- [Concrete Wall 008](https://polyhaven.com/a/concrete_wall_008) — bunkers
- [Pine Bark](https://polyhaven.com/a/pine_bark) — bare trees

Mountains and rocks use `assets/wet_rock.jpg`, a previously generated texture that came with the project.

The protagonist and fallback creature use previously generated textures and procedural placeholder geometry. The normal creature render uses the CC0 model described below.

## Buildings and things

The houses, towers and chapel are procedural geometry (`src/buildings.js`). Their pictures in `assets/surfaces/` are made by `tools/forest/pack.py` from Poly Haven textures (CC0): [castle_wall_slates](https://polyhaven.com/a/castle_wall_slates) (houses), [rock_wall_08](https://polyhaven.com/a/rock_wall_08) (the old tower), [grey_roof_01](https://polyhaven.com/a/grey_roof_01) (roofs), [old_planks_02](https://polyhaven.com/a/old_planks_02) (wood).

`assets/things/` holds scanned models, cut to size and packed together by `tools/forest/kit.py`. The backpack is the [Hiking Backpack](https://tevy.dev/models/hiking-backpack) by tevy (CC0), the same that Filip wears. The rest are from Poly Haven (CC0): [GothicCabinet_01](https://polyhaven.com/a/GothicCabinet_01), [medical_box](https://polyhaven.com/a/medical_box), [vintage_radio_transceiver](https://polyhaven.com/a/vintage_radio_transceiver), [Lantern_01](https://polyhaven.com/a/Lantern_01), [Camera_01](https://polyhaven.com/a/Camera_01), [modified_thermos](https://polyhaven.com/a/modified_thermos), [russian_food_cans_01](https://polyhaven.com/a/russian_food_cans_01), [old_military_crate](https://polyhaven.com/a/old_military_crate), [wooden_military_crate](https://polyhaven.com/a/wooden_military_crate), [old_bed_frame](https://polyhaven.com/a/old_bed_frame), [worn_metal_rack](https://polyhaven.com/a/worn_metal_rack), [barrel_stove](https://polyhaven.com/a/barrel_stove), [wooden_candlestick](https://polyhaven.com/a/wooden_candlestick), [wooden_bucket_01](https://polyhaven.com/a/wooden_bucket_01), [wine_barrel_01](https://polyhaven.com/a/wine_barrel_01), [wooden_axe](https://polyhaven.com/a/wooden_axe), [wicker_basket_01](https://polyhaven.com/a/wicker_basket_01), [wooden_ladder_02](https://polyhaven.com/a/wooden_ladder_02), [wooden_crate_01](https://polyhaven.com/a/wooden_crate_01), [wooden_stool_01](https://polyhaven.com/a/wooden_stool_01), [painted_wooden_chair_01](https://polyhaven.com/a/painted_wooden_chair_01), [wooden_table_02](https://polyhaven.com/a/wooden_table_02), [old_gas_mask](https://polyhaven.com/a/old_gas_mask), [small_plastic_torch](https://polyhaven.com/a/small_plastic_torch), [carved_wooden_plate](https://polyhaven.com/a/carved_wooden_plate), [rusted_spade_01](https://polyhaven.com/a/rusted_spade_01), [binder_notebook](https://polyhaven.com/a/binder_notebook), [postcard_set_01](https://polyhaven.com/a/postcard_set_01).

## Interface

- Title picture and tower doorway (`assets/ui/title.webp`, `doorway-a.webp`, `doorway-b.webp`): stills from the game's own trailer, enlarged to 3840 x 2160 with Real-ESRGAN (x4plus, BSD-3-Clause, https://github.com/xinntao/Real-ESRGAN). The fine grain of the stone is from `assets/polyhaven/rock_face_03_diff_1k.jpg`.
- Shapes of the PlayStation buttons (`assets/ui/pad.woff2`): drawn for this project by `tools/make_pad_font.py`.
- Browser tab icon (`assets/ui/icon.svg`): drawn for this project.
- Paper textures (`paper.jpg`, `page.jpg`): generated for this game.
- Fonts: DejaVu Sans Bold ([license](https://dejavu-fonts.github.io/License.html)), a Latin subset; [Archivo](https://github.com/Omnibus-Type/Archivo), [Nanum Pen Script](https://fonts.google.com/specimen/Nanum+Pen+Script) and [Caveat](https://github.com/googlefonts/caveat), SIL Open Font License 1.1.

## Filip, the creature, villagers and wild animals (CC0)

- `assets/actors/filip`: body, face, skin, hair, teeth, eyebrows and clothes from [MakeHuman](https://github.com/makehumancommunity/makehuman) and [MPFB](https://github.com/makehumancommunity/mpfb2) assets and the MakeHuman packs [system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html), eyebrows01 (mindfront_eyebrows_07) and suits02 (donitz_monk_robe_hood_off), all CC0 1.0. Backpack: [Hiking Backpack](https://tevy.dev/models/hiking-backpack), Tevy, CC0 1.0. Motion retargeted from [Casual Walker](https://tevy.dev/models/casual-walker), Tevy, CC0 1.0. The braces and pack straps were made for this game.
- `assets/actors/creature`: reshaped from the MakeHuman base mesh (CC0 1.0); skin textures and motion were made for this game. The rags, cord and wire on its skin are painted by `tools/people/remains.py`.
- `hair.bin` (strands of hair) and `assets/actors/creature/swell.jpg` (relief) were made for this game out of the same models by `tools/people/strands.py` and `tools/people/swell.py`.
- People, bodies and clothes: Mint, CC0 1.0, static originals, recoloured, with walking and standing made for this game (`tools/people/`): `dato` [Old Man with Cane](https://mint.gg/free-3d-models/old-man-with-cane), `vakho` [Elderly Man](https://mint.gg/free-3d-models/elderly-man-character), `nino` [Woman in Embroidered Dress](https://mint.gg/free-3d-models/palestinian-woman-in-embroidered-dress), `tamar` [Realistic Old Woman](https://mint.gg/free-3d-models/realistic-old-woman), `luka` [Man in Beanie Hat](https://mint.gg/free-3d-models/man-in-beanie-hat), `ana` [Woman in Tracksuit](https://mint.gg/free-3d-models/woman-in-tracksuit), `maia` [Teenage Girl](https://mint.gg/free-3d-models/teenage-girl-character), `irakli` [Hiker with Backpack](https://mint.gg/free-3d-models/hiker-with-backpack), `stranger` [Truck Driver](https://mint.gg/free-3d-models/truck-driver-character), `elene` [Child in Yellow Raincoat](https://mint.gg/free-3d-models/child-in-yellow-raincoat).
- `assets/dead/fallen`: [Truck Driver](https://mint.gg/free-3d-models/truck-driver-character), [Man in Raincoat](https://mint.gg/free-3d-models/man-in-raincoat), [Woman in Tracksuit](https://mint.gg/free-3d-models/woman-in-tracksuit), [Photographer](https://mint.gg/free-3d-models/photographer-character) and [Woman with Hands in Pockets](https://mint.gg/free-3d-models/woman-with-hands-in-pockets), Mint, CC0 1.0; static originals, posed, recoloured, stained and simplified by `tools/dead/`. `assets/dead/blood.webp` was made for this game by `tools/dead/blood.py`.
- `assets/actors/hand`: [Hand Gripping Pose](https://mint.gg/free-3d-models/hand-gripping-pose), Mint, CC0 1.0, simplified, recoloured and dirtied by `tools/people/hand.py`. The creases, wear and mud in Filip's clothes are made from his own textures by `tools/people/filip_cloth.py`. The painted faces are evened out with `tools/people/even_face.py`.
- Their painted faces, and the whole head of `elene`: MakeHuman system assets and the MakeHuman packs skins01 (toigo_light_skin_female_freckles, onlytheghosts_old_eurasian_female) and skins02 (mindfront_aksel_skin, jartur69_middleage_slavic_male, onlytheghosts_old_eurasian_male), all CC0 1.0.
- `assets/actors/cow`, `horse`, `saddled`: [Brown Swiss Cow](https://mint.gg/free-3d-models/brown-swiss-cow), [Bay Horse](https://mint.gg/free-3d-models/bay-horse) and [Saddled Riding Horse](https://mint.gg/free-3d-models/saddled-riding-horse), Mint, CC0 1.0; static originals, darkened, with walking and standing made for this game.
- `assets/actors/crow`, `sheep`, `deer`, `fox`: [Hooded Crow](https://tevy.dev/models/hooded-crow), [Sheep](https://tevy.dev/models/sheep), [Roe Deer](https://tevy.dev/models/roe-deer) and [Red Fox](https://tevy.dev/models/red-fox), Tevy, CC0 1.0; simplified, with baked poses.
- `assets/actors/wolf`, `sheepdog`, `raven`, `goat`, `bear`: [Black Wolf](https://mint.gg/models/black-wolf), [Border Collie Sheepdog](https://mint.gg/models/border-collie-sheepdog), [Common Raven](https://mint.gg/models/common-raven) (darkened), [Black Goat](https://mint.gg/models/black-goat) and [Walking Brown Bear](https://mint.gg/models/walking-brown-bear), Mint, CC0 1.0; static originals, simplified, with motion made for this game.

### Filip's movements

`assets/actors/filip/motion.bin` is made by `tools/motion/`, put onto Filip's own skeleton:

- Walking, jogging, running, jumping, landing and leaping, and how he stands at a rock: recordings of real people from the [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu/) (takes 35_01, 35_17, 09_01, 16_01, 49_04 and 14_33), in the BVH conversion by Bruce Hahne (cgspeed). CMU allows copying, changing and redistributing the data, also in products that are sold; only the data itself may not be resold as such. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- Crouching, creeping, the long fall, pulling himself up, kneeling to a wound, flinching and the blows with the sabre: [Universal Animation Library](https://opengameart.org/content/universal-animation-library) and [Universal Animation Library 2](https://opengameart.org/content/universal-animation-library-2) by Quaternius, CC0 1.0.
- Holds on the rock, feet on slopes, leaning, limping, breathing and looking about are worked out in `src/filip-moves.js`.

`tools/pack_actor.py` turns the baked poses into the smaller indexed files the game loads; its functions that close the sleeve of the lost arm and curl Filip's right hand round the sabre are used by `tools/motion/build_filip.py`.

## Sound effects

Everything in `assets/sounds/` is cut from real recordings on Freesound by `tools/make_sounds.py` (from their public MP3 previews). All are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), checked on each page on 2026-12-23. `src/audio.js` synthesizes nothing except the ringing and busy tones of the telephone line.

| Recording | Author | Used in |
| --- | --- | --- |
| [Footsteps_6_Dirt_shoe.wav](https://freesound.org/people/monte32/sounds/353799/) | monte32 | `step_dirt` |
| [01-20 Footsteps, sneakers on dry leaves.wav](https://freesound.org/people/SpliceSound/sounds/218305/) | SpliceSound | `step_leaves` |
| [Footsteps_Mountain_Boots_Snow_Walk_Mono.wav](https://freesound.org/people/Nox_Sound/sounds/613849/) | Nox_Sound | `step_snow` |
| [Stone Steps](https://freesound.org/people/Phil25/sounds/208103/) | Phil25 | `step_stone` |
| [Footsteps on hollow wood](https://freesound.org/people/florianreichelt/sounds/459970/) | florianreichelt | `steps_above` |
| [Barefoot_walking_footsteps_wooden_floor.wav](https://freesound.org/people/EricsSoundschmiede/sounds/396055/) | EricsSoundschmiede | `bare_step` |
| [Scared Male Heavy Breathing](https://freesound.org/people/casiba842/sounds/554307/) | casiba842 | `breathing` |
| [Breath](https://freesound.org/people/mcroce/sounds/234335/) | mcroce | `gasp` |
| [Creepy_Breathing.wav](https://freesound.org/people/georgisound/sounds/369294/) | georgisound | `breath_near` |
| [Werewolf breathing and sniffing](https://freesound.org/people/kd_jack/sounds/261464/) | kd_jack | `sniff` |
| [growl1.wav](https://freesound.org/people/ubecareful/sounds/20208/) | ubecareful | `growl` |
| [Angry Beast.wav](https://freesound.org/people/husky70/sounds/170454/) | husky70 | `growl`, `growl_close` |
| [Dragons Dying Breath](https://freesound.org/people/MickBoere/sounds/276577/) | MickBoere | `growl_close` |
| [Monster roar](https://freesound.org/people/colorsCrimsonTears/sounds/537883/) | colorsCrimsonTears | `roar` |
| [Monster Roar 2.wav](https://freesound.org/people/quadraslayer/sounds/398908/) | quadraslayer | `roar` |
| [Monster screams.wav](https://freesound.org/people/gpag1/sounds/391552/) | gpag1 | `roar` |
| [Ripping Apart Carcass.wav](https://freesound.org/people/ProductionNow/sounds/234236/) | ProductionNow | `tear` |
| [Bones Cracking](https://freesound.org/people/Firestorm002/sounds/215140/) | Firestorm002 | `bones` |
| [Bone Breaks (celery snaps)](https://freesound.org/people/ericnorcross81/sounds/574752/) | ericnorcross81 | `bones` |
| [Eating Juicy Meat.wav](https://freesound.org/people/ProductionNow/sounds/234237/) | ProductionNow | `chew` |
| [SLOW HEARTBEAT](https://freesound.org/people/daandraait/sounds/249716/) | daandraait | `heart` |
| [Solo Clap](https://freesound.org/people/OwlStorm/sounds/151219/) | OwlStorm | `clap` |
| [woman humming](https://freesound.org/people/Pennywind/sounds/816688/) | Pennywind | `hum` |
| [Four_Voices_Whispering_2.wav](https://freesound.org/people/geoneo0/sounds/193811/) | geoneo0 | `whisper` |
| [Ghost Whispers](https://freesound.org/people/Litruv/sounds/175944/) | Litruv | `whisper` |
| [Wardrobe door1.wav](https://freesound.org/people/babuhr/sounds/513341/) | babuhr | `wardrobe`, `wardrobe_torn` |
| [Door_wood_wardrobe_1.WAV](https://freesound.org/people/o_ciz/sounds/475488/) | o_ciz | `wardrobe` |
| [Door, metal, opening and closing](https://freesound.org/people/giddster/sounds/336660/) | giddster | `hatch` |
| [Gate-Heavy-OpenClose-WAV.wav](https://freesound.org/people/Omnisis/sounds/336888/) | Omnisis | `plane_door` |
| [Door Creak](https://freesound.org/people/stib/sounds/346267/) | stib | `groan` |
| [DoorKnock_heavy.aif](https://freesound.org/people/kbnevel/sounds/119833/) | kbnevel | `knock` |
| [Bird flapping wings](https://freesound.org/people/Elfman-Rox/sounds/238555/) | Elfman-Rox | `wings` |
| [Cow Bells 01.wav](https://freesound.org/people/LilMati/sounds/481151/) | LilMati | `bell` |
| [Small Shofar](https://freesound.org/people/Sauron974/sounds/223368/) | Sauron974 | `horn` |
| [swoosh.wav](https://freesound.org/people/PorkMuncher/sounds/263595/) | PorkMuncher | `swing` |
| [stabs.wav](https://freesound.org/people/nicktermer/sounds/259542/) | nicktermer | `hit` |
| [Male Grunts](https://freesound.org/people/Kodack/sounds/256603/) | Kodack | `hurt` |
| [Single Rock hit dirt 2.wav](https://freesound.org/people/worthahep88/sounds/319229/) | worthahep88 | `stone` |
| [Tent Frabic Moved by Hands.wav](https://freesound.org/people/bmacphail/sounds/569536/) | bmacphail | `pickup`, `grip` |
| [Light Fabric Rustling, Zipper Zipping.wav](https://freesound.org/people/bmacphail/sounds/569542/) | bmacphail | `pickup` |
| [Heavy Thunder Strike - no Rain - QUADRO.wav](https://freesound.org/people/BlueDelta/sounds/446753/) | BlueDelta | `thunder` |
| [sfx_thunder blast.wav](https://freesound.org/people/bajko/sounds/399656/) | bajko | `thunder` |
| [Strong Wind](https://freesound.org/people/florianreichelt/sounds/459981/) | florianreichelt | `gust` |
| [tv channel change static blips (scanner CB radio tuning static blips +static sharp +scanner CB radio blips on+off good2).flac](https://freesound.org/people/kyles/sounds/454259/) | kyles | `radio` |
| [Radio Noise.wav](https://freesound.org/people/RutgerMuller/sounds/50750/) | RutgerMuller | `static` |
| [R02-28-Small Craft Propellers.wav](https://freesound.org/people/craigsmith/sounds/479520/) | craigsmith | `engine_dies` |
| [Dark Warehouse Beat 129bpm](https://freesound.org/people/CVLTIV8R/sounds/806650/) | CVLTIV8R | `party` |
| [Phone vibration](https://freesound.org/people/Breviceps/sounds/515295/) | Breviceps | `phone_buzz` |
| [Wooden chair, slide scrape on wood floor.wav](https://freesound.org/people/SpliceSound/sounds/188204/) | SpliceSound | `chair` |
| [Wooden Chair Dragged Across Floor 3_3](https://freesound.org/people/Joao_Janz/sounds/485145/) | Joao_Janz | `chair` |
| [Chair Scrape](https://freesound.org/people/bangcorrupt/sounds/832998/) | bangcorrupt | `chair` |
| [cutlery.wav](https://freesound.org/people/justiningo/sounds/466329/) | justiningo | `cutlery` |
| [cutlery utensil spoon fork knife down plate nice detail roomy.wav](https://freesound.org/people/kyles/sounds/450783/) | kyles | `cutlery` |
| [Match - Strike and Light 02.wav](https://freesound.org/people/JarredGibb/sounds/248236/) | JarredGibb | `match` |
| [wind in the trees](https://freesound.org/people/deleted_user_229898/sounds/150174/) | deleted_user_229898 | `wind` |
| [Soft Rain in Forest Raindrops fall on leaves](https://freesound.org/people/Borgory/sounds/678435/) | Borgory | `rain` |
| [night_forest_owl.WAV](https://freesound.org/people/thom_cookes/sounds/475376/) | thom_cookes | `night` |
| [Radio Interference/Static (Recorded from Ghetto Blaster)](https://freesound.org/people/harveyjnz/sounds/337700/) | harveyjnz | `radio_bed` |
| [G07-19_4 Engine Prop Steady Int or Ext Amb.wav](https://freesound.org/people/craigsmith/sounds/437863/) | craigsmith | `engine` |
| [Tent Fabric Blow in Heavy Wind.wav](https://freesound.org/people/bmacphail/sounds/569539/) | bmacphail | `fall` |
| [2024-01-01-plastic-toy-sled-pulled-002](https://freesound.org/people/ilmari_freesound/sounds/718116/) | ilmari_freesound | `runners` (license checked 2026-12-27) |

## Forest and ground

Everything in `assets/nature/` except `rock_nor.jpg` is made from Poly Haven scans and textures (CC0). `tools/forest/` downloads them (`get.py`) and turns them into light meshes and pictures with Blender's Python module (`bpy`).

- Conifers, their limbs, bark and distant pictures (`trees.bin`, `limbs`, `bark_*`, `far`): [fir_tree_01](https://polyhaven.com/a/fir_tree_01), [pine_tree_01](https://polyhaven.com/a/pine_tree_01), [fir_sapling_medium](https://polyhaven.com/a/fir_sapling_medium)
- Grass, ferns and herbs (`under`): [grass_medium_01](https://polyhaven.com/a/grass_medium_01), [grass_medium_02](https://polyhaven.com/a/grass_medium_02), [fern_02](https://polyhaven.com/a/fern_02), [shrub_04](https://polyhaven.com/a/shrub_04), [nettle_plant](https://polyhaven.com/a/nettle_plant)
- Stones, branches, stumps and roots (`litter.bin`, `stones`, `branches`, `stump*`, `roots*`): [rock_moss_set_02](https://polyhaven.com/a/rock_moss_set_02), [dry_branches_medium_01](https://polyhaven.com/a/dry_branches_medium_01), [tree_stump_01](https://polyhaven.com/a/tree_stump_01), [tree_stump_02](https://polyhaven.com/a/tree_stump_02), [root_cluster_01](https://polyhaven.com/a/root_cluster_01), [pine_roots](https://polyhaven.com/a/pine_roots)
- Trail, forest floor and meadow (`trail`, `floor`, `meadow`): [rocky_trail](https://polyhaven.com/a/rocky_trail), [forest_leaves_02](https://polyhaven.com/a/forest_leaves_02), [forrest_ground_01](https://polyhaven.com/a/forrest_ground_01)

`rock_nor.jpg` is a normal map derived from the project's own `wet_rock.jpg`. Bare trees are procedural geometry in `src/nature.js`.

## The video on the phone

`assets/phone/last-set.webm` and its still `last-set.webp` were made for this game: filmed inside the game with its own models (`tools/film_last_set.mjs`), then given sound by `tools/score_last_set.py`. Every sound is a real recording or finished music from Freesound, cut, layered and tuned there. All are [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (checked on each page, 2026-12-23); the MP3 previews were used, and the tool fetches them again when needed.

| Recording | Author | Heard as |
| --- | --- | --- |
| [Dark Warehouse Beat 129bpm](https://freesound.org/people/CVLTIV8R/sounds/806650/) | CVLTIV8R | the DJ's music |
| [Straight Techno Beat .wav](https://freesound.org/people/Teacoma/sounds/342410/) | Teacoma | hi-hats over it |
| [Gig audience.wav](https://freesound.org/people/BeeProductive/sounds/379280/) | BeeProductive | audience |
| [People on a party](https://freesound.org/people/unfa/sounds/207994/) | unfa | puzzled voices when the music stops |
| [gasps small crowd.wav](https://freesound.org/people/dreamstobecome/sounds/439258/) | dreamstobecome | gasp when the lights go out |
| [Crowd in panic](https://freesound.org/people/IENBA/sounds/491405/) | IENBA | panic |
| [Oozlum_-_Group_of_women_and_man_screaming](https://freesound.org/people/oozlum/sounds/249671/) | oozlum | group scream |
| [woman scream.wav](https://freesound.org/people/starnezio/sounds/609973/) | starnezio | scream |
| [ScreamTeenageQueens AUDIO2601](https://freesound.org/people/johntrap/sounds/850492/) | johntrap | single screams, and the one that is cut off |
| [Footsteps_running.wav](https://freesound.org/people/gabitomed/sounds/514585/) | gabitomed | people running |
| [Kill Switch (Large Breaker Switch) .WAV](https://freesound.org/people/EchoCinematics/sounds/131599/) | EchoCinematics | lights |
| [BODY FALL - V HVY - DIRT](https://freesound.org/people/leonelmail/sounds/504626/) | leonelmail | the fall |
| [Dragging a body across a concrete floor 2](https://freesound.org/people/PostProdDog/sounds/578493/) | PostProdDog | dragging |
| [FXLM neon lights flicker bathroom.wav](https://freesound.org/people/LudwigMueller/sounds/202612/) | LudwigMueller | hum of the lamp |
| [vinyl - out 05.wav](https://freesound.org/people/Anthousai/sounds/398817/) | Anthousai | the record at its end |
| [Strong Wind](https://freesound.org/people/florianreichelt/sounds/459981/) | florianreichelt | night air |
| [Male Breathing Slow](https://freesound.org/people/Kodack/sounds/271045/) | Kodack | breathing |
| [Barefoot_walking_footsteps_wooden_floor.wav](https://freesound.org/people/EricsSoundschmiede/sounds/396055/) | EricsSoundschmiede | bare feet on the stage |

## The trailer

`assets/trailer/trailer.webm` is the trailer supplied by the game's author ([RisticAndjela](https://github.com/RisticAndjela)), who asked for it to be shown in the game. It was only converted (VP9 and Opus, 4 dB quieter). The file says it was made with the video generator Dreamina; no separate license came with it. The title picture is a still from it.

## The film at the end

`assets/ending/film.webm` was made for this game: filmed inside the game with its own models (`tools/film_ending.mjs`), then given sound by `tools/score_ending.py`. Most of what is heard is already listed among the game's sounds. These recordings and pieces of music are its own, all [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (checked on each page, 2026-12-27); the MP3 previews were used, and the tool fetches them again when needed.

| Recording | Author | Heard as |
| --- | --- | --- |
| [Dark Strings Music 01](https://freesound.org/people/Magmi.Soundtracks/sounds/448216/) | Magmi.Soundtracks | music of the first winter, and of the table |
| [Dark Strings Music 02](https://freesound.org/people/Magmi.Soundtracks/sounds/507741/) | Magmi.Soundtracks | music of the fall and of the autumns |
| [Ceramic Plate Sounds.wav](https://freesound.org/people/bbrocer/sounds/382648/) | bbrocer | plates |
| [sled inuit drag across snow.wav](https://freesound.org/people/kyles/sounds/450847/) | kyles | the sledge |
| [Kids Playing](https://freesound.org/people/brunoboselli/sounds/469613/) | brunoboselli | children in the spring |
| [children distant.wav](https://freesound.org/people/cognito%20perceptu/sounds/84359/) | cognito perceptu | children in the spring |
| [Digging a Hole and Shovelling Soil/Dirt 2](https://freesound.org/people/Ali_6868/sounds/384362/) | Ali_6868 | the graves |
