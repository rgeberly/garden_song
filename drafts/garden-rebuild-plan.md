# Rebuilding the garden map: the plan (Dec 17, 2026; decisions in)

> **Status, Dec 17 (evening).** Built, not committed. Phases 0, 1, 2+4 (done together on the new paintings,
> since they were ready), 5 and 6 are in. Phase 3 (one update and draw loop for the garden and the places) is
> left for later: the garden uses the shared walls, ways, painting, props and front layer, but keeps its own
> `updateWorld`/`drawWorld` for its own systems. The tracer is `tools/garden_map.py` (scene_maps.py's way), not
> a new_places spec. The market stall is gone from the garden, so nothing opens the shop until Old Pete's
> town stall is added.

The plan, with the user's decisions of Dec 17 (end of section 4). No game code has changed yet. Line numbers are from the code as of commit `702c9f0`.

The garden was the first map, built before the shared places system. Every newer area (town, beach,
forest, rooms) is a `PLACES` entry (`js/17-places.js`). It gets its walls from `placeSolid` on the
4 px grid, its ways in and out from `AREA_ZONE`, its props from `propEnts`, and her size from
`PLACE_KAIT`. The garden has its own version of almost all of that. This plan:

1. lists every place the garden is handled differently, and what each would become;
2. orders the migration so each step can be tested by itself, and keeps saves working (plots by index);
3. specifies the new garden painting: size, plots, layout and the Heartwood (its prompts are in `tools/perchance-prompts.md`);
4. estimates the work and the risks.

**Main recommendation.** Keep the area key `'garden'`, because saves, `ZONE_DESTS[0]` and every
place's `arrive.garden` use it. Make the garden a `PLACES.garden` entry and move it onto the shared
plumbing (walls, ways, size, props, front layer, painting). Keep its own systems (plots, pool, frogs,
yard decorations, crop-eating pests) as garden-only hooks hung off that entry. Do the plumbing
first, **on the old painting**, so the new painting arrives into a pipeline that's already been tested.
Leave the house as "garden + `G.indoors`" for now: `G.indoors` has 60 uses in 19 files, and the house
doesn't need to change for any of this.

---

## 1. Audit: where the garden is its own thing

"Becomes" says what it turns into in the plan. **Generic** means the shared places code handles it.
**Hook** means it stays garden-only, but as a hook the shared code calls. **Data** means it stays,
but its numbers move into one garden layout table (`GARDEN`, phase 1) in place of `F()` fractions
scattered across files.

### 1a. Size, painting, walls, ways in and out

| What | Where | Now | Becomes |
|---|---|---|---|
| `WORLD_W`, `WORLD_H` = 720 | `js/00-core.js:10` | The garden's size, and every place's default size (`placeW`/`placeH`, `js/17-places.js:273`) | Generic: `PLACES.garden.w/h` (864 x 864, see 3a). Keep `WORLD_W/H` only as the fallback default. |
| `F(n)` = fraction of `WORLD_W` | `js/02-world.js:8` | Every garden spot is a fraction of 720 | Data: absolute garden px in `GARDEN`. `F` goes away. |
| `areaSize()` | `js/17-places.js:275` | `G.area!=='garden'&&PLACES[...]`: the garden falls through to `WORLD_W` | Generic: drop the garden exception. |
| `MAP_META` `{world:720,cells:360}` | `js/assets.js:58` | Grid for the walls and zones | Gone: `PLACE_GRID` (4 px) as everywhere else. |
| Season paintings `ASSET_MAPS`, `IMG_MAP` boot load, `SEASON_IMG`, `seasonMap`, `currentMap`, `preloadSeasonMaps`, `drawMap` | `js/assets.js:49`, `js/00-core.js:192`, `js/14-daytime.js:18-34`, `js/02-world.js:237` | Hand-placed `assets/sprites/map_<season>.jpg` (2160 square, not made by any build), spring loaded at boot and counted in `IMG_TOTAL` | Generic: `assets/places/garden_<season>.jpg` from `build_art.py`'s `pmaps` (`PLACE_MAPS.garden`), drawn by `placeImg`/`placeMapKey`. `preloadSeasonMaps` calls `placeImg` for today's and next season's. Callers to change: `js/10-menu-pause.js:193`, `js/16-story.js:271`, `js/17-places.js:368`, `js/19-tiny.js:264`, `js/20-friends.js:314`. |
| `gardenLook()` / withered garden | `js/14-daytime.js:30`, `js/02-world.js:131` | `'withered'` swaps the painting and front layer; props key `'none'` | Hook: `placeMapKey('garden')` returns `garden_withered` while the opening (or `?withered`) wants it. The withered painting must follow the new layout too (prompt in 3f). |
| Walls `COL`, `GARDEN_COL`, `gardenMask`, `COL_SLACK`, `IMG_MAPCOL` boot load, `SEASON_WALLS.garden` | `js/00-core.js:163-189` | 360 x 360 cells (2 px each), soft edges, shrunk by `COL_SLACK` = 2 cells for "wiggle room" | Generic: `PLACE_COLS` includes `garden`, with `garden_collision_<season>.png` on the 4 px grid, read by `placeCol`. No slack: the user's rules want clean paths drawn where she can walk. |
| `solidAt(x,y)` | `js/02-world.js:279` | Map edge (8 px), yard-decoration circles, then the season's mask | Generic plus hook: `placeSolid` plus `PLACES.garden.solid(x,y)` for the yard decorations, the pool (`poolWall`) and the Heartwood's foot. Callers: `js/06-overworld.js:94,108,115,217,259`, `js/14-daytime.js:489`, `js/16-story.js:255-256`, `js/17-places.js:350`. |
| Walk test in `updateWorld` | `js/06-overworld.js:217-218` | `walk(... solidAt(x,y+9)\|\|poolWall(x,y+9))`, own clamp | Generic: `walkAmong` in `updatePlace` (`js/17-places.js:612`) with the garden hook in `placeSolid`. |
| Zones `ZONES`, `ZONES_RAW`, `DOOR_REACH`, `loadZones`, `zoneAt`, `herZone` | `js/02-world.js:250-278` | `garden_zones.png` at 360 cells, its own 4 codes (1 town, 2 mountain, 3 house door, 4 beach patch → dune trail), door patch grown up and right by `DOOR_REACH` | Generic: `AREA_ZONES.garden` / `AREA_ZONE.garden` (`js/17-places.js:303`), each cell a `ZONE_DESTS` number. Paths by `ZONE_PATHS` (town, mountain, trail); the house door is a door. |
| `GARDEN_EXITS`, `nearGardenExit` | `js/17-places.js:363,379`; used in `js/06-overworld.js:35,424` | Fallback circles for when the zones haven't loaded | Gone: `nearPlaceExit`, as other places do. |
| Path exits in `updateWorld` | `js/06-overworld.js:220-222` | `z===1\|\|2\|\|4` → `goTo(...)`, own `exitArmed` handling | Generic: the exit block in `updatePlace` (`js/17-places.js:615-619`), which also handles the bikini rule (`needChange`). |
| `zoneArrival` garden branch, `GARDEN_ARRIVE` | `js/17-places.js:345-351`, `358`; used in `goTo` `373` | Own code table `{town:1,mountain:2,house:3,beach:4,trail:4}`, own edge insets | Generic: the `AREA_ZONE` branch. Keep one alias: arriving *from* `beach` uses the trail's patch, if any way from the beach still leads straight to the garden. `GARDEN_ARRIVE` goes. |
| The house door (`HOUSE_DOOR`, `nearDoor`, `doorstep`) | `js/02-world.js:13`, `js/06-overworld.js:21-22`, `js/14-daytime.js:488-491`, `js/15-house.js:60-70` | Zone 3 or a circle; `travel(enterHouse,true)` on A; `leaveHouse` puts her at the zone patch or `doorstep()` | Generic door plus hook: the blue house patch (0,162,232) is a door in `nearTownDoor`. `placeInteract` sends `to:'house'` to `travel(enterHouse,true)`, not `goTo`, since the house isn't a `PLACES` entry. `leaveHouse` keeps `zoneArrival('garden','house')`. `doorstep` and `HOUSE_DOOR` go. |
| Front layer `front_<season>.webp` | `js/02-world.js:111`, drawn `js/06-overworld.js:394`; built `tools/build_art.py:968-974` | Garden-only names (`spring_front`), drawn at `WORLD_W` | Generic: `garden_<season>_front` → `front_garden_<season>.webp`, drawn by `drawPlace`'s front layer (`js/17-places.js:724`). |
| Props `propKey('garden')` | `js/02-world.js:130-131`, drawn `js/06-overworld.js:391` | Already `PROPS.garden_<season>` through `propEnts`; files `maps/garden/<season>_props.png` | Generic: `propKey` falls to `placeMapKey`. The new paintings get `garden_<season>_props.png` and groups, cut with `outdoor_props.py`/`scene_maps.py` and touched up in the prop editor. |
| `areaReady` | `js/13-main.js:181` | Garden: season painting and props only | Generic: the `PLACES` branch (painting, walls, zones, props). The house keeps its own line. |
| Camera, zoom | `js/06-overworld.js:295-300`, `js/00-core.js:235-240` | Already uses `areaSize()`, so it only needs `areaSize` fixed | Generic. `inHouse()` stays. |
| `PLACE_KAIT.garden` = 0.8 | `js/17-places.js:265` | Already shared | No change (keep 0.8 unless the new painting's scale says otherwise). |

### 1b. The update and draw loops

| What | Where | Now | Becomes |
|---|---|---|---|
| `updateWorld` | `js/06-overworld.js:208-292` | The garden's own loop: walking, exits, swimming, frogs, pest spawn and AI, creatures, timers. Places go to `updatePlace`. | `updatePlace` for everyone. The garden adds `PLACES.garden.update(dt)`: the pool and swim state, frogs, `G.pests` spawn and AI, creatures. |
| `drawWorld` | `js/06-overworld.js:321-432` | The garden's own scene: painting, pool ripples, rain ground, entities (plots, decorations, frogs, pests, creatures, Ivy, friends, stall, Kaitlyn's pool drawing), props, front, cast and croak effects, glow, cloud shadows, sunlight gradient, night view, weather, HD, prompt labels | `drawPlace` for everyone. The garden adds `PLACES.garden.ents(cam)` (its entities), `.under(cam)` (pool ripples, glow under), `.over(cam)` (croak, drips, cloud shadows, sun gradient) and `.drawHer(sx,sy)` (pool states; the beach already has `drawBeachKait`). The two copies of the Kaitlyn-drawing code merge. |
| `interact` | `js/06-overworld.js:23-55` | The garden's A button: pool steps, Ivy, friends, stall, door, exits, frogs, plots | `placeInteract` for everyone, with `PLACES.garden.interact()` going first (ladder, Ivy, Tex, frogs, plots). |
| Prompt labels | `js/06-overworld.js:417-431` | Own label chain | Hook in `placeLabel` (`js/17-places.js:573`). |
| Place name at top left | `js/17-places.js:738` | Places draw `P.name`; the garden draws none | Decide: keep none for the garden (`P.noName`), or show "Garden". |
| Sunlight gradient "lit from the upper right" | `js/06-overworld.js:403-408` | Garden only | Hook for now; could become a per-place `sun` setting later. |
| Cloud shadows | `js/14-daytime.js:255-266` | Garden only; `span=WORLD_W+800`, `CLOUD_ROWS` tuned to 720 | Hook using the area's size; could later serve every outdoor place. |
| Pool ripples and light band | `js/14-daytime.js:269-293` | Reads `POOL` | Hook (`under`), reading `GARDEN.pool`. |

### 1c. Garden-only systems (they stay, as data and hooks)

| What | Where | Now | Becomes |
|---|---|---|---|
| Plots: `plots`, `GROUND_X/Y`, `RAISED_X/Y`, tree rings | `js/02-world.js:23-38` | 18 plots made in code from fractions. Ground 0-7 (row 1 has 2, the corner skipped), raised 8-15, trees 16-17. `lock` `bed5` on 5-7, `bed6` on 12-15. | Data: `GARDEN.plots = [{x,y,kind,lock}]`, **in the same index order**, with 18-24 appended: 25 in all (3b). |
| Saving plots | `js/04-state.js:202` (save `pl`), `js/04-state.js:254` (load) | By array index | Unchanged format. Plus a garden layout version (`gv`) for moving her, see 2. |
| Plot users | `js/08-menu-seed.js:33`, `js/10-menu-pause.js:35,42,74`, `js/11-rhythm.js:348`, `js/22-weather.js:53`, `js/19-tiny.js:196-203,262`, `js/04-state.js:60` | Use `plots`, `active`, `plotArea` | No change (they don't use positions). `G.daily.wormed` stores plot indices, which stay stable. |
| Stall `STALL`, `STAND_AT`, `nearStall`, stand drawing | `js/02-world.js:11-12`, `js/06-overworld.js:20,357-363`; `openShop` `js/09-menu-shop.js:41` | A market-stand picture (`CROP_ART.stand`) drawn over a table painted into the map | **Leaves the garden** (the user, Dec 17): Old Pete will keep a stall at the southwest end of town that sells and buys the same things, added in the main session later. The shop itself stays exactly as it is: `openShop`, its Seeds, Yard and Sell tabs (`TABS`, `shopItems`, `js/09-menu-shop.js:8-75`), `YARD` (`js/01-content.js:512`, the new `bed7` and `rings2` too) and `sellPrice`. Only the garden's way in goes: `STALL`, `STAND_AT`, `nearStall`, the stand drawing, the "Shop" label and `openShop` in `interact` (`js/06-overworld.js:33`). Kept working through phases 1-3 (the old painting has it), removed in phase 4. |
| Yard decorations `DECOR_SPOT`, `DECOR_SOLID`, `DECOR_SHADOW_W`, `drawDecor` | `js/02-world.js:16-19`, `js/06-overworld.js:305,340-343`, `js/01-content.js:512-520,822-830` | Fixed spots; solid circles in `solidAt` | Data (`GARDEN.decor`): new spots on the new painting, their circles in the garden's `solid` hook. |
| Pool: `POOL`, `inPool`, `LADDER`, `POOL_EDGE`, `STEPS_EDGE`, `onPoolEdge`, `poolWall`, `STEP_WET_Y`, `WATER_UP`, `POOL_LINE` | `js/02-world.js:10,244`; `js/06-overworld.js:446-560` | Rectangle and box numbers tuned to the old painting | Data (`GARDEN.pool`: rect, ladder, edge, steps) plus the swim code as it is. The new pool should stay an axis-aligned rectangle with steps centred on its top edge, so `inPool` and the step logic still work unchanged (see 3c). |
| Swim state, bikini, drips, swim meter | `js/06-overworld.js:223-243,365-386` | Garden loop and draw | Hook (`update`, `drawHer`), as it is. `suited()` (`js/00-core.js:395`) unchanged. |
| Frogs `FROGS`, `FROG_SWIM`, `updateFrogs`, `drawGardenFrog`, croak | `js/02-world.js:20-21`, `js/06-overworld.js:568-620`, `js/06-overworld.js:36-46,308-320` | Fixed spots by the pool, swim spots in it | Data (`GARDEN.frogs`, `GARDEN.frogSwim`) plus the code as it is. |
| Creatures `WILD`, `spawnWild`, `drawWild` | `js/02-world.js:63-102`, `js/06-overworld.js:285-290,350` | Fly across `WORLD_W`, y in `45..WORLD_H-60` | Hook using the area's size. Later a place could list `creatures`. |
| Pests `G.pests`, `pestPool`, `spawnPest`, `wanderSpot`, flee clamps, `pestsLeave`, `keepTestPest` | `js/06-overworld.js:78-117,245-282,641-648` | Own list that targets plots. Spawn and wander in `F(.12..)` rectangles, flee clamped to `F(.06..)`, leave by `WORLD_W` edges. | Kept separate on purpose: they eat crops, which the roam lists don't. Spawn and wander points come from a shared `openSpot(area)` that picks open cells from the walls. Edges and clamps use the area's size. `pestsHere` (`js/10-menu-pause.js:13`) is unchanged. |
| Lose a fight: woken "by the pool" at (338, 396) | `js/12-battle.js:2361` | A fixed garden spot | Data: `GARDEN.wake`. |
| "flees the garden!" | `js/12-battle.js:2311` | Wording only | No change. |
| Night lights `LIGHTS.garden`, Stone Lantern | `js/27-lights.js:14-21,44-47` | Windows, porch lamp, stall lantern, pool lights measured off the old fall painting | Data: re-measure on the new paintings (no stall lantern there). Add the Heartwood's glow by stage in `lightsHere`. |
| Water `WATERS.garden` | `js/28-water.js:11-12` | From `POOL` | Unchanged; it follows `GARDEN.pool`. |
| Ivy's spots `IVY_HURT`, `IVY_FREE` | `js/16-story.js:171`, used to `:256`, `:271` (memory replays) | Garden px | Data: new spots. `IVY_FREE` must be open lawn. |
| Tex on the ice `texIce()` | `js/20-friends.js:28,314` | From `POOL` | Unchanged; it follows the pool. |
| Tiny One's worm test | `js/19-tiny.js:262-264` | First two ground plots | Unchanged (by index). |
| Footsteps, footprints | `js/06-overworld.js:123,136-139`; `js/31-world.js:39-45` | `STEP_SOUND.garden`; mud and snow | No change. |
| Music, ambience | `js/03-audio.js:339-345`; `js/22-weather.js:209` | `<season>_garden`; `NIGHT_PLACES` | No change. |
| Battle backdrops | `js/12-battle.js:2762-2766` | The garden uses `backdrops/<season>` | No change. |
| House as "garden + indoors" | `js/00-core.js:235`, `js/06-overworld.js:25,137,211`, `js/03-audio.js:341`, `js/20-friends.js:65`, `js/14-daytime.js:505`, `js/10-menu-pause.js:190-194` and about 50 more `G.indoors` uses | `G.area==='garden'&&G.indoors` is the house | **Out of scope.** It keeps working as long as `G.area` stays `'garden'`. A later, separate job could make the house a `PLACES` room. |

### 1d. Tools and the art build

| What | Where | Becomes |
|---|---|---|
| `garden_wall` (360 cells, `INTER_AREA`), `map_collision_<season>.png` | `tools/build_art.py:856-863` | The garden goes through `PLACE_SIZE` and `place_wall` like the others (strict, if made by a tracer). |
| Garden transitions → `garden_zones.png` (4 colours, magenta for beach) | `tools/build_art.py:867-874` | `AREA_ZONE_SIZE['garden']`, read by `ZONE_COLS`/`ZONE_TOL`. The trail's patch in its own light yellow (239,228,176). |
| Front layers `<season>_front` | `tools/build_art.py:968-974` | `garden_<season>_front`, through the places' front loop. |
| Withered painting at 2160 | `tools/build_art.py:991-996` | Built as `assets/places/garden_withered.jpg`. |
| Prop editor, `map_edit.py` `AREAS['garden']` (`cells`, `slack`, `edge`, `walls`, its four ways, `garden_zones.png`) | `tools/map_edit.py:31,67,112-118,128,165-169,232-246,279`; `tools/prop-editor.html:100,391,401` | A plain outdoor area like the town: no `cells`/`slack`/`edge`, `ways` from `garden_transitions`, the game's copy `garden_zones.png` as `<area>_zones.png`. Change it in the same step as the game, since the two read the same files. |
| `outdoor_props.py` (garden in its list), `room_maps.py` `OUT_GARDEN` (the house door's colour back out), `new_places.py` `COL['garden']` | as listed | `outdoor_props.py` / `scene_maps.py` cut the new garden's props. `room_maps.py` is unaffected (the house's way out is still the garden's green). |

---

## 2. Migration order

Each phase ends with the game playable and checked in the Browser pane (`?alltest`, a real save, all
four seasons with `G.day`). Each could be a commit. Phases 1-3 change no art.

**Phase 0: safety net (short).**
- Export save codes covering: crops in all 18 plots, `bed5`/`bed6` bought, a ruined plot with a worm,
  in the pool, saved standing in the garden, Tex on the ice (winter), and Ivy hurt (day 5).
- Copy the art folder's `maps/garden/` to `backup/` as "(before garden rebuild, <date>)".

**Phase 1: one layout table (no behaviour change).**
- Gather every garden coordinate into `GARDEN` (in `js/02-world.js` or a new `js/45-garden.js` loaded
  after `17-places.js`): `w,h`, `pool` (rect, ladder, edge, steps), `stall` and `stand` (until phase 4), `decor` and
  `decorSolid`, `frogs`, `frogSwim`, `plots`, `wake`, `ivy` (hurt and free), `lights`, `heartwood`
  (empty for now), and pest spawn and wander areas.
- Convert from `F()` to absolute px at 720, so the numbers come out identical.
- Check: every swim step, frog hop, plot prompt and decoration matches the old version exactly
  (screenshot comparison).

**Phase 2: the shared plumbing, on the old painting.**
- `PLACES.garden = {name:"Garden", w:720, h:720, noName:true, ...hooks}`.
- Rebuild the old art the new way: the four seasons' walls as `garden_<season>_collision` on the 4 px
  grid, the old `transitions` repainted to `ZONE_COLS`, front layers renamed, paintings to
  `assets/places/`.
- Switch `solidAt` → `placeSolid` + hook, zones → `AREA_ZONE`, `areaSize`, `areaReady`, `placeMapKey`,
  `propKey`. Delete `COL`/`GARDEN_COL`/`gardenMask`/`COL_SLACK`/`IMG_MAPCOL`/`MAP_META`/`ZONES*`/
  `GARDEN_EXITS`/`GARDEN_ARRIVE`/`doorstep`, and the boot load of `IMG_MAP` (drop `IMG_TOTAL` by 2).
- Update `map_edit.py` and the prop editor in the same step.
- The walls will feel slightly different: there's no more `COL_SLACK` shrink, so the tracer or a hand
  touch-up should leave her the same room.
- Check: walk every edge and path; every way in and out both directions (town, mountain, trail,
  house); arrive from each place; the prop editor opens, edits and saves the garden.

**Phase 3: one update loop, one draw loop.**
- `updateWorld`'s and `drawWorld`'s garden branches become the hooks in 1b. Draw order matters, so
  check it against screenshots taken in phase 1: glow under, ripples, entities, props, front layer,
  over-effects, night view, weather.
- `interact` → `placeInteract` + hook, labels → `placeLabel` + hook.
- Pests: shared `openSpot()`, area-size edges.
- Check: swimming, the frog croak, frogs swimming, field songs (Growth Reprise sparks on plots), pests
  chewing, HOA visits, the creatures, night lights, rain and snow, footprints, the pool's reflection,
  Tex on the ice, Ivy's whole story (`ivyTest`), and the Tiny One worm step (`tinyTest('worms')`).

**Phase 4: the new painting.**
- The user paints the four seasons and the withered garden (prompts in `tools/perchance-prompts.md`).
- Trace walls and ways (a `scene_maps.py`/`trail_map.py`-style spec for the garden: `open` paths and
  lawn, `foot` boxes for the house, rings, the U bed's cells and the Heartwood clearing), cut props and groups, an
  empty-ish front layer (the woods along the bottom edge).
- The user touches it up in the prop editor.
- Take the stall's way in out of the garden (1c). Old Pete's town stall should open the same shop by
  the time this ships, so there's always somewhere to buy seeds and upgrades and sell crops.
- Measure the new `GARDEN` numbers on the spring painting: pool rect and ladder, plot spots, frogs,
  decor spots, lights, `wake`, Ivy's spots. Then check them on the other three seasons.
- Set `PLACES.garden.w/h` to 864, the 25 plots (3b), `bed7` and `rings2` in `YARD`, the raised plots' reach.

**Phase 5: the Heartwood on the map.** (3e)

**Phase 6: cleanup.**
- Retire the old paintings and walls to `backup/`.
- Update `CLAUDE.md` (the garden notes in Layout and the Art pipeline) and `EDITOR-TOOLS.md`.
- Bump `CACHE` in `sw.js`.

### Plots in old saves

Saves keep `pl` as an array by index (`js/04-state.js:202`), and `G.daily.wormed` holds indices too.
The rule: **the index is the plot's identity, never its place on the map.** Each index keeps its kind
for good (`SPECIES[...].kind` decides where a crop can grow, `plotAccepts`), so a tomato never lands
in a stone ring. Old indices 0-17 move to new spots, and the new plots are appended as 18-24. The full
table is in 3b.

- Old saves have nothing for 18-24, and `(o.pl||[]).forEach` already skips missing entries, so those
  plots load empty.
- Her position: a save standing in the garden (`t:[day,clock,0,'garden']`) has old-layout x,y. Add a
  garden layout version to the save (key `gv`). On loading a save without it (or with an older one)
  while outdoors in the garden, put her at the house door's arrival spot. This is the same idea as the
  "stuck in a tree" fix at `js/04-state.js:253`, which then covers the garden too since it uses
  `placeSolid`.
- Nothing else in a save holds garden coordinates: `G.pests` isn't saved (cleared on load,
  `js/04-state.js:298`), and the frogs, pool and creatures aren't saved.
- If a layout ever has *fewer* plots, don't delete entries. Mark them `gone:true`, never drawn or
  active, and on loading give their crop back (`G.crops[sp]++`) with a message.

---

## 3. The new garden painting (decided Dec 17)

All the prompts are in `tools/perchance-prompts.md`, under **"The garden, repainted"**: the four
seasons, the withered garden, the six Heartwood stages and two upgrade icons. This section is the
spec they follow.

### 3a. Size and resolution

Two numbers that are easy to mix up:

- **Garden px**: the game's own units, which set how much ground there is to walk.
- **Painting px**: the picture's resolution, which sets how sharp it looks.

The earlier "800 x 800" was garden px, not resolution.

**Garden: 864 x 864 garden px** (it's 720 now). That's 44% more ground: room for 25 plots, the U bed
and the Heartwood. Walks across it are about 20% longer. Kaitlyn stays at 0.8 (`PLACE_KAIT`), about
55 garden px tall. Walls stay on the 4 px grid (216 x 216 cells).

**Painting: 3072 x 3072** (your 1024 render upscaled 3x), kept at full size in the game as **WebP**.
That's 3.56 painting px per garden px (the current garden has 3.0).

Why 3072: the canvas is 480 logical px tall at `SC` 3, and the map is drawn at 0.8 logical px per
garden px times the zoom (`ZV`).

| Screen | Screen px per garden px at 100% | At 200% (the most) | Sharp up to |
|---|---|---|---|
| 1080p TV, Landscape (1080 ÷ 480 = 2.25 screen px a logical px) | 1.8, but the view is ~1066 garden px wide there, so the 864 garden is always shown at ≥ ~123% (2.2) | 3.6 (needs 3110 px) | **all of it** (3072 ≈ 3110) |
| Phone, portrait, 1080 px wide (3 screen px a logical px) | 2.4 (needs 2074 px) | 4.8 (needs 4147 px) | about 150%, a little soft past it |
| The current garden (2160 painting for 720), for comparison | | | about 125% on a phone |

Past 3072 the extra pixels would only show at the highest zoom on a phone, and they'd hold no real
detail (the source is a 1024 render), while each step up costs memory.

**File size and memory:**
- A quick test of a 3072 upscale came to 0.7 MB as WebP (1.25 MB as JPEG). A real AI upscale has
  more fine detail, so allow about 1-1.5 MB a season.
- Only the seasons she sees are fetched.
- Decoded, one painting takes about 38 MB (the current one takes 19 MB). The game holds today's
  painting and preloads the next season's (`preloadSeasonMaps`). Change the preload to happen only in
  a season's last two days, so usually only one painting is in memory.
- Fallback, if older phones struggle: the build also makes a 2592 copy (3.0 px a garden px, as now)
  for small screens.

Save the 3072 upscale in the art folder. The build writes `assets/places/garden_<season>.webp` at
full size (the garden gets a higher `maxw` than `save_jpg`'s default, and WebP). The walls, front
layer and props are cut from it the usual way.

### 3b. Plots: 12 ground, 9 raised (a U), 4 trees

She starts with the same as now: 5 ground, 4 raised, 2 trees. The upgrades are the existing two plus
two new ones.

**The tilled ground patch**: 4 columns (A-D, left to right) × 3 rows (1-3, top to bottom), ~66 garden
px apart.

**The U-shaped raised bed**: a 3 × 4 block of cells ~56 garden px apart, open at the bottom (south,
toward the pool):
- the base is the top row (U1-U3, left to right);
- the left arm (L1-L3) and right arm (R1-R3) run down from it, top to bottom;
- the channel between the arms is one cell wide and open at the bottom.

The beds themselves are walls: she walks in the channel and round the outside, never on the soil.
Each cell can be tended from the channel or from outside. So she reaches the arms from the channel,
raised plots get a longer reach (`nearestPlot`: ~58, not 40), and where two are equally near, the
one she faces wins.

**Stone rings**: four in an arc in front of the Heartwood clearing. The inner pair (I-left, I-right)
are the two she has now. The outer pair (O-left, O-right) are new.

| Index | Kind | Old spot | New spot | Lock |
|---|---|---|---|---|
| 0, 1 | ground | front row, centre and right | row 1, B and C | |
| 2, 3, 4 | ground | second row | row 2, A B C | |
| 5, 6, 7 | ground | back row | row 3, A B C | `bed5` Till the Back Row (as now, +3) |
| 8 | raised | front raised row | U1 (top-left corner) | |
| 9, 10, 11 | raised | front raised row | L1, L2, L3 | |
| 12, 13 | raised | second raised row | U2, U3 | `bed6` |
| 14, 15 | raised | second raised row | R1, R2 | `bed6` |
| 16, 17 | tree | the two stone rings | I-left, I-right | |
| **18** | ground | new | row 1, A | `bed7` (new) |
| **19, 20, 21** | ground | new | D1, D2, D3 | `bed7` (new) |
| **22** | raised | new | R3 | `bed6` |
| **23, 24** | tree | new | O-left, O-right | `rings2` (new) |

Upgrade changes in `YARD` (`js/01-content.js:512`):
- `bed6` "Second Bed Row": +4 → **+5** spots ("finishes the U"). A save that already bought it gets
  the ninth raised plot free, which is harmless.
- New **`bed7` "Till the Far Rows"**: +4 spots in the ground plot (suggest 1100c).
- New **`rings2` "Two More Rings"**: +2 spots for fruit trees (suggest 1300c).
- Both new ones need shop icons; their prompts are in the list. The prices are a first guess, to
  tune in play.

### 3c. The map (fractions of the painting, (0,0) top left)

```
 x:  0      .22        .5          .75       1
y 0  +-----[MTN]-----hedge------+  ___________ +
 .10 [TOWN    :     ( clearing )  |  HOUSE    |
     path     :     (   for    )  |___________|
 .25 |  \     : O    Heartwood  O   door/porch |  (lantern .95,.32)
     |  \     :   I           I       |        |
 .42 |   +----+-------(arch)----------+        |
     | A  B  C  D            [U1 U2 U3]        |
 .50 | .  .  .  .            [L1    R1]        |
 .58 | .  .  .  .   (bath)   [L2    R2]        |
 .66 | .  .  .  .            [L3 || R3]        |
 .73 |          lawn             ||       -----+ TRAIL path
     |  frog +-------steps--------+ frog       |   (to the dune trail)
 .77 |       |        POOL        |            |
 .92 |(fount)+--------------------+ frog       |
   1 +-------------woods (bottom edge)---------+
```

| Feature | Where (centre, fraction) | Size | Notes |
|---|---|---|---|
| **Heartwood clearing** | (0.50, 0.18) | round, ~0.20 across | Empty short grass or moss in a ring of small pale stones. Behind it, up to the top edge, only low hedges and lawn: the Ancient crown rises there (up to ~0.35 wide, ~0.40 tall, drawn over the hedges as a prop). |
| Stone rings | inner (0.40, 0.33), (0.60, 0.33); outer (0.31, 0.24), (0.69, 0.24) | ~0.09 across | An arc in front of the clearing, bare soil inside, at least one ring's width of lawn between them. |
| Tilled ground patch | x 0.06-0.40, y 0.45-0.70 | 4 × 3 plots | One patch of bare dark tilled soil (the game draws each plot's soil mound on it). |
| U-shaped raised bed | x 0.62-0.86, y 0.44-0.71 | 3 cells × 4, open at the bottom | Stone-edged, knee-high, bare soil, a narrow grass channel down the middle. |
| House | x 0.74-0.98, y 0.02-0.26; door (0.84, 0.25) | ~0.24 wide | Cozy wooden cottage, door facing down onto a small porch with steps, windows that can glow. |
| Pool | rect x 0.22-0.78, y 0.77-0.92 | ~0.56 × 0.15 | **Axis-aligned rectangle**, pale stone rim, steps centred on the top edge, clear water, nothing in it. Lawn ~0.04 all round. |
| Frog spots | the pool's four outside corners | | Open grass. |
| Path to town | leaves the **left edge** at y 0.06-0.16 | ~0.07 wide | Stone path, flower beds along it at the upper left: town lies northwest. |
| Trail to the mountain | leaves the **top edge** at x ~0.22 | ~0.06 wide | Dirt trail between trees, left of the clearing. |
| Path to the dune trail | leaves the **right edge** at y ~0.73 | ~0.07 wide | Sandy path, between the U bed and the pool: the coast is southeast. |
| Inner paths | | ~0.05 wide | Stone or gravel, gentle curves: door → arch → clearing; town path → the ground patch; branches to the U's opening, the pool steps and the dune path. |
| Yard decoration spots (drawn by the game) | arch (0.50, 0.42), bird bath (0.52, 0.58), lantern (0.95, 0.32), fountain (0.10, 0.85) | small clear patches | Plain lawn. |
| Border | all four edges | | Trees, hedges and flower borders, except where the three paths leave. The bottom woods can be the front layer. |

### 3d. Rules for the painting (so the code can use it)

- **Nothing planted** in the ground patch, the U bed or the rings, and **nothing in the clearing**:
  the game draws crops, fruit trees and the Heartwood.
- **The pool is an axis-aligned rectangle** with its steps centred on the top edge. That keeps
  `inPool`, the ladder, the frogs' swim spots and the water effects unchanged. A curved pool would
  need a water mask and a rewrite of the step logic.
- **The same layout in every season**, to within a few pixels: plot spots are one table for all
  seasons (the walls may still differ by season). If a season drifts, the fallback is a per-season
  plot table with the same indices.
- **No market stall**: it moves to town (Old Pete's). The upper left is lawn and flower beds along the town path.
- No people, animals, text or watermark. (Perchance's corner star is cropped, or covered by the
  bottom-right woods.)

### 3e. The Heartwood on the map

- Pictures: `maps/garden/heartwood 1 seed.png` … `heartwood 6 ancient.png` (prompts in the list,
  updated Dec 17 to match the garden's angle). The art build cuts them from white (`remove_white`)
  and packs them into `assets/sprites/heartwood.webp`, with each stage's foot point and size in
  `js/data/`. Stage `i` = `heartwoodStage()` (0-5, `js/44-trees.js:178`) shows picture `i+1`.
- Drawn as an entity sorted by its foot, like a prop: she walks behind its crown and in front of its
  trunk, with the `propShade` edge where it covers her. Its solid foot is an ellipse per stage (small
  mound → wide root plate) in the garden's `solid` hook, always leaving the clearing's ring of path
  open.
- At night: a `lightsHere('garden')` entry per stage, a pale cyan glow (`#8affd8`, as on the
  Heartwood page) growing with the stage, plus a few motes in the scene's glow list.
- Growing a stage: when `heartwoodStage()` rises, the next time she's in the garden there's a short
  fade from the old picture to the new one, a chime and a line in the talk box. The last stage shown
  is saved (`G.hw.shown`) so the moment plays once.
- Later, optional: winter versions (snow on the crown), or the crown tinted by season.

---

## 4. Work and risks

### Estimate

Counted in working sessions of mine (one long session each), plus your own art time.

| Phase | Mine | Yours |
|---|---|---|
| 0 Safety net | ⅓ | none (I make the test saves in `?alltest`) |
| 1 Layout table | ½ | none |
| 2 Shared plumbing on the old art (game + build + prop editor) | 1-1½ | a quick walk-around test |
| 3 One update and draw loop | 1-1½ | play-test swimming, frogs, pests, Ivy, Tex |
| 4 New painting: trace, cut, measure, wire in; 25 plots, the U bed's walls and reach, the new upgrades | 1½-2 | the paintings, prop editor touch-ups |
| 5 Heartwood on the map | 1 | the six stage pictures |
| 6 Cleanup, docs, the withered garden | ½ | the withered painting |
| **Total** | **about 6-7** | |

The art and phases 1-3 can run side by side: 1-3 need no new art, and phase 4 starts once the spring
painting is in (the other seasons can follow).

### Risks, and what to do about each

| Risk | Likelihood / harm | Mitigation |
|---|---|---|
| **Perchance won't keep one layout across four seasons.** The current four already differ a little (each has its own walls). | High / high: plot spots are shared by all seasons | Use spring as the reference image if your method allows. Otherwise recolour spring by hand, or fall back to a per-season plot table (same indices). I check each painting against spring in an overlay before tracing. |
| The U bed comes out wrong (closed, too narrow to walk in, or channel off-centre) | Medium / medium | The channel needs to be about her width plus a little (≥ ~0.05 of the painting). If it's close, the walls can widen it a few px; if not, regenerate. |
| Memory on phones with 3072 paintings | Low-medium / medium | Preload the next season only near the season's end; 2592 fallback copy for small screens. |
| Old saves: crops in the wrong kind of plot, or her standing in a wall | Low with the index rule / high if broken | Plot kinds fixed by index; `gv` version and moving her on load; test the phase-0 save codes on every phase. |
| Regressions merging the two draw loops (draw order of glow, ripples, reflection, the pool's waterline; Kaitlyn's swim and changing frames) | Medium / medium | Phase 1 screenshots as the reference; merge one entity at a time; keep the garden's hooks thin. |
| The walls feel different (no `COL_SLACK`; a strict 4 px grid) | Medium / low | Trace with your rules (clean paths, gentle corners); walk it with the prop editor's Kaitlyn before handing over. |
| Loading: the spring painting is a boot asset now; as a place painting the first garden view waits on it | Low / low | `areaReady` already shows "Loading..."; preload today's season from the title (you prefer a longer load to pop-in). |
| Prop editor and `map_edit.py` have garden special cases that must change in step with the game | Medium / medium | Change them in phase 2's commit; test opening, saving and the ways layer on the garden. |
| The Heartwood at Ancient covers too much or blocks a path | Medium / medium | The empty clearing with low hedges behind; check all six stages' feet and crowns on the spring painting first. |
| Other sessions editing the same files | Medium / medium | Today another session has uncommitted changes in `js/17-places.js`, `js/10-menu-pause.js`, `js/44-trees.js` and others. Phase 1 mostly touches `js/02-world.js` and `js/06-overworld.js`; phase 2 waits until `js/17-places.js` is committed. One commit per phase. |
| Nowhere to buy seeds or yard upgrades, or sell crops, once the garden's stall is gone | Medium / high | The garden keeps its stall through phases 1-3; phase 4 removes it only once Old Pete's town stall opens `openShop` (or, until then, a temporary way in from the pause menu). |
| Story scenes and test helpers with hard-coded garden spots (`ivyTest`, `tituTest`, `texTest`, `tinyTest`, Lore > Memories replays) | Medium / low | All are in the audit. After phase 4, run each test helper once. |
| The house door's arrival, and the house's way out, depend on the zone patch | Low / medium | The patch is generic (`zoneArrival('garden','house')`); test going in and out by day and at night. |
| Wide screen and zoom | Low / low | On a 16:9 TV the 864 garden is shown at ≥ ~123% (`zoomLow`); check Landscape and Auto at every zoom. |

### Decided (Dec 17)

1. Garden **864 × 864 garden px**, painting **3072 × 3072** WebP (3a).
2. **No market stall in the garden.** Its Seeds, Yard and Sell tabs move to Old Pete's stall at the southwest end of town, added later in the main session; the rebuild keeps the shop's code and items as they are.
3. Plots: **12 ground, 9 raised in a U, 4 trees**, indices as in 3b; new upgrades `bed7` and
   `rings2`, and `bed6` becomes +5.
4. All prompts are in `tools/perchance-prompts.md` before phase 1 starts; you paint while I rebuild.

Still open, and small: the two new upgrades' prices.
