# Art still to make

Only what's still to do (tidied Dec 18, 2026). Finished prompts are kept for the record in `tools/art-done.md`.

The order I'd make them in:
1. The village's four changes, in all four seasons
2. The sad faces for the opening (ten portraits: "The opening's funeral")
3. The church square in spring
4. The rooms' front walls, to match the new outsides
5. Mount Smoky's fishing pictures
6. The garden's and Mount Smoky's battle backgrounds
7. The other backgrounds, widened for the wide screen
8. The villagers' other faces, a few at a time
9. Everything after that, whenever you like

**New, Dec 20** (for what was built overnight, each with a stand-in in the game until then). I'd slip Dizzy in right after the village:
- **Dizzy** ("Dizzy, and the rest of the new opening"): the new opening leans on her
- **Dracula** ("Dracula: AutoSprite"), as he's playable now
- **Kaitlyn, overwhelmed** (one portrait) and **her hair in the wind** ("Dizzy, and the rest of the new opening"), both for the opening
- **Everyone knocked out** ("Knocked out": one picture each), now that Kaitlyn can fall in a fight and the others carry on
- The ending's people and the Onighee, the chests, and the four dungeons' maps and bosses: later, as the story reaches them

**Where to save:** a painting that replaces one already in the game goes in a folder called `new paintings` in the art
folder, under the name shown. Nothing in the game reads that folder, so the old art stays safe until I make the switch
(a second painting in a map's own folder can confuse the build). Everything else goes straight to the name shown.

Most characters and items are made in AutoSprite (see the notes under each list). Perchance's generator
(https://perchance.org/neonewgenerator) does the paintings. JPEG is fine too: `Badger.jpeg` works just like `Badger.png`.

## The village: four places changed, everything else the same

These are **edits**: start each one from that season's own painting (`maps/town/town_spring.png` and so on), so the rest
of the village stays put. Make spring first. If the generator takes a second picture, give it the new spring along with
the other seasons, so the four places match all year. Then **upscale each to 3072 x 3072**, like the ones now.

The four places, as fractions of the picture (across, down):
- **Big Bro's Bistro**: upper left, x 0.03-0.31, y 0.10-0.46. Its **front door stays at (0.22, 0.42)**, with the
  paving in front of it clear.
- **Lil's stall**: right, x 0.81-0.98, y 0.42-0.58. The counter's front stays clear (that's where people stand).
- **The HOA President's house**: the slate-roofed cottage at the lower left, x 0-0.19, y 0.49-0.80. Its **door stays at
  (0.11, 0.73)**, with the step and the path up to it clear. His striped lawn ends at the dirt path: everything
  below the path is the village green, not his yard.
- **Gerald's stand** (new): on the green at the bottom, x 0.28-0.46, y 0.80-0.96, where the single tree stands now (the
  white cherry in spring). That keeps the dirt path and a wide stretch of grass between him and the president. Keep the grass
  clear in front of it and to its left, and leave the spot at (0.50, 0.80) empty: the request board stands there. If the
  generator takes another picture, give it `MarketStand.png` from the art folder: it's the stall to copy.

What matters most, so the walls and props need only small fixes: the same walls and roofs, the same doors, and new things
standing where old things stood. If something elsewhere in the picture comes out a bit different, don't worry: I can lift
just these four places out of the new paintings and set them into the ones we have.

If four changes at once is too much for it, use the first paragraph with one numbered paragraph at a time.

**`new paintings/town_spring.png`** (from `town_spring.png`)

```
Edit this painting of a village square. Keep the whole picture exactly as it is: the same view, size, colors, light and ink outlines, and every other building, the fountain, the streets, lamp posts, walls, trees and grass unchanged and in the same place. Change only these four things:

1. The cream cafe at the upper left becomes a rugged, manly grill house run by a weightlifting chef. Keep the same building: the same size, walls, roof shape, chimneys and windows, and the same front door in exactly the same place with clear paving in front of it. Change the cream plaster to dark weathered timber planks with rough stone at the corners, the green shutters to black iron ones, and the pastel striped awnings to plain dark red canvas awnings on iron brackets in the same places. Take away all the flowers, flower boxes, climbing vines and the potted tree. Hang a big round wood and iron sign with a flexing bull lifting a barbell flat on the front wall above the awning. A black iron barrel smoker stands where the potted tree was, a rack of iron dumbbells stands under the window left of the door, and neatly stacked firewood stands under the window right of the door. Through the windows, glowing grill light and hanging hams. The three tables are chunky square oak tables with log stools, in the same spots as the old tables and chairs.

2. The empty wooden market stall on the right becomes a tidy junk shop, like a very well organized yard sale. Keep the same stall, counter, posts and striped awning, the same size and in the same place. Fill the counter and the shelves behind it with neat sorted rows of secondhand treasures: teapots and mismatched cups, brass candlesticks and lanterns, old clocks, books lined up by size, glass jars of buttons sorted by color, picture frames, a music box, tin toys, folded quilts. Copper pots, colanders and a birdcage hang from the beams under the awning. The crate at each end of the stall is full and sorted, one with umbrellas and walking sticks, one with rolled maps and old records. Keep the things in the middle of the counter low, and keep the ground in front of the stall clear.

3. The slate-roofed cottage at the lower left edge becomes the house of a fussy, rule-loving neighborhood president. Keep the same building: the same size, walls, slate roof and chimney, and the same arched front door in exactly the same place with its step and a clear path up to it. Paint the walls spotless beige and the door and window trim glossy red, with a shiny brass knocker shaped like a gavel. Take away the climbing roses, the flower boxes and the wildflowers, and put perfectly square, identical clipped box hedges where the flower beds were. The small lawn between the house and the dirt path is mowed in ruler-straight stripes and ends in a perfectly sharp edge at the path. Close to the house wall stand a few small round red and white "not allowed" signs with simple pictures on short stakes, and a little wooden ruler stuck in the grass to measure its height. A glass-fronted notice board full of pinned papers hangs beside the door, a small red flag with a gold gavel hangs from the wall, and a brass telescope points out of the upstairs window at the village square.

4. At the bottom of the picture, just left of the thatched cottage and its green bush, take away the one tree standing about a third of the way across (keep the tree in the far left corner) and put an old farmer's market stall in its place, standing exactly where that tree stood, about the same size as the other market stall and turned the same way. A sturdy wooden stall with a deep green and cream striped awning, weathered and homey, its counter and steps of crates heaped with fresh vegetables, baskets of potatoes and corn, jars of preserves, little clay pots of seedlings and a rack of paper seed packets with pictures of vegetables. Pruning shears, a straw hat and bunches of drying herbs hang from its posts. A few loose straws lie on the grass around it, with open ground in front of the counter and on its left side. It stands on the village green, well away from the president's house: the dirt path and a wide stretch of plain open grass lie between them.

No people, no animals, no words or letters anywhere.

It is spring: keep the spring colors and the other blossoming cherry trees exactly as they are. Petals lie here and there in the village, but not one on the president's lawn. The farmer's stall has tulips, strawberries, radishes and trays of green seedlings.
```

**`new paintings/town_summer.png`** (from `town_summer.png`)

```
Edit this painting of a village square. Keep the whole picture exactly as it is: the same view, size, colors, light and ink outlines, and every other building, the fountain, the streets, lamp posts, walls, trees and grass unchanged and in the same place. Change only these four things:

1. The cream cafe at the upper left becomes a rugged, manly grill house run by a weightlifting chef. Keep the same building: the same size, walls, roof shape, chimneys and windows, and the same front door in exactly the same place with clear paving in front of it. Change the cream plaster to dark weathered timber planks with rough stone at the corners, the green shutters to black iron ones, and the pastel striped awnings to plain dark red canvas awnings on iron brackets in the same places. Take away all the flowers, flower boxes, climbing vines and the potted tree. Hang a big round wood and iron sign with a flexing bull lifting a barbell flat on the front wall above the awning. A black iron barrel smoker stands where the potted tree was, a rack of iron dumbbells stands under the window left of the door, and neatly stacked firewood stands under the window right of the door. Through the windows, glowing grill light and hanging hams. The three tables are chunky square oak tables with log stools, in the same spots as the old tables and chairs.

2. The empty wooden market stall on the right becomes a tidy junk shop, like a very well organized yard sale. Keep the same stall, counter, posts and striped awning, the same size and in the same place. Fill the counter and the shelves behind it with neat sorted rows of secondhand treasures: teapots and mismatched cups, brass candlesticks and lanterns, old clocks, books lined up by size, glass jars of buttons sorted by color, picture frames, a music box, tin toys, folded quilts. Copper pots, colanders and a birdcage hang from the beams under the awning. The crate at each end of the stall is full and sorted, one with umbrellas and walking sticks, one with rolled maps and old records. Keep the things in the middle of the counter low, and keep the ground in front of the stall clear.

3. The slate-roofed cottage at the lower left edge becomes the house of a fussy, rule-loving neighborhood president. Keep the same building: the same size, walls, slate roof and chimney, and the same arched front door in exactly the same place with its step and a clear path up to it. Paint the walls spotless beige and the door and window trim glossy red, with a shiny brass knocker shaped like a gavel. Take away the climbing roses, the flower boxes and the wildflowers, and put perfectly square, identical clipped box hedges where the flower beds were. The small lawn between the house and the dirt path is mowed in ruler-straight stripes and ends in a perfectly sharp edge at the path. Close to the house wall stand a few small round red and white "not allowed" signs with simple pictures on short stakes, and a little wooden ruler stuck in the grass to measure its height. A glass-fronted notice board full of pinned papers hangs beside the door, a small red flag with a gold gavel hangs from the wall, and a brass telescope points out of the upstairs window at the village square.

4. At the bottom of the picture, just left of the thatched cottage and its green bush, take away the one tree standing about a third of the way across (keep the tree in the far left corner) and put an old farmer's market stall in its place, standing exactly where that tree stood, about the same size as the other market stall and turned the same way. A sturdy wooden stall with a deep green and cream striped awning, weathered and homey, its counter and steps of crates heaped with fresh vegetables, baskets of potatoes and corn, jars of preserves, little clay pots of seedlings and a rack of paper seed packets with pictures of vegetables. Pruning shears, a straw hat and bunches of drying herbs hang from its posts. A few loose straws lie on the grass around it, with open ground in front of the counter and on its left side. It stands on the village green, well away from the president's house: the dirt path and a wide stretch of plain open grass lie between them.

No people, no animals, no words or letters anywhere.

It is summer: keep the summer greens and bright light exactly as they are. A coiled green garden hose hangs in a perfect circle on the president's wall. The farmer's stall has tomatoes, melons, squash and sunflowers.
```

**`new paintings/town_fall.png`** (from `town_fall.png`)

```
Edit this painting of a village square. Keep the whole picture exactly as it is: the same view, size, colors, light and ink outlines, and every other building, the fountain, the streets, lamp posts, walls, trees and grass unchanged and in the same place. Change only these four things:

1. The cream cafe at the upper left becomes a rugged, manly grill house run by a weightlifting chef. Keep the same building: the same size, walls, roof shape, chimneys and windows, and the same front door in exactly the same place with clear paving in front of it. Change the cream plaster to dark weathered timber planks with rough stone at the corners, the green shutters to black iron ones, and the pastel striped awnings to plain dark red canvas awnings on iron brackets in the same places. Take away all the flowers, flower boxes, climbing vines and the potted tree. Hang a big round wood and iron sign with a flexing bull lifting a barbell flat on the front wall above the awning. A black iron barrel smoker stands where the potted tree was, a rack of iron dumbbells stands under the window left of the door, and neatly stacked firewood stands under the window right of the door. Through the windows, glowing grill light and hanging hams. The three tables are chunky square oak tables with log stools, in the same spots as the old tables and chairs.

2. The empty wooden market stall on the right becomes a tidy junk shop, like a very well organized yard sale. Keep the same stall, counter, posts and striped awning, the same size and in the same place. Fill the counter and the shelves behind it with neat sorted rows of secondhand treasures: teapots and mismatched cups, brass candlesticks and lanterns, old clocks, books lined up by size, glass jars of buttons sorted by color, picture frames, a music box, tin toys, folded quilts. Copper pots, colanders and a birdcage hang from the beams under the awning. The crate at each end of the stall is full and sorted, one with umbrellas and walking sticks, one with rolled maps and old records. Keep the things in the middle of the counter low, and keep the ground in front of the stall clear.

3. The slate-roofed cottage at the lower left edge becomes the house of a fussy, rule-loving neighborhood president. Keep the same building: the same size, walls, slate roof and chimney, and the same arched front door in exactly the same place with its step and a clear path up to it. Paint the walls spotless beige and the door and window trim glossy red, with a shiny brass knocker shaped like a gavel. Take away the climbing roses, the flower boxes and the wildflowers, and put perfectly square, identical clipped box hedges where the flower beds were. The small lawn between the house and the dirt path is mowed in ruler-straight stripes and ends in a perfectly sharp edge at the path. Close to the house wall stand a few small round red and white "not allowed" signs with simple pictures on short stakes, and a little wooden ruler stuck in the grass to measure its height. A glass-fronted notice board full of pinned papers hangs beside the door, a small red flag with a gold gavel hangs from the wall, and a brass telescope points out of the upstairs window at the village square.

4. At the bottom of the picture, just left of the thatched cottage and its green bush, take away the one tree standing about a third of the way across (keep the tree in the far left corner) and put an old farmer's market stall in its place, standing exactly where that tree stood, about the same size as the other market stall and turned the same way. A sturdy wooden stall with a deep green and cream striped awning, weathered and homey, its counter and steps of crates heaped with fresh vegetables, baskets of potatoes and corn, jars of preserves, little clay pots of seedlings and a rack of paper seed packets with pictures of vegetables. Pruning shears, a straw hat and bunches of drying herbs hang from its posts. A few loose straws lie on the grass around it, with open ground in front of the counter and on its left side. It stands on the village green, well away from the president's house: the dirt path and a wide stretch of plain open grass lie between them.

No people, no animals, no words or letters anywhere.

It is autumn: keep the autumn trees, fallen leaves and golden light exactly as they are. Replace the pumpkins and hay at the stall on the right with the sorted junk. The farmer's stall has the pumpkins instead, with apples, corn and a hay bale. Leaves lie everywhere in the village except on the president's lawn, which has not one leaf on it, and instead of several pumpkins by his door there is a single small perfectly round pumpkin.
```

**`new paintings/town_winter.png`** (from `town_winter.png`)

```
Edit this painting of a village square. Keep the whole picture exactly as it is: the same view, size, colors, light and ink outlines, and every other building, the fountain, the streets, lamp posts, walls, trees and grass unchanged and in the same place. Change only these four things:

1. The cream cafe at the upper left becomes a rugged, manly grill house run by a weightlifting chef. Keep the same building: the same size, walls, roof shape, chimneys and windows, and the same front door in exactly the same place with clear paving in front of it. Change the cream plaster to dark weathered timber planks with rough stone at the corners, the green shutters to black iron ones, and the pastel striped awnings to plain dark red canvas awnings on iron brackets in the same places. Take away all the flowers, flower boxes, climbing vines and the potted tree. Hang a big round wood and iron sign with a flexing bull lifting a barbell flat on the front wall above the awning. A black iron barrel smoker stands where the potted tree was, a rack of iron dumbbells stands under the window left of the door, and neatly stacked firewood stands under the window right of the door. Through the windows, glowing grill light and hanging hams. The three tables are chunky square oak tables with log stools, in the same spots as the old tables and chairs.

2. The empty wooden market stall on the right becomes a tidy junk shop, like a very well organized yard sale. Keep the same stall, counter, posts and striped awning, the same size and in the same place. Fill the counter and the shelves behind it with neat sorted rows of secondhand treasures: teapots and mismatched cups, brass candlesticks and lanterns, old clocks, books lined up by size, glass jars of buttons sorted by color, picture frames, a music box, tin toys, folded quilts. Copper pots, colanders and a birdcage hang from the beams under the awning. The crate at each end of the stall is full and sorted, one with umbrellas and walking sticks, one with rolled maps and old records. Keep the things in the middle of the counter low, and keep the ground in front of the stall clear.

3. The slate-roofed cottage at the lower left edge becomes the house of a fussy, rule-loving neighborhood president. Keep the same building: the same size, walls, slate roof and chimney, and the same arched front door in exactly the same place with its step and a clear path up to it. Paint the walls spotless beige and the door and window trim glossy red, with a shiny brass knocker shaped like a gavel. Take away the climbing roses, the flower boxes and the wildflowers, and put perfectly square, identical clipped box hedges where the flower beds were. The small lawn between the house and the dirt path is mowed in ruler-straight stripes and ends in a perfectly sharp edge at the path. Close to the house wall stand a few small round red and white "not allowed" signs with simple pictures on short stakes, and a little wooden ruler stuck in the grass to measure its height. A glass-fronted notice board full of pinned papers hangs beside the door, a small red flag with a gold gavel hangs from the wall, and a brass telescope points out of the upstairs window at the village square.

4. At the bottom of the picture, just left of the thatched cottage and its green bush, take away the one tree standing about a third of the way across (keep the tree in the far left corner) and put an old farmer's market stall in its place, standing exactly where that tree stood, about the same size as the other market stall and turned the same way. A sturdy wooden stall with a deep green and cream striped awning, weathered and homey, its counter and steps of crates heaped with fresh vegetables, baskets of potatoes and corn, jars of preserves, little clay pots of seedlings and a rack of paper seed packets with pictures of vegetables. Pruning shears, a straw hat and bunches of drying herbs hang from its posts. A few loose straws lie on the grass around it, with open ground in front of the counter and on its left side. It stands on the village green, well away from the president's house: the dirt path and a wide stretch of plain open grass lie between them.

No people, no animals, no words or letters anywhere.

It is winter: keep the snow, wreaths, string lights and cold light exactly as they are. Snow lies on the restaurant's roof, awnings and firewood, with a warm orange glow in its windows. Replace the produce at the stall on the right with the sorted junk. The farmer's stall has carrots, beets, cabbages, jars of preserves and small evergreen wreaths. A little snow lies on both awnings. The president's path is shoveled with perfectly straight edges, one plain wreath hangs exactly in the center of his door, and small white lights are spaced perfectly evenly along his roof edge.
```

## The church square in spring: "painted anime style", Shape **Square**

The last old map. It was painted to match the old village, so it's redone to match the new one. If the generator takes
pictures, give it the new village (`maps/town/town_spring.png`) for the style, and the old square
(`maps/church square/church square (spring).png`) for where things go. **Upscale to 3072 x 3072.** It will be used all
year until the other seasons exist (below).

Where everything goes (fractions across, down; these match the game's ways out, doors and the townsfolk's walks):
- **The way to the village**: a cobbled street leaving at the **bottom edge, right of the middle**, x 0.67-0.92, in the
  same pale cobbles with stone curbs as the village's streets.
- **The church**: on the left. Its arched double doors face down at (0.27, 0.51), with wide stone steps down to (0.27, 0.60).
- **The clinic (Sunshine Radiology)**: on the right. Its blue door faces down at (0.74, 0.58), with a short path to
  (0.70, 0.67). It has a golden sun on its front instead of a sign with words.
- **The square**: open cobbles around (0.44, 0.70), joining the church steps, the clinic's path and the street.
- **The way to the graveyard**: a dirt path leaving at the **top edge, left of the middle**, x 0.26-0.38, into old trees.
- **Two lamp posts**, like the village's, around (0.36, 0.84) and (0.71, 0.70), and a bench by the clinic at (0.90, 0.64).
- **Along the bottom edge and beside the paths, only low things** (grass, flowers, a low wall), so nothing big hides her.

**`new paintings/square_spring.png`**

```
painted anime style video game map, top-down three-quarter view of the church square of a cozy old european village in spring, soft watercolor colors with thin dark ink outlines, things near the top slightly smaller, an old pale grey stone church with a square bell tower, a slate roof, blue stained glass windows and big arched wooden double doors on the left side, facing down toward the viewer, wide stone steps leading down from its doors, a small tidy cream plaster and dark timber clinic with a terracotta tile roof on the right side, its blue door facing down toward the viewer, a round golden sun emblem on its front gable, flower boxes under its windows, an open square of pale cobblestones in round rows in the lower middle joining both buildings, a cobbled street with low stone curbs leaving at the bottom edge right of center, a narrow dirt path leaving at the top edge left of center between old oak trees, two black iron lamp posts, a wooden bench beside the clinic, low stone walls, short green grass with small wildflowers, tulips and climbing roses by the church walls, two pink cherry trees in blossom, only low grass and flowers along the bottom edge, warm soft afternoon light from the upper left, peaceful and welcoming, uncluttered paths, no people, no animals, no text
```

**The other seasons (optional, later).** Start from the new spring painting once you like it, and keep its layout exactly.

| Save as | Description |
|---|---|
| `new paintings/square_summer.png` | the same church square in summer, exactly the same layout, view and outlines, full green trees instead of blossom, hanging flower baskets on the lamp posts, roses in full bloom on the church walls, bright warm light, no people, no animals, no text |
| `new paintings/square_fall.png` | the same church square in autumn, exactly the same layout, view and outlines, orange and red trees, a few fallen leaves on the cobbles and grass, pumpkins on the church steps beside the railings, golden light, no people, no animals, no text |
| `new paintings/square_winter.png` | the same church square in winter, exactly the same layout, view and outlines, snow on the roofs, walls and grass, bare branches, the cobbles and paths swept clear, a wreath on the church doors and on each lamp post, warm light in every window, no people, no animals, no text |

## The rooms' front walls: to match the new outsides

Every room but the church has the same brown round-topped door in cracked cream plaster, while the repainted village,
garden, square and beach give each building a front of its own. (The church's already matches: grey stone, a pointed arch and
double doors.)

These are **edits with two pictures**: first the room's own painting, then its outside. The outsides are cut out ready for you
in the art folder's `references/outside/`. Save each as `new paintings/<room>.png`, at the size of the room's painting now.

I'll lift only the strip with the door out of each one, so if something in the room itself comes out a bit different, don't
worry about it. What matters is that **the door is the same size and in the same place**: she walks up to it, and the wall
stands in front of her.

| Room | First picture | Second picture | What doesn't match now |
|---|---|---|---|
| Kaitlyn's house | `maps/house/house interior.png` | `references/outside/house outside.png` | Mint green walls and a square-topped plank door; inside it's cracked cream plaster and a round-topped door. |
| The music shop | `maps/music/music.png` | `references/outside/music outside.png` | A half-glass brown door with a little fan-shaped window over it; inside it's the round-topped plank door. |
| The Tipsy Toad | `maps/bar/bar.png` | `references/outside/bar outside.png` | The right round-topped door, but in a stone arch in a stone wall; inside it's wood and plaster. |
| The Chumgrinder | `maps/fishshop/fishshop.png` | `references/outside/fishshop outside.png` | Weathered blue-grey boards and a blue plank door; inside it's plaster and a brown round-topped door. |
| Doc's clinic | `maps/clinic/clinic.png` | `references/outside/clinic outside.png` | Clean white plaster and a bright blue door under a stone hood; inside it's cracked plaster and brown wood. |
| Ruby's boutique | `maps/boutique/boutique.png` | `references/outside/boutique outside.png` | White boards with blue trim and a white glass door; inside it's plaster and a brown round-topped door. |
| Big Bro's Bistro (after the village's new bistro) | `maps/cafe/cafe.png` | your new spring village, cut to the bistro | Outside it's getting dark timber planks, stone corners and dark red awnings: make this one once that's painted, and give it a cut-out of the new bistro. |

**`new paintings/house interior.png`** (Kaitlyn's house)

```
The first picture is a room seen from above with its walls cut away. The second picture is the outside of the same building. Edit the first picture so its front door and the piece of front wall around it, at the bottom, look like the front of the building in the second picture. Keep everything else in the first picture exactly as it is: the same view, size, colors, light and ink outlines, the whole room and everything in it, the dark cut-away tops of the walls, and the dark empty space around it. The door stays in exactly the same place and exactly the same size, seen straight on, and the pieces of wall and the corner posts on either side of it keep the same shape and size.

Change the round-topped door into a square-topped door of plain vertical brown planks with a small square black iron latch, in a straight brown timber frame, filling the same space up to where the top of the arch is now. Change the cracked cream plaster beside it to smooth, clean mint green plaster, framed by the same warm brown timber posts and a brown timber board along the bottom.

No people, no animals, no words or letters anywhere.
```

**`new paintings/music.png`** (The music shop)

```
The first picture is a room seen from above with its walls cut away. The second picture is the outside of the same building. Edit the first picture so its front door and the piece of front wall around it, at the bottom, look like the front of the building in the second picture. Keep everything else in the first picture exactly as it is: the same view, size, colors, light and ink outlines, the whole room and everything in it, the dark cut-away tops of the walls, and the dark empty space around it. The door stays in exactly the same place and exactly the same size, seen straight on, and the pieces of wall and the corner posts on either side of it keep the same shape and size.

Change the round-topped door into a square-topped brown wooden door with six small glass panes in its upper half and a wooden panel below, and a low fan-shaped window above it, all in a straight brown timber frame, filling the same space up to where the top of the arch is now. Change the cracked plaster beside it to clean cream plaster crossed by brown timber beams, with a low band of grey stones along the bottom.

No people, no animals, no words or letters anywhere.
```

**`new paintings/bar.png`** (The Tipsy Toad)

```
The first picture is a room seen from above with its walls cut away. The second picture is the outside of the same building. Edit the first picture so its front door and the piece of front wall around it, at the bottom, look like the front of the building in the second picture. Keep everything else in the first picture exactly as it is: the same view, size, colors, light and ink outlines, the whole room and everything in it, the dark cut-away tops of the walls, and the dark empty space around it. The door stays in exactly the same place and exactly the same size, seen straight on, and the pieces of wall and the corner posts on either side of it keep the same shape and size.

Keep the round-topped plank door with its black iron strap hinges. Change the wooden arch around it to an arch of pale grey-tan cut stones, and change the plaster beside it and the wooden corner posts to walls of the same rough grey-tan stone blocks.

No people, no animals, no words or letters anywhere.
```

**`new paintings/fishshop.png`** (The Chumgrinder)

```
The first picture is a room seen from above with its walls cut away. The second picture is the outside of the same building. Edit the first picture so its front door and the piece of front wall around it, at the bottom, look like the front of the building in the second picture. Keep everything else in the first picture exactly as it is: the same view, size, colors, light and ink outlines, the whole room and everything in it, the dark cut-away tops of the walls, and the dark empty space around it. The door stays in exactly the same place and exactly the same size, seen straight on, and the pieces of wall and the corner posts on either side of it keep the same shape and size.

Change the round-topped door into a square-topped door of faded teal blue vertical planks with a black iron handle and a small ring of old rope hung on it, in a straight weathered brown timber frame, filling the same space up to where the top of the arch is now. Change the plaster beside it to weathered blue-grey vertical boards, with worn brown timber posts at the corners.

No people, no animals, no words or letters anywhere.
```

**`new paintings/clinic.png`** (Doc's clinic)

```
The first picture is a room seen from above with its walls cut away. The second picture is the outside of the same building. Edit the first picture so its front door and the piece of front wall around it, at the bottom, look like the front of the building in the second picture. Keep everything else in the first picture exactly as it is: the same view, size, colors, light and ink outlines, the whole room and everything in it, the dark cut-away tops of the walls, and the dark empty space around it. The door stays in exactly the same place and exactly the same size, seen straight on, and the pieces of wall and the corner posts on either side of it keep the same shape and size.

Keep the door's round top, but make it a bright blue door of vertical planks with a small round brass handle, and change the wooden arch around it to a smooth pale grey stone one. Change the cracked plaster beside it to spotless smooth white plaster with a low band of pale stone along the bottom, and keep the warm brown timber posts at the corners.

No people, no animals, no words or letters anywhere.
```

**`new paintings/boutique.png`** (Ruby's boutique)

```
The first picture is a room seen from above with its walls cut away. The second picture is the outside of the same building. Edit the first picture so its front door and the piece of front wall around it, at the bottom, look like the front of the building in the second picture. Keep everything else in the first picture exactly as it is: the same view, size, colors, light and ink outlines, the whole room and everything in it, the dark cut-away tops of the walls, and the dark empty space around it. The door stays in exactly the same place and exactly the same size, seen straight on, and the pieces of wall and the corner posts on either side of it keep the same shape and size.

Change the round-topped door into a square-topped white door with one tall glass pane in its upper part and a white wooden panel below, with a small glass window over it, in a straight blue-grey painted frame, filling the same space up to where the top of the arch is now. Change the plaster beside it to clean white horizontal boards, and the corner posts to blue-grey painted ones.

No people, no animals, no words or letters anywhere.
```

**`new paintings/cafe.png`** (Big Bro's Bistro (after the village's new bistro))

```
The first picture is a room seen from above with its walls cut away. The second picture is the outside of the same building. Edit the first picture so its front door and the piece of front wall around it, at the bottom, look like the front of the building in the second picture. Keep everything else in the first picture exactly as it is: the same view, size, colors, light and ink outlines, the whole room and everything in it, the dark cut-away tops of the walls, and the dark empty space around it. The door stays in exactly the same place and exactly the same size, seen straight on, and the pieces of wall and the corner posts on either side of it keep the same shape and size.

Change the round-topped door into a square-topped dark wooden door with a glass pane in its upper half and a wooden panel below, like the one outside, in a straight dark timber frame, filling the same space up to where the top of the arch is now. Change the cracked plaster beside it to dark weathered timber planks, and the corner posts to rough grey stone.

No people, no animals, no words or letters anywhere.
```

The house has a second painting with its fires lit (`house interior (fires).png`). You don't need to make that one again: I'll
put the new front wall into it too.

## Mount Smoky's fishing pictures: "painted anime style", Shape **Landscape**

What the screen shows while she fishes. The old ones are a river under snowy peaks, which isn't Mount Smoky. Now she
fishes from the bank of the clear pool at the foot of the cascades, so this is the view from there. If the generator takes a
picture, give it `maps/mountain/mountain_spring.png` for the look.

- **Upscale each to about 2700 x 1500** (2x). One Landscape painting does for both screens: I cut the tall one from its
  middle. So keep **the waterfall and the open water in the middle third**.
- The **bottom half of the middle must be clear, open water** right down to the bottom edge: the line, the fish's shadow
  and its leaps are there. Keep rocks, ferns and flowers to the two bottom corners.
- Make spring first, and the others from it, so nothing moves from season to season. I'll set the falls and the water moving.

| Save as | Description |
|---|---|
| `new paintings/fishing_spring.png` | painted anime style game background, soft watercolor colors with thin dark ink outlines, the view across a wide calm clear mountain pool from its grassy bank in the Great Smoky Mountains in spring, a small white cascade pouring between mossy grey boulders into the far side of the pool in the center of the picture, more little cascades of the creek stepping up the forested hillside behind it, rounded river stones showing under the clear green water, open water filling the whole lower half down to the bottom edge, pink and white rhododendrons and ferns only in the two bottom corners, dark hemlocks and fresh green tulip trees on both sides, soft blue hazy rounded ridges in the distance, gentle morning light, no people, no animals, no text |
| `new paintings/fishing_summer.png` | the same mountain pool in summer, exactly the same layout, the cascade in the center, open clear water filling the lower half, deep green forest, ferns and black-eyed susans in the two bottom corners, a soft blue haze over the ridges, warm light dappling the water, no people, no animals, no text |
| `new paintings/fishing_fall.png` | the same mountain pool in autumn, exactly the same layout, the cascade in the center, open clear water filling the lower half with a few red and gold leaves floating near the edges, blazing orange, scarlet and gold trees among dark green hemlocks and their reflections, golden afternoon light, no people, no animals, no text |
| `new paintings/fishing_winter.png` (optional) | the same mountain pool in winter, exactly the same layout, the cascade in the center still running between icicles, ice along the edges of the pool with open dark clear water filling the middle of the lower half, snow on the boulders, banks and hemlocks, pale misty ridges, soft cold light, no people, no animals, no text |

Winter is optional because there's no winter fishing on the mountain now: the game says the pond is frozen solid. The new
map's pool is only partly frozen, so if you make this one I can open it for winter fishing.

## Battle backgrounds for the new garden and Mount Smoky: "painted anime style", Shape **Landscape**

The old ones match the old maps. These eight are made wide, for the wide-screen battles to come, and I can cut the
tall ones for phones from their middles, so each is made only once.

- **Upscale each to about 2700 x 1500** (2x).
- **Flat, open, empty ground fills the whole lower half**, from edge to edge: the party stands on the left and the
  pests on the right. Nothing taller than grass on it.
- **The best of the scenery in the middle third** (a phone shows only about that much), with the rest carrying on to both sides.
- The ground starts a little above the middle of the picture, at the same height in every season. Make spring first and the
  others from it.
- If the generator takes a picture, give it the map (`maps/garden/garden_spring.png`, `maps/mountain/mountain_spring.png`).

| Save as | Description |
|---|---|
| `new paintings/battle_garden_spring.png` | painted anime style game battle background, soft watercolor colors with thin dark ink outlines, a cozy cottage garden in spring seen at eye level from the open lawn, flat short green grass with a few tiny flowers filling the whole lower half from edge to edge, behind it in the center a low curved hedge with white and pink flowers and a rustic brown picket fence, to the right a small cottage with pale green walls, dark timber framing, a brown shingle roof and a wooden porch, to the left a wooden pergola over a raised garden bed, pink cherry trees in blossom, an old live oak with a little spanish moss, soft blue sky with light clouds, gentle afternoon light, no people, no animals, no text |
| `new paintings/battle_garden_summer.png` | the same cottage garden battle background in summer, exactly the same layout, lush deep green lawn filling the whole lower half, sunflowers, roses and lavender along the hedge and fence, full green trees, bright blue sky with big white clouds, warm bright sunlight, no people, no animals, no text |
| `new paintings/battle_garden_fall.png` | the same cottage garden battle background in autumn, exactly the same layout, golden green lawn with a scattering of flat fallen leaves filling the whole lower half, chrysanthemums along the hedge, pumpkins on the cottage porch, orange, red and gold trees, warm light in the cottage windows, golden late afternoon sky, no people, no animals, no text |
| `new paintings/battle_garden_winter.png` | the same cottage garden battle background in winter, exactly the same layout, smooth untouched snow filling the whole lower half, snow on the hedge, the fence, the pergola and the cottage roof, holly with red berries, bare branches, warm light in the cottage windows, a pale cold sky, no people, no animals, no text |
| `new paintings/battle_mountain_spring.png` | painted anime style game battle background, soft watercolor colors with thin dark ink outlines, a grassy mountain meadow in the Great Smoky Mountains in spring seen at eye level, flat short grass with a faint dirt trail and a few tiny wildflowers filling the whole lower half from edge to edge, behind it in the center layers of rounded blue hazy forested ridges fading into mist, a split-rail fence and pink and white rhododendrons along the back of the meadow, a white dogwood in bloom to the right, tall dark hemlocks and mossy grey boulders at the far left and right edges, soft morning light, no people, no animals, no text |
| `new paintings/battle_mountain_summer.png` | the same Smoky Mountains meadow battle background in summer, exactly the same layout, deep green grass filling the whole lower half, black-eyed susans and ferns along the fence, full green forest, a thick soft blue haze over the ridges, big white clouds, warm light, no people, no animals, no text |
| `new paintings/battle_mountain_fall.png` | the same Smoky Mountains meadow battle background in autumn, exactly the same layout, golden grass with a few flat fallen leaves filling the whole lower half, blazing orange, scarlet and gold trees on the ridges among dark green hemlocks, golden afternoon light with mist in the valleys, no people, no animals, no text |
| `new paintings/battle_mountain_winter.png` | the same Smoky Mountains meadow battle background in winter, exactly the same layout, smooth untouched snow filling the whole lower half, snow on the fence, the boulders and the hemlocks, bare grey trees on pale blue misty ridges, a soft snowy sky, no people, no animals, no text |

## The other backgrounds, widened for the wide screen: Shape **Landscape**

These still match their places, so they only need to be **wider**: the same picture with more painted on both sides. Start
from the picture named, and **upscale to about 2700 x 1500**. Save them as `new paintings/wide <the same name>`. If
the generator can't widen a picture, describe the same scene as new with the words in the last column.

```
Widen this painting into a landscape picture. Keep the middle exactly as it is: the same scene, size, colors, light, outlines and horizon. Paint more of the same scene to the left and to the right so it carries on naturally, with the ground in the lower half staying flat, open and empty from edge to edge. No people, no animals, no text.
```

| Start from | What to add at the sides |
|---|---|
| `backdrops/trail_spring.png`, `trail_summer`, `trail_fall`, `trail_winter` | more longleaf pines, palmettos and sea oats, the lake carrying on behind them to the left |
| `backdrops/beach_spring.png`, `beach_winter` | dunes with sea oats and more sand fence to the left, open gulf and waves to the right past the dock |
| `backdrops/forest_spring.png` | more huge mossy trunks, ferns and mist on both sides |
| `backdrops/deepwoods_spring.png` | more twisted roots, boulders and dark trees, the creek carrying on to both sides |
| `scenes/fishing_gulf.png`, `fishing_gulf_night` | open gulf to both sides, the dock's planks along the whole bottom edge (the two must still line up with each other) |
| `scenes/Title.png` | more garden beds, fence and golden morning haze to the left, the pond and willows to the right; Kaitlyn and the bluebird stay just as they are (leave out "no people, no animals") |

**New ones for the new places**, needed when their pests are made. Same rules as the garden's and the mountain's above.

| Save as | Description |
|---|---|
| `backdrops/swamp_spring.png` | painted anime style game battle background, soft watercolor colors with thin dark ink outlines, a southern cypress swamp seen at eye level, a flat open muddy bank with short grass filling the whole lower half from edge to edge, behind it dark still water with lily pads, tall bald cypress trees with knees and hanging spanish moss, a plank boardwalk and an old fish camp shack on stilts in the distance in the center, warm humid golden light through the moss, no people, no animals, no text |
| `backdrops/den_spring.png` | painted anime style game battle background, soft watercolor colors with thin dark ink outlines, the inside of a large rocky cave seen at eye level, a flat open sandy cave floor filling the whole lower half from edge to edge, behind it glowing blue and green mushrooms along the walls, a still dark pool, hanging stalactites, and in the center a huge messy nest of pine boughs under a blurry cave painting of a tall hairy figure, soft cool glow and deep shadows, no people, no animals, no text |
| `backdrops/backlane_spring.png` | painted anime style game battle background, soft watercolor colors with thin dark ink outlines, a narrow overgrown lane behind old village shops seen at eye level, flat weedy cobbles and packed dirt filling the whole lower half from edge to edge, behind it crooked board fences, crates and barrels by back doors, washing on a line, and an old stone well in the center, soft late afternoon light, cozy and a little mysterious, no people, no animals, no text |

(`backdrops/beach_summer.png` and `beach_fall.png` would be new too, if you want them; spring's is used for both now.)

## A fight in the water: "Painted Anime", Shape **Landscape**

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

Make it wide like the battle backgrounds above (upscale to about 2700 x 1500), with the dock's edge in the middle third.

## The spooky graveyard (after an event, to be decided): backdrop and pests

Its map is done (`maps/graveyard/graveyard_spooky.png`). This is where the higher-level graveyard pests live.

Battle backdrops, "painted anime style", Shape **Landscape** (wide, like the battle backgrounds above):

| Save as | Description |
|---|---|
| `backdrops/graveyard_spooky.png` | painted anime style game battle background, a clearing in a dark spooky woodland graveyard at night, flat open dead grass and low purple mist filling the lower half, behind it cracked tilted headstones, a bare twisted willow and dead trees, eerie green light, a sickly moon, no people, no animals, no text |

Pests, AutoSprite, the same way as the forest's: a base image, then walk, stance and attack. Prompt: "high
quality pixel art, a <description>, facing toward the left side of the screen. RPG enemy sprite, thin black
outline, plain empty background, no shadow". They should look troublesome, not friendly.
(The Will-o'-the-Wisp is made already, for the Deeper Woods, and could live here too.)

| Save as | Description |
|---|---|
| `enemies/gnome/` | a zombie garden gnome, cracked and mossy, glowing green eyes, a chipped pointy red hat |
| `enemies/bats/` | a small swarm of three bats flapping together |
| `enemies/mole/` | a grumpy mole with huge digging claws, a little miner's lamp on its head |
| `enemies/scarecrow/` | a possessed scarecrow in a tattered coat and straw hat, a stitched sack face with glowing eyes |
| `enemies/pumpkin/` | the boss: a huge rotting prize pumpkin turned jack-o'-lantern, a blue ribbon still pinned on, vines for arms, a mean carved grin |

## A new place: the wild cove and its sea cave: "painted anime style"

Saved in a folder of its own under `maps/`, as the other new places are.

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

## The opening's funeral: AutoSprite

Everything here is optional: the scene plays now with what there is (umbrellas drawn in code, everyone's usual faces and
clothes). The faces and the umbrella sheets take over by themselves once they're built (`python tools/build_people.py
<name>`); the coffin and the frog I put in once they're made.

**1. Sad faces (the one that matters most: Doc is giving bad news with a smile).** Head and shoulders, made from each
person's own standing picture, saved in their folder as `portrait sad.png`:

> Head and shoulders portrait of the same person in the same style and clothes, facing the viewer, a quiet, grieving
> expression, eyes lowered a little and shining, eyebrows drawn together, mouth closed and turned down, clean cel shading,
> thin dark outline, plain white background, no text

| Save as | Their own way of being sad |
|---|---|
| `people/Doc McSleepy/portrait sad.png` | exhausted and ashamed, glasses a little low, looking down at his hands |
| `people/Lil Raisin/portrait sad.png` | eyes red, holding it together for someone else's sake |
| `people/Sister Colette/portrait sad.png` | calm and solemn, eyes closed, one dark tear of eyeliner |
| `people/Chason Huge/portrait sad.png` | jaw tight, trying hard not to cry, and not quite managing |
| `people/Cap'n Dolph/portrait sad.png` | cap off and held to his chest, a small crooked smile that doesn't reach his eyes |
| `people/Phillip Stein/portrait sad.png` | no sly grin at all, looking off to one side |
| `people/Scooter Pluckett/portrait sad.png` | openly crying, not minding who sees |
| `people/Ginger Vedder/portrait sad.png` | looking down, a hand at her collar |
| `people/Gerald Baker/portrait sad.png` | hat off, held in both hands, white hair flattened, eyes wet |
| `people/Ruby Sephora/portrait sad.png` | dark glasses pushed up, mascara just starting to run |

Any other face works the same way: `portrait angry.png`, `portrait laughing.png`. A line asks for one as
`face:'lil-angry'`. (`portrait thinking of lil.jpg` is in the game: Phil wears it when he talks about her.)

**2. The umbrella, as one picture** to hand to AutoSprite with each person, so they all match:

> A plain black umbrella, open, seen from slightly above at a three-quarter angle, a dark wooden crook handle, simple
> folds, a soft grey shine along one panel, clean cel shading, thin dark outline, isolated on a plain grey background

**3. Everyone holding it.** If you like, dress them for a funeral first (a new standing picture in darker clothes), then make
only these, not all eight directions. The game turns each sheet to the nearest way it needs, so **27 sheets do it** rather
than 160. 256 px cells, 25 frames, on grey, the same size in the cell as their usual walk.

| Who | Standing (`iso_custom_umbrella_idle_<dir>.png`) | Walking (`iso_custom_umbrella_walk_<dir>.png`) | Clothes, if you change them |
|---|---|---|---|
| Sister Colette | `down` | `southeast` | her own are right already |
| Doc | `right` | `southeast` | a black suit and tie under the white coat, or no coat |
| Lil | `right` | `southeast` | a plain black dress and flats, hair tied back, no cap |
| Chason | `up` | `southeast`, `northwest` | a black suit, straining at the shoulders, with the gold shoes |
| Cap'n | `up` | `southeast`, `northwest` | a wrinkled black blazer over shorts, and his one nice pair of flip-flops |
| Phil | `up` | `southeast`, `northwest` | a black shirt and tie, no apron |
| Scooter | `up` | `southeast`, `northwest` | his one good shirt, buttoned all the way, the dobro on his back |
| Ginger | `up` | `southeast`, `northwest` | a dark green dress with a black cardigan, a pressed flower pinned on |
| Gerald | `up` | `southeast`, `northwest` | an old brown suit, a tulip in the lapel |
| Ruby | `up` | `southeast`, `northwest` | a long black wrap dress, one red scarf |

Make one person's first and look at it in the scene (`?opening=square`) before making the rest.

**4. The coffin**, in the characters' style, not the maps':

| Save as | Description |
|---|---|
| `people/props/coffin.png` | a simple closed wooden coffin, warm polished pine with brass handles, a spray of sunflowers and white lilies laid along its lid, seen from slightly above at a three-quarter angle with its head end to the upper right, clean cel shading, thin dark outline, isolated on a plain grey background |

In the scene it can rest on the church steps as Kaitlyn arrives, then beside the grave for the service.

**5. The frog** ("Hi little buddy!"), and every frog in the garden with him:

| Save as | Description |
|---|---|
| `creatures/Frog hop-spritesheet.png` | a small round bright green tree frog with a pale belly and big golden eyes, side on, facing right, one whole hop: crouch, spring, legs stretched out in the air, landing, settling. 256 px cells, the frog drawn small enough that its highest leap stays in the cell |
| `creatures/Frog idle-spritesheet.png` | the same frog sitting, throat puffing, one slow blink, looping |
| `creatures/Frog happy-spritesheet.png` | the same frog, from the front, looking up and bouncing on the spot with its mouth open in a big smile |

## The villagers' other faces: AutoSprite

The same way as the sad ones above: head and shoulders from each person's own standing picture, the same clothes, on plain white.
Save each in their folder under the name shown. The build finds them by name, and a line asks for one as `face:'lil-angry'`, so
they can go in a few at a time. Everyone's usual face is their neutral one already.

> Head and shoulders portrait of the same person in the same style and clothes, facing the viewer, <the face below>, clean cel
> shading, thin dark outline, plain white background, no text

| Folder | Save as | The face |
|---|---|---|
| `people/Lil Raisin/` | `portrait friendly.png` | a bright, welcoming smile, head tilted |
| | `portrait flustered.png` | blushing hard, eyes to one side, biting a smile |
| | `portrait furious.png` | eyebrows down, teeth showing, cheeks red |
| | `portrait batting eyelashes.png` | lashes lowered, chin on one shoulder, a hopeful little smile |
| `people/Cap'n Dolph/` | `portrait grin.png` | a wide, crooked, sunburned grin |
| | `portrait chuckle.png` | eyes shut, laughing at his own joke |
| | `portrait concentrating.png` | brows deeply furrowed, tongue at the corner of his mouth |
| `people/Doc McSleepy/` | `portrait grin.png` | a small, surprised, delighted smile |
| | `portrait bashful.png` | pink in the cheeks, looking down past his glasses |
| | `portrait anxious.png` | eyes closed, a nervous smile, a drop of sweat on his brow, one hand behind his head |
| | `portrait contemplating.png` | one eyebrow raised, a hand on his chin |
| `people/Chason Huge/` | `portrait grin.png` | a huge, warm grin |
| | `portrait pumped.png` | flexing, veins out, shouting with joy |
| | `portrait just do it.png` | crouched forward, both hands out and open, yelling encouragement with his whole face |
| | `portrait talking.png` | mouth open mid-sentence, one finger up |
| `people/Phillip Stein/` | `portrait no drink.png` | his usual sly calm, hands empty |
| | `portrait grin.png` | a slow, sly grin |
| | `portrait shaking.png` | shaking a cocktail shaker by his ear, one eyebrow up |
| | `portrait hands on chin.png` | leaning on the bar, chin on both hands, listening |
| `people/Ruby Sephora/`, `people/Ginger Vedder/`, `people/Gerald Baker/` | `portrait happy.png` | a real smile, each their own: Ruby's dazzling, Ginger's small and surprised, Gerald's all in the eyes |
| | `portrait blush.png` | in love and trying to hide it |
| `people/Sister Colette/` | `portrait eyes closed.png` | exactly her usual face, eyes closed |
| `people/Panama/` | `portrait grin.png`, `portrait laughing.png`, `portrait cigar.png`, `portrait warning.png` | his big grin; mouth wide open, laughing; smoking a cigar, pleased with himself; suddenly, completely serious |

**The "eureka" face** (optional, for later): the same person, eyes huge, mouth a small round o, one finger pointing straight up as if
they've just cracked the case. `portrait eureka.png`, for everyone who's at Raisin Hell.

## The notice board: "painted anime style", Shape **Landscape**

`menus/notice board.png` (the one in the game now is drawn in code):

> An empty cork notice board filling the whole picture, seen straight on, a thick frame of warm, weathered wooden planks with iron
> corner brackets, a small carved wooden sign hanging at the top middle with nothing written on it, soft light from the upper
> left, a few old pin holes and one brass tack in the corners, hand-painted anime background style, clean ink outlines, no
> papers, no words, no people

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

**Things drawn in the game** (Perchance, painted anime style, plain white background, cut out like the Heartwood). The brambles
and the unlit lantern are made; start this one from `maps/veil lantern.png` so the two match:

| Save as | Shape | Description |
|---|---|---|
| `maps/veil lantern lit.png` | **Portrait** | the same old black iron lantern on its twisted iron post, lit with a soft violet flame, a faint violet glow around it, ivy curling up the post, seen from above at a three-quarter angle, painted anime style, plain white background, no text |

## Dizzy, and the rest of the new opening: AutoSprite

The opening plays now with stand-ins (`?opening`): Dizzy is Bella made brown and striped. **This is the art the opening needs most.**

**The picture to start from**, saved as `party/Dizzy/dizzy.png`:

> A very old, medium-sized brindle mutt, standing side on, facing left, full body, a dark brown coat with black tiger stripes, a white
> frosted muzzle and eyebrows, cloudy kind eyes, one ear up and one folded over, a thin tail, knobbly legs a little stiff, a worn red
> collar with a round brass tag, clean cel shading, thin dark outline, on a plain grey background

**1. What the opening uses**, all side on and facing left, 256 px cells, on grey, in `party/Dizzy/`:

| Save as | The move |
|---|---|
| `Dizzy-stand.png` | standing, breathing slowly, tail giving one hopeful wag (loop) |
| `Dizzy-walk.png` | a slow, stiff, hobbling walk, head low (loop, one stride) |
| `Dizzy-fall.png` | loses her footing going down some steps and tumbles once, ending flat on her side (once) |
| `Dizzy-lie.png` | lying on her side, head down, breathing slowly (loop) |
| `Dizzy-get up.png` | from lying down, gets up front legs first, wobbles, stands (once) |
| `Dizzy-wet.png` | standing soaked, fur plastered flat and dripping, shivering, looking up (loop) |
| `portrait.png` | head and shoulders, facing the viewer, gentle, a bit confused, on plain white |

**2. For walking about the map** (she leads for a while when Kaitlyn's gone): `iso_idle_<dir>` and `iso_walk_<dir>`, all eight
directions, like the townsfolk.

**3. In a fight**, facing right: `stance`, `attack` (a toothless bite that mostly gums it), `rest` (turns round twice, lies down, sighs), `victory` (one
small hop, then sits down to recover).

**4. At the end**: `Dizzy-puppy stand.png`, `Dizzy-puppy run.png` (the same dog at ten weeks: the same stripes and one folded ear, huge paws, running flat out
with her tongue out), and `Dizzy-puppy stairs.png` (running up steps, not tripping).

**Kaitlyn**, from her own standing picture, 256 px cells, on grey (`party/Kaitlyn/opening/`):

| Save as | The move |
|---|---|
| `Kaitlyn-kneel right.png` | drops to one knee, facing right, and strokes something in front of her, low down (the petting loops) |
| `Kaitlyn-kneel up.png` | kneels with her back to us, pushes a seed into the ground with both hands, pats it down |
| `Kaitlyn-wind nw.png` | at the grave: standing still, seen from behind and to the side, facing up and to the left (northwest, the same view as her northwest idle), her long hair and her flannel blown out to the left by a gust, then settling again (once, about 3 seconds). Start it from her northwest idle picture so she doesn't jump |

Only northwest is needed for the wind, unless we use it somewhere else later.

**Her face when Doc asks again where her parents are** (Perchance, "painted anime style" as her other faces, saved as
`party/Kaitlyn/kaitlyn-portrait-overwhelmed.jpg`; until it's there she uses her furious one):

> Head and shoulders portrait of the same young woman in the same style and clothes, long wavy ginger hair, green eyes, freckles, green plaid
> flannel over a white shirt, facing the viewer, overwhelmed, angry and crying at once, eyebrows drawn hard together, eyes wide and
> brimming, tears running down both cheeks, mouth open mid-shout, cheeks flushed, hair a little wet from the rain, clean cel shading,
> dark outline, plain white background, no text

## Knocked out: one picture each (AutoSprite or Perchance)

Kaitlyn can be knocked out in a fight now, and the others fight on (Dec 20). These are still pictures, shown where they fell until someone
wakes them. Start each from that friend's own battle picture so the size and colours match, side on, facing **right**, on plain white, nothing
on the ground under them, no shadow. Funny and cozy rather than sad: nobody's badly hurt. Until then Kaitlyn uses her kneeling picture, and
the friends their usual stance, faint. Tell me when some are in and I'll put them in the game.

| Save as | Description |
|---|---|
| `party/Kaitlyn/kaitlyn - knocked out.png` | flat on her back with her knees up, one arm flung out, her flute rolled out of her hand, eyes as swirls, hair fanned out, a leaf stuck in it |
| `party/Kaitlyn/outfits/lime bikini/kaitlyn - knocked out.png` | the same pose in her bikini (the lime one, as her other sheets), the flute beside her |
| `party/Ivy/ivy - knocked out.png` | on her back in a loose S, pale belly up, tongue out, eyes as swirls |
| `party/Tiny One/tiny one - knocked out.png` | flat on his back, both feet straight up, wings spread, beak open, one loose feather |
| `party/Tituba/tituba - knocked out.png` | flopped on her side, all four legs stuck out stiffly, tongue tip showing, one eye open a crack to see if anyone's watching |
| `party/Tex/tex - knocked out.png` | upside down on his shell, legs in the air, head hanging out, looking resigned (close to his `fumble` pose) |
| `party/Dizzy/dizzy - knocked out.png` | lying flat on her side, legs stretched out, tongue on the ground, tail up a little as if still wagging |
| `party/Dracula/dracula - knocked out.png` | stretched out very straight on his back, arms crossed on his chest, as if it were on purpose, cape spread neatly |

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

**The Onighee** (`enemies/onighee/`, facing left, 512 px cells as it's big):

> A pale, long-limbed creature the size of a tall child, crouched low on its hands and feet, thin grey arms too long for it, its whole head
> and back covered in long wet black hair, two small bright round eyes showing through, clay under its fingernails, unsettling and sad
> rather than gory, high quality pixel art, thin black outline, plain empty background, no shadow

| Save as | The move |
|---|---|
| `onighee-stance` | crouched, swaying, head tilting one way and the other (loop) |
| `onighee-walk` | skitters sideways fast on all fours (loop) |
| `onighee-attack` | springs, claws out, and back |
| `onighee-split` | its head comes slowly apart into two smaller ones, one longer-haired than the other (once) |
| `onighee-two stance` | the same body with two heads, arguing (loop) |
| `onighee-two attack` | both heads bite at once, and bump into each other |
| `onighee-cornered` | backed up and low, hair on end, shaking (loop) |
| `onighee-calm` | sitting, arms round its knees, rocking, its eyes half closed (loop) |

**The Heartwood's last stage**, as the six before it (a white background, the same light): `maps/garden/heartwood 7 eternal.png`

> An enormous ancient magical tree seen from above at a three-quarter angle, far wider and taller than the last, a vast spreading crown of green and gold
> leaves with soft lights hanging in it like stars, a huge trunk of silver-brown bark with glowing green-gold veins, great roots arching out
> of the grass with small white flowers between them, a low branch with a worn red dog collar hung on it, painted anime style, plain white
> background, no text

## Dracula: AutoSprite

He's playable now (`?alltest&dracula`) with Kaitlyn's frames in black clothes. Two looks: the calm one first, as it's the one in the party.

**`party/Dracula/dracula.png`**

> A tall, slim vampire count, standing side on facing right, full body, pale skin, sharp handsome features, swept-back black hair with a widow's peak
> and silver at the temples, red eyes, small neat fangs, a long black coat with a high collar and dark red lining, a waistcoat with one button
> done up wrong, a ruffled white cravat, polished boots, a narrow straight sword at his hip with a blue stone in its guard, proud and slightly
> ridiculous, clean cel shading, thin dark outline, on a plain grey background

| Save as | What |
|---|---|
| `Dracula-stance-spritesheet.png` | on guard, cape stirring (loop) |
| `Dracula-ready-spritesheet.png` | drawn up tall, sword raised, waiting for someone to be impressed (loop) |
| `Dracula-attack-spritesheet.png` | one very fast, straight slash, blue flame trailing off the blade, the blade back down by the last frame |
| `Dracula-spell-spritesheet.png` | sweeps his cape open with both arms, and closes it |
| `Dracula-bats-spritesheet.png` | comes apart into a cloud of bats, and back together |
| `Dracula-victory-spritesheet.png` | a deep bow, peeking up to see who's clapping |
| `Dracula-down.png` | flat on his back, one arm over his eyes, theatrically |
| `portrait.png` | his usual face: haughty |
| `portrait grin.png`, `portrait offended.png`, `portrait sad.png`, `portrait amazed.png` | fangs out, delighted; deeply wounded; looking down at something small in his hand; eyes wide, having seen a microwave |
| `iso_idle_<dir>`, `iso_walk_<dir>` | all eight, for walking about town. He can have Lil's big straw sunhat on in a second set |

**As the boss** (`enemies/dracula/`, facing left, 512 px cells): the same man, thinner, the coat torn, hair loose, eyes burning, a dark red glow
behind him. `stance`, `attack` (the sword), `attack2` (hellfire from under the cape), `bite` (looms, mouth open, then stops).

**The Heart Collector** (`enemies/collector/`, facing left, 512 px cells):

> A tall, thin, hooded figure in a long dusty black robe like a bailiff's, no face to be seen in the hood but two small reading glasses catching the light, long
> grey fingers, a huge iron-bound ledger under one arm and a set of brass scales in the other hand with a small glowing red heart in one pan and an
> artichoke in the other, a belt hung with little glass jars each holding a faint red light, high quality pixel art, thin black outline, plain
> empty background, no shadow

`stance`, `attack` (reaches out and plucks), `attack2` (slams the ledger shut), `audit` (counts on his fingers, peering at the scales).

## The story's other bosses and people: AutoSprite

| Folder | Description | Moves |
|---|---|---|
| `enemies/doll/` | a soaked old-fashioned rag doll as tall as a room, yarn hair hanging, one button eye, a torn blue dress, stuffing at the seams, a long row of clumsy stitches down her middle, holding out her skirt | `stance`, `attack` (a curtsey that comes down hard), `attack2` (dances), `split` (tears in two down the stitches) |
| `enemies/doll left/`, `enemies/doll right/` | the two halves, each with one arm, one leg and half a face, hopping, stuffing trailing | `stance`, `attack` |
| `enemies/captain/` | a ghostly sea captain, upright and worn out, faded blue coat with tarnished buttons, grey beard, a brass spyglass, see-through at the edges | `stance`, `attack` (a cutlass), `attack2` (points, and the guns answer), `kneel` |
| `people/Captain/` | the same man to talk to | `portrait.png`, `portrait relieved.png` |
| `people/Deckhand/`, `people/Ship's Cook/` | two ghostly sailors, kind faces, see-through at the edges | `iso_idle_down`, `iso_walk_<dir>` |

**The dungeons' pests**, the usual way ("high quality pixel art, a <description>, facing toward the left side of the screen. RPG enemy sprite, thin
black outline, plain empty background, no shadow"; `stance`, `walk`, `attack`):

| Folder | Description |
|---|---|
| `enemies/cricket/` | a big pale cave cricket with feelers twice as long as itself, legs bent to spring |
| `enemies/crayfish/` | a blind white cave crayfish, heavy claws raised, sulking |
| `enemies/bilgerat/` | a fat ship's rat with a stolen spoon through its belt |
| `enemies/barnacle/` | a crab so covered in barnacles it looks like a rock with eyes |
| `enemies/drowned/` | a drowned deckhand, seaweed for hair, arms out, more lonely than fierce |
| `enemies/deadgull/` | the ghost of a seagull that hasn't noticed it's dead, one flip-flop in its beak |
| `enemies/candle/` | a little floating candle flame with a grumpy face and a trail of wax |
| `enemies/roothand/` | a hand made of pale twisted roots reaching up out of the earth |
| `enemies/glowmoth/` | a huge soft moth, its wings patterned with sleepy glowing eyes |
| `enemies/bramblehound/` | a wolf-sized hound woven out of black brambles, thorns for teeth |
| `enemies/grub/` | a fat grey grub with a dim violet glow in its belly, chewing |

## Treasure chests, Doc's films and other small things: AutoSprite items

In the game now with drawings made in code. The usual item words go on the end ("high quality pixel art, thin black outline, isolated on pure white
background, centered").

| Save as | Description |
|---|---|
| `items/chest closed.png`, `items/chest open.png` | a small wooden treasure chest with brass bands and a big brass lock plate, seen from slightly above at a three-quarter angle; the same chest with its lid back, empty and dark inside |
| `items/chest raccoon.png` | the same chest with a raccoon's masked eyes and two paws showing under the lid |
| `shop items/Pot Roast.png` | a perfect steaming pot roast on a silver dish, with carrots, gleaming |
| `shop items/Artichoke.png`, `shop items/Artichoke Seeds.png` | a plump green artichoke; a seed packet with an artichoke on it |
| `crops/Artichoke` stages | as the other crops: sprout, young, grown, and `harvest Artichoke` |
| `shop items/Five-Heart Quiche.png` | a golden quiche with five artichoke hearts set in a ring on top, steam rising |
| `shop items/Quiche Recipe.png` | an old stained recipe card in careful handwriting, unreadable, one corner singed |
| `shop items/Nyltiak.png` | a narrow straight silver sword with a blue stone in the guard, a thread of blue flame along its edge |
| `shop items/Spyglass.png` | a brass spyglass, dented |
| `shop items/Tiny Metronome.png`, `Ball of Yarn.png`, `Tuning Fork.png`, `Heat Rock.png`, `Moss Blanket.png`, `Four-Leaf Clover.png`, `Lead Apron.png`, `Reflex Hammer.png`, `Stethoscope.png` | a tiny brass metronome; a ball of blue yarn, a little chewed; a steel tuning fork; a flat round stone glowing faintly orange; a small blanket of green moss with tiny flowers; a four-leaf clover pressed flat; a doctor's heavy blue lead apron; a small triangular rubber reflex hammer; a doctor's stethoscope, coiled |

**The films** (optional: the game makes its own from everyone's pictures). As the five X-rays you made, black background, pale blue-white: a foot with three fishhooks
and a sand dollar; a pair of hands wearing five rings and a price tag; a skull with one raised eyebrow; a knee; long thin hands; a little dog's belly with an earring, three
buttons and a receipt; a raccoon with a sandwich in it; a chest with a harmonica in the shirt pocket; two feet in very high heels; a spine; a pineapple
wearing a hat; one enormous blurred foot; an ordinary chest; an old woman's hand. And Sunshine's five: the same chest each time, a patch of dark in it growing until the last is black.

**Cooking** (optional, in code for now): `cooking/board.png`, `knife.png`, `pan.png`, `pot.png`, `spoon.png`, `bowl.png`, `shaker.png`, each on its own on white, seen from the front and a
little above.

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

## Small item pictures still missing: AutoSprite items

Style "pixel", quality "ultra", like the others: "<description>, high quality pixel art, thin black outline, isolated on
pure white background, centered".

| Save as | Description |
|---|---|
| `shop items/Heartwood Seed.png` | a smooth seed the size of a walnut, pale gold with a soft glow inside it, a faint leaf pattern on its shell |
| `shop items/Sprout.png` | a tiny green seedling with two round leaves sprouting from a pinch of soil (the Skill Trees' Sprouts) |
| `shop items/Starloam.png` | a small handful of dark violet soil sparkling with tiny golden stars |
| `shop items/Till the Far Rows.png` | a garden pitchfork stuck upright in a mound of fresh dark tilled soil |
| `shop items/Two More Rings.png` | a ring of round grey garden stones around a small mound of soil with a tiny fruit tree sapling |
| `shop items/Propranolol.png` | a small amber pharmacy pill bottle with a white cap and a blank white label, two round pale purple tablets beside it |
| `shop items/Sunshine Necklace.png` | a fine gold chain with a small round sun-shaped pendant, a warm yellow stone in its middle (from the opening, at the grave) |

## Panama, the traveling merchant

Like the other villagers, in Kaitlyn's style (clean cel shading, dark outline, on grey), then walk and idle
sheets in AutoSprite. Saved as `people/Panama/`.

| Save as | Description |
|---|---|
| `people/Panama/panama.png` | a cheerful traveling merchant, standing, full body, a straw panama hat, a colourful striped poncho, big dark sunglasses, a big smile under a dark mustache, sandals, clean cel shading, thin dark outline, on a plain grey background |
| `shop items/Panama Icon.png` | his calendar icon: a little pineapple wearing a tiny straw panama hat, high quality pixel art, thin black outline, isolated on pure white background, centered |

A curious sea turtle to swim near her in the water (the frogs' role at the pool) is a creature sheet like
the bluebird's (`creatures/Sea Turtle-spritesheet.png`); Panama's cart can be painted on the map.

## Gerald's cabin, inside (optional): "painted anime style", Shape **Square**

The same kind of room as the others (a dollhouse from above, the near wall cut low, the door in the middle of the bottom).
Give the generator `maps/bar/`'s painting as the second picture for the angle and the wall, and upscale to 2048 x 2048.

| Save as | Description |
|---|---|
| `maps/cabin/cabin.png` | the inside of a small one-room log cabin seen from above at a three-quarter angle, the near wall cut low, a plank door in the middle of the bottom wall; the front room painted white with black curtains at both windows; an old five-piece drum kit on a rag rug on the right; a pot-bellied stove on the left with a kettle; a neat bed with a patchwork quilt at the back left; shelves of seed jars with handwritten labels along the back wall; strings of drying herbs and garlic; pots of tulips under the windows; a workbench with pruning shears; a framed picture of two people beside a huge tree; warm lamplight, painted anime style, clean outlines, no people, no text |

## The villagers walking: AutoSprite

All of them are done (Ginger, Gerald and Ruby's came Dec 18), but Panama, above.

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

## The Bestiary's scarecrow (Dec 17)

The Bestiary puts up a scarecrow for a pest's moves to hit (drawn in code for now: `drawCrow` in js/10-menu-pause.js).
A painted one would match the pests. Save it on white; the game would cut it out like the pests' still pictures.

| Save as | Shape | Description |
|---|---|---|
| `menus/scarecrow.png` | **Portrait** | a friendly patchwork scarecrow standing on a wooden post, arms out on a crossbar, a faded red plaid shirt with straw poking from the cuffs and hem, a burlap sack head with stitched button eyes and a stitched smile, a floppy straw hat, a little straw at its feet, full body in frame, seen from the front at a slight angle, painted anime style, clean outline, plain white background, no text |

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
## Gear for the level-50 plan: AutoSprite items

What each is and where it's found: `drafts/level-50-balance-draft.md`, section 6. The usual item words go on the end ("high quality pixel art, thin black outline,
isolated on pure white background, centered").

| File | Description |
|---|---|
| `shop items/Rosewood Flute.png` | a dark reddish rosewood flute with silver keys, polished |
| `shop items/Bone Flute.png` | a pale old flute carved from a long bone, finger holes ringed with faded red paint |
| `shop items/Mourning Veil.png` | a long black lace mourning veil, folded, with a few fine pale roots woven through it |
| `shop items/Ink Pot.png` | a small round glass ink pot full of dark purple octopus ink, a tiny tentacle curling over its lip |
| `shop items/Cottonmouth Fang.png` | a pair of fang caps made from a cottonmouth's fangs, bone white, a drop of venom at the tip |
| `shop items/Blackthorn Fang.png` | a pair of fang caps made from black thorns, glossy, wickedly sharp |
| `shop items/Shed Silk.png` | a little wrap made from a snake's shed skin, translucent, stitched with silk thread |
| `shop items/Iguana Spine Crest.png` | a row of green iguana spines on a thin leather strap, to wear down a back |
| `shop items/Spanish Moss Shawl.png` | a small shawl woven of grey-green Spanish moss, soft and draping |
| `shop items/Bark Sleeve.png` | a small curled sleeve of dark living bark, with a sprig of new green leaves on it |
| `shop items/Rattle Charm.png` | a rattlesnake's rattle on a leather cord, with a turquoise bead |
| `shop items/Ouroboros Ring.png` | a small silver ring shaped like a snake eating its own tail, green gem eyes |
| `shop items/Tin Whistle.png` | a small tin penny whistle with a green mouthpiece |
| `shop items/Clay Ocarina.png` | a little round clay ocarina painted with sea-blue waves, a cord through it |
| `shop items/Bosun's Whistle.png` | an old brass bosun's call whistle on a chain, tarnished green |
| `shop items/Dawn Whistle.png` | a small whistle of pale golden wood with a sunrise carved on it, softly glowing |
| `shop items/Thimble Helmet.png` | a silver sewing thimble made into a tiny bird's helmet, with a chin strap |
| `shop items/Pirate's Plume.png` | a tiny pirate's hat with a long black frigatebird feather and a red band |
| `shop items/Moth-Wing Cloak.png` | a tiny cloak made of two pale glowing moth wings, dusty, with eye spots |
| `shop items/Hummingbird Feather.png` | a single iridescent green and ruby hummingbird feather, shimmering |
| `shop items/Moray Tooth Claws.png` | a set of cat claw caps made from moray eel teeth, curved and needle sharp |
| `shop items/Thornclaws.png` | a set of cat claw caps made from black bramble thorns |
| `shop items/Captain's Tricorn.png` | a small battered black tricorn hat with tarnished gold trim, a little seaweed on it |
| `shop items/Little Velvet Cape.png` | a tiny black velvet cape with a red lining and a silver clasp, cat sized |
| `shop items/Silent Collar.png` | a soft black velvet cat collar with no bell, a small moonstone at the front |
| `shop items/Gator Tooth.png` | one huge yellowed alligator tooth on a leather thong |
| `shop items/Ironwood Knot.png` | a heavy dark knot of root wood, gnarled and polished by teeth marks |
| `shop items/Barnacle Shell.png` | a tortoise shell cover crusted with barnacles and little shells |
| `shop items/Pocket Watch.png` | an old brass pocket watch on a chain, its glass cracked, stopped at four o'clock |
| `shop items/Old Spectacles.png` | a pair of small round wire spectacles with one cracked lens |
| `shop items/Muramasa.png` | a long curved katana with a black and crimson wrapped hilt and a dark wavy temper line along the blade, a faint red gleam |
| `shop items/Crissaegrim.png` | a slender, very light silver sword with a swept wing-shaped guard, faint after-images of the blade beside it |
| `shop items/Smoking Jacket.png` | a burgundy velvet smoking jacket with black silk lapels, folded |
| `shop items/Rusty Cutlass.png` | an old sailor's cutlass, rusted and chipped, a scrap of seaweed on its brass guard |
| `shop items/Violet Wax.png` | a lump of melted violet candle wax with drips down its side and a stub of black wick, a tiny violet flame on it |
| `shop items/Twilight Cloak.png` | a long cloak with a high collar, deep violet fading to midnight blue at the hem like the sky after sunset, tiny stars in the lining |
| `shop items/Signet Ring.png` | a heavy gold signet ring with a bat engraved on a black stone |
| `shop items/Empty Mirror.png` | an ornate silver hand mirror whose glass shows nothing but grey mist |
| `shop items/Bouncy Ball.png` | a small lime green rubber bouncy ball with a goofy smiling face on it |
| `shop items/Palmetto Charm.png` | a shiny brown palmetto bug wing case on a little chain, polished like a gem |

## New pests: the cove, the well, the Fermata, the catacombs, under the Heartwood: AutoSprite

What each does: `drafts/new-pests-draft.md`. The usual pest words round each: "high quality pixel art, <description>, facing toward the left side of the screen. RPG enemy
sprite, thin black outline, plain empty background, no shadow". Animations: stance, walk, attack.

| Folder | Description |
|---|---|
| `enemies/bingbong/` | a small round lime green fuzzy ball creature with stubby little arms and feet, big round eyes and a huge goofy grin, bouncing |
| `enemies/iguana/` | a big green iguana with a spiny crest and a dewlap, lounging, smug |
| `enemies/frigatebird/` | a black frigatebird with long hooked beak and a puffed-up red throat pouch, wings spread like a pirate's flag |
| `enemies/moray/` | a green moray eel leaning out of a hole in a rock, mouth open, needle teeth |
| `enemies/octopus/` | a reddish reef octopus with curling arms, one arm holding a bottle cap, crafty eyes |
| `enemies/palmetto/` | a huge brown palmetto bug cockroach, shiny wings, long feelers, unbothered |
| `enemies/mudpuppy/` | a speckled brown salamander with feathery red gills, wet and grinning |
| `enemies/jackbox/` | a battered old jack-in-the-box with a grinning clown on its spring, paint peeling, the crank turning by itself |
| `enemies/cannon/` | an old iron ship's cannon on a wooden carriage with wheels, rolling, a wisp of smoke from the muzzle |
| `enemies/weevils/` | a round ship's biscuit crawling with tiny black weevils, a few peeking out of holes |
| `enemies/bookworm/` | a fat pale bookworm in tiny round glasses chewing through an old book's pages |
| `enemies/hornworm/` | a huge fat green tomato hornworm with white stripes and a little red horn at its tail, munching a tomato leaf |
| `enemies/mourner/` | a tall stooped faceless figure of wet grey clay with arms hanging past its knees, a veil of fine pale roots over its head like a widow's, a dark hollow for a mouth, sorrowful, eerie |
| `enemies/molecricket/` | a big brown mole cricket with velvety fur, huge spade-like digging front claws, small eyes, dirt crumbs on it |
| `enemies/brambleknot/` | a rolling tangled ball of black thorny bramble vines, no face, sharp thorns sticking out, a few dark leaves |
| `enemies/pillbug/` | a giant grey pill bug roly-poly with shiny banded armour plates, many little legs, a mild face |
| `enemies/echo/` | a pale see-through ghostly shape of a small child made of faint sound waves, hollow inside, no features, glowing softly |
| `enemies/cicada/` | a hunched brown cicada nymph with dirt on it and big digging forelegs, its shell splitting down the back to show green wings inside |
| `enemies/tindrummer/` | an old wind-up tin toy soldier with a drum and drumsticks, chipped red and blue paint, a big key turning in its back |
| `enemies/claychild/` | two small crude figures of grey clay shaped like little children holding hands, thumbprints in the clay, simple scratched faces, eerie but sweet |
