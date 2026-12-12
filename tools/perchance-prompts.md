# Art still to make

Only what's still to do. Finished prompts are kept for the record in `tools/art-done.md`.

Most art is made in AutoSprite (see the notes under each list); Perchance's generator
(https://perchance.org/neonewgenerator) works too. Save each image under the name shown, inside the
art folder (`kaitlyns-garden-song-art`), and I'll run the builds and wire them in. JPEG is fine too:
`Badger.jpeg` works just like `Badger.png`.

## The Beach (drafted Dec 12): map and backdrops, "painted anime style"

The beach southeast of the garden. The same top-down three-quarter view as the garden, town, mountain and
forest. One painting is used all year to start.

| Save as | Description |
|---|---|
| `maps/beach_summer.png` | painted anime style video game map, top-down three-quarter view of a cozy Gulf coast beach, a sandy path coming in from the left edge between grassy dunes with sea oats, a weathered wooden boardwalk along the dunes, wide pale sand sloping gently down into clear turquoise shallows that deepen to blue at the bottom and right, a long wooden fishing dock on posts reaching out into the water, a little striped changing cabana on the sand, an open sandy spot by the boardwalk for a merchant's cart, driftwood, scattered shells and a few tide pools on rocks, soft afternoon light, no people, no animals, no text |
| `backdrops/beach_spring.png` | painted anime style game battle background, Shape **Portrait**, a sunny beach, flat open pale sand filling the lower half, behind it gentle turquoise waves, grassy dunes with sea oats and a wooden dock on posts, a soft blue spring sky, no people, no animals, no text |
| `backdrops/beach_summer.png` | the same beach in summer, bright hot sand on the lower half, sparkling turquoise sea, a deep blue sky with big white clouds, no people, no animals, no text |
| `backdrops/beach_fall.png` | the same beach in autumn, golden evening light over the sand on the lower half, a calmer grey-green sea, dunes with tan sea oats, no people, no animals, no text |
| `backdrops/beach_winter.png` | the same beach in winter, cold pale sand with a little frost on the lower half, a grey choppy sea, an overcast sky, no people, no animals, no text |

Then: `maps/beach_transitions.png` (the path back to the garden in the garden's green), walls, front layer,
and a depth mask: black on the dry sand through grey to white in the deep water, for how high the water
comes up her legs.

## The Beach's pests: AutoSprite

The same way as the forest's: a base image, then walk, stance and attack. Prompt: "high quality pixel
art, a <description>, facing toward the left side of the screen. RPG enemy sprite, thin black outline,
plain empty background, no shadow". Folder names are the pest's name.

| Save as | Description |
|---|---|
| `enemies/ghost crab/` | a pale sandy ghost crab with tall stalk eyes and one claw raised, scuttling sideways |
| `enemies/laughing gull/` | a scruffy laughing gull with a black head and a red beak, wings half open, a mean cackle |
| `enemies/moon jellyfish/` | a translucent moon jellyfish, a pale blue bell with four pink rings, trailing stinging tentacles, floating |
| `enemies/brown pelican/` | a big brown pelican with a huge saggy throat pouch, a grumpy look |
| `enemies/horseshoe crab/` | a big brown horseshoe crab with a domed armoured shell and a long spiked tail |
| `enemies/sand fleas/` | a swarm of tiny jumping sand fleas, a little cloud of them hopping together over a sandy patch |
| `enemies/cancer/` | the boss: a giant blue crab, armoured and battle-scarred, huge pincers raised, barnacles on its shell |
| `enemies/great white/` | the superboss on Summer 4 only (about Lv.30): an enormous great white shark bursting up out of the water, its jaws wide open |
| `shop items/Shark Fin.png` | its fin cutting through the water, a grey shark fin with a little white wake, high quality pixel art, thin black outline, isolated on pure white background, centered (shown on the map in the water) |

The shark's name is a placeholder; choose your own. It can nod to the famous shark film, but keep its name
and look your own.

## Panama, the traveling merchant

Like the other villagers, in Kaitlyn's style (clean cel shading, dark outline, on grey), then walk and idle
sheets in AutoSprite. Saved as `people/Panama/`.

| Save as | Description |
|---|---|
| `people/Panama/panama.png` | a cheerful traveling merchant, standing, full body, a straw panama hat, a colourful striped poncho, big dark sunglasses, a big smile under a dark mustache, sandals, clean cel shading, thin dark outline, on a plain grey background |
| `shop items/Panama Icon.png` | his calendar icon: a little pineapple wearing a tiny straw panama hat, high quality pixel art, thin black outline, isolated on pure white background, centered |

## The Beach's items: AutoSprite items

Style "pixel", quality "ultra", like the others: "<description>, high quality pixel art, thin black
outline, isolated on pure white background, centered".

| Save as | Description |
|---|---|
| `shop items/Scallop Shell.png` | a fan-shaped scallop shell, peach and cream ridges |
| `shop items/Conch Shell.png` | a spiralled pink conch shell with a glossy pink opening |
| `shop items/Sand Dollar.png` | a round flat white sand dollar with its five-petal flower pattern |
| `shop items/Driftwood.png` | a twisted piece of bleached grey driftwood |
| `shop items/Sea Glass.png` | a few smooth frosted pieces of green and blue sea glass |
| `shop items/Amber Sea Glass.png` | a single smooth frosted piece of glowing amber sea glass |
| `shop items/Seaweed.png` | a wet clump of green and brown seaweed |
| `shop items/Beach Plum.png` | a small cluster of dark purple beach plums with a leaf |
| `shop items/Shark Tooth.png` | a single sharp black fossil shark tooth |
| `shop items/Message in a Bottle.png` | a corked green glass bottle with a rolled paper note inside |
| `shop items/Gull Feather.png` | a grey and white gull feather with a black tip |
| `shop items/Ghostly Claw.png` | a pale, almost see-through crab claw worn as a cat's claw weapon, a faint ghostly glow |
| `shop items/Jelly Blob.png` | a wobbly blob of translucent pale blue jelly |
| `shop items/Moon Jelly Charm.png` | a little charm of a moon jellyfish in glass on a silver chain |
| `shop items/Pelican Pouch.png` | a small leathery pouch made from a pelican's throat, tied with string |
| `shop items/Lost Sunglasses.png` | a pair of stylish dark sunglasses with white frames |
| `shop items/Molted Shell.png` | a hollow molted horseshoe crab shell, brown and papery |
| `shop items/Ancient Carapace.png` | a heavy fossilised horseshoe crab carapace, dark bronze, worn as armour |
| `shop items/Captain's Toenail.png` | one huge, gross, yellowed toenail clipping (Cap'n's: he loves getting them back) |
| `shop items/Sunscreen.png` | a bottle of sunscreen lotion with a sun on the label |
| `shop items/Giant Claw.png` | a giant blue crab claw |
| `shop items/Crab King's Crown.png` | a little gold crown shaped like a crab's shell, with pincer points |
| `shop items/Pina Colada.png` | a pina colada in a tall glass with a pineapple wedge, a cherry and a little umbrella |
| `shop items/Exotic Bait.png` | a small tin of wriggling bright saltwater bait worms |
| `shop items/Sun Hat.png` | a wide-brimmed straw sun hat with a ribbon |
| `shop items/Mystery Crate.png` | a small wooden crate with a big question mark stencilled on it, tied with rope |
| `shop items/Can.png` | a rusty dented tin can, a fishing trash catch |
| `shop items/Boot.png` | a soggy old leather boot with seaweed hanging off it, a fishing trash catch |
| `shop items/Rare Can.png` | a dented tin can that shines gold and sparkles, a joke rare fishing catch |

A curious sea turtle to swim near her in the water (the frogs' role at the pool) is a creature sheet like
the bluebird's (`creatures/Sea Turtle-spritesheet.png`); the cabana and Panama's cart can be painted on the map.

## New sea fish: AutoSprite, from real photos

Like the other fish: find a real photo of each, use it as the reference in AutoSprite, high quality pixel
art, thin black outline, side view **facing left** (all the fish face left now), on pure white. Save as
`shop items/<fish>.png`; leaping sheets later as `fishing/jumps/<fish> jump <n>.png`.

| Fish | What to look for in the photo |
|---|---|
| Red Drum | copper-red body with a black spot by the tail |
| Sheepshead | black and white stripes, human-looking front teeth |
| Pompano | a deep, flat silver body with yellow fins |
| Spanish Mackerel | sleek and silver with gold spots |
| Tiger Shark | a big grey shark with faint dark stripes |
| Pufferfish | puffed up round and spiky (a second picture, not puffed, if wanted) |
| Stingray | a flat brown ray with a long tail, seen from above |

## The Deeper Woods (drafted Dec 12): map, backdrops and pests

| Save as | Description |
|---|---|
| `maps/deepwoods_spring.png` | painted anime style video game map, top-down three-quarter view of an ancient dark forest, giant mossy trees with huge roots, a winding creek with stepping stones, ferns and fallen logs, a narrow trail coming in from the bottom, a rocky den hidden among boulders at the far top, low fog, dim green light, no people, no animals, no text |
| `backdrops/deepwoods_spring.png` | painted anime style game battle background, Shape **Portrait**, a dim clearing among giant mossy trees, flat mossy ground filling the lower half, behind it huge dark trunks, a creek and low fog, fireflies, no people, no animals, no text |

Pests (AutoSprite, the same prompt as above):

| Save as | Description |
|---|---|
| `enemies/panther/` | a sleek black panther crouched to pounce, glowing yellow eyes |
| `enemies/copperhead/` | a copperhead snake, coppery tan with dark hourglass bands, coiled and hissing |
| `enemies/snapping turtle/` | a huge old snapping turtle with a ridged mossy shell and a hooked beak, jaws open |
| `enemies/chuck will's widow/` | a spooky night bird, a mottled brown chuck-will's-widow with huge dark eyes and a wide gaping mouth, singing |
| `enemies/wisp/` | (also on the Graveyard's list) a will-o'-the-wisp, a floating flame of pale blue-green light with a sly face |

Their drops (AutoSprite items, as above): `Panther Whisker` (a long white whisker), `Shadow Claw` (a black
claw weapon wrapped in shadow), `Shed Skin` (a papery shed snakeskin), `Copperhead Fang` (a curved coppery
fang weapon), `Turtle Scute` (a single ridged shell plate), `Old Snapper's Shell` (a mossy turtle shell worn
as armour), `Night Jar` (a glass jar stuffed with mottled brown feathers), `Chuck's Will` (a rolled
parchment will tied with a ribbon and wax seal), `Wisp Light` (a little floating ball of blue-green light),
`Lantern Charm` (a tiny brass lantern charm glowing blue-green).

## The Deep Forest's battle backdrops: "Painted Anime", Shape **Portrait**

Like the garden's and the mountain's: the flat ground the fight stands on fills the lower half, the
scenery behind it the upper half. Save as `backdrops/forest_<season>`. Until they exist, forest fights
use the mountain's.

| Save as | Description |
|---|---|
| `backdrops/forest_spring.png` | painted anime style game battle background, a mossy clearing deep in an old forest in spring, the flat open ground of soft moss, short grass and small wildflowers filling the lower half, behind it huge old tree trunks, ferns and mushrooms, shafts of sunlight through a green canopy, no people, no animals, no text |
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

## The Graveyard's map: "painted anime style"

An old churchyard for the later, higher-level area. The same top-down three-quarter view as the
garden, town, mountain and forest. Spooky but cozy, like the rest of the game.

| Save as | Description |
|---|---|
| `maps/graveyard_spring.png` | painted anime style video game map, top-down three-quarter view of an old country graveyard, a winding gravel path through rows of mossy tilted headstones, a small stone chapel with a crooked bell tower, an iron fence and gate where the path comes in from the bottom, old yew trees and a gnarled oak, a little caretaker's shed, a patch of overgrown pumpkin vines in one corner, soft evening light, no people, no animals, no text |
| `maps/graveyard_fall.png` | the same graveyard in autumn at dusk, orange leaves over the graves, jack-o'-lanterns by the chapel door, mist low on the ground, no people, no animals, no text |
| `maps/graveyard_winter.png` | the same graveyard in winter, snow on the headstones and the chapel roof, bare black trees, a pale moon, no people, no animals, no text |
| `maps/graveyard_summer.png` | the same graveyard on a warm summer night, fireflies, tall grass and wildflowers between the graves, a big moon, no people, no animals, no text |

Then: `maps/graveyard_transitions.png` (where the path leaves, in the colour of where it goes), walls and
front layer (I can trace them, like the forest's).

## The Graveyard's battle backdrops: "Painted Anime", Shape **Portrait**

| Save as | Description |
|---|---|
| `backdrops/graveyard_spring.png` | painted anime style game battle background, a clearing in an old graveyard at dusk, flat open grass and gravel filling the lower half, behind it mossy tilted headstones, an iron fence and a small stone chapel, a purple evening sky, no people, no animals, no text |
| `backdrops/graveyard_summer.png` | the same graveyard clearing on a summer night, tall grass and wildflowers on the lower half, fireflies, a big moon behind the chapel, no people, no animals, no text |
| `backdrops/graveyard_fall.png` | the same graveyard clearing in autumn, orange leaves and low mist over the ground on the lower half, jack-o'-lanterns by the headstones, no people, no animals, no text |
| `backdrops/graveyard_winter.png` | the same graveyard clearing in winter, smooth snow on the lower half, snowy headstones and bare black trees, a pale moon, no people, no animals, no text |

## The Graveyard's pests: AutoSprite

The same way as the forest's: a base image, then walk, stance and attack. Prompt: "high quality pixel
art, a <description>, facing toward the left side of the screen. RPG enemy sprite, thin black outline,
plain empty background, no shadow". They should look troublesome, not friendly.

| Save as | Description |
|---|---|
| `enemies/gnome/` | a zombie garden gnome, cracked and mossy, glowing green eyes, a chipped pointy red hat |
| `enemies/bats/` | a small swarm of three bats flapping together |
| `enemies/mole/` | a grumpy mole with huge digging claws, a little miner's lamp on its head |
| `enemies/wisp/` | a will-o'-the-wisp, a floating flame of pale blue-green light with a sly face |
| `enemies/scarecrow/` | a possessed scarecrow in a tattered coat and straw hat, a stitched sack face with glowing eyes |
| `enemies/pumpkin/` | the boss: a huge rotting prize pumpkin turned jack-o'-lantern, a blue ribbon still pinned on, vines for arms, a mean carved grin |

## The villagers walking: AutoSprite

Lil, Chason, Cap'n and Doc are done (Dec 4-5, redrawn in Kaitlyn's style). These four still need the
same, with each portrait in `people/` as the reference so they match: a standing picture, a walk and an
idle loop (and Panama, above).

| Who | Reference |
|---|---|
| Rosa (the music shop) | `people/rosa.jpeg` |
| Old Pete | `people/old pete.jpeg` |
| Milo (the kid) | `people/milo.jpeg` |
| Gus (the Tipsy Toad) | `people/Gus 3.jpeg` (the `people/Gus/` folder is empty) |

## Older pictures still in the old style: AutoSprite items

These are still the realistic studio photos from before the pixel-art style. AutoSprite assets, category
"item", style "pixel", quality "ultra", pixelArt off, like the rest.

Replacing a picture: move the old one (same name, which may be a .jpeg, or a subfolder of the same name)
into the art folder's `backup/` first, so only the new one is found (`named_pics` uses a subfolder only
when it holds exactly one picture). The flutes are also built into what Kaitlyn holds (`FLUTES` in
`build_art.py`, mouthpiece at the top).

### Flutes (Kaitlyn holds these: each standing up straight, mouthpiece at the top)

| Save as | Description |
|---|---|
| `shop items/Bamboo Fife.png` | a simple bamboo fife flute with a red tassel, standing vertically, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wooden Recorder.png` | a light wooden recorder flute, standing vertically, mouthpiece at the top, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Silver Flute.png` | a shiny silver concert flute, standing vertically, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Muramatsu.png` | an elegant gold and silver professional concert flute, standing vertically, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Mystic Dizi.png` | a magical bamboo dizi flute wrapped in flowers and leaves with a glowing charm, standing vertically, high quality pixel art, thin black outline, isolated on pure white background, centered |

### Seeds and saplings

| Save as | Description |
|---|---|
| `shop items/Strawberry seed.png` | a small paper seed packet with a picture of red strawberries on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Tomato seed.png` | a small paper seed packet with a picture of a red tomato on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sunflower seed.png` | a small paper seed packet with a picture of a sunflower on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Heirloom melon seed.png` | a small paper seed packet with a picture of a cantaloupe melon on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Squash seed.png` | a small paper seed packet with a picture of a yellow squash on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Lemongrass seed.png` | a small paper seed packet with a picture of lemongrass stalks on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Radish seed.png` | a small paper seed packet with a picture of red radishes on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Carrot seed.png` | a small paper seed packet with a picture of orange carrots on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Beet seed.png` | a small paper seed packet with a picture of a purple beet on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pumpkin seed.png` | a small paper seed packet with a picture of an orange pumpkin on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Collard Greens seed.png` | a small paper seed packet with a picture of collard greens on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Blueberry seed.png` | a small paper seed packet with a picture of blueberries on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Muscadine seed.png` | a small paper seed packet with a picture of purple muscadine grapes on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Avocado seed.png` | a small paper seed packet with a picture of an avocado on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Satsuma seed.png` | a small paper seed packet with a picture of satsuma oranges on it, no text, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Avocado sapling.png` | a young avocado tree sapling with a few big leaves and bare roots, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Muscadine sapling.png` | a young muscadine grape vine sapling with a few leaves and bare roots, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Satsuma sapling.png` | a young satsuma orange tree sapling with glossy leaves and bare roots, high quality pixel art, thin black outline, isolated on pure white background, centered |

### Tiny One's quest

| Save as | Description |
|---|---|
| `shop items/Tiny Egg.png` | a small speckled cream bird egg, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Tiny Nest.png` | a small round bird nest of woven twigs, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pinestraw.png` | a small bundle of dry brown pine needles, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Twig.png` | a thin bendy brown twig, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Earthworm.png` | a wriggly pink earthworm, high quality pixel art, thin black outline, isolated on pure white background, centered |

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
