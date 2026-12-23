# 3D models and texture sources

The models and textures below are from [Poly Haven](https://polyhaven.com/) and are available under its [CC0 license](https://polyhaven.com/license). The photogrammetry meshes were simplified for WebGL and use bundled 1K diffuse maps. Their original normal and ARM maps are included but are not currently used by the renderer.

Buildings, roofs, wood, tree trunks and bunkers use local 2K diffuse and 1K OpenGL normal maps. The renderer uses approximate triplanar lighting rather than full PBR: the normal maps affect lighting but do not change the 3D geometry. The fir twig texture is applied to a simple procedural crown, not to Poly Haven's detailed tree model. All assets needed to run this version are included in the package.

- [Rock 09](https://polyhaven.com/a/rock_09)
- [Boulder 01](https://polyhaven.com/a/boulder_01)
- [Mountainside](https://polyhaven.com/a/mountainside)
- [Dead Tree Trunk 02](https://polyhaven.com/a/dead_tree_trunk_02)
- [Forest Ground 04](https://polyhaven.com/a/forest_ground_04)
- [Rock Face](https://polyhaven.com/a/rock_face) — an included older texture
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) — mountain and rock surfaces
- [Rock Wall 09](https://polyhaven.com/a/rock_wall_09) — tower and house walls
- [Roof Slates 02](https://polyhaven.com/a/roof_slates_02) — roofs
- [Rough Wood](https://polyhaven.com/a/rough_wood) — doors, signs and structures
- [Concrete Wall 008](https://polyhaven.com/a/concrete_wall_008) — bunkers
- [Pine Bark](https://polyhaven.com/a/pine_bark) — tree trunks
- [Fir Tree 01](https://polyhaven.com/a/fir_tree_01) — twig diffuse texture

The protagonist and fallback creature use previously generated textures and procedural placeholder geometry. The normal creature render uses the CC0 model described below.

## Interface

- Title picture and tower doorway (`assets/ui/title.jpg`, `doorway-a.webp`, `doorway-b.webp`): stills from the game's own trailer.
- Paper textures (`paper.jpg`, `page.jpg`): generated for this game.
- Fonts: DejaVu Sans Bold ([license](https://dejavu-fonts.github.io/License.html)), a Latin subset; [Archivo](https://github.com/Omnibus-Type/Archivo), [Nanum Pen Script](https://fonts.google.com/specimen/Nanum+Pen+Script) and [Caveat](https://github.com/googlefonts/caveat), SIL Open Font License 1.1.

## Animated NPC and animal models (CC0)

- [Hiker](https://tevy.dev/models/hiker): Tevy, CC0 1.0, v1 LOD1; baked walk and idle poses, reused for several NPCs.
- [Casual Walker](https://tevy.dev/models/casual-walker): Tevy, CC0 1.0, v1 LOD1; baked walk and idle poses, reused for several NPCs.
- [Dairy Cow](https://tevy.dev/models/dairy-cow): Tevy, CC0 1.0, v2 LOD1; baked walk and idle poses.
- [Brown Horse](https://mint.gg/free-3d-models/brown-horse): Mint, CC0 1.0; the original is a static model, with a simple procedural walking deformation added for the prototype.

The runtime bundles derived positions, normals, UVs and base-color textures; it loads them locally and interpolates animation frames. Source models were decoded from glTF where needed and poses were baked in Blender. `tools/bake-actor-frames.py` documents the conversion; it requires Blender and the source models. Faces and outfits are generic and shared between characters. These models do not represent specific people. No new paid assets or services are required to play.

## Creature model and sound effects

- [Scary Monster Creature](https://mint.gg/free-3d-models/scary-monster-creature), Mint, CC0 1.0: a static textured GLB. The game uses a darkened derivative with a simple procedurally baked stride; it is not a fully rigged animation.
- [Monster roar](https://freesound.org/people/colorsCrimsonTears/sounds/537883/) by colorsCrimsonTears, CC0 1.0; the bundled MP3 is Freesound's public preview.
- [Loud Female Scream](https://freesound.org/people/Yin_Yang_Jake007/sounds/406088/) by Yin_Yang_Jake007, CC0 1.0; the bundled MP3 is Freesound's public preview.
- [Scared Male Heavy Breathing](https://freesound.org/people/casiba842/sounds/554307/) by casiba842, CC0 1.0; the bundled MP3 is Freesound's public preview, played in short excerpts.

The game attempts to load these local sound files after a user starts it. Procedural audio remains as a fallback if sound loading fails.
