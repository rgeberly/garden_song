# Art still to make

Only what's still to do. Finished prompts are kept for the record in `tools/art-done.md`.

Most art is made in AutoSprite (see the notes under each list); Perchance's generator
(https://perchance.org/neonewgenerator) works too. Save each image under the name shown, inside the
art folder (`kaitlyns-garden-song-art`), and I'll run the builds and wire them in. JPEG is fine too:
`Badger.jpeg` works just like `Badger.png`.

## The Beach's pests: AutoSprite

The same way as the forest's: a base image, then walk, stance and attack. Make the stance first and save its
first frame as a pose, then pin that pose as the attack's first and last frame, so the attack starts and ends
in the stance; a pest that lunges far needs padding (smaller in its frame) so it stays in the frame. Ghost crab
and heron are done (Dec 15). Prompt: "high quality pixel
art, a <description>, facing toward the left side of the screen. RPG enemy sprite, thin black outline,
plain empty background, no shadow". Folder names are the pest's name.

| Save as | Description |
|---|---|
| `enemies/moon jellyfish/` | a translucent moon jellyfish, a pale blue bell with four pink rings, trailing stinging tentacles, floating |
| `enemies/pelican/` | a big brown pelican with a huge saggy throat pouch, a grumpy look |
| `enemies/horseshoe crab/` | a big brown horseshoe crab with a domed armoured shell and a long spiked tail |
| `enemies/sand fleas/` | a swarm of tiny jumping sand fleas, a little cloud of them hopping together over a sandy patch |
| `enemies/cancer/` | the boss: a giant blue crab, armoured and battle-scarred, huge pincers raised, barnacles on its shell |
| `enemies/great white/` | the superboss on Summer 4 only (about Lv.30): an enormous great white shark bursting up out of the water, its jaws wide open |

The shark's name is a placeholder; choose your own. It can nod to the famous shark film, but keep its name
and look your own.

## Panama, the traveling merchant

Like the other villagers, in Kaitlyn's style (clean cel shading, dark outline, on grey), then walk and idle
sheets in AutoSprite. Saved as `people/Panama/`.

| Save as | Description |
|---|---|
| `people/Panama/panama.png` | a cheerful traveling merchant, standing, full body, a straw panama hat, a colourful striped poncho, big dark sunglasses, a big smile under a dark mustache, sandals, clean cel shading, thin dark outline, on a plain grey background |
| `shop items/Green Chartreuse.png` | a tall slim dark green glass bottle of bright yellow-green herbal liqueur, a cream paper label with a small cross, a red wax seal on the cork, high quality pixel art, thin black outline, isolated on pure white background, centered (Phil's, always sold out; the wine bottle in green till then) |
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

## Optional: more

- More garden wildlife (`creatures/<Name>-spritesheet.png`, like the bluebird, monarch, bumblebee and
  hummingbird: frames in a grid of 256 px cells, facing right): a dragonfly or a ladybug would join in on their own.
