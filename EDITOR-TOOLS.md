# Editor tools

All the tools you can use while making Garden Song. Start the local server first; every page below needs it.

```
python serve.py
```

## Editors and testers (open in a browser)

| Tool | Address | What it's for |
|---|---|---|
| Prop editor | http://localhost:8000/tools/prop-editor.html | Touch up each map's walls, front layer and props (what Kaitlyn walks behind) for every place, indoors and out, in every season. Split long things like rails into lengths. Groups: see which props are drawn together as one piece and where each stands (its foot, the dashed line: she's drawn in front of it when her feet are lower), pick a piece (or Alt+click) to make it a group of your own, paint props into it, set its foot by hand. Ways in/out: paint the patches that lead to other places, picking where each goes. Walk Kaitlyn about to try them. |
| Legs touch-up editor | http://localhost:8000/tools/legs-editor.html | Fix where Kaitlyn's legs are in each of her sheets (walking, running, battle, her pose), which is where socks and tights go. Paint leg in or out frame by frame, and drag the coloured lines (crew green, knee yellow, thigh pink) to where each length of sock should end: by the line to push, by an end to tilt, by its middle square to bend it (they start with a slight dip), right click yours for the automatic one or an automatic one to take it away (faint; right click brings it back); Add a line, picking crew, knee or thigh, then drag across a leg. Preview white or black legwear at any length, Play to see it move; untick "Show added pixels" to see painted-in pixels as they'll look instead of green. Edit some frames of an animation (every 8th is a good start: the Step menu sets where the arrows stop), and each becomes "yours" (the My frame box: tick one that's right as it is, untick one to let it be filled). Fill in between then fills all the others from your nearest ones, lines and painting, following how she moves, and never changes yours; fix any that are off, most likely where her legs cross, and fill again (Ctrl+Z takes it back). Revert goes back to the last save; Save rebuilds that sheet; reload the game to see it. Left click paints, right click the other way, middle-drag pans, 1/2/3 Add, Erase, Automatic, [ ] or Shift+wheel brush, wheel zoom, F fits, A/D or arrows frames, Space plays, P toggles the preview, Ctrl+Z undo, Ctrl+S save. |
| Song editor | http://localhost:8000/tools/song-editor.html?song=NAME | Fix the notes of a rhythm-game song by hand. |
| Loop tester | http://localhost:8000/tools/loop-test.html | Hear where each music track loops back, nudge the points, or pick "No loop". |
| Fish jump tester | http://localhost:8000/tools/fish-jump-test.html | See every fish jump sheet in the art folder's `fishing/jumps/` leaping like a hooked fish. |
| Effect tester | http://localhost:8000/?fxtest | Pick which effect, sound, size and timing each battle move plays, then try the move in a fight no one can lose. |
| Seasons test | http://localhost:8000/tools/seasons-test.html | Walk the garden in each season and drag the time of day to line up the sun and shadows. |
| Shadow test | http://localhost:8000/tools/shadow-test.html | Compare Kaitlyn's round shadow with one made from her own picture at different times of day. |

### Prop editor controls
- **Left click:** use the tool (Brush, Shape, Smart shape or Split).
- **Split** (props only): click one end, then the other, of a line across a piece. It's cut in two, so each part goes in front of or behind Kaitlyn by its own foot (a long rail into lengths). With Erase, click a line to take it away.
- **Right click:** swap Add and Erase (Block and Open on walls).
- **Double right click:** next layer (props, walls, front layer).
- **Tilt the wheel left or right:** last or next tool.
- **Shift+wheel:** brush size (also `[` and `]`).
- **Wheel:** zoom. **Middle-drag:** pan. **Double middle click:** fit.
- **Edge on Kaitlyn** (under Show) tries different looks for the line and shadow on Kaitlyn where a prop covers her. The game uses the 4th: halfway colour, solid parts only, tinted shadow.
- **K** puts Kaitlyn at the mouse. **WASD** or the arrows walk her, **Shift** runs.
- **Ctrl+Z** undo, **Ctrl+Y** redo, **Ctrl+S** save. Reload the game to see what you saved.
- **Revert map to last save** throws away your changes to this place and season. Switching to another place with unsaved changes asks first.

## Test modes in the game (add to the address)

| Add | What it does |
|---|---|
| `?alltest` | Everything unlocked: the whole party at Lv.14, every item and 50,000 coins. Nothing is saved. |
| `?partytest` | Big fights: Kaitlyn at Lv.6 with four Ivys, in spring. Nothing is saved. Console: `partyTestFight(5,'rows')`. |
| `&pest=raccoon` | With `?alltest` or `?partytest`: keeps one of that pest in the garden beside her. |
| `?songtest` | Every recorded song at the music stand, playing by itself, with no EXP or time passing. |
| `?fxtest` | The effect tester (above). |
| `?weather=rain` | Forces the day's weather: sunny, cloudy, rain, storm, snow or fog. |
| `?withered` | The withered garden from the opening. |
| `?duffel` | Kaitlyn with her duffel bag from the opening. |
| `?faces=portrait` | The townsfolk's portraits in the talk box instead of their standing pictures. |
| `?oldfx` | The old square-pixel battle effects, to compare. |
| `?cal=1` | The menu's old one-row calendar. |

Story jumps, typed in the console with `?partytest`:
- `ivyTest('hurt')`: steps of Ivy's story.
- `tinyTest('egg')`: steps of Tiny One's quest.
- `tituTest('stray')`: steps of meeting Tituba.
- `texTest('stuck')`: steps of meeting Tex.

In Settings, **Rhythm timing** calibrates the sound delay of the device you're playing on.

## Build scripts (run in the project folder)

| Script | What it rebuilds |
|---|---|
| `python tools/build_art.py` | All the art from the art folder. It's slow; `--maps` does just the places, `--scenes` just the battle backgrounds and scenes. |
| `python tools/build_kaitlyn.py` | Kaitlyn standing, walking and running. |
| `python tools/build_style.py` | The part maps the game uses to dress Kaitlyn in her boutique outfit. Run it after rebuilding any of her pictures. |
| `python tools/build_red.py` | Her Red Flannel copies. Run it after rebuilding any of her pictures. |
| `python tools/build_outfits.py` | Her bikini, swimming and changing sheets. |
| `python tools/build_battle.py` | Her battle sheet (kicks, Harvest Moon). |
| `python tools/build_people.py` | The townsfolk's walking art and portraits. |
| `python tools/build_effects.py` | Battle effect sheets from Effekseer. |
| `python tools/build_sfx.py` | Sound effects from the art folder's `sfx/`. |
| `python tools/build_songs.py [names]` | Rhythm-game songs and their notes. |
| `python tools/find_loops.py [tracks]` | Where each music track loops. |
| `python tools/build_jumps.py` | Fish jump sheets. |
| `python tools/build_doll.py` | The boutique's dress-up doll: her figure, face and (from the lime bikini reference) her bikini. |
| `python tools/build_prints.py` | The bikini's prints (hibiscus, leopard) as seamless tiles, with a preview in `overnight/`. |
| `python tools/build_beach_water.py` | The beach's sea, where she can wade and swim in her bikini (and the wet sand to it), with a picture to check in `overnight/`. |
| `python tools/build_duffel.py` | Kaitlyn with her duffel bag. |
| `python tools/build_sea.py` | The beach's moving sea. Rerun it if the beach painting changes. |
| `python tools/recolor_preview.py` | Outfit colour previews, saved to `overnight/`. |
| `python tools/outdoor_props.py [places] --force` | Recuts the outdoor props from the original front layers. Your edits to those props would be replaced, though the old files are backed up first. |
| `python tools/new_places.py [places] --force` | The first walls and ways in and out for the Deep Forest, Deeper Woods, dune trail and graveyard. It would replace your edits to their walls (backed up first). |
| `python tools/room_maps.py [places] --write` | Regenerates the rooms', house's and church square's maps. It keeps anything you saved in the prop editor. |
| `python tools/trace_places.py`, `place_maps.py` | The scripts that first traced the beach's and other places' maps. |

The full details of every tool are in `CLAUDE.md`. Perchance prompts are in `tools/perchance-prompts.md`.
