# Editor tools

All the tools you can use while making Sunshine Song. Start the local server first; every page below needs it.

```
python serve.py
```

**Just playing:** double-click "Sunshine Song" on the desktop (`python tools/make_shortcut.py` puts it there again). It starts its own server, opens the
game full screen, and stops the server when you close it (Alt+F4). `serve.py` is only needed for the editors and testers below.

## Editors and testers (open in a browser)

| Tool | Address | What it's for |
|---|---|---|
| Prop editor | http://localhost:8000/tools/prop-editor.html | Touch up each map's walls, front layer and props (what Kaitlyn walks behind) for every place, indoors and out, in every season. Split long things like rails into lengths. Groups: see which props are drawn together as one piece and where each stands (its foot, the dashed line: she's drawn in front of it when her feet are lower), pick a piece (or Alt+click) to make it a group of your own, paint props into it, set its foot by hand. Ways in/out: paint the patches that lead to other places, picking where each goes. **Chests: drag the treasure chests about, add and delete them, and change what's in them.** Walk Kaitlyn about to try them. **Highlights: see and reshape the gold outlines the game draws round what A will act on (doors, the bed, the stove, the armoire...).** |
| Fashion editor | http://localhost:8000/tools/fashion-editor.html | See and correct which part of Kaitlyn is which (hair, eyes, skin, flannel, cuffs, undershirt, skirt, legs, boots, bikini, sunglasses, and freckles, lips and blush on her portraits), so the right things change colour. Every picture of her is in the list on the left: walking, running, battle, bikini, changing, all her portraits and the boutique doll. Pick a part on the right and paint it; painting a part replaces what was there. Erase hands pixels to whatever is beside them, Whole patch changes a whole joined patch in one click, Automatic takes hand work away, and right click does the opposite. Show > Try on colours previews dyes and outfits (a preview only). **Legs:** pick Legs to set where socks go and, with the coloured lines (crew green, knee yellow, thigh pink), where each length ends: drag a line to push it, an end to tilt it, its middle square to bend it; right click takes one away or brings the automatic one back. **Fill in between:** editing a frame marks it yours (or tick My frame); Fill in between works out every other frame from your nearest ones, following how she moves, and never changes yours. It fills her legs when Legs is picked, and the painted parts otherwise. A bar shows how far a fill or save has got, and a green message says when it's done. **Revert frame** puts back only the frame you're on. Ctrl+Z undoes, Ctrl+S saves. (The old legs editor address leads here.) |
| Song editor | http://localhost:8000/tools/song-editor.html?song=NAME | Fix the notes of a rhythm-game song by hand. |
| Sound effects editor | http://localhost:8000/tools/sfx-editor.html | Every sound effect outside fights and the ambience, by moment, in groups (menus, the garden, footsteps, doors, shops and gifts, the Heartwood, fishing, cooking, animals, the story): see what each plays, hear it, swap or add sounds, set how loud and how long after the moment, or make it play nothing; Back to the game's own undoes one. The sound list on the right shows which recordings aren't used anywhere yet. Drop a new recording (.wav or .mp3) on it to add it to the game (about a minute). Save, then reload the game. |
| Ambience editor | http://localhost:8000/tools/ambience-editor.html | Hear what each place sounds like at any hour, season and weather, and change it: which sounds play, how loud, left or right, when, and the music. Put a sound on the map (a fountain, along a stream, a fireplace) and it gets louder as Kaitlyn comes near. Drop your own recordings on it; Save, then reload the game. |
| Loop tester | http://localhost:8000/tools/loop-test.html | Hear where each music track loops back, nudge the points, or pick "No loop". |
| Fish jump tester | http://localhost:8000/tools/fish-jump-test.html | See every fish jump sheet in the art folder's `fishing/jumps/` leaping like a hooked fish. |
| Effect tester | http://localhost:8000/?fxtest | Pick which effect, sound, size and timing each battle move plays, then try the move in a fight no one can lose. |
| Seasons test | http://localhost:8000/tools/seasons-test.html | Walk the garden (the new one, since Dec 17) in each season and drag the time of day to line up the sun and shadows. |
| Shadow test | http://localhost:8000/tools/shadow-test.html | Compare Kaitlyn's round shadow with one made from her own picture at different times of day. |

### Prop editor controls
- **Left click:** use the tool (Brush, Shape, Smart shape or Split).
- **Split** (props only): click one end, then the other, of a line across a piece. It's cut in two, so each part goes in front of or behind Kaitlyn by its own foot (a long rail into lengths). With Erase, click a line to take it away.
- **Right click:** swap Add and Erase (Block and Open on walls).
- **Double right click:** next layer (props, groups, walls and so on, round to chests and highlights).
- **Tilt the wheel left or right:** last or next tool.
- **Shift+wheel:** brush size (also `[` and `]`).
- **Wheel:** zoom. **Middle-drag:** pan. **Double middle click:** fit.
- **Edge on Kaitlyn** (under Show) tries different looks for the line and shadow on Kaitlyn where a prop covers her. The game uses the 4th: halfway colour, solid parts only, tinted shadow.
- **K** puts Kaitlyn at the mouse. **WASD** or the arrows walk her, **Shift** runs.
- **Ctrl+Z** undo, **Ctrl+Y** redo, **Ctrl+S** save. Reload the game to see what you saved.
- **Revert map to last save** throws away your changes to this place and season. Switching to another place with unsaved changes asks first.

### The prop editor's Chests and pots layer
- Press **Chests**, or open http://localhost:8000/tools/prop-editor.html?place=town&layer=chests.
- **Click** a chest to pick it, **drag** it to move it. The **arrows** nudge it, with **Shift** by 10. **Delete** takes it out.
- **New chest**, then click where it goes.
- On the left: what's in it (coins, an item, gear, or one of Doc's films), how many, who has to help open it, a pest hiding in it, and what Kaitlyn says.
- **Place** moves it to another map, or puts it aside for a place that isn't made yet. The long list at the top has every chest, those waiting for the dungeons too.
- Chests are drawn as the game draws them, so one behind a tree is behind a tree. A **red box** means something's wrong: she can't reach it, it's almost all hidden, it's in a way out, or it's on top of another.
- It also says if one of Doc's films is in no chest, or in two.
- The garden's pool, Heartwood and decorations aren't on this map, and the red box doesn't know about them. Chests can't go inside the house.
- **Crates, pots, barrels and urns** (and the gumball machine) are there too: click, drag, nudge, Delete and New work the same, and you pick which kind it is (there's a turned crate for slanted walls and fences). They take on the colors around them, here as in the game. They're saved along with the chests.
- A chest you've already opened in your save stays open, wherever you move it and whatever you put in it. A new chest starts shut.

### The prop editor's Highlights layer
- Press **Highlights**, or open http://localhost:8000/tools/prop-editor.html?place=house&layer=highlights. It shows every gold outline of that place, each with its name.
- **Click** an outline to pick it. **Drag a point** to move it. **Click its line** to add a point. **Right click** a point (or **Delete**) takes it away.
- **Drag inside it** to move all of it. The **arrows** nudge the picked point, or all of it, with **Shift** by 5.
- **New outline**, then click round it; click the first point again, double-click or press **Enter** to finish. Then give it its name.
- **Name**: the game looks an outline up by its place and name. A door's is the place it leads to (`cafe`, `bar`...), a room's way out is `out`. Any other new name shows only once the game's code asks for it.
- **Set its foot**, then click where it stands on the ground (the dashed line): with her feet above that line she's behind it, and its outline is drawn over her. **No foot**: always drawn just behind her.
- **Drawn over everything**: for a door behind a post, or a room's near wall (the armoire's and the cabana's door are).
- **Highlights** under Show lets you see them while editing any other layer.
- **Save** writes `js/data/highlights.js` (the old one goes to the art folder's `backup/`). Reload the game to see it. They're the same in every season.

### Ambience editor controls
- **Space** listens or stops. **M** turns the music on or off (only in the editor), with its own volume beside it.
- **The list on the left** shows what's playing in every place at the hour, season and weather picked at the top.
- **The day along the bottom** shows when each sound plays. Click or drag it to change the hour, or press **Run the day**.
- **Solo** plays one sound alone. **On/Off** is saved; Solo isn't. Double-click a slider to put it back.
- **Make it come from a spot**, then click the map. Drag the dot to move it and the rings to size it (full inside the inner one, silent past the outer one). **Draw along a stream** adds more points.
- **Drag Kaitlyn**, or walk her with **WASD** (**Shift** runs), to hear it from where she stands.
- **Add a sound**: drop a file anywhere on the page (wav, mp3, m4a, ogg, flac, aiff), name it, and say if it plays all the time, now and then, or is music. Your original is kept in the art folder's `sfx/ambience/` (or `music/`).
- **Ctrl+Z** undo, **Ctrl+Y** redo, **Ctrl+S** save. Reload the game to hear what you saved.
| Ideas to try | http://localhost:8000/tools/tryouts.html | Small playable tries of ideas that aren't in the game: kicking pads with Chason, cooking by hand, a chest to find, Doc's check-ups. They go with `drafts/new-features-draft.md`. |

## Test modes in the game (add to the address)

| Add | What it does |
|---|---|
| `?alltest` | Everything unlocked: the whole party at Lv.44 (add `&lv=20` for another level) with every skill tree full, every item, 50,000 coins, and a Heartwood just planted with all the Starloam its roots take, to watch it grow. Nothing is saved. |
| `?partytest` | Big fights: Kaitlyn at Lv.6 with four Ivys, in spring. Nothing is saved. Console: `partyTestFight(5,'rows')`. |
| `&pest=raccoon` | With `?alltest` or `?partytest`: keeps one of that pest in the garden beside her. |
| `?songtest` | Every recorded song at the music stand, playing by itself, with no EXP or time passing. |
| `?fxtest` | The effect tester (above). |
| `?bench` | A speed test, best run on a phone: load a game and go somewhere, stand still, and after 3 seconds it draws the place with each part left out in turn (props, villagers, water, shadows, weather, HUD, Special Effects) and shows the frames a second for each. What gains the most costs the most. Nothing is saved. |
| `?status=radar` | On a wide screen, the Status page beside the cards as a radar chart instead of bars (for choosing between the two; Dec 16). |
| `?weather=rain` | Forces the day's weather: sunny, cloudy, rain, storm, snow or fog. |
| `?withered` | The withered garden from the opening. |
| `?hwstage=1` | The Heartwood in the garden at that stage, 1 (seed) to 6 (ancient), to look at each. |
| `?duffel` | Kaitlyn with her duffel bag from the opening. |
| `?opening` | The opening from the start, with New Game: the train and mail boat first (Back asks to skip it; `wayPlay()` in the console plays just that; its words are at the top of `js/111-way-to-sweetbay.js`), then the dock, the park and the village. Nothing is saved. `?opening=funeral` starts at a scene: garden, letter, run, square, funeral, grave, after, walk, home, morning. Its words are at the top of `js/48-opening.js`. |
| `?alltest`, then `dizzyTest('night')` in the console | The first night: the shadow by the Heartwood, and Dizzy's second fall. `dizzyTest('join')` has her ready to join: pat her. Nothing is saved. |
| `?alltest`, then `saplingTest('letter')` in the console | The HOA President's part of the story: `'letter'` on the porch, `'door'` in the village, `'inspect'` in the garden, `'beaten'` after the fight, `'fall'` for Dizzy's. |
| `?alltest&kathmandu` | Tonight's one of Kathmandu's: `wildTest('kathmandu')` in the console goes to the dune trail after dark. |
| `?alltest&florida` | Florida Man's on his dock: `wildTest('florida')` goes there. |
| `?alltest&cold&weather=snow` | The winter cold, which the test modes leave out otherwise: then `G.day=33` in the console. |
| `?alltest&xmas=week` (then New Game) | Christmas, on a phone too: `week` (the tree and ornaments), `eve` (that morning), `church` (that night, everyone by candlelight), `day` (the presents), `carols` (round the fountain). Or `xmasTest('eve')` in the console. |
| `?alltest`, then `jrTest(1)` in the console | Panama Jr.'s sparring matches: 1, 2 or 3. `jrTest('jr')` finds Panama Jr. Jr. at the cove, to chase. |
| `?alltest&gates` | The black brambles across the paths, which the test modes leave out otherwise. |
| `?alltest&tour` (then New Game) | Dizzy's tour of the village: walk after her and each stop greets you. Works on a phone. `?alltest&tour=4` starts from the fifth stop (or `tourTest(4)` in the console). Nothing is saved. |
| `?ending` | The first draft of the ending (stand-ins for most of it), with New Game. Nothing is saved. `?ending=dawn` and `?ending=town` start further on. Its words are at the top of `js/51-ending.js`. |
| `?alltest&dracula` | `?alltest` with Dracula in Tex's place (in plain `?alltest` he's at home). Console: `draculaTest(3)` starts a fight with that many pests. Also works with `?fxtest`, to tune his moves. |
| `?alltest&date` | Cap'n's evening at Bayside Park, from under the lamp. `&date=ask` at his shop, `&date=dock` as the fishing begins, `&date=night` the end of it; `dateTest('night',6)` in the console for a lovely one. |
| `?alltest&doc` | Doc's evening at Bayside Park, from where he's waiting. `&doc=ask` at his clinic (he asks her), `&doc=stars` the star-gazing, `&doc=rail` the end of it. |
| `?alltest&bella` | Bella's evening there. `&bella=ask` in the village, `&bella=ball` the ball, `&bella=dock` the end of it. |
| `?alltest&evening=ginger` | Anybody else's evening there: ginger, gerald, phil, lil, scooter, ruby, chason, colette, dracula or panama. `eveTest('ginger','ask')` in the console for being asked, `'act'` for what they do, `'last'` for the end of it (and a number for how well it's gone: `eveTest('ginger','last',4)`). |
| `?alltest&map` | Kaitlyn's map, all of it. `&map=start` is a new game's, `&map=chapter` partway, `&map=none` empty; `mapTest(...)` in the console does the same. |
| `bossTest('shark')` | In the console of `?alltest` or `?partytest`: starts a fight with that boss where it belongs (`'shark'` is Chumgrinder; also `'cancer'`, `'bigfoot'`, `'hoa'`). |
| `?faces=portrait` | The townsfolk's portraits in the talk box instead of their standing pictures. |
| `?oldfx` | The old square-pixel battle effects, to compare. |
| `?cal=1` | The menu's old one-row calendar. |

Story jumps, typed in the console with `?partytest`:
- `ivyTest('hurt')`: steps of Ivy's story.
- `tinyTest('egg')`: steps of Tiny One's quest.
- `tituTest('stray')`: steps of meeting Tituba.
- `texTest('stuck')`: steps of meeting Tex (`'last'`: the last day of winter).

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
| `python tools/build_ambience.py [keys]` | The ambience editor's own sounds, again from the art folder (the editor does this by itself when you add one). |
| `python tools/build_songs.py [names]` | Rhythm-game songs and their notes. |
| `python tools/build_meet.py [names]` | The paintings of meeting Ivy, Tiny One, Tituba and Tex (`assets/scenes/meet_*.jpg`), from the art folder's `cutscenes/meeting <friend>/`. |
| `python tools/find_loops.py [tracks]` | Where each music track loops. |
| `python tools/build_world_map.py` | Kaitlyn's map, cut into its places (from `menus/world map/world map.png`). |
| `python tools/build_park_roof.py`, `build_park_lantern.py` | What's behind the shelter's roof at Bayside Park as it fades; Cap'n's lantern and the painting of his evening. |
| `python tools/build_evenings.py [names]` | The other evenings' paintings, from the art folder's `scenes story/evening with <name>.png`. |
| `python tools/build_pelican.py` | Bayside Park's pelican, sitting and flying (from `creatures/park pelican/`). |
| `python tools/build_dracula_coat.py`, `build_oni_peek.py`, `build_hole.py` | Dracula's open coat (Hellfire), the Onighee peering round its root, the hole under the Heartwood. |
| `python tools/build_jumps.py` | Fish jump sheets. |
| `python tools/build_doll.py` | The boutique's dress-up doll: her figure, face and (from the lime bikini reference) her bikini. |
| `python tools/build_prints.py` | The bikini's prints (hibiscus, leopard) as seamless tiles, with a preview in `overnight/`. |
| `python tools/build_beach_water.py` | The beach's sea, where she can wade and swim in her bikini (and the wet sand to it), with a picture to check in `overnight/`. |
| `python tools/build_moves.py` | Kaitlyn kneeling, planting, and the wind in her hair. Then `python tools/build_style.py moves --exact`. |
| `python tools/build_duffel.py` | Kaitlyn with her duffel bag. |
| `python tools/build_snow.py --check DIR` | Where snow lies in the winter paintings, for footprints. Run it if a winter painting changes. |
| `python tools/build_sea.py` | The beach's moving sea. Rerun it if the beach painting changes. |
| `python tools/recolor_preview.py` | Outfit colour previews, saved to `overnight/`. |
| `python tools/outdoor_props.py [places] --force` | Recuts the outdoor props from the original front layers. Your edits to those props would be replaced, though the old files are backed up first. |
| `python tools/new_places.py [places] --force` | The first walls and ways in and out for the Deep Forest, Deeper Woods, dune trail and graveyard. It would replace your edits to their walls (backed up first). |
| `python tools/garden_map.py --write` | The garden's walls, ways in and out and props, traced from its paintings (Dec 17). It keeps anything you saved in the prop editor. `--check DIR` writes pictures to look at instead. |
| `python tools/build_heartwood.py` | The Heartwood's seven stages for the garden (the last is after the ending), from `maps/garden/heartwood <n> <name>.png`. |
| `python tools/room_maps.py [places] --write` | Regenerates the rooms', house's and church square's maps. It keeps anything you saved in the prop editor. |
| `python tools/trace_places.py`, `place_maps.py` | The scripts that first traced the beach's and other places' maps. |

The full details of every tool are in `CLAUDE.md`. Perchance prompts are in `tools/perchance-prompts.md`.

## Overnight Dec 21-22: test switches
- `?alltest&onighee` (`&onighee=1..6`): the Onighee's final fight; `onigheeTest(part, level, ending)` in the console.
- `nbTest()` / `nbTest(false)` in a test mode's console: put the Nightbloom outfit on (with the gear) or take it off.
- `rhythmTest('Home Sweet Home',{chart:'virtuoso',auto:'good',from:20000})`: a song from any point, played by you or by itself (`auto`: perfect, good, sloppy).
- `?alltest&fest=spring|summer|fall` (and `&what=patch|punt|show|flowers|cook|boards|derby|boil|spit|evening|shelf|cup`): the festivals;
  `festTest('fall','patch')` in the console.
- `?alltest&well`: the second night, and down the well; `wellTest('night'|'bottom'|'crawl'|'playroom'|'doll'|'after'|'home')` in the console jumps to a step.
- `?alltest&ship` (`&ship=boat|bells|captain|ginger|locker|greg` and so on): the Fermata; `shipTest('greg')` in the console (Greg's in Cypress Slough, by Florida Man's; `shipTest('gregfight')` the duel, `shipTest('gregagain')` his rematch for the Excalipaw, `shipTest('sheet')` the locker's hint sheet).
- `?alltest&home=<home>`: the villagers' homes (gingerhome, dochome, kenhome, lilhome, philhome (Scooter's), oldpaper, rubyroom, and since Dec 31, evening, the rooms over the shops, chasonup, capnup, philup, and the Slough Shack, shack); `homeTest('lilhome',23)` in the console for an hour.
- `?alltest&cabin` (`&cabin=evening`): Gerald's house; `cabinTest('evening')` in the console.
- `?alltest&cave` (`&cave=cave|behind|boat|door`): the sea cave and Panama's boat; `caveTest('behind')` in the console.
- `?alltest&catacombs` (`&catacombs=door` and so on): the Veil Lantern and the catacombs; `catTest('lantern'|'pumpkin'|'opens'|'stair'|'gallery'|'chapel'|'library'|'door'|'dracula'|'bite'|'quiche'|'collector'|'after')` in the console.
- `?alltest&roots` (`&roots=hole|fall|moss|knots|hands|other|nest|onighee|after`): under the Heartwood; `rootTest('nest')` in the console.
- `?alltest&without`: the chapter without Kaitlyn; `withoutTest('garden')` and so on in the console (in order: `door`, `village`, `garden`, `porch`, `go`, `nerve`, `basket`, `fetch`, `seeds`, `plant`, `oven`, `quiche`, `stairs`, `down`).
- `mailTest('yard0')`..`mailTest('yard4')`: one of Chason's letters into the mailbox.
- `?alltest&emptyhouse` (`&emptyhouse=door|mirror`): the empty house in the Back Lane, inside; `emptyHouseTest('door')` in the console.
- `?alltest&team=goodgirls` (any team attack's id; `teamTest()` in the console lists them, `teamTest('boot',34,3)` picks one at Lv.34 against three): straight into a fight with who it needs. Team Up is among the commands.
- `?alltest&bigfoot` (or `bigfootTest('asleep'|'beaten'|'friend'|'hide'|'last')` in the console): Bigfoot at home, friendly, and at hide-and-seek (`hide`: his first hiding place; `last`: the one he gives a gift at). `beachTest()` goes to the beach with today's finds fresh; `junkTest('oldboot')` makes the next bite a boot (`oldcan`, `rarecan`).
- `?alltest&new=summer|fall|winter|spring` (then New Game): the Deep Forest in that season (the Deeper Woods up its right trail; the Back Lane from the village).
- `?alltest&new=scooter|scootertoad|brittany` (then New Game; works on a phone): Scooter playing by the fountain, at the Tipsy Toad, and Ruby asking about his song.
- `?alltest&new=night1` (then New Game; works on a phone): the first night, Dizzy's fall and the morning after, all the way through.
- `?alltest&win=vtoss|vbow|vthumb`: every won fight ends with that one of Kaitlyn's three poses.
- `?alltest&new=mary|eureka|sick|checkup|memories` (then New Game; works on a phone): Dec 25's new things: the Bloody Mary at Raisin Hell, Kaitlyn's
  finger going up, the Heartwood off its color, Doc's check-ups, and every memory in Lore. `newTest('sick')` in the console does the same.
- `?foelist` (with `?alltest` or on its own; a wide screen): a draft, the enemies listed at the top left of a fight in place of a bar on each.
- `?alltest&orchard`: the Old Orchard; `orchTest('asleep'|'some'|'awake'|'ripe')` and `quailTest(5)` (how many quail) in the console.
- `?alltest`, then `resetTest()` in the console: Sister Colette's Re-set tab, with accessories to try.
