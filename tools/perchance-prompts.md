# Art still to make

Most art is now made in AutoSprite (see the notes below each list); Perchance's generator
(https://perchance.org/neonewgenerator) works too. Save each image under the name shown, inside the
art folder (`kaitlyns-garden-song-art`). I'll run `tools/build_art.py` and wire them in.
JPEG is fine too: `Badger.jpeg` works just like `Badger.png`.
Everything from the earlier lists (Kaitlyn's faces, collard greens, the Tipsy Toad's drinks, the
summit flowers, the blueberry packet, the rhythm game's rail and stamp, all fifteen pests and the Deep
Forest's seven, their drops, Tituba's and Tex's gear, the bumblebee and hummingbird, and the Deep
Forest's spring map) is in the art folder and the game.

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

They're simple drawn stand-ins in town now; only their portraits are art. Use each portrait in
`people/` as the reference so they match. Each needs a walk and a standing (idle) loop, like the party.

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

The request board on the town plaza is drawn in code for now. A picture saved as
`shop items/Notice Board.png` replaces it on its own once the art is rebuilt (it stands about as tall
as Kaitlyn, so a squarish picture a little taller than wide works best).

| Save as | Description |
|---|---|
| `shop items/Notice Board.png` | a small wooden village notice board standing on two posts with a little shingled roof, a cork board with several paper notes and requests pinned to it with red pins, cozy painted style to match a pixel-art farming game, front view, isolated on a plain white background, no text |

## New food, drink, supplies, forest forage and gear: AutoSprite items

Each is in the game already, drawn as a coloured dot until its picture arrives. AutoSprite assets, style
"painted", quality "ultra". Silver Claws replaces the Silver Claw Tips picture; Sticky Paws is the black
bear's new rare drop.

| Save as | Description |
|---|---|
| `shop items/Blueberry Muffin.png` | a big blueberry muffin with a crunchy sugar top in a paper liner, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Lavender Latte.png` | a lavender latte in a ceramic mug with purple-tinted foam and a sprig of lavender, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Garden Quiche.png` | a slice of vegetable quiche with spinach and tomato on a small plate, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Chicken Pot Pie.png` | a whole golden chicken pot pie in a round dish with a flaky crust and steam vents, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Pink Lemonade.png` | a glass pitcher of pink lemonade with lemon slices and ice, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Double Espresso.png` | a double espresso in a tiny white cup with rich crema, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Chamomile Tea.png` | a cup of chamomile tea with little daisy-like chamomile flowers floating on top, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Angel Food Cake.png` | a slice of fluffy white angel food cake with whipped cream and a strawberry, glowing faintly, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Mabel's Sampler.png` | a large platter of assorted café pastries, sandwiches and cookies, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Soft Pretzel.png` | a giant golden soft pretzel sprinkled with coarse salt, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Toad-in-the-Hole.png` | toad-in-the-hole: sausages baked in a puffy yorkshire pudding in a small skillet, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Honey Mead.png` | a rustic glass of golden honey mead, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Fisherman's Chowder.png` | a big pot of creamy fish chowder with a ladle, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Elderberry Wine.png` | a dusty old bottle of dark purple elderberry wine with a cork, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Liquid Courage.png` | a small shot glass of fiery orange liquor with a tiny flame-like glow, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Gus's Hearty Feast.png` | a hearty pub feast: roast, potatoes, gravy and a slice of pie on a wooden board, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Stinky Cheese.png` | a wedge of very smelly blue cheese with green stink lines, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Trash Can Lid.png` | a dented round metal trash can lid with a handle, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Patio Umbrella.png` | a big red-and-white striped patio umbrella, closed, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Pepper Shaker.png` | a black pepper shaker, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Rotten Egg.png` | a cracked, greenish rotten egg, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Sticky Net.png` | a small bundle of sticky rope netting, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Wet Blanket.png` | a soggy, dripping wet folded blanket, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Sleeping Powder.png` | a little pouch of shimmering purple sleeping powder tied with a string, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Funhouse Mirror.png` | a small hand mirror with a wavy, warped funhouse reflection, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Stink Bomb.png` | a round glass stink bomb filled with green gas and a fuse, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Antidote.png` | a small green glass bottle of antidote with a cork and a label, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Eye Drops.png` | a small bottle of eye drops with a dropper cap, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Smelling Salts.png` | a little vintage glass vial of smelling salts, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Chocolate Bar.png` | a chocolate bar in a half-open wrapper, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Cure-All Tonic.png` | an old-timey medicine bottle of pink cure-all tonic with a fancy label, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Throat Lozenge.png` | a few honey-lemon throat lozenges in wax paper, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Live Bait.png` | a small tub of fishing bait with wriggly worms, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Chum Bucket.png` | a small metal bucket full of fishing chum, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Fiddleheads.png` | a handful of curled fiddlehead ferns, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Wild Ramps.png` | a bunch of wild ramps with broad green leaves and red-purple stems, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Blackberries.png` | a small pile of ripe blackberries, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Wild Ginseng.png` | a gnarled wild ginseng root with a few leaves, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Hazelnuts.png` | a small pile of hazelnuts, some in their frilly husks, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Hen of the Woods.png` | a large frilly hen-of-the-woods maitake mushroom, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Turkey Tail.png` | a cluster of striped turkey tail shelf mushrooms on a bit of bark, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Wintergreen.png` | a sprig of wintergreen with glossy leaves and red berries, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Silver Claws.png` | a set of curved silver cat claws, like a cat's weapon in a fantasy game, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Sticky Paws.png` | a pair of siamese cat paws, cream with dark brown tips, dripping with golden honey, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Sunflower Sundress.png` | a light yellow sundress with a little sunflower print, folded neatly, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Rain Slicker.png` | a bright yellow hooded rain slicker raincoat, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Cozy Cardigan.png` | a soft cream knitted cardigan with wooden buttons, folded, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Metronome.png` | a small wooden pyramid metronome with a brass pendulum, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Coin Purse.png` | a little brown leather coin purse with a clasp, a few gold coins peeking out, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Genji Gloves.png` | a pair of legendary armored samurai-style gloves, deep red and gold, glowing faintly, a high-tier magical accessory, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Venom Fang Caps.png` | a pair of small hollow green-tinted fang caps for a snake's fangs, with a drop of venom, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Brass Whistle.png` | a small shiny brass whistle on a cord, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Cat Burglar Hoodie.png` | a tiny black hoodie made for a cat, with ear holes in the hood, realistic studio product photo, isolated on pure white background, centered |

## Home-cooked dishes: AutoSprite items

Cooked in Kaitlyn's kitchen (in the game already, as coloured dots until their pictures arrive).

| Save as | Description |
|---|---|
| `shop items/Garden Salad.png` | a fresh garden salad with tomato, radish and carrot in a wooden bowl, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Berry Jam.png` | a small glass jar of homemade strawberry and blueberry jam with a gingham cloth lid, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Pumpkin Soup.png` | a bowl of creamy orange pumpkin soup with a swirl of cream, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Grilled Fish.png` | a grilled fish on a plate with lemongrass and a lemon wedge, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Mushroom Risotto.png` | a bowl of creamy mushroom risotto with chanterelles and porcini, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Melon Sorbet.png` | a scoop of pale green melon sorbet in a glass dish with a mint leaf, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Avocado Toast.png` | a slice of avocado toast topped with tomato, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Hearty Greens Stew.png` | a rustic bowl of stew with collard greens, beets and fish, realistic studio product photo, isolated on pure white background, centered |
| `shop items/Honey Satsuma Tart.png` | a golden tart topped with glazed satsuma slices and drizzled honey, realistic studio product photo, isolated on pure white background, centered |

## Optional: more

- More garden wildlife (`creatures/<Name>-spritesheet.png`, like the bluebird, monarch, bumblebee and
  hummingbird: frames in a grid of 256 px cells, facing right): a dragonfly or a ladybug would join in on their own.
