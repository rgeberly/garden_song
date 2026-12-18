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

