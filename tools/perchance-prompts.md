# Art still to make

Checked on Dec 25, 2026. Finished prompts are in `tools/art-done.md`; the list as it was before is in `docs/old-lists/`.

**Maps and paintings are made in Gemini, characters and items in AutoSprite.** Most needed first:
1. **The ending's people**: Din's and Crystal's walks, once you've picked one draft of each (Good or bad page). Sunshine's are done.
2. Optional: Kaitlyn carrying the Veil Lantern, Gerald's cabin inside, Dizzy's bed.

A painting that replaces one already in the game goes in the art folder's `new paintings/`, under the name shown, so the old one stays
safe until I switch it in. Everything else goes straight to the name shown.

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

**The clicks that work in Chrome** (Dec 25): open the page, wait, click +, wait 3 seconds, click Create images; click + again (it may say it failed: the menu
has opened all the same), then give the picture to the hidden file input, fill in the text box and press Send. Seasons of a place: attach its spring
picture and ask for three pictures of THE SAME PLACE "from exactly the same camera, everything exactly where it is"; `tools/align_season.py` takes out
the small shift that's left. A thing to cut out: "on one plain flat light gray, completely empty".

**A layout that must be kept** (Dec 26: the world map and Bayside Park, right in one or two tries): draw a rough sketch of it first with numbered boxes, attach that beside the
painting for its style, and say what each number is and that the sketch is for where things go only.

**A whole area in one prompt** (tried Dec 24 with the six root maps; it works, and is the way to do it): "Create SIX separate pictures, one for each numbered map below. Do not combine them into one picture, a grid or a collage.", then the rules they share once (style, light, floor, edges, scale), then MAP 1, its name, its shape, its layout, and so on. All six came in one answer, each in its own shape and all looking like one place, better matched than one at a time. Three missed a way in or out, so check each against its Ways; then one more prompt in the same thread naming the good ones to leave alone, and for each other "keep the picture as it is, but ..." with just what's wrong (or "paint this one again from the start"). Say what must NOT be there too ("no path at the bottom edge", "no opening in the back wall"): it likes to add a path toward the viewer and a tunnel in the middle.

## Animations: AutoSprite (optional)

- **Kaitlyn with the Veil Lantern** in the ending (`party/Kaitlyn/opening/`, like her other story moves; optional): walking while carrying it
  by its ring, and bending to set it down. The lantern itself is made (`maps/veil lantern alone.png`, Dec 22); for now it just appears beside her.

## Gerald's cabin, inside (optional): "painted anime style", Shape **Square**

The same kind of room as the others (a dollhouse from above, the near wall cut low, the door in the middle of the bottom).
Give the generator `maps/bar/`'s painting as the second picture for the angle and the wall, and upscale to 2048 x 2048.

| Save as | Description |
|---|---|
| `maps/cabin/cabin.png` | the inside of a small one-room log cabin seen from above at a three-quarter angle, the near wall cut low, a plank door in the middle of the bottom wall; the front room painted white with black curtains at both windows; an old five-piece drum kit on a rag rug on the right; a pot-bellied stove on the left with a kettle; a neat bed with a patchwork quilt at the back left; shelves of seed jars with handwritten labels along the back wall; strings of drying herbs and garlic; pots of tulips under the windows; a workbench with pruning shears; a framed picture of two people beside a huge tree; warm lamplight, painted anime style, clean outlines, no people, no text |

## Dizzy's bed (Dec 24; the game has a stand-in: tools/build_dog_bed.py)

A big old dog's bed on a plain grey background, seen from above at about 45 degrees, straight on: a wide oval bolster of faded blue-green cloth, dipped a little at the front, round a flattened cream cushion with a worn hollow in it, mended by hand with three squares of patchwork quilt (red, mustard, green) and visible stitches. Cosy storybook watercolour with a dark brown ink outline, warm light from the upper left. Empty, no dog, no shadow on the ground, no text.

## The festivals (Dec 24)

The cup, ribbons, lantern, vase, hat, boards, watermelon and caramel apple are made. The market stall is too (Dec 25). Still wanted, in AutoSprite:

Poses, on the villagers' own characters: pulling up a vegetable, spitting a seed, raising a mug.
