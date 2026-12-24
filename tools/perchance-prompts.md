# Art still to make

Checked against the art folder on Dec 21, 2026 (evening): everything below is still missing. Finished prompts are kept for the record in
`tools/art-done.md`.

**First tries made in AutoSprite (Dec 21), to replace whenever you like:** the battle backgrounds, the wide title and fishing pictures,
Panama, Dracula, the Onighee, the ending's cavern, the garden decorations, the dungeon pests, the doll, her halves and the captain.

**Still wanted**, most needed first (each has its prompts below):
1. **The ending's people**: Sunshine (old, and at six), Din and Crystal. Nothing of theirs exists yet; the ending uses shapes of light.
2. **The story's dungeons**: all 20 maps and their six battle backgrounds (the well's three first). None made yet.
3. **The dungeons' people**: the doll's `split`, the captain's two faces, the deckhand and the ship's cook.
4. **Dracula as the boss**, and **the Heart Collector**.
5. **Dizzy** soaked (`Dizzy-wet`) and getting up (`Dizzy-get up`).
6. **Animations**: Tituba walking about the map, Scooter playing his dobro, Tiny One singing (no prompts written yet: see "Animations" below).
7. **Small things**: Panama's calendar icon. Optional: the painted notice board, Phil with empty hands, Chason mid-sentence, the "eureka" faces,
   another go at the Onighee's slam and the doll's halves' attacks (they run off the picture).
8. **Optional**: the Deep Forest's other seasons (map and fight backgrounds), Gerald's cabin inside, more garden wildlife.

**Where to save:** a painting that replaces one already in the game goes in a folder called `new paintings` in the art
folder, under the name shown. Nothing in the game reads that folder, so the old art stays safe until I make the switch
(a second painting in a map's own folder can confuse the build). Everything else goes straight to the name shown.

Most characters and items are made in AutoSprite (see the notes under each list). Perchance's generator
(https://perchance.org/neonewgenerator) does the paintings. JPEG is fine too: `Badger.jpeg` works just like `Badger.png`.

## The ending's people: AutoSprite

`?ending` plays a draft of it with shapes of light. All of these in the characters' style (clean cel shading, thin dark outline, on grey). I make them
glow in the game, so draw them plain.

| Save as | Description |
|---|---|
| `people/Sunshine/sunshine.png` | an old woman of about seventy-six, standing, full body, sturdy and warm, white hair in a loose bun with a pencil through it, a faded yellow cardigan over a flowered dress, gardening gloves in one pocket, muddy boots, a small round sun pendant, a wide smile with deep laugh lines. Then `portrait.png`, `portrait sad.png` (smiling through it), `portrait scolding.png` |
| `people/Sunshine/sunshine child.png` | the same person at six: the same grin with a front tooth missing, a yellow sundress, bare feet, scabbed knees |
| `people/Din/din.png` | a boy of seven from seventy years ago, skinny, dark hair that won't lie flat, short trousers with one brace, a striped shirt, one sock down. Then `portrait.png`, `portrait sorry.png` |
| `people/Crystal/crystal.png` | a girl of five from seventy years ago, his little sister, the same dark hair in two uneven bunches, a pale pinafore, round cheeks, chin up. Then `portrait.png`, `portrait sorry.png` |

Each child: idle and walk facing `right` and `left`, and a run facing `up`. Sunshine: idle and walk `right` and `left`.

**The Onighee**: a first try is made (Dec 21, `enemies/onighee/`); its prompts are in `tools/art-done.md`. Its `attack2` (a slam) could do with
another go from a smaller pose: its fingertips leave the picture.

## The story's dungeons: "painted anime style"

What each place is for, and how they join up: `drafts/dungeons-draft.md`. Twenty paintings. They can be made in any order within a dungeon, but **make the
first of each, look at it, and use it as the second picture for the others**, so they share their stone, light and colors. Upscale each 3x.

What the game needs in all of them:
- The same top-down three-quarter view as Bigfoot's Den, and Kaitlyn about a ninth of the picture's height.
- The ways in and out at the places given (fractions: across, down), reaching the very edge, with nothing tall in front of them.
- Open floor down the middle. Tall things against the walls or standing alone, so she can walk behind them.
- "no people, no animals, no text" at the end of every prompt.

**Down the well** (`maps/well/`)

| Save as | Shape | Ways | Description |
|---|---|---|---|
| `bottom.png` | Square | a rope at the top middle (0.50, 0.12); a low tunnel at the right edge (1, 0.60) | painted anime style video game map, top-down three-quarter view of the bottom of an old dry well widened into a small round cave, curved mossy stone rising to a pale disc of night sky at the top middle with a rope hanging down, broken planks of an old well lid, a rusted bucket, shallow puddles, wet clay walls with many small handprints at two heights, a low round tunnel dug in the right side, black thorny brambles with a faint violet glow growing in from its edges, cold blue moonlight from above and deep shadow, no people, no animals, no text |
| `crawl.png` | Landscape | the left edge (0, 0.60); the right edge (1, 0.55) | painted anime style video game map, top-down three-quarter view of one long low tunnel clawed by hand through wet clay under a village, running all the way from the left edge to the right edge, its floor wide enough to walk and gently winding, round small holes in the back wall and roof much too small for a grown person, through the first hole thick roots and the pulled-down stalk of a tomato plant, through the second thin stripes of warm yellow light between wooden floorboards above, through the third cold moonlight and a few old bricks, claw marks and small handprints at two heights along the walls, black thorny brambles with a faint violet glow curling out of the holes, scattered tomato seeds, deep shadow between the lights, cramped and eerie, no people, no animals, no text |
| `playroom.png` | Landscape | the left edge (0, 0.55); a hole too small to use at the far right (0.95, 0.40) | painted anime style video game map, top-down three-quarter view of a round clay den dug by hand under the ground and decorated by a child, walls studded with bottle caps, marbles and bits of colored glass, a flat stone for a table with half a broken tea set laid for three, a jar holding a dried tomato stalk, little nests of rags, a low tunnel at the left edge, a small dark hole high on the right tangled over with black thorny brambles with a faint violet glow, dim warm light from glowing fungus, eerie and sad and tidy, no people, no animals, no text |

**The Fermata** (`maps/ship/`)

| Save as | Shape | Ways | Description |
|---|---|---|---|
| `deck.png` | Landscape | a gangplank at the lower left (0, 0.85); a hatch in the middle (0.50, 0.55); steps up at the right (0.95, 0.45) | painted anime style video game map, top-down three-quarter view of the main deck of an old three-masted ghost ship at night in thick fog, worn silver-grey planks, torn pale sails and hanging ropes, coiled lines, barrels, a brass ship's bell on a post, an open hatch with a ladder in the middle, steps up to a raised deck at the right closed off with a rope, lanterns burning pale green, a gangplank at the lower left, still black water and fog all round, no people, no animals, no text |
| `gun deck.png` | Landscape | a ladder at the top middle (0.50, 0.15); a ladder down at the right (0.88, 0.60); a door at the left (0, 0.55) | painted anime style video game map, top-down three-quarter view of the low gun deck below an old ghost ship, heavy curved beams, two rows of old cannons at closed ports, rows of hammocks, a table with a card game left in the middle of a hand, a brass bell on a beam, swinging lanterns with pale green light, a ladder at the top middle, a hatch down at the right, a door at the left, no people, no animals, no text |
| `galley.png` | Square | a door at the right edge (1, 0.60) | painted anime style video game map, top-down three-quarter view of a cramped old ship's galley, a black iron stove with a huge empty pot, hanging pans and ladles, strings of dried herbs, sacks and barrels, a chopping block, one small handwritten card pinned up by the stove, a supper bell, warm lantern light with a green edge, a door at the right, no people, no animals, no text |
| `hold.png` | Landscape | a ladder at the top right (0.88, 0.15) | painted anime style video game map, top-down three-quarter view of the dark cargo hold of an old ghost ship, ribs of the hull curving up both sides, long wooden boxes of earth, some split and spilling, in the middle one long black coffin standing empty with its lid broken outward and scratches on the inside, crates and nets, ankle-deep water at one side, a cracked bell on its side, a ladder at the top right, one green lantern, no people, no animals, no text |
| `quarterdeck.png` | Landscape | steps at the left edge (0, 0.60) | painted anime style video game map, top-down three-quarter view of the raised quarterdeck of an old ghost ship at night, a great ship's wheel, a carved rail along the back, a table with an open log book and a candle, the mizzen mast, two tall stern lanterns burning pale green, wide open planks in the middle, steps at the left, fog and a faint far-off line of shore beyond the rail, no people, no animals, no text |

**The catacombs** (`maps/catacombs/`)

| Save as | Shape | Ways | Description |
|---|---|---|---|
| `stair.png` | Portrait | the top edge in the middle (0.50, 0); an arch at the bottom middle (0.50, 1) | painted anime style video game map, top-down three-quarter view of a long wide stone stair going down into ancient catacombs, worn steps with a landing half way, violet moonlight falling from an open grave at the top, names carved all over the walls, candles in niches dripping wax, an arch at the bottom, purple and candle-gold light, gothic, no people, no animals, no text |
| `gallery.png` | Landscape | the left edge (0, 0.60); an arch at the right edge (1, 0.50); an arch at the bottom middle (0.50, 1) | painted anime style video game map, top-down three-quarter view of a long vaulted stone gallery in old catacombs, walls of niches stacked with neat rows of skulls and bones, ribbed arches, a row of stone tombs down the middle with room to walk round them, iron candle stands, along the back wall one plain stretch of slightly paler stone blocks, cracked floor, candlelight and violet shadow, gothic, no people, no animals, no text |
| `chapel.png` | Square | a door at the left edge (0, 0.65); a low door at the upper right (0.88, 0.22) | painted anime style video game map, top-down three-quarter view of a small ruined underground chapel, broken wooden pews, a plain stone altar, behind it a tall stained glass window lit by moonlight showing a woman in a garden with a small snake at her feet, five tall iron candlesticks, fallen stones, cobwebs, violet and gold light, gothic, no people, no animals, no text |
| `library.png` | Landscape | an arch at the top middle (0.50, 0.12); the right edge (1, 0.60) | painted anime style video game map, top-down three-quarter view of a sunken old library in the catacombs, bookshelves to the ceiling with rolling ladders, heaps of fallen books, a long reading table with candles and one huge open book with pages cut out, a globe, a moth-eaten armchair, a spotless kitchen book alone on a shelf, warm candlelight and violet shadow, gothic, no people, no animals, no text |
| `hearts door.png` | Square | the left edge (0, 0.55); a stair up at the lower right (0.90, 0.85); the bottom middle (0.50, 1); the great door at the top middle (0.50, 0.20) | painted anime style video game map, top-down three-quarter view of a round stone hall where passages meet in old catacombs, at the top middle a huge closed black iron double door with five carved stone hearts set in a ring on it, two braziers with violet flame either side, a worn star pattern in the floor, a narrow stair going up at the lower right behind an iron gate, pillars with room to walk behind them, gothic, no people, no animals, no text |
| `banquet.png` | Landscape | the great door at the bottom middle (0.50, 1) | painted anime style video game map, top-down three-quarter view of a vast vampire's banquet hall deep under the ground, a very long table covered in cobwebs and dust but for two places laid clean at its near end, high-backed chairs, candelabra, tall red curtains, a cold fireplace, a large portrait turned to face the wall, a cracked mirror, a wide open marble floor before the table, red and candle-gold light, sad and grand, gothic, no people, no animals, no text |

**Under the Heartwood** (`maps/roots/`)

| Save as | Shape | Ways | Description |
|---|---|---|---|
| `fall.png` | Portrait | a rope ladder at the top middle (0.50, 0); the bottom edge in the middle (0.50, 1) | painted anime style video game map, top-down three-quarter view of a deep shaft of earth winding down between the roots of a giant magical tree, roots as thick as houses with faint green-gold veins, black thorny brambles pushing through them, ledges and earth paths zigzagging down between, a shaft of daylight and a rope ladder at the top, darkness below, drifting motes, no people, no animals, no text |
| `moss garden.png` | Square | the top middle (0.50, 0); the left edge (0, 0.60); the right edge (1, 0.60) | painted anime style video game map, top-down three-quarter view of a quiet cave under giant tree roots carpeted in deep soft glowing moss, a still clear pool with small white water flowers, hanging roots like curtains, pale mushrooms, one small tomato plant tied to a stick in a ring of pebbles, soft green-gold light, peaceful, no people, no animals, no text |
| `knots.png` | Landscape | the middle of all four edges | painted anime style video game map, top-down three-quarter view of an underground crossroads among enormous knotted tree roots, four earth paths meeting in the middle and leaving at the middle of every edge, each side looking almost the same, looping roots forming arches, black brambles, faint green-gold light, a little dizzying, no people, no animals, no text |
| `hands.png` | Landscape | the left edge (0, 0.55); the right edge (1, 0.55) | painted anime style video game map, top-down three-quarter view of a long low earth cavern where hundreds of pale thin roots hang from the ceiling and reach up out of the floor, shaped a little like hands, a bare winding path between them from the left edge to the right edge, dim violet-green light, eerie, no people, no animals, no text |
| `other side.png` | Square | the left edge (0, 0.60); an opening at the top right (0.85, 0.15) | painted anime style video game map, top-down three-quarter view of a small dug-out clay chamber underground, its walls scratched all over with tally marks in fives at two heights, two small round tunnel mouths too small for a grown person, one blocked by a boulder from the other side, a heap of old blankets, a row of tiny shoes' footprints in dried mud, cold blue light, sad, no people, no animals, no text |
| `nest.png` | Landscape | the left edge (0, 0.60) | painted anime style video game map, top-down three-quarter view of a wide cavern at the very heart of a giant tree's roots, the great taproot glowing green-gold at the back, in front of it a small careful garden, rows of tomato plants grown in the dark, tied to sticks, red fruit shining, a child's watering can, a faded yellow scarf on a root, half a tea set on a flat stone, a wide open earth floor before it, soft gold light, tender and strange, no people, no animals, no text |

**Battle backgrounds** for them (Shape **Landscape**, wide like the others: "painted anime style game battle background, ... seen at eye level, a flat open floor
filling the lower half"): `backdrops/well_spring.png` (the clay tunnels), `ship_spring.png` (the deck in fog), `catacombs_spring.png` (the bone gallery),
`banquet_spring.png` (Dracula's hall), `roots_spring.png` (roots and moss), `nest_spring.png` (the tomato rows and the glowing taproot).

## The story's other bosses and people: AutoSprite

**Made overnight, Dec 20-21:** the doll (`stance`, `attack`, `attack2`), both her halves (their attacks run off the picture: worth another try from a
smaller pose), the captain (`stance`, `attack`, `attack2`, `kneel`), and every dungeon pest (their prompts are in `tools/art-done.md`). Still to make: the doll's `split`, the captain's
two portraits, the deckhand and the ship's cook.

| Folder | Description | Moves |
|---|---|---|
| `enemies/doll/` | a soaked old-fashioned rag doll as tall as a room, yarn hair hanging, one button eye, a torn blue dress, stuffing at the seams, a long row of clumsy stitches down her middle, holding out her skirt | `stance`, `attack` (a curtsey that comes down hard), `attack2` (dances), `split` (tears in two down the stitches) |
| `enemies/doll left/`, `enemies/doll right/` | the two halves, each with one arm, one leg and half a face, hopping, stuffing trailing | `stance`, `attack` |
| `enemies/captain/` | a ghostly sea captain, upright and worn out, faded blue coat with tarnished buttons, grey beard, a brass spyglass, see-through at the edges | `stance`, `attack` (a cutlass), `attack2` (points, and the guns answer), `kneel` |
| `people/Captain/` | the same man to talk to | `portrait.png`, `portrait relieved.png` |
| `people/Deckhand/`, `people/Ship's Cook/` | two ghostly sailors, kind faces, see-through at the edges | `iso_idle_down`, `iso_walk_<dir>` |

## Dracula: AutoSprite

His everyday art is look B (Dec 22: long wavy black hair, deep red coat, left-handed; `party/Dracula/`, `people/Dracula/`), made in AutoSprite from
the character "Dracula" (on guard, for fights) and "Dracula (about town)" (standing, sword sheathed at his right hip). His prompts are in
`tools/art-done.md`. His first look is in the art folder's `backup/Dracula first look (before Dec 22)/`.

**As the boss** (`enemies/dracula/`, facing left, 512 px cells): start from the AutoSprite character "Dracula" so it's the same man, and pad him
smaller in his frame first, as his sword and coat reach wide.

> The same vampire count, facing toward the left side of the screen, full body: tall, slim and handsome, pale skin, burning red eyes, small fangs
> bared, very long wavy black hair blowing loose and wild, his long deep red coat with grey trim and black cuffs torn and ragged at the hem, black
> waistcoat, ruffled white cravat with a red jewel, black gloves, tall black boots, thinner and more gaunt than usual, a dark red glow behind him.
> He is left-handed: he holds his long straight silver sword, a red stone in its guard, in his LEFT hand, pointed at the left side of the screen.
> Menacing, not comical. Clean cel shading, thin dark outline, plain empty background, no shadow

`stance` (on guard, coat and hair stirring; its first frame pinned as the first and last frame of the rest), `attack` (one fast, straight slash
with the sword in his LEFT hand, a left-handed swing, blue flame trailing off the blade), `attack2` (hellfire from under the coat, swept open
with his free right arm, the sword kept low in his left hand), `bite` (looms, mouth open, then stops).

**The Heart Collector** (`enemies/collector/`, facing left, 512 px cells):

> A tall, thin, hooded figure in a long dusty black robe like a bailiff's, no face to be seen in the hood but two small reading glasses catching the light, long
> grey fingers, a huge iron-bound ledger under one arm and a set of brass scales in the other hand with a small glowing red heart in one pan and an
> artichoke in the other, a belt hung with little glass jars each holding a faint red light, high quality pixel art, thin black outline, plain
> empty background, no shadow

`stance`, `attack` (reaches out and plucks), `attack2` (slams the ledger shut), `audit` (counts on his fingers, peering at the scales).

## Dizzy: AutoSprite

Her other sheets are in the game. Two are still wanted, side on and facing left, 256 px cells, on grey, in `party/Dizzy/`, started from
`Dizzy front.png` so she matches:

| Save as | The move |
|---|---|
| `Dizzy-get up.png` | from lying on her side, gets up front legs first, wobbles, stands (once) |
| `Dizzy-wet.png` | standing soaked, fur plastered flat and dripping, shivering, looking up (loop) |

## Animations: AutoSprite

No prompts written yet for these; each starts from the character's own picture, like their other sheets.
- **Tituba walking about the map** (`party/Tituba/`: `iso_idle_<dir>` and `iso_walk_<dir>`, all eight directions, like the villagers): she leads
  the party while Kaitlyn's gone.
- **Scooter playing his dobro** by the fountain (`people/Scooter Pluckett/`: `iso_custom_play_down`, a loop), and some real songs of yours for it.
- **Tiny One singing** in a fight (`party/Tiny One/`, facing right, a loop): his songs and Tweet use his attack for now.
- **Kaitlyn with the Veil Lantern** in the ending (`party/Kaitlyn/opening/`, like her other story moves; optional): walking while carrying it
  by its ring, and bending to set it down. The lantern itself is made (`maps/veil lantern alone.png`, Dec 22); for now it just appears beside her.

## Small things

| Save as | Description |
|---|---|
| `shop items/Panama Icon.png` | Panama's calendar icon: a little pineapple wearing a tiny straw panama hat, high quality pixel art, thin black outline, isolated on pure white background, centered |

Optional faces, the same way as the villagers' others (head and shoulders from their standing picture, the same clothes, plain white; saved in
their folder): Phil with his hands empty (`people/Phillip Stein/portrait no drink.png`), Chason mid-sentence with one finger up
(`people/Chason Huge/portrait talking.png`), and for later the "eureka" face for everyone at Raisin Hell (eyes huge, mouth a small round o, one
finger pointing straight up: `portrait eureka.png`).

## The notice board: "painted anime style", Shape **Landscape**

`menus/notice board.png` (the one in the game now is drawn in code):

> An empty cork notice board filling the whole picture, seen straight on, a thick frame of warm, weathered wooden planks with iron
> corner brackets, a small carved wooden sign hanging at the top middle with nothing written on it, soft light from the upper
> left, a few old pin holes and one brass tack in the corners, hand-painted anime background style, clean ink outlines, no
> papers, no words, no people

## Gerald's cabin, inside (optional): "painted anime style", Shape **Square**

The same kind of room as the others (a dollhouse from above, the near wall cut low, the door in the middle of the bottom).
Give the generator `maps/bar/`'s painting as the second picture for the angle and the wall, and upscale to 2048 x 2048.

| Save as | Description |
|---|---|
| `maps/cabin/cabin.png` | the inside of a small one-room log cabin seen from above at a three-quarter angle, the near wall cut low, a plank door in the middle of the bottom wall; the front room painted white with black curtains at both windows; an old five-piece drum kit on a rag rug on the right; a pot-bellied stove on the left with a kettle; a neat bed with a patchwork quilt at the back left; shelves of seed jars with handwritten labels along the back wall; strings of drying herbs and garlic; pots of tulips under the windows; a workbench with pruning shears; a framed picture of two people beside a huge tree; warm lamplight, painted anime style, clean outlines, no people, no text |

## The Deep Forest's battle backdrops: "Painted Anime", Shape **Landscape**

Like the garden's and the mountain's: the flat ground the fight stands on fills the lower half, the
scenery behind it the upper half. Save as `backdrops/forest_<season>`. Spring's is done (`backdrops/forest_spring.png`):
these three are left, and until they exist forest fights in those seasons use it.

| Save as | Description |
|---|---|
| `backdrops/forest_summer.png` | the same forest clearing in summer, lush green moss and grass on the lower half, dense ferns, thick trunks and a deep green canopy with dappled light, no people, no animals, no text |
| `backdrops/forest_fall.png` | the same forest clearing in autumn, fallen orange and gold leaves over the ground on the lower half, orange, red and gold oaks among dark pines, red-capped mushrooms by the roots, no people, no animals, no text |
| `backdrops/forest_winter.png` | the same forest clearing in winter, smooth deep snow on the lower half, snow-laden pines and bare oaks, a pale cold light with a little falling snow, no people, no animals, no text |

Start these from the widened spring one (above), so all four seasons line up.

## Optional: the Deep Forest in other seasons

The spring painting (`maps/forest/forest_spring.png`) is used all year until these exist. Each one needs its
own walls and front layer too (I can trace them like spring's).

| Save as | Description |
|---|---|
| `maps/forest/forest_summer.png` | the same forest clearing as the spring map, in summer, lush dark green canopy, dense ferns and moss, dappled sunlight on the trails |
| `maps/forest/forest_fall.png` | the same forest clearing in autumn, the oaks turned orange, red and gold among the dark pines, fallen leaves on the trails, red-capped mushrooms |
| `maps/forest/forest_winter.png` | the same forest clearing in winter, deep snow on the ground and branches, the trails trodden through the snow, a pale cold light |

## Cut-out check (Dec 21-22): settled

The clover is redrawn, the rat, cricket walk and beetle mended in the build; the user looked at the clipped lunges and the cave
cricket's attack and is happy with them (Dec 22). Left: the Onighee's spider, its legs to be counted right with the user watching.

## Your call: things drawn on the painted maps

These are pictures too, but they stand on the painted garden and in the house, where "painted" is the
style. Pixel art with an outline may stand out there, so they're left as they are until you decide:
- The music stand in the house: `shop items/music stand.jpeg`.
- The plants growing in the beds: `crops/Sprout`, `Baby <crop>`, `Mature <crop>` and `Damaged plant`
  (31 pictures).

## Optional: more

- More garden wildlife (`creatures/<Name>-spritesheet.png`, like the bluebird, monarch, bumblebee and
  hummingbird: frames in a grid of 256 px cells, facing right). The dragonfly and ladybug are in (Dec 21), and a sea turtle at the beach.

## Dizzy's bed (Dec 24; the game has a stand-in: tools/build_dog_bed.py)

A big old dog's bed on a plain grey background, seen from above at about 45 degrees, straight on: a wide oval bolster of faded blue-green cloth, dipped a little at the front, round a flattened cream cushion with a worn hollow in it, mended by hand with three squares of patchwork quilt (red, mustard, green) and visible stitches. Cosy storybook watercolour with a dark brown ink outline, warm light from the upper left. Empty, no dog, no shadow on the ground, no text.
