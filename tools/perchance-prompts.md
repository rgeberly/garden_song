# Art still to make

Only what's still to do. Finished prompts are kept for the record in `tools/art-done.md`.

Most art is made in AutoSprite (see the notes under each list); Perchance's generator
(https://perchance.org/neonewgenerator) works too. Save each image under the name shown, inside the
art folder (`kaitlyns-garden-song-art`), and I'll run the builds and wire them in. JPEG is fine too:
`Badger.jpeg` works just like `Badger.png`.

## The garden, repainted (for the Heartwood): "painted anime style", Shape **Square**

The garden is being rebuilt to work like the other maps, with room for the Heartwood to grow (the plan:
`drafts/garden-rebuild-plan.md`). The same top-down three-quarter view as the town and the graveyard.

- **The same layout in all four seasons**, to within a few pixels: the plots are one table for every season. Start with
  spring and use it as the reference for the others if your method allows. I'll check each one against spring.
- **Upscale each to 3072 x 3072** (the 1024 render, 3x). The game keeps them at that size.
- Keep the beds, the stone rings and the round clearing **empty**: the game draws the crops, the fruit trees and the
  Heartwood. The pool must be a plain **rectangle** with straight edges and its steps in the middle of its top edge. No
  market stall: it's moving to town.
- New names, so the old paintings (`maps/garden/spring.jpg` and the rest) stay until the switch. Save them in `maps/garden/`.

Where everything goes (fractions of the picture across and down):
- **Heartwood clearing**: top middle (0.50, 0.18), about a fifth of the width, with only low hedges and lawn behind it.
- **Four stone rings**: an arc in front of the clearing.
- **Tilled soil patch**: left (x 0.06-0.40, y 0.45-0.70), for 12 plots.
- **U-shaped raised bed**: right (x 0.62-0.86, y 0.44-0.71), open at the bottom, with a grass channel she can walk
  down, for 9 plots.
- **Cottage**: top right, door facing down at (0.84, 0.25).
- **Pool**: low across the middle (x 0.22-0.78, y 0.77-0.92).
- **Paths out**: to town at the left edge near the top, to the mountain at the top edge left of the clearing, and to
  the dune trail at the right edge between the raised bed and the pool.

| Save as | Description |
|---|---|
| `maps/garden/garden_spring.png` | painted anime style video game map, top-down three-quarter view of a cozy cottage garden enclosed by trees and flowering hedges, a small wooden cottage with a shingled roof in the top right corner, its front door and a little porch with steps facing down, an empty round clearing of short soft grass ringed with small pale stones at the top middle with only low hedges behind it, four empty round stone rings of bare soil in a gentle arc in front of the clearing, a stone path with flower beds along it leaving the garden at the left edge near the top, a dirt trail leaving through the trees at the top edge left of the clearing, a large rectangular patch of bare dark tilled soil on the left side, a U-shaped raised garden bed edged with stone on the right side, open at the bottom, with a narrow grass path down its middle and bare soil in it, a sandy path leaving at the right edge below the raised bed, a long rectangular swimming pool with straight edges, a pale stone rim and steps in the middle of its top edge near the bottom, open green lawn between everything, gentle curving stone paths joining the cottage door, the clearing, the beds and the pool, cherry blossoms, tulips and daffodils in the borders, soft spring afternoon light from the upper right, nothing planted in the beds or rings, no people, no animals, no text |
| `maps/garden/garden_summer.png` | the same cottage garden in summer, exactly the same layout: the cottage in the top right, the empty round stone-ringed clearing at the top middle with low hedges behind it, the four empty stone rings in an arc in front of it, the bare tilled soil patch on the left, the empty U-shaped stone raised bed on the right open at the bottom, the rectangular swimming pool with steps near the bottom, the paths leaving at the left edge near the top, the top edge and the right edge, lush deep green lawn and trees, roses, sunflowers and lavender in the borders, bright warm sunlight from the upper right, nothing planted in the beds or rings, no people, no animals, no text |
| `maps/garden/garden_fall.png` | the same cottage garden in autumn, exactly the same layout: the cottage in the top right with warm light in its windows and pumpkins on its porch steps, the empty round stone-ringed clearing at the top middle with low hedges behind it, the four empty stone rings in an arc in front of it, the bare tilled soil patch on the left, the empty U-shaped stone raised bed on the right open at the bottom, the rectangular swimming pool with steps near the bottom, the paths leaving at the left edge near the top, the top edge and the right edge, orange, red and gold trees, fallen leaves on the lawn and paths, chrysanthemums in the borders, golden late afternoon light from the upper right, nothing planted in the beds or rings, no people, no animals, no text |
| `maps/garden/garden_winter.png` | the same cottage garden in winter, exactly the same layout: the cottage in the top right with snow on its roof and warm light in its windows, the round stone-ringed clearing at the top middle under smooth snow with low hedges behind it, the four empty stone rings in an arc in front of it, the tilled soil patch on the left and the U-shaped stone raised bed on the right dusted with snow, the rectangular swimming pool near the bottom frozen over with pale blue ice, the paths trodden through the snow leaving at the left edge near the top, the top edge and the right edge, snow on the evergreens and bare branches, holly with red berries, a pale cold light from the upper right, nothing planted in the beds or rings, no people, no animals, no text |
| `maps/garden/garden_withered.png` | the same cottage garden long neglected, exactly the same layout as the spring garden: the cottage in the top right with dusty windows and a sagging porch, the round stone-ringed clearing at the top middle bare and dry, the four stone rings empty and overgrown, the tilled patch on the left and the U-shaped raised bed on the right cracked and full of dead weeds, the rectangular swimming pool near the bottom drained and stained, dead leaves in it, overgrown paths, brown patchy lawn, bare and drooping trees, a grey overcast light, no people, no animals, no text |

I'll make the ways-out picture, the walls, the front layer and the props from them (touch-ups in the prop editor).

**The Heartwood in the garden**: it stands in the clearing and grows through six stages as the Heartwood's roots are grown
(`heartwoodStage`). The game cuts each one out and sizes it, so what matters is: the same angle and light
as the garden (from above at three-quarters, lit from the upper right), the whole tree in frame with white space all
round, and the foot of its trunk near the bottom middle. Perchance's Shape for each is given.

| Save as | Shape | Description |
|---|---|---|
| `maps/garden/heartwood 1 seed.png` | **Square** | a single glowing seed half-buried in a small round mound of dark soil, a faint ring of pale cyan light on the soil around it, seen from above at a three-quarter angle like a top-down video game map, lit from the upper right, painted anime style, small in the middle of the frame, on a plain white background, no text |
| `maps/garden/heartwood 2 sprout.png` | **Square** | a tiny luminous sprout with two leaves growing from a small round mound of dark soil, a faint pale cyan glow, seen from above at a three-quarter angle like a top-down video game map, lit from the upper right, painted anime style, small in the middle of the frame, on a plain white background, no text |
| `maps/garden/heartwood 3 sapling.png` | **Square** | a slender young sapling with silvery bark and a few softly glowing leaves, faint motes of light around it, seen from above at a three-quarter angle like a top-down video game map, lit from the upper right, painted anime style, the whole sapling in frame with its foot near the bottom middle, on a plain white background, no text |
| `maps/garden/heartwood 4 young.png` | **Portrait** | a young mystical tree with a silvery trunk and a small round crown of leaves edged with soft light, glowing roots showing at its foot, seen from above at a three-quarter angle like a top-down video game map, lit from the upper right, painted anime style, the whole tree in frame with white space all round and its foot near the bottom middle, on a plain white background, no text |
| `maps/garden/heartwood 5 great.png` | **Portrait** | a great mystical tree with a broad silvery trunk and a wide crown of leaves glowing faintly at their edges, luminous roots spreading over a little grass at its foot, motes of light drifting, seen from above at a three-quarter angle like a top-down video game map, lit from the upper right, painted anime style, the whole tree in frame with white space all round and its foot near the bottom middle, on a plain white background, no text |
| `maps/garden/heartwood 6 ancient.png` | **Portrait** | a colossal ancient mystical tree, a massive silvery trunk with glowing veins of pale cyan light, an enormous spreading crown, great luminous roots spreading wide at its foot, motes of light and a soft aura around it, seen from above at a three-quarter angle like a top-down video game map, lit from the upper right, painted anime style, the whole tree in frame with white space all round and its foot near the bottom middle, on a plain white background, no text |

**Icons for the two new garden upgrades** (AutoSprite or Perchance, like the shop pictures):

| Save as | Description |
|---|---|
| `shop items/Till the Far Rows.png` | a garden pitchfork stuck upright in a mound of fresh dark tilled soil, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Two More Rings.png` | a ring of round grey garden stones around a small mound of soil with a tiny fruit tree sapling, high quality pixel art, thin black outline, isolated on pure white background, centered |

## Panama, the traveling merchant

Like the other villagers, in Kaitlyn's style (clean cel shading, dark outline, on grey), then walk and idle
sheets in AutoSprite. Saved as `people/Panama/`.

| Save as | Description |
|---|---|
| `people/Panama/panama.png` | a cheerful traveling merchant, standing, full body, a straw panama hat, a colourful striped poncho, big dark sunglasses, a big smile under a dark mustache, sandals, clean cel shading, thin dark outline, on a plain grey background |
| `shop items/Panama Icon.png` | his calendar icon: a little pineapple wearing a tiny straw panama hat, high quality pixel art, thin black outline, isolated on pure white background, centered |

A curious sea turtle to swim near her in the water (the frogs' role at the pool) is a creature sheet like
the bluebird's (`creatures/Sea Turtle-spritesheet.png`); Panama's cart can be painted on the map.

## The Deep Forest's battle backdrops: "Painted Anime", Shape **Portrait**

Like the garden's and the mountain's: the flat ground the fight stands on fills the lower half, the
scenery behind it the upper half. Save as `backdrops/forest_<season>`. Spring's is done (`backdrops/forest_spring.png`):
these three are left, and until they exist forest fights in those seasons use it.

| Save as | Description |
|---|---|
| `backdrops/forest_summer.png` | the same forest clearing in summer, lush green moss and grass on the lower half, dense ferns, thick trunks and a deep green canopy with dappled light, no people, no animals, no text |
| `backdrops/forest_fall.png` | the same forest clearing in autumn, fallen orange and gold leaves over the ground on the lower half, orange, red and gold oaks among dark pines, red-capped mushrooms by the roots, no people, no animals, no text |
| `backdrops/forest_winter.png` | the same forest clearing in winter, smooth deep snow on the lower half, snow-laden pines and bare oaks, a pale cold light with a little falling snow, no people, no animals, no text |

## Optional: the Deep Forest in other seasons

The spring painting (`maps/forest_spring.png`) is used all year until these exist. Each one needs its
own walls and front layer too (I can trace them like spring's).

| Save as | Description |
|---|---|
| `maps/forest_summer.png` | the same forest clearing as the spring map, in summer, lush dark green canopy, dense ferns and moss, dappled sunlight on the trails |
| `maps/forest_fall.png` | the same forest clearing in autumn, the oaks turned orange, red and gold among the dark pines, fallen leaves on the trails, red-capped mushrooms |
| `maps/forest_winter.png` | the same forest clearing in winter, deep snow on the ground and branches, the trails trodden through the snow, a pale cold light |

## Optional: the church square in other seasons, "painted anime style", Shape **Square**

The church square (`maps/church square/church square (spring).png`), the church and the clinic inside are done; the
square is used all year. These would match it, the same view and layout (start from the spring painting if Perchance
lets you), and I'd wire them in by season.

| Save as | Description |
|---|---|
| `maps/church square/church square (summer).png` | the same place in summer, lush green hedges and roses on the church walls, bright light, no people, no animals, no text |
| `maps/church square/church square (fall).png` | the same place in autumn, orange and red leaves on the trees and the cobbles, pumpkins on the church steps, golden light, no people, no animals, no text |
| `maps/church square/church square (winter).png` | the same place in winter, snow on the roofs and the square, a wreath on the church door, warm light in the windows, no people, no animals, no text |

## A fight in the water: "Painted Anime", Shape **Portrait**

For fights that start in the sea: Chumgrinder above all, and the jellyfish while Kaitlyn's swimming. The party stands on the
dock, at the left; the pests are in the water, at the right. So, unlike the other backdrops, the lower half is split: planks on the
left half, open water on the right half, and the dock's edge between them running from the bottom middle up to
about the middle of the picture. The sea and sky fill the upper half. Keep both halves clear, as the fighters stand there.

| Save as | Description |
|---|---|
| `backdrops/sea_summer.png` | painted anime style game battle background, the end of a wide weathered wooden dock over the gulf seen from slightly above, flat empty dock planks filling the lower left half, open deep blue-green water with gentle waves filling the lower right half, the edge of the dock running up the middle with a few mooring posts, sunlit sea to the horizon and a bright summer sky with big white clouds in the upper half, no people, no animals, no boats, no text |
| `backdrops/sea_night.png` (optional) | the same dock and water at night, moonlight on dark waves, stars, a lantern glowing on a dock post |

Once it's made I'll set the game to use it: which fights get it, the pests' places on the water, and ripples under them in place of
shadows on the sand.

## The spooky graveyard (after an event, to be decided): backdrop and pests

Its map is done (`maps/graveyard/graveyard_spooky.png`). This is where the higher-level graveyard pests live.

Battle backdrops, "Painted Anime", Shape **Portrait**:

| Save as | Description |
|---|---|
| `backdrops/graveyard_spooky.png` | painted anime style game battle background, a clearing in a dark spooky woodland graveyard at night, flat open dead grass and low purple mist filling the lower half, behind it cracked tilted headstones, a bare twisted willow and dead trees, eerie green light, a sickly moon, no people, no animals, no text |

Pests, AutoSprite, the same way as the forest's: a base image, then walk, stance and attack. Prompt: "high
quality pixel art, a <description>, facing toward the left side of the screen. RPG enemy sprite, thin black
outline, plain empty background, no shadow". They should look troublesome, not friendly.

| Save as | Description |
|---|---|
| `enemies/gnome/` | a zombie garden gnome, cracked and mossy, glowing green eyes, a chipped pointy red hat |
| `enemies/bats/` | a small swarm of three bats flapping together |
| `enemies/mole/` | a grumpy mole with huge digging claws, a little miner's lamp on its head |
| `enemies/wisp/` | a will-o'-the-wisp, a floating flame of pale blue-green light with a sly face |
| `enemies/scarecrow/` | a possessed scarecrow in a tattered coat and straw hat, a stitched sack face with glowing eyes |
| `enemies/pumpkin/` | the boss: a huge rotting prize pumpkin turned jack-o'-lantern, a blue ribbon still pinned on, vines for arms, a mean carved grin |

## The villagers walking: AutoSprite

Lil, Chason, Cap'n, Doc, Phil, Scooter and Sister Colette are done (redrawn or made in Kaitlyn's style). Rosa
and Old Pete are still the old flat figures, with replacements planned: a standing picture, a walk and an
idle loop each (and Panama, above).

| Who | Reference |
|---|---|
| Rosa's replacement (the music shop) | `people/rosa.jpeg`, or your own design |
| Old Pete's replacement | `people/old pete.jpeg`, or your own design |

## Your call: things drawn on the painted maps

These are pictures too, but they stand on the painted garden and in the house, where "painted" is the
style. Pixel art with an outline may stand out there, so they're left as they are until you decide:
- Yard decorations: `shop items/Frog Fountain.png`, `Stone Lantern.png`, `Flower Arch.png`, `Bird Bath.png`
  (each is both the shop picture and what stands in the garden).
- The music stand in the house: `shop items/music stand.jpeg`.
- The plants growing in the beds: `crops/Sprout`, `Baby <crop>`, `Mature <crop>` and `Damaged plant`
  (31 pictures).

## The Skill Trees and the Heartwood (Dec 17): "Painted Anime"

Done Dec 17 and in the game (`python tools/build_menus.py`; the nodes are traced onto them in `TREE_ART`, js/44-trees.js, so a repaint needs them traced again). Paintings make them truly beautiful: an ethereal, mystical night
(think of the Mana Tree), with the game's glowing nodes, light and leaves laid over them. Leave the trees
bare of glowing dots and text: the game puts those on. The game will need the paintings' trees roughly where
its own are (trunk in the middle, crown in the upper part, roots in the lower part); I'll line the nodes up
with whatever comes back.

| Save as | Shape | Description |
|---|---|---|
| `menus/heartwood.png` | **Landscape** | an ancient colossal mystical tree at night seen from the front, a thick silvery trunk with faint glowing veins of pale cyan light, a wide spreading crown of many long arching branches fanning out to both sides, great roots spreading through dark earth in the lower third with a soft glow where they meet the ground, a deep starry indigo sky with a faint green and violet aurora, drifting motes of light, ethereal and serene, painted anime style, no leaves glowing, no people, no animals, no text |
| `menus/heartwood portrait.png` | **Portrait** | the same ancient mystical tree at night in a tall frame, the crown of arching branches in the upper half, the trunk in the middle, the glowing roots spreading through dark earth in the lower third, a deep starry indigo sky with a faint aurora, drifting motes of light, painted anime style, no people, no text |
| `menus/skill tree.png` | **Square** | a young mystical tree at night on a small grassy hill, a slender trunk dividing into three graceful main branches (one to the left, one straight up, one to the right), three slender roots reaching down through dark earth below the hill, faint glowing veins of soft light in the bark, a deep starry indigo sky, drifting motes of light, ethereal and calm, painted anime style, bare branches, no people, no text |

The Heartwood that grows in the garden itself is under "The garden, repainted", at the top.

**Icons** (AutoSprite or Perchance, like the shop pictures: high quality pixel art, thin black outline,
isolated on pure white background, centered):

| Save as | Description |
|---|---|
| `shop items/Sprout.png` | a tiny green seedling with two round leaves sprouting from a pinch of soil |
| `shop items/Starloam.png` | a small handful of dark violet soil sparkling with tiny golden stars |

## Optional: more

- More garden wildlife (`creatures/<Name>-spritesheet.png`, like the bluebird, monarch, bumblebee and
  hummingbird: frames in a grid of 256 px cells, facing right): a dragonfly or a ladybug would join in on their own.

## The Bestiary's scarecrow (Dec 17)

The Bestiary puts up a scarecrow for a pest's moves to hit (drawn in code for now: `drawCrow` in js/10-menu-pause.js).
A painted one would match the pests. Save it on white; the game would cut it out like the pests' still pictures.

| Save as | Shape | Description |
|---|---|---|
| `menus/scarecrow.png` | **Portrait** | a friendly patchwork scarecrow standing on a wooden post, arms out on a crossbar, a faded red plaid shirt with straw poking from the cuffs and hem, a burlap sack head with stitched button eyes and a stitched smile, a floppy straw hat, a little straw at its feet, full body in frame, seen from the front at a slight angle, painted anime style, clean outline, plain white background, no text |

## The mountain, repainted (the Smoky Mountains): "painted anime style", Shape **Portrait** (3:4)

The plan is `drafts/world-expansion-draft.md`. The same top-down three-quarter view and painted style as the new garden.
Inspired by the Great Smoky Mountains of east Tennessee: blue-hazed ridges, rhododendron and mountain laurel, old
hemlocks and tulip poplars, mossy boulders, a rocky creek, a weathered log cabin, split-rail fences, a grassy bald on top.

- **The same layout in all four seasons**, to within a few pixels. Start with spring and use it as the reference.
- **Upscale each to 2304 x 3072** (a 768 x 1024 render, 3x).
- Keep the trail and the open meadows **clear of rocks and trees** where she walks; no people or animals.
- New names (the old paintings stay until the switch). Save them in `maps/mountain/`.

Where everything goes (fractions of the picture across and down; these match the game's ways in and out and its spots):
- **The way in from the garden**: a dirt trail entering at the **bottom edge**, x 0.30-0.48.
- **The main trail**: switchbacks up the middle, through about (0.37, 0.83), (0.33, 0.62), (0.31, 0.41) and (0.35, 0.21),
  to the summit.
- **The summit**: a grassy bald with wildflowers at the top, around (0.44, 0.07), looking out over blue ridges.
- **The way to the Deep Forest**: a side path branching **left** off the trail about two-fifths of the way up, ending at
  a dark gap between big old trees at (0.27, 0.36).
- **A huge pine** beside the trail near the bottom, its foot at (0.42, 0.87), with a little open ground at its foot
  (Tiny One's egg is found there).
- **The creek**: on the right, tumbling down from the top right in small cascades over mossy boulders, to a calm pool
  at (0.83, 0.73).
- **A log cabin** with a split-rail fence and a stone chimney, off the trail on the right, around (0.66, 0.50), its
  door facing down (for a mountain neighbour later).
- **Open meadows** here and there beside the trail (things to gather are put on them).

| Save as | Description |
|---|---|
| `maps/mountain/mountain2_spring.png` | painted anime style video game map, top-down three-quarter view of a Great Smoky Mountains hillside in spring, a winding dirt trail entering at the bottom edge left of center and switchbacking up the middle of the picture to a grassy wildflower bald at the top center, a side path branching left two-fifths of the way up into a dark gap between huge old hemlock trees, one very large pine tree beside the trail near the bottom with open ground at its foot, a rocky creek tumbling down the right side in small cascades over mossy boulders into a calm clear pool on the lower right, a weathered log cabin with a stone chimney and a split-rail fence off the trail on the right with its door facing down, pink and white rhododendron and mountain laurel in bloom, white dogwoods, tulip poplars and hemlocks, layers of blue hazy ridges in the distance at the top, soft morning light, lush and peaceful, no people, no animals, no text |
| `maps/mountain/mountain2_summer.png` | the same Smoky Mountains hillside in summer, exactly the same layout: the dirt trail entering at the bottom edge left of center and switchbacking up the middle to the grassy bald at the top center, the side path branching left two-fifths of the way up into the dark gap between huge old hemlocks, the very large pine beside the trail near the bottom, the rocky creek and cascades down the right side into the calm pool on the lower right, the log cabin with its split-rail fence on the right, deep green forest, ferns and moss, black-eyed susans in the meadows, a soft blue summer haze over the ridges, warm light, no people, no animals, no text |
| `maps/mountain/mountain2_fall.png` | the same Smoky Mountains hillside in autumn, exactly the same layout: the dirt trail entering at the bottom edge left of center and switchbacking up the middle to the grassy bald at the top center, the side path branching left two-fifths of the way up into the dark gap between huge old hemlocks, the very large pine beside the trail near the bottom, the rocky creek and cascades down the right side into the calm pool on the lower right, the log cabin with smoke from its chimney and pumpkins by its fence on the right, blazing orange, scarlet and gold maples, sugar maples and hickories among dark green hemlocks, fallen leaves on the trail, golden afternoon light, blue ridges in the distance, no people, no animals, no text |
| `maps/mountain/mountain2_winter.png` | the same Smoky Mountains hillside in winter, exactly the same layout: the trail entering at the bottom edge left of center and switchbacking up the middle to the snowy bald at the top center, the side path branching left two-fifths of the way up into the dark gap between huge snow-laden hemlocks, the very large pine beside the trail near the bottom, the creek on the right edged with ice and icicles on its cascades, the calm pool on the lower right partly frozen, the log cabin with snow on its roof and warm light in its window on the right, frost on the rhododendron leaves, pale blue misty ridges, a soft snowy light, no people, no animals, no text |

## The village, repainted: "painted anime style", Shape **Square**

Last in line (see the draft): the townsfolk's routes, spots and doors are tied to the town's layout, so the new
painting keeps it exactly. The same view and painted style as the garden. **Upscale each to 3072 x 3072.** Save them in
`maps/town/` as `town2_<season>.png`. Keep the plaza and the street between the buildings **open** (the request board,
the festival booth and the townsfolk are drawn by the game), and no people.

Where everything goes (fractions across and down; these are where the game's doors, paths and spots are now):
- **The plaza**: a round cobbled plaza centred at (0.50, 0.52), about 0.42 of the picture wide, a stone fountain in its
  middle; clear cobbles left of the fountain at (0.42, 0.49) and right of it at (0.65, 0.46), and in front of it at
  (0.50, 0.63).
- **The café (Big Bro's Bistro)**: top left, its door facing down at (0.22, 0.31), a little terrace with tables in front.
- **The music shop (Rosa's)**: its door facing down at (0.36, 0.28), a violin or a treble clef on its sign.
- **The tavern (the Tipsy Toad)**: top, a little right of the middle, its door facing down at (0.58, 0.15), a toad on
  its sign; a **narrow alley** on its left side running up and out of the picture, from about (0.55, 0.20) to (0.42, 0.08).
- **The fishing shop (the Chumgrinder)**: its door facing down at (0.73, 0.32), nets, buoys and a fish on its sign.
- **A market stall** with a striped awning on the right at (0.85, 0.45), and a narrow path round behind the buildings
  to its right ending at (0.93, 0.35).
- **The way to the church square**: a path leaving at the **left edge** at (0, 0.31).
- **The road to the garden**: leaving at the **bottom edge** on the right, x 0.86-0.95.
- **Open ground** at the bottom left around (0.10, 0.76), and other houses anywhere else (no doors needed).

| Save as | Description |
|---|---|
| `maps/town/town2_spring.png` | painted anime style video game map, top-down three-quarter view of a cozy small village square in spring, a round cobbled plaza with a stone fountain in the middle of the picture, a café with a striped awning and a little terrace in the top left with its door facing down, a music shop with a treble clef sign beside it with its door facing down, a timber tavern with a toad on its sign at the top a little right of center with its door facing down and a narrow alley running up beside its left wall, a fishing shop with nets and buoys and a fish sign on the right with its door facing down, a market stall with a striped awning on the right with a narrow path behind the buildings beside it, a path leaving at the left edge near the top, a road leaving at the bottom edge on the right, flower boxes, cherry trees in blossom, lanterns on posts, warm cozy colors, no people, no animals, no text |
| `maps/town/town2_summer.png` | the same village square in summer, exactly the same layout: the round cobbled plaza and fountain in the middle, the café with its terrace in the top left, the music shop beside it, the tavern with the toad sign at the top a little right of center with the narrow alley up its left side, the fishing shop on the right, the market stall with its striped awning on the right and the path behind it, the path at the left edge near the top and the road at the bottom edge on the right, full green trees, hanging flower baskets, bright warm sunlight, no people, no animals, no text |
| `maps/town/town2_fall.png` | the same village square in autumn, exactly the same layout: the round cobbled plaza and fountain in the middle, the café with its terrace in the top left, the music shop beside it, the tavern with the toad sign at the top a little right of center with the narrow alley up its left side, the fishing shop on the right, the market stall with its striped awning on the right and the path behind it, the path at the left edge near the top and the road at the bottom edge on the right, orange and red trees, fallen leaves on the cobbles, pumpkins and hay bales by the stall, warm light in the windows, golden afternoon light, no people, no animals, no text |
| `maps/town/town2_winter.png` | the same village square in winter, exactly the same layout: the round cobbled plaza with the fountain frozen in the middle, the café with its terrace in the top left, the music shop beside it, the tavern with the toad sign at the top a little right of center with the narrow alley up its left side, the fishing shop on the right, the market stall with its striped awning on the right and the path behind it, the path at the left edge near the top and the road at the bottom edge on the right, snow on the roofs and cobbles, wreaths and string lights, warm light in every window, no people, no animals, no text |

## New places (the world expansion draft): "painted anime style"

Saved in a folder of their own under `maps/`, as the graveyard's are. The same view as the garden. One painting each for
now (all year), as the forests have.

**The Back Lane** (Shape **Landscape**, upscale 3x): the graveyard comes in at the **left edge** around (0, 0.55); the
lane runs right, and leaves at the **right edge** around (1, 0.45) into the village's tavern alley. Keep a clear walkway
along the whole lane.

| Save as | Description |
|---|---|
| `maps/back lane/back lane.png` | painted anime style video game map, top-down three-quarter view of a narrow overgrown lane behind a row of village shops, crooked wooden board fences, back doors with crates and barrels, an old stone well, washing lines, weeds through the cobbles, a few fish bones, cat-sized gaps in the fences, a dirt path entering at the left edge from an old graveyard wall and leaving at the right edge into an alley, soft late-afternoon light, cozy and a little mysterious, no people, no animals, no text |

**Bigfoot's Den** (Shape **Portrait**, upscale 3x): the way in at the **bottom edge** in the middle; a nest of pine
boughs at the top middle around (0.50, 0.15); a clear cave floor between.

| Save as | Description |
|---|---|
| `maps/bigfoot den/bigfoot den.png` | painted anime style video game map, top-down three-quarter view inside a large rocky cave, entered from an opening at the bottom edge in the middle, glowing blue and green mushrooms along the walls, a still dripping pool on one side, old bones and a scattering of pine cones, a huge messy nest of pine boughs at the top middle, crude cave paintings on the walls of a tall hairy figure drawn blurry on purpose, soft cool glow and deep shadows, an open sandy cave floor in the middle, no people, no animals, no text |

**The swamp** (Shape **Landscape**, upscale 3x): the dune trail comes in at the **left edge** around (0, 0.40); the way
to the beach leaves at the **bottom edge** on the right, x 0.80-0.92; a fish camp shack on stilts with a little dock
around (0.62, 0.30), its door facing down. A plank boardwalk winds between them over the water.

| Save as | Description |
|---|---|
| `maps/swamp/swamp.png` | painted anime style video game map, top-down three-quarter view of a southern cypress swamp, tall bald cypress trees with knees and hanging Spanish moss, dark still water with lily pads and duckweed, a winding plank boardwalk entering at the left edge and leaving at the bottom edge on the right, an old fish camp shack on stilts with a tin roof and a little dock with an airboat tied up near the top right with its door facing down, cattails and saw palmetto on the muddy banks, warm humid golden light through the moss, no people, no animals, no text |

**The wild cove and its sea cave** (Dec 18; Shape **Landscape**, upscale 3x to 4032 x 2268): east of Cypress Slough. She comes in from
the slough at the top left, follows a trail to the middle, where it forks: right to the sea cave, or down and round to
the southwest, back to the beach. The same view, scale and light (from the upper left) as the beach and the slough, so
the three feel like one coast. "Wild cove" is only a working name.

Where everything goes (fractions of the picture: across, down):
- **The way in from Cypress Slough**: the **left edge** near the top, (0, 0.14).
- **The trail**: one wide sandy dirt path, about 0.10 of the picture's height across, curving from (0, 0.14) through
  (0.25, 0.24) to the fork at (0.48, 0.52).
- **The fork to the cave**: a short branch from (0.48, 0.52) right and up to the cave's mouth.
- **The sea cave**: its mouth around (0.66, 0.40), facing down toward the viewer, a tall dark arch about 0.12 wide and
  0.20 high, with **dry sand leading right into its left side** (where she'll walk in) and seawater running in on its right.
- **The cliff**: a rugged stone wall from about (0.48, 0.28) to the right edge, its top covered in jungle.
- **The way to the beach**: from the fork the trail arcs down and left through (0.34, 0.72) and leaves at the **left
  edge** near the bottom, (0, 0.84).
- **The sea**: the bottom right, its shore curving from about (0.36, 1) up to the cave's right side.
- **Keep clear**: no tall plants right in front of the trail, the fork or the cave; both ways out reach the very edge.
- If it comes out wrong, the two things that matter most are the fork in the middle and both ways out on the left edge.

| Save as | Description |
|---|---|
| `maps/cove/cove.png` | painted anime style video game map, top-down three-quarter view of a wild unexplored tropical cove, dense untouched jungle of coconut palms, sea grapes, banana leaves and giant ferns hung with vines and bright hibiscus, a wide sandy dirt trail entering at the left edge near the top and curving to a fork in the center of the map, one short branch leading right to a sea cave, the other branch arcing down and to the left and leaving at the left edge near the bottom, a rugged grey stone cliff wall running from the center to the right edge with jungle spilling over its top and a thin waterfall, the dark arched mouth of the sea cave in the cliff just right of center facing the viewer, dry sand leading into the left side of the cave and clear turquoise seawater flowing in beside it, a curving shore of pale sand, tide pools and mossy boulders, bright turquoise sea filling the bottom right corner, driftwood and large seashells, open uncluttered trail with no plants growing in front of it, warm humid sunlight from the upper left with light mist in the trees, mysterious and adventurous, crisp dark outlines, no buildings, no bridges, no boats, no people, no animals, no text |

## Things for the world expansion

**Pests and bosses** (AutoSprite, the user's way: the stance first, its first frame pinned as the attack's first and
last; 256 px cells; facing left):
- **Kathmandu**: a tall lean cat-man, a werewolf of a feline sort, dark fur with faint jaguar rosettes, a ragged mane,
  glowing gold eyes, long claws, torn trousers, standing hunched and ready to pounce. Animations: stance, walk, attack
  (a pounce), attack2 (a claw rake).
- **Florida Man**: a sunburnt shirtless man in board shorts and flip-flops, sunglasses pushed up, a lawn chair under one
  arm and an energy drink in the other hand, a big grin. Animations: stance, walk, attack.
- **Alligator**: a big American alligator, low and long, mouth half open. Animations: stance, walk, attack (a lunge
  and snap).
- Smaller swamp pests to add: cottonmouth, mosquito swarm, armadillo, nutria. In the Back Lane: rat, possum. In the den:
  bat, cave cricket.

**Things drawn in the game** (Perchance, painted anime style, plain white background, cut out like the Heartwood):

| Save as | Shape | Description |
|---|---|---|
| `maps/brambles.png` | **Landscape** | a tangle of black thorny bramble vines grown across a path, glossy black stems with long sharp thorns and a faint violet glow along them, a few withered leaves, seen from above at a three-quarter angle, the whole tangle in frame, painted anime style, plain white background, no text |
| `maps/graveyard/veil lantern.png` | **Portrait** | an old black iron lantern hanging from a twisted iron post, unlit, its glass a little cloudy, ivy curling up the post, seen from above at a three-quarter angle, the whole thing in frame, painted anime style, plain white background, no text |
| `maps/graveyard/veil lantern lit.png` | **Portrait** | the same old black iron lantern on its twisted iron post, lit with a soft violet flame, a faint violet glow around it, ivy curling up the post, seen from above at a three-quarter angle, painted anime style, plain white background, no text |

**The Heartwood Seed** (an item, AutoSprite pixel art on white like the other items): a smooth seed the size of a
walnut, pale gold with a soft glow inside it, a faint leaf pattern on its shell.

## The church square, repainted to match the new town: "painted anime style", Shape **Square**

The user's ask (Dec 18): the square was painted to match the old town, so it's redone in the new town's look (warm
cottages, cobbles, timber framing, the same light and colours). Same view as the town and garden, a little perspective
like the town's (things toward the top a bit smaller). **Upscale to 3072 x 3072.** One painting for all year for now.
Save as `maps/church square/square2.png` (the old one stays until the switch). No people.

Where everything goes (fractions across and down; these match the game's ways out, doors and the townsfolk's routes):
- **The way to the village**: a cobbled lane leaving at the **bottom edge on the right**, x 0.68-0.84.
- **The church**: on the left, an old stone church with a bell tower, its arched doors facing down at about
  (0.25, 0.52), wide stone steps below them reaching down to (0.27, 0.60).
- **The clinic (Sunshine Radiology)**: on the right, a small tidy timber-framed building with a little sign, its door
  facing down at (0.75, 0.60), a short path from it to (0.70, 0.67).
- **The square**: open cobbles in the middle around (0.44, 0.70), joining the church steps, the clinic's path and the
  lane to the village; a bench and two iron lamp posts at its edges, around (0.36, 0.82) and (0.71, 0.67).
- **The way to the graveyard**: a narrow dirt path leaving at the **top edge** at x 0.29-0.38, into old trees.
- Hedges, flower beds and old trees round the rest; keep the cobbles and the paths **clear**.

| Save as | Description |
|---|---|
| `maps/church square/square2.png` | painted anime style video game map, top-down three-quarter view of a small cozy village church square, an old grey stone church with a bell tower and arched wooden doors on the left with wide stone steps leading down from its doors, a small tidy timber-framed clinic with a little hanging sign on the right with its door facing down, an open cobbled square in the lower middle with a wooden bench and two iron lamp posts, a cobbled lane leaving at the bottom edge on the right, a narrow dirt path leaving at the top edge left of center into a stand of old trees, trimmed hedges, flower beds and climbing roses, warm cottage colors matching a cozy european village, soft afternoon light, gentle perspective, no people, no animals, no text |

