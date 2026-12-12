# Art still to make

Most art is now made in AutoSprite (see the notes below each list); Perchance's generator
(https://perchance.org/neonewgenerator) works too. Save each image under the name shown, inside the
art folder (`kaitlyns-garden-song-art`). I'll run `tools/build_art.py` and wire them in.
JPEG is fine too: `Badger.jpeg` works just like `Badger.png`.
Everything from the earlier lists (Kaitlyn's faces, collard greens, the Tipsy Toad's drinks, the
summit flowers, the blueberry packet, the rhythm game's rail and stamp, all fifteen pests and the Deep
Forest's seven, their drops, Tituba's and Tex's gear, the bumblebee and hummingbird, and the Deep
Forest's spring map) is in the art folder and the game.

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

Done for Lil, Chason, Cap'n and Doc (Dec 4-5, redrawn in Kaitlyn's style). The rest of this list is
from before them: those who are still to come in the new style (and Panama, above) need the same.
Use each portrait in `people/` as the reference so they match. Each needs a walk and a standing (idle)
loop, like the party.

| Who | Reference |
|---|---|
| Mabel (the café) | `people/mabel.jpeg` |
| Rosa (the music shop) | `people/rosa.jpeg` |
| Mr. Hollis (the fishing shop) | `people/mr. hollis.jpeg` |
| Juniper (the junk stand) | `people/juniper.jpeg` |
| Old Pete | `people/old pete.jpeg` |
| Milo (the kid) | `people/milo.jpeg` |
| Gus (the Tipsy Toad) | `people/Gus/` |

## The town's notice board: AutoSprite (or Perchance)

Done (Dec 2, 2026): made in AutoSprite (painted, ultra, category prop) from the description below,
saved as `shop items/Notice Board/Notice Board 1.png`. Before that the board was drawn in code. A picture saved as
`shop items/Notice Board.png` replaces it on its own once the art is rebuilt (it stands about as tall
as Kaitlyn, so a squarish picture a little taller than wide works best).

| Save as | Description |
|---|---|
| `shop items/Notice Board.png` | a small wooden village notice board standing on two posts with a little shingled roof, a cork board with several paper notes and requests pinned to it with red pins, cozy painted style to match a pixel-art farming game, front view, isolated on a plain white background, no text |

## New food, drink, supplies, forest forage and gear: AutoSprite items

Done (Dec 2, 2026): all made in AutoSprite with these settings, copied into `shop items/` and into the
review folder `new art to review (Dec 2)/` (Sticky Paws has a second take there, `Sticky Paws (alt)`).

Each is in the game already, drawn as a coloured dot until its picture arrives. AutoSprite assets, style
"pixel", quality "ultra" (items, gear and pests are straight pixel art; "painted" is for
backgrounds and maps). Silver Claws replaces the Silver Claw Tips picture; Sticky Paws is the black
bear's new rare drop.

| Save as | Description |
|---|---|
| `shop items/Blueberry Muffin.png` | a big blueberry muffin with a crunchy sugar top in a paper liner, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Lavender Latte.png` | a lavender latte in a ceramic mug with purple-tinted foam and a sprig of lavender, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Garden Quiche.png` | a slice of vegetable quiche with spinach and tomato on a small plate, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Chicken Pot Pie.png` | a whole golden chicken pot pie in a round dish with a flaky crust and steam vents, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pink Lemonade.png` | a glass pitcher of pink lemonade with lemon slices and ice, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Double Espresso.png` | a double espresso in a tiny white cup with rich crema, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Chamomile Tea.png` | a cup of chamomile tea with little daisy-like chamomile flowers floating on top, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Angel Food Cake.png` | a slice of fluffy white angel food cake with whipped cream and a strawberry, glowing faintly, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Big Bro's Sampler.png` | a large platter of assorted café pastries, sandwiches and cookies, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Soft Pretzel.png` | a giant golden soft pretzel sprinkled with coarse salt, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Toad-in-the-Hole.png` | toad-in-the-hole: sausages baked in a puffy yorkshire pudding in a small skillet, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Honey Mead.png` | a rustic glass of golden honey mead, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Fisherman's Chowder.png` | a big pot of creamy fish chowder with a ladle, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Elderberry Wine.png` | a dusty old bottle of dark purple elderberry wine with a cork, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Liquid Courage.png` | a small shot glass of fiery orange liquor with a tiny flame-like glow, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Gus's Hearty Feast.png` | a hearty pub feast: roast, potatoes, gravy and a slice of pie on a wooden board, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Stinky Cheese.png` | a wedge of very smelly blue cheese with green stink lines, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Trash Can Lid.png` | a dented round metal trash can lid with a handle, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Patio Umbrella.png` | a big red-and-white striped patio umbrella, closed, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pepper Shaker.png` | a black pepper shaker, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Rotten Egg.png` | a cracked, greenish rotten egg, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sticky Net.png` | a small bundle of sticky rope netting, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wet Blanket.png` | a soggy, dripping wet folded blanket, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sleeping Powder.png` | a little pouch of shimmering purple sleeping powder tied with a string, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Funhouse Mirror.png` | a small hand mirror with a wavy, warped funhouse reflection, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Stink Bomb.png` | a round glass stink bomb filled with green gas and a fuse, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Antidote.png` | a small green glass bottle of antidote with a cork and a label, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Eye Drops.png` | a small bottle of eye drops with a dropper cap, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Smelling Salts.png` | a little vintage glass vial of smelling salts, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Chocolate Bar.png` | a chocolate bar in a half-open wrapper, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Cure-All Tonic.png` | an old-timey medicine bottle of pink cure-all tonic with a fancy label, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Throat Lozenge.png` | a few honey-lemon throat lozenges in wax paper, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Live Bait.png` | a small tub of fishing bait with wriggly worms, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Chum Bucket.png` | a small metal bucket full of fishing chum, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Fiddleheads.png` | a handful of curled fiddlehead ferns, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wild Ramps.png` | a bunch of wild ramps with broad green leaves and red-purple stems, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Blackberries.png` | a small pile of ripe blackberries, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wild Ginseng.png` | a gnarled wild ginseng root with a few leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Hazelnuts.png` | a small pile of hazelnuts, some in their frilly husks, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Hen of the Woods.png` | a large frilly hen-of-the-woods maitake mushroom, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Turkey Tail.png` | a cluster of striped turkey tail shelf mushrooms on a bit of bark, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wintergreen.png` | a sprig of wintergreen with glossy leaves and red berries, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Silver Claws.png` | a set of curved silver cat claws, like a cat's weapon in a fantasy game, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sticky Paws.png` | a pair of siamese cat paws, cream with dark brown tips, dripping with golden honey, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sunflower Sundress.png` | a light yellow sundress with a little sunflower print, folded neatly, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Rain Slicker.png` | a bright yellow hooded rain slicker raincoat, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Cozy Cardigan.png` | a soft cream knitted cardigan with wooden buttons, folded, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Metronome.png` | a small wooden pyramid metronome with a brass pendulum, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Coin Purse.png` | a little brown leather coin purse with a clasp, a few gold coins peeking out, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Genji Gloves.png` | a pair of legendary armored samurai-style gloves, deep red and gold, glowing faintly with magic, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Venom Fang Caps.png` | a pair of small hollow green-tinted fang caps for a snake's fangs, with a drop of venom, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Brass Whistle.png` | a small shiny brass whistle on a cord, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Cat Burglar Hoodie.png` | a tiny black hoodie made for a cat, with ear holes in the hood, high quality pixel art, thin black outline, isolated on pure white background, centered |

## Home-cooked dishes: AutoSprite items

Done (Dec 2, 2026): all made in AutoSprite with these settings, copied into `shop items/` and into the
review folder `new art to review (Dec 2)/` (Sticky Paws has a second take there, `Sticky Paws (alt)`).

Cooked in Kaitlyn's kitchen (in the game already, as coloured dots until their pictures arrive). AutoSprite
assets, style "pixel", quality "ultra", like the items above.

| Save as | Description |
|---|---|
| `shop items/Garden Salad.png` | a fresh garden salad with tomato, radish and carrot in a wooden bowl, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Berry Jam.png` | a small glass jar of homemade strawberry and blueberry jam with a gingham cloth lid, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pumpkin Soup.png` | a bowl of creamy orange pumpkin soup with a swirl of cream, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Grilled Fish.png` | a grilled fish on a plate with lemongrass and a lemon wedge, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Mushroom Risotto.png` | a bowl of creamy mushroom risotto with chanterelles and porcini, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Melon Sorbet.png` | a scoop of pale green melon sorbet in a glass dish with a mint leaf, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Avocado Toast.png` | a slice of avocado toast topped with tomato, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Hearty Greens Stew.png` | a rustic bowl of stew with collard greens, beets and fish, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Honey Satsuma Tart.png` | a golden tart topped with glazed satsuma slices and drizzled honey, high quality pixel art, thin black outline, isolated on pure white background, centered |

## Older items in the new style: AutoSprite items

Every item picture made before the new style (Oct 31 to Nov 30, 2026): realistic studio photos and soft
painted pictures that don't match the pixel art with a thin black outline. AutoSprite assets, category
"item", style "pixel", quality "ultra", pixelArt off, like the items above.

Replacing a picture: move the old one (same name, which may be a .jpeg, or a subfolder of the same name)
into the art folder's `backup/` first, so only the new one is found (`named_pics` uses a subfolder only
when it holds exactly one picture). Notes:
- Silver Claws (above) replaces `Silver Claw Tips.png`.
- `Red Flannel.png` is made from the Evergreen Flannel picture by `build_red.py`'s recolouring: redo it
  that way once the new Evergreen Flannel is in.
- The flutes are also built into what Kaitlyn holds (`FLUTES` in `build_art.py`, mouthpiece at the top).
- The pests are already AutoSprite pixel art: nothing to redo there.

Done (Dec 2, 2026, second night): Food and drink, Kaitlyn's garden gear and clothes, The friends' gear,
Forage, What pests leave behind and Harvested crops (107 pictures) are made, in the review folder
`new art to review (Dec 2)/` under these same names (not yet in `shop items/` or `crops/`; the old ones
are still in place). AutoSprite assets are named "<Name> (pixel)". Still to do: Flutes, Seeds and
saplings, Fish, Tiny One's quest. When the new ones are swapped in, these need cut-out settings in
`build_art.py` (added only then, as they go by name and would change the old pictures too):
- enclosed white gaps (`SHOP_HOLES`, or `SHOP_POINT_HOLES` where the picture has white of its own):
  Herbal Tea, Mug of Cider, Hot Toddy and Watering Can handles; Trellis Kit; Reed Whistle, Claw Charm
  cord loops; Moonstone Collar, Fancy Collar, lost ring; shiny button holes; bandit mask eye holes;
  Wooden Dentures; Wild Strawberries; Chanterelle; Winterberries; Wild Daisy (petals white: points);
  radish, carrot, beet leaves. (Coffee, Harvest Basket, Mossy Wrap and Moonstone Collar have one already.)
- white on white, filled back in by their outline (`SHOP_PACKETS`): silk cocoon, gull feather, goat hair.
- `snowdrop` can come out of `SHOP_CUTOUT`: the outlined one cuts out normally.

### Food and drink

| Save as | Description |
|---|---|
| `shop items/Coffee.png` | a cup of hot coffee in a cute green frog-shaped mug, a wisp of steam, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Herbal Tea.png` | a cup of green herbal tea with a tea bag string and a sprig of mint, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Honey Bun.png` | a glossy glazed honey bun swirl pastry, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Mug of Cider.png` | a glass mug of hot apple cider with a cinnamon stick and an apple slice, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Hot Toddy.png` | a glass mug of hot toddy with a lemon slice and a cinnamon stick, a little steam, high quality pixel art, thin black outline, isolated on pure white background, centered |

### Kaitlyn's garden gear and clothes

| Save as | Description |
|---|---|
| `shop items/Garden Boots.png` | a green rubber garden boot with a pointed steel toe, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sturdy Boots.png` | a sturdy brown leather hiking boot with laces, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Harvest Basket.png` | an empty woven wicker harvest basket with a handle, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Seed Apron.png` | a green canvas gardening apron with pockets full of seed packets, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Watering Can.png` | a green metal watering can with a long spout, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Frog Charm.png` | a small cute green frog charm figurine, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Flute Polish.png` | a small round tin of flute polish with a dark blue lid, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Cleaning Cloth.png` | a folded light blue cleaning cloth with a small music note embroidered on it, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Evergreen Flannel.png` | a folded green plaid flannel shirt, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Garden Overalls.png` | a pair of blue denim gardening overalls, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Trellis Kit.png` | a tall black iron garden trellis panel with curled tops, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Second Bed Row.png` | an empty raised wooden garden bed box, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Till the Back Row.png` | a garden hoe with a wooden handle, high quality pixel art, thin black outline, isolated on pure white background, centered |

### The friends' gear

| Save as | Description |
|---|---|
| `shop items/Fang Polish.png` | a small glass bottle of purple fang polish with a brush cap, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Scale Charm.png` | a small charm made of a shiny green snake scale on a little gold clasp, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Silver Fang Caps.png` | a pair of curved silver fang caps for a snake's fangs, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Mossy Wrap.png` | a round wreath-like wrap of soft green moss and ivy leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Silver Bell.png` | a small silver jingle bell with a red ribbon bow, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Downy Scarf.png` | a soft cream knitted scarf, loosely rolled, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Acorn Cap.png` | a little acorn cap worn as a tiny hat, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Reed Whistle.png` | a tiny carved wooden reed whistle on a string, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Velvet Ribbon.png` | a deep blue velvet ribbon tied in a bow, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Catnip Sachet.png` | a little burlap sachet of catnip tied with string, green leaves poking out, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Moonstone Collar.png` | a dark blue cat collar with a glowing pale moonstone pendant, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Claw Charm.png` | a curved black claw on a leather cord, a charm necklace, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Golden Wishbone.png` | a shiny golden wishbone, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Moonlit Feather.png` | a pale silvery blue feather glowing softly, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Mossy Shell Cover.png` | a dome-shaped turtle shell cover made of thick green moss and clover, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Shell Polish.png` | a round tin of turtle shell polish with a little turtle on the lid and a soft cloth, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sun-Warmed Stone.png` | a smooth flat orange stone glowing warm like an ember, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wooden Dentures.png` | a set of old carved wooden false teeth, high quality pixel art, thin black outline, isolated on pure white background, centered |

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

### Forage (also shown lying on the ground where it's picked up)

| Save as | Description |
|---|---|
| `shop items/Wild Daisy.png` | a small bunch of white wild daisies, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wood Violet.png` | a small clump of purple wood violets with heart-shaped leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wild Strawberries.png` | a little cluster of tiny red wild strawberries with leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wild Raspberries.png` | a small pile of red wild raspberries with a leaf, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Mountain Mint.png` | a sprig of fresh mountain mint leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Chanterelle.png` | two golden orange chanterelle mushrooms, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Porcini.png` | a big brown porcini mushroom with a thick stem, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Chestnuts.png` | a small pile of shiny brown chestnuts and a spiky green husk, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pinecone.png` | a brown pinecone, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Winterberries.png` | a sprig of bright red winterberries, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Snowdrop.png` | a little clump of white snowdrop flowers with green leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Morel.png` | a honeycomb-capped morel mushroom, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Alpine Lily.png` | a pink alpine lily flower on its stem, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Edelweiss.png` | a white fuzzy edelweiss flower on its stem, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sunset Gentian.png` | a deep blue gentian flower on its stem, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Frost Rose.png` | a pale icy blue rose covered in frost, high quality pixel art, thin black outline, isolated on pure white background, centered |

### Fish (also shown on the fishing screen when caught)

| Save as | Description |
|---|---|
| `shop items/minnow.png` | a small silver minnow fish, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/yellow perch.png` | a yellow perch fish with dark stripes and orange fins, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/rainbow trout.png` | a rainbow trout with a pink stripe and speckles, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/largemouth bass.png` | a green largemouth bass with a big mouth, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/catfish.png` | a grey-blue catfish with long whiskers, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/golden koi.png` | a shimmering golden koi fish with flowing fins, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/shad.png` | a silvery shad fish with a yellow tint, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/mullet.png` | a grey mullet fish with a blunt head, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/flounder.png` | a flat brown speckled flounder, top view, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/speckled trout.png` | a silver speckled sea trout with black spots, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/salmon.png` | a big pink and silver salmon, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Croaker.png` | a silvery brown croaker fish, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Crab.png` | a blue crab with big claws, top view, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Octopus.png` | a cute pink octopus with curled tentacles, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Tarpon.png` | a big silver tarpon fish with large scales, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Dolphin.png` | a small grey bottlenose dolphin, side view facing right, high quality pixel art, thin black outline, isolated on pure white background, centered |

### What pests leave behind

| Save as | Description |
|---|---|
| `shop items/dung ball.png` | a round brown ball of dung, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/iridescent shell.png` | a shiny iridescent beetle shell, rainbow green and purple, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/paper scrap.png` | a torn scrap of grey papery wasp nest, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/royal jelly.png` | a small glass jar of golden royal jelly, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/shiny button.png` | a shiny round gold sewing button with four thread holes, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/lost ring.png` | a thin gold ring, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/bristle tuft.png` | a spiky tuft of bright green caterpillar bristles, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/silk cocoon.png` | a soft white silk cocoon, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/gull feather.png` | a white and grey seagull feather, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/stolen fry.png` | two golden french fries, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/ectoplasm.png` | a wobbly blob of glowing green ectoplasm, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/ghostly locket.png` | a silver heart-shaped locket on a chain, glowing faintly blue, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/shell shard.png` | a broken orange spiral seashell shard, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/pearl.png` | a single round white pearl, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/black feather.png` | a glossy black crow feather, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/shiny spoon.png` | a shiny silver teaspoon, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/trash treasure.png` | a little pile of bottle caps, buttons and shiny trinkets, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/bandit mask.png` | a black bandit eye mask, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/chewed ball.png` | a soggy, slightly flat yellow tennis ball, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/wisp.png` | a little blue ghost flame, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/prize ribbon.png` | a blue first-prize rosette ribbon, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/goat hair.png` | a fluffy tuft of white goat hair, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/mountain bell.png` | a brass cow bell on a leather strap, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/tusk.png` | a curved, chipped ivory boar tusk, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/truffle.png` | a knobbly black truffle mushroom, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/bear fur.png` | a tuft of thick black bear fur, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/honeycomb.png` | a chunk of golden honeycomb dripping with honey, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/citation.png` | a stern HOA violation notice paper with a big red stamp and a red wax seal, scribbled lines instead of words, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/gavel.png` | a wooden judge's gavel, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/fancy collar.png` | a red leather dog collar with gold studs, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Badger Bristles.png` | a bundle of black and white badger bristles tied with string, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Blurry Photo.png` | a blurry old instant photo of a big hairy shape in a forest, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Owl Feather.png` | a speckled brown owl feather, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Plaster Footprint.png` | a white plaster cast of an enormous bare footprint, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Puffball Spores.png` | a round puffball mushroom puffing out a little cloud of spores, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Shed Antler.png` | a big shed moose antler, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Silver Fang.png` | a long curved silver wolf fang, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Turkey Feather.png` | a striped brown and black wild turkey feather, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Velvet Antler.png` | a brown velvet-covered young antler, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Wolf Fur.png` | a soft tuft of grey wolf fur, high quality pixel art, thin black outline, isolated on pure white background, centered |

### Tiny One's quest

| Save as | Description |
|---|---|
| `shop items/Tiny Egg.png` | a small speckled cream bird egg, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Tiny Nest.png` | a small round bird nest of woven twigs, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pinestraw.png` | a small bundle of dry brown pine needles, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Twig.png` | a thin bendy brown twig, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Earthworm.png` | a wriggly pink earthworm, high quality pixel art, thin black outline, isolated on pure white background, centered |

### Harvested crops (the bag icons)

| Save as | Description |
|---|---|
| `crops/harvest Strawberry.png` | a ripe red strawberry, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Tomato.png` | a ripe red tomato, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Sunflower.png` | a big yellow sunflower head on a short stem, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Heirloom Melon.png` | a whole netted cantaloupe melon, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Squash.png` | a yellow summer squash, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Lemongrass.png` | a bundle of lemongrass stalks, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Radish.png` | a red radish with green leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Carrot.png` | an orange carrot with a leafy green top, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Beet.png` | a purple beet with leafy stems, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Pumpkin.png` | a round orange pumpkin, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Collard Greens.png` | a bunch of dark green collard leaves, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Blueberries.png` | a small pile of blueberries, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Muscadines.png` | a bunch of pale green muscadine grapes, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Avocado.png` | a whole green avocado, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `crops/harvest Satsuma.png` | a small round satsuma orange with a leaf, high quality pixel art, thin black outline, isolated on pure white background, centered |

### Your call: things drawn on the painted maps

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

## Rods, sheet music and the Silk Cape: AutoSprite items

Done (Dec 3, 2026): AutoSprite assets, category "item", style "pixel", quality "ultra", saved under these
names in AutoSprite and copied into `shop items/`. The rods' pictures show in Hollis's shop and in Key Items
(by the rod's name); the Silk Cape had borrowed the silk cocoon's picture until then.

| Save as | Description |
|---|---|
| `shop items/Bamboo Rod & Reel.png` | a simple bamboo fishing rod with a small wooden reel and line, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Spinning Rod & Reel.png` | a fiberglass spinning fishing rod with a silver spinning reel and cork handle, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Pro Rod & Reel.png` | a professional carbon fishing rod with a gleaming gold and black baitcasting reel, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Sheet Music.png` | a few loose pages of sheet music with notes on the staves, slightly fanned out, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Silk Cape.png` | a small flowing cape of shimmering pale silk with a little gold clasp at the collar, high quality pixel art, thin black outline, isolated on pure white background, centered |

## Sharper remakes: AutoSprite items

Done (Dec 3, 2026): these had come out with much chunkier pixels than the rest. Remade as AutoSprite assets,
style "pixel", quality "ultra", with "detailed" added; the earlier versions are in `backup/` as `(old 2)`.
The Garden Boots picture was the Spiked Boots' (an accessory: kicks hit harder), so it became `Spiked Boots.png`.

| Save as | Description |
|---|---|
| `shop items/pearl.png` | a single lustrous white pearl with a soft pink and blue sheen and a bright highlight, detailed, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Frog Charm.png` | a cute green enamel frog charm with gold trim and a small gold ring on its head, detailed, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/lost ring.png` | a little gold ring with a small sparkling gem, seen at an angle, detailed, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Spiked Boots.png` | a pair of sturdy leather combat boots with steel spikes on the toes and heels, built for kicking, detailed, high quality pixel art, thin black outline, isolated on pure white background, centered |
| `shop items/Coffee.png` | made from the old frog mug photo (`backup/Coffee (old).png`) as reference: uploaded as the character "Coffee (reference)" and redrawn with `generate_pose`: "Redraw this exact same frog-shaped coffee mug, same shape, colours, face and steam, as detailed high quality pixel art with a thin black outline, isolated on a pure white background, centered. Keep the soft pale green glaze, the round eyes on the rim, rosy cheeks, smile, pale belly and little feet." |
