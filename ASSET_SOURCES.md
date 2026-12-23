# 3D models and texture sources

The models and textures below are from [Poly Haven](https://polyhaven.com/) and are available under its [CC0 license](https://polyhaven.com/license). The photogrammetry meshes were simplified for WebGL and use bundled 1K diffuse maps. Their original normal maps light the close-range meshes; the ARM maps are included but not used. `tools/simplify_scans.py` makes the close and distant versions.

Buildings, roofs, wood, tree trunks and bunkers use local 2K diffuse and 1K OpenGL normal maps. The renderer uses approximate triplanar lighting rather than full PBR: the normal maps affect lighting but do not change the 3D geometry. The fir twig texture is no longer used. All assets needed to run this version are included in the package.

- [Rock 09](https://polyhaven.com/a/rock_09)
- [Boulder 01](https://polyhaven.com/a/boulder_01)
- [Mountainside](https://polyhaven.com/a/mountainside)
- [Dead Tree Trunk 02](https://polyhaven.com/a/dead_tree_trunk_02)
- [Forest Ground 04](https://polyhaven.com/a/forest_ground_04)
- [Rock Face](https://polyhaven.com/a/rock_face) — an included older texture
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) — an included older texture
- [Rock Wall 09](https://polyhaven.com/a/rock_wall_09) — tower and house walls
- [Roof Slates 02](https://polyhaven.com/a/roof_slates_02) — roofs
- [Rough Wood](https://polyhaven.com/a/rough_wood) — doors, signs and structures
- [Concrete Wall 008](https://polyhaven.com/a/concrete_wall_008) — bunkers
- [Pine Bark](https://polyhaven.com/a/pine_bark) — tree trunks
- [Fir Tree 01](https://polyhaven.com/a/fir_tree_01) — twig diffuse texture

Mountains, rocks and the forest floor use `assets/wet_rock.jpg` and `assets/alpine_ground.jpg`, previously generated textures that came with the project.

The protagonist and fallback creature use previously generated textures and procedural placeholder geometry. The normal creature render uses the CC0 model described below.

## Interface

- Title picture and tower doorway (`assets/ui/title.jpg`, `doorway-a.webp`, `doorway-b.webp`): stills from the game's own trailer.
- Browser tab icon (`assets/ui/icon.svg`): drawn for this project.
- Paper textures (`paper.jpg`, `page.jpg`): generated for this game.
- Fonts: DejaVu Sans Bold ([license](https://dejavu-fonts.github.io/License.html)), a Latin subset; [Archivo](https://github.com/Omnibus-Type/Archivo), [Nanum Pen Script](https://fonts.google.com/specimen/Nanum+Pen+Script) and [Caveat](https://github.com/googlefonts/caveat), SIL Open Font License 1.1.

## Animated NPC and animal models (CC0)

- [Hiker](https://tevy.dev/models/hiker): Tevy, CC0 1.0, v1 LOD1; baked walk and idle poses, reused for several NPCs.
- [Casual Walker](https://tevy.dev/models/casual-walker): Tevy, CC0 1.0, v1 LOD1; baked walk and idle poses, reused for several NPCs.
- [Dairy Cow](https://tevy.dev/models/dairy-cow): Tevy, CC0 1.0, v2 LOD1; baked walk and idle poses.
- [Brown Horse](https://mint.gg/free-3d-models/brown-horse): Mint, CC0 1.0; the original is a static model, with a simple procedural walking deformation added for the prototype.

The runtime bundles derived positions, normals, UVs and base-color textures; it loads them locally and interpolates animation frames. Source models were decoded from glTF where needed and poses were baked in Blender. `tools/bake-actor-frames.py` documents the conversion; it requires Blender and the source models. Faces and outfits are generic and shared between characters. These models do not represent specific people. No new paid assets or services are required to play.

## Filip, the creature, villagers and wild animals (CC0)

- `assets/actors/filip`: body, face, skin, hair, teeth, eyebrows and clothes from [MakeHuman](https://github.com/makehumancommunity/makehuman) and [MPFB](https://github.com/makehumancommunity/mpfb2) assets and the MakeHuman packs [system assets](https://static.makehumancommunity.org/assets/assetpacks/makehuman_system_assets.html), eyebrows01 (mindfront_eyebrows_07) and suits02 (donitz_monk_robe_hood_off), all CC0 1.0. Backpack: [Hiking Backpack](https://tevy.dev/models/hiking-backpack), Tevy, CC0 1.0. Motion retargeted from [Casual Walker](https://tevy.dev/models/casual-walker), Tevy, CC0 1.0. The braces and pack straps were made for this game.
- `assets/actors/creature`: reshaped from the MakeHuman base mesh (CC0 1.0); skin textures and motion were made for this game.
- `assets/actors/dato`, `vakho`, `nino`, `elene`: MakeHuman system assets and the MakeHuman packs shirts01 (toigo_fisherman_sweater), pants01 (toigo_wool_pants), skirts01 (toigo_long_full_skirt), hats01 (jujube_newsboy_cap), shoes01 (culturalibre_male_boots, toigo_ankle_boots_male), hair01 (rehmanpolanski_hair_bun_brown), bodyparts05 (grinsegold_beard_sigmund_wip) and skins02 (jartur69_middleage_slavic_male), all CC0 1.0. Motion from Tevy's Casual Walker.
- `assets/actors/crow`, `sheep`, `deer`, `fox`: [Hooded Crow](https://tevy.dev/models/hooded-crow), [Sheep](https://tevy.dev/models/sheep), [Roe Deer](https://tevy.dev/models/roe-deer) and [Red Fox](https://tevy.dev/models/red-fox), Tevy, CC0 1.0; simplified, with baked poses.
- `assets/actors/wolf`, `sheepdog`, `raven`, `goat`, `bear`: [Black Wolf](https://mint.gg/models/black-wolf), [Border Collie Sheepdog](https://mint.gg/models/border-collie-sheepdog), [Common Raven](https://mint.gg/models/common-raven) (darkened), [Black Goat](https://mint.gg/models/black-goat) and [Walking Brown Bear](https://mint.gg/models/walking-brown-bear), Mint, CC0 1.0; static originals, simplified, with motion made for this game.

`tools/pack_actor.py` turns the baked poses into the smaller indexed files the game loads, closes the sleeve of the lost arm and curls Filip's right hand round the sabre.

## Sound effects

- [Monster roar](https://freesound.org/people/colorsCrimsonTears/sounds/537883/) by colorsCrimsonTears, CC0 1.0; the bundled MP3 is Freesound's public preview.
- [Loud Female Scream](https://freesound.org/people/Yin_Yang_Jake007/sounds/406088/) by Yin_Yang_Jake007, CC0 1.0; the bundled MP3 is Freesound's public preview.
- [Scared Male Heavy Breathing](https://freesound.org/people/casiba842/sounds/554307/) by casiba842, CC0 1.0; the bundled MP3 is Freesound's public preview, played in short excerpts.

The game attempts to load these local sound files after a user starts it. Procedural audio remains as a fallback if sound loading fails.

## Foliage and relief made for this project

`assets/nature/` is generated by `tools/bake_nature_textures.py`: a painted atlas of fir branches, grass and bracken, and normal maps derived from the Poly Haven ground texture above (`ground_nor.jpg`) and from the project's own `wet_rock.jpg` (`rock_nor.jpg`) and `alpine_ground.jpg` (`meadow_nor.jpg`). Trees, bare trees, grass and loose stones are procedural geometry in `src/nature.js`. Nothing was added from other sources.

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
