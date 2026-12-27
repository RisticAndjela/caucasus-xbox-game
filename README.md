# The Caucasus Incident — prototype

A browser-based 3D horror prototype set in a fictional Caucasus region. It has no dependencies to install.

![The old tower in fog](previews/grafika/kula-u-magli.jpg)

## Play

1. `git clone https://github.com/RisticAndjela/caucasus-xbox-game.git`, or **Code → Download ZIP** and extract it.
2. Windows: run `START_WINDOWS.bat` (needs Python 3 with its `py` launcher). macOS/Linux: run `./start.sh`.
3. Open `http://localhost:8000/`. Opening `index.html` directly does not work.

`npm test` runs the tests (Node.js 18 or newer).

## What is where

| Path | Contents |
|---|---|
| `index.html`, `style.css`, `src/` | The game |
| `assets/` | Models, textures, sounds, fonts and interface images |
| `tests/` | Automated tests |
| `tools/` | Scripts that prepared the models and textures |
| `previews/` | Pictures of the current graphics and menus |
| `screenshots/` | Older offscreen renders, not browser captures |
| `GAME_GUIDE.md`, `UPUTSTVO_SR.md` | Guide in English and in Serbian |
| `NOVELA_SR.md` | The story of the game as a short novella, in Serbian. **It gives away everything, including the ending** |
| `ASSET_SOURCES.md`, `IZVORI_ASETA.md` | Where the models, textures, sounds and fonts come from, with licenses |
| `CLAUDE.md` | Working notes for Claude |

## State

This is not an installable Xbox game or a finished hour-long game. Some characters, animation and audio are placeholders. Performance on a real graphics card and behavior on a physical Xbox Series S are unverified.
