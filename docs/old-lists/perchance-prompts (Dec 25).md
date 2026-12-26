# Art still to make

Checked against the art folder on Dec 21, 2026 (evening): everything below is still missing. Finished prompts are kept for the record in
`tools/art-done.md`.

**First tries made in AutoSprite (Dec 21), to replace whenever you like:** the battle backgrounds, the wide title and fishing pictures,
Panama, Dracula, the Onighee, the ending's cavern, the garden decorations, the dungeon pests, the doll, her halves and the captain.

**Still wanted**, most needed first (each has its prompts below):
1. **The ending's people**: Sunshine (old, and at six): approved Dec 24, her faces made; their walks are next. Din and Crystal: on hold for now.
2. The story's dungeons' maps and battle backgrounds: **done** (Dec 24).
3. The dungeons' people, and 4. Dracula as the boss and the Heart Collector: **done** (Dec 24).
5. **Dizzy** soaked (`Dizzy-wet`) and getting up (`Dizzy-get up`).
6. **Animations**: Tituba walking about the map, Scooter playing his dobro, Tiny One singing (no prompts written yet: see "Animations" below).
7. Small things: **done** (Dec 24). Optional: the "eureka" faces,
   another go at the Onighee's slam and the doll's halves' attacks (they run off the picture).
8. The Deep Forest's map in summer, fall and winter (its fight backgrounds for them are made: `new paintings/backdrops wide/`). **Optional**: Gerald's cabin inside, more garden wildlife.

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

All twenty maps and the six battle backgrounds are made (Gemini, Dec 24; `maps/well`, `ship`, `catacombs`, `roots`, `backdrops wide/`): their prompts and ways are in
`tools/art-done.md`.

**How to make a map in Gemini (Nano Banana), Dec 24** (the user prefers it for maps; characters and items stay in AutoSprite): Google's AI Mode in the Browser pane, + > Create images, + > Add images with one of our own paintings (made about 1600 px wide) for its style, then the prompt as one paragraph. Say that the attached picture is for its style only (watercolor, ink outlines, camera angle, how big planks and doors are) and not its place; the shape ("wide 16:9 landscape", "SQUARE 1:1"); "Layout, which matters most:" with each way in and out by where it is in the picture; what stands alone with room to walk all the way round it; what's along the back wall; the near side low and open; how tall a person would be; and the edges: "Paint right up to all four edges: full bleed, no white edge, no border, no frame, no vignette, no fading at the edges". For a room: "seen from high above with its roof and near wall cut away, like a dollhouse". Make the next ones in the same thread, starting "Next map of the SAME ship", so they match. Pictures are 1344 x 756 or 1024 square JPGs; `python tools/upscale.py <jpg> [--trim 22]` makes the PNG (`--trim` only if the edges fade to white).

**In Chrome** (Dec 24; the user allowed it just for this: only AI Mode at google.com/search?udm=50, nothing else): the pictures can be saved without the user: open each picture, press Download; they land in Downloads as `image_<letters>.jpg`. There's a limit a day (about 25 to 50 pictures; it said when it would reset): three pictures an answer, and don't waste any.

**A whole area in one prompt** (tried Dec 24 with the six root maps; it works, and is the way to do it): "Create SIX separate pictures, one for each numbered map below. Do not combine them into one picture, a grid or a collage.", then the rules they share once (style, light, floor, edges, scale), then MAP 1, its name, its shape, its layout, and so on. All six came in one answer, each in its own shape and all looking like one place, better matched than one at a time. Three missed a way in or out, so check each against its Ways; then one more prompt in the same thread naming the good ones to leave alone, and for each other "keep the picture as it is, but ..." with just what's wrong (or "paint this one again from the start"). Say what must NOT be there too ("no path at the bottom edge", "no opening in the back wall"): it likes to add a path toward the viewer and a tunnel in the middle.

## The sea cave: Gemini (Dec 24, the user's idea; in the game on stand-in paintings, `maps/sea cave/cave.png` and `grotto.png`, whose layout these must keep)

Attach the cove's painting made about 1600 px wide (`maps/cove/cove.png`: style only) and the two stand-ins (layout only). One prompt:

> Create TWO separate pictures, one for each numbered map below. Do not combine them into one picture, a grid or a collage. They are maps for a storybook farming game, and both are inside the same sea cave. The FIRST attached picture is for STYLE only: hand-painted watercolor with clean dark ink outlines, the same soft paper grain, the same camera looking down at an angle from high in front, and the same size of rocks, sand ripples and shells; do not copy its place. The SECOND and THIRD attached pictures are rough blockings of map 1 and map 2: keep their LAYOUT exactly (where the sand, the pools, the waterfall, the ledge, the boulders, the jetty and the openings are) but paint everything beautifully, as real rock, sand and water. A person would stand about one seventh of the picture's height. The walkable sand is clean and open, with only small shells, pebbles and driftwood twigs. Wide 16:9 landscape. Paint right up to all four edges: full bleed, no white edge, no border, no frame, no vignette, no fading at the edges. No people, no animals, no text.
>
> MAP 1, THE SEA CAVE. Breathtaking, and just slightly unsettling. A huge cavern of layered blue-gray rock. In the middle of the back wall a great waterfall pours down from a round hole in the roof with a shaft of pale daylight falling through its mist, into a wide turquoise pool. Layout, which matters most: the only way in is at the LEFT edge, from halfway down to four fifths of the way down, a wide opening with warm golden daylight spilling across pale sand. The sand sweeps from there along the front and middle of the picture, below the big pool, to a dead end at the right behind a boulder. A flat ledge of bare rock, as wide as two people, runs straight along the back wall BEHIND the falling water, from the sand at the pool's left side (beside a big rounded boulder that half hides where it starts) to just past the waterfall's right side. In the wall behind the water, a little right of the waterfall's middle, is a dark arched doorway at the back of the ledge, only dimly seen through the water. Three small glowing tide pools with starfish lie in the sand: one front left, one front right, one back right. Seawater laps in at the bottom right corner. Fluted rock curtains, long old scratches high on the walls and one or two holes too dark to see into. No other openings, and no path at the bottom edge.
>
> MAP 2, BEHIND THE FALLS. Dark, cold and a little eerie, an old pirates' hiding place. Low blue-gray rock walls, dark damp sand, and the only light from three brass lanterns on posts and a faint blue glow at the left edge. Layout, which matters most: the only way in is at the LEFT edge, about halfway down, a low arch with dim blue light. Dark sand widens from there into a rounded chamber filling the left half and the middle. An old open wooden treasure chest, full of nothing but sand, stands against the back wall a little left of the picture's middle, a few gold coins scattered in front of it. A single human skull lies on the sand at about one third across and two thirds down, on its own with room to walk all the way round, one small white flower beside it. The ribs of a rotted rowing boat lie half buried at the front, just right of the middle. A short straight wooden jetty runs out to the RIGHT from the sand at about two thirds across, level, at a little over halfway down, over still black water that fills the whole right side and goes back into darkness under a low roof. EMPTY water below the jetty: no boat there. One lantern stands by the back wall at the left, one where the jetty begins, one at the jetty's end. Tattered rope and a torn dark flag on the wall. No other openings, and no path at the bottom edge.

**Its battle background** (`backdrops wide/seacave_spring`, 16:9): the same cave seen level from the sand, blue-gray walls, a tide pool at one side, the waterfall far off at the back in its shaft of light, the lower half open flat sand.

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

**In Gemini** (Dec 25: attach the spring map about 1600 px wide, `maps/forest/forest_spring.png`), one prompt for all three:

> Create THREE separate pictures, one for each season below. Do not combine them into one picture, a grid or a collage. The attached picture is a map from a storybook farming game: a forest in spring. Each new picture is THE SAME PLACE in another season, seen from exactly the same camera. Keep everything exactly where it is, at the same size and shape: every tree trunk, root, rock, log, both trails and all their edges. Only the season changes: the leaves, the plants, the ground cover, the light. Same hand-painted watercolor with clean dark ink outlines and soft paper grain, same square shape. The trails stay clear, open and easy to see. Paint right up to all four edges: full bleed, no white edge, no border, no vignette. No people, no animals, no text.
>
> SUMMER: lush dark green leaves, dense ferns and moss, dappled sunlight on the trails.
>
> FALL: the leafy trees turned orange, red and gold among the dark evergreens, fallen leaves scattered on the ground and thinly on the trails, a few red-capped mushrooms.
>
> WINTER: deep clean snow on the ground, the rocks and the branches, leafy trees bare, the trails trodden down through the snow, pale cold light.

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

## The festivals (Dec 24)

The cup, ribbons, lantern, vase, hat, boards, watermelon and caramel apple are made. Still wanted, in AutoSprite:
- **Market booth**: a small wooden market booth with a striped awning, seen from above at an angle, as the village's stalls are.

Poses, on the villagers' own characters: pulling up a vegetable, spitting a seed, raising a mug.

## The Fermata, seen from the water (Dec 24; drawn in code now, and flat by daylight)

In Gemini, one large prompt for both, 16:9, the same view: an old three-masted sailing ship at anchor far out on a flat calm sea, seen from low on the
water, her bow to the left, sails hanging still, small pale green lanterns along her rail, her reflection under her, the lower third of the picture
empty calm water. 1: at night in thick fog, only her outline and lanterns showing. 2: a clear summer morning, every plank showing.
