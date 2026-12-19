# The to-do list before it was tidied (Dec 18, 2026)

Kept for the record: the whole list as it stood, with what was finished. What was still open then is in
`TODO.md`, which is the one to use.

---

# Garden Song to-do list
What's still to make or do, as of Nov 28, 2026 (new sections added Dec 12). Tick a box by changing `[ ]` to `[x]`.

## Next up: priorities (Dec 14)
Do these before the rest of the list, roughly in this order.

The list of every editor and tester is in `EDITOR-TOOLS.md`.

- [x] **Built Dec 14:** the boutique's inside (from the beach house's door; "Try on outfits" by its mirror opens the dress-up), the dune trail between the garden and the beach, the graveyard up the church square's top path, the Deeper Woods past the Deep Forest's new painting, their battle backgrounds and the gulf at night. Touch up their walls, front layers and props in the prop editor (their walls are a first trace; their front layers start empty).
- [ ] **The beach boutique:**
  - Its inside: the Perchance prompt is in `tools/perchance-prompts.md` under "Next up".
  - Its shopkeeper: you're making them.
  - Then: walls, front layer and props, a door from the beach, and the dress-up doll (`openBoutique()`) opened by talking to them, so outfit changes work in the game.
- [ ] **Replace Rosa and Old Pete:** you're making their characters, in Kaitlyn's style. Then I'll build their art (`build_people.py`), lines and schedules.
- [ ] **The opening:** build it from `drafts/opening-story-draft.md`.
  - The withered garden, Kaitlyn's duffel bag, the church and clinic are ready.
  - The graveyard and a few answers in the draft are still open (see below).
- [ ] **A trail between the garden and the beach:**
  - The idea: pines and palmettos, then a boardwalk past a lake, then dunes, after Gulf State Park and Lake Shelby. Its prompts (map and battle backgrounds) are in `tools/perchance-prompts.md` under "Next up".
  - The beach's pests move here; the beach keeps a low pest rate, and the jellyfish and the shark boss stay there.
  - You'll make the pests.
- [ ] **The beach cabana:** change into her bikini there and go swimming in the sea (like the garden pool's "Go swimming").
- [ ] **More bikini colours:**
  - Her hair, skin, freckles and eye colours (`G.style`) now carry over to the bikini, swimming and changing sheets (Dec 14).
  - Bikini colours and prints (Dec 14): in the game, all her bikini sheets in lime, changing too. She wears it at the beach too (changing at the cabana, swimming in the sea: 37-beach.js).
  - The Jaguar Bikini (GOODS `jaguarbikini`) is to be the jaguar's rare drop once the jaguar's a pest.

## From the overnight work (Dec 12)
Done and pushed: the shop gift card fix, the two-row calendar, music that loops without replaying its intro
(tune any track at http://localhost:8000/tools/loop-test.html), and the outfit colour previews' tool
(`tools/recolor_preview.py`; its sheets are in `overnight/`).
- [x] Read the opening story draft, `drafts/opening-story-draft.md` (your edits are in it: Sister Colette
      leads the funeral, the run to town is played, the song can't be failed, 95% finds the Sunshine Necklace)
- [ ] Still open in the draft: Grandma Sunshine's real name (or is "Sunshine" what the town called her?), and
      whether Doc moves into the new clinic
- [ ] Build the opening once its places exist (the church area, the graveyard, the church and clinic rooms,
      Sunshine's grave, Sunshine's Song). Ready: the withered garden (`?withered`; touch up its front layer,
      `maps/withered_front.png`, made from spring's) and Kaitlyn with her duffel bag (`?duffel`)
- [ ] Grandma Sunshine's portrait, for the letter or Memories; the Sunshine Necklace's picture
- [x] Outfit colours in the game (Dec 14: `js/36-style.js`, `tools/build_style.py`; the Red Flannel still uses its own sheets, recoloured on top). Was: hi-res AutoSprite frames for the masks, one mask per sheet, coloured at load
      time; hair, eyes, flannel (patterned or solid), undershirt, skirt, boots, skin and freckles each on its own;
      the Red Flannel moves over to the same system
- [x] The boutique's dress-up doll: try on hair, eyes, flannel (plaid or solid), undershirt, skirt, boots, skin and
      freckles, see the price, buy (Dec 13; open it with `openBoutique()` in the console with ?alltest)
- [ ] The boutique itself: Ruby Sephora (art, lines), the beach house's door into it, her portrait in the window
- [ ] What she buys shown in the game: her map, battle and portrait pictures recoloured to `G.style`
- [x] Gus is replaced by Phil (Phillip Stein), Milo by Scooter (Scooter Jangles Pluckett), and Sister Colette is
      new, with crafting moved to her from Lil's (Dec 12). Doc rebuilt from his new art
- [ ] Scooter's performing animations and a couple of songs for his busking by the fountain (4-6 PM on even days)
- [ ] Sister Colette's church (inside and out) and the graveyard; she walks out of town to the west at 7 PM until then.
      Prompts are on the Perchance list: the church and clinic as their own map off the town's west edge, the
      quiet woodland graveyard past it (no pests), and a spooky version of the graveyard for later
- [ ] What turns the graveyard spooky (an event, to be decided); its pests and backdrop live in that version
- [ ] Miss Ruby at the fashion boutique (Scooter can't keep his eyes off her), maybe the beach fashion shop
- [ ] A mango (Phil loves them): a crop, a forage find or something sold at the beach
- [ ] Old Pete's and Rosa's replacements
- [ ] The church and clinic area off the town's west edge: its patch is painted on `maps/town_transitions.png`
      in pink (255,174,201), for a new `ZONE_COLS` entry when the area exists (from the opening draft)

## Built Dec 13 (try them with ?alltest)
Done: the four shops, the church and clinic on the new square paintings (traced walls and doorways), the church
square off the town's west edge, the beach from the garden, Kaitlyn's house on its new painting with living
fires, Doc in his clinic, Sister Colette in the church, and sea fishing off the dock with the seven new fish
and their leaps.
- [ ] Try the beach again (Dec 13, from your two guides and spots 14-21: the secret path close behind the boutique
      all the way round, the dune line between the fences, more sea oats in front, the boutique's steps open)
- [x] Beach: no cherry blossom petals or autumn leaves drifting there (`drawDrift`, 31-world.js)
- [x] Beach: footprints in the sand, like the snow's (`footPrint`/`drawPrints`, 31-world.js)
- [x] Beach: gentle, calm water movement and sparkle, like the pool's but moving the way real waves come in to
      a shore (28-water.js; the beach needs a water mask from its painting, `shoreline` in place_maps.py)
- [x] Beach fishing backdrop: the art folder's `scenes/fishing_gulf.png` (one picture for every season, with the
      time-of-day lighting), with its own area where the fish swim (not the mountain stream's) (18-fishing.js,
      `pondKey`, `atSea`)
- [ ] Redo the interiors (the shops, bar, church, clinic, house), then the church square, the beach's way
      (`tools/place_maps.py`): counters with the keepers behind them, chairs and tables, the front door and near
      wall in front; your guides (walk in red, front in pink) help a lot
- [ ] A sea fishing picture, `scenes/fishing_sea` (the river's is used off the dock until then)
- [ ] Where the church square's other paths go: the top one into the woods (the graveyard), and the left one
- [ ] The beach house (the boutique?): its door isn't a way in yet; the cabana for changing to swim

## The Beach (drafted Dec 12: `drafts/beach-and-deep-woods-draft.md`, with your notes)
Southeast of the garden, about Lv.4-9.
- [x] The way in: the patch on the garden's `maps/transitions.png` is the beach's light turquoise
      (153,217,234), repainted Dec 12 (the green one is in `backup/`). It goes in `ZONE_COLS` with the beach
- [x] Map painting (one used all year to start), walls, front layer, ways in and out (Dec 13)
- [ ] A depth mask for wading and swimming
- [ ] Battle backdrops `backdrops/beach_<season>`, and its own music
- [ ] Pests: Ghost Crab, Heron, Moon Jellyfish (also in the water), Pelican, Horseshoe Crab,
      Sand Flea Swarm (drops Captain's Toenail: Cap'n loves it, he'd been looking for those), the boss
      Cancer (once on the dock at Lv.10, then now and then on summer nights, levelling up); the Hermit Crab
      and Seagull in both the garden and the beach
- [ ] The shark: one giant superboss (tuned for about Lv.30), in the water on Summer 4 only, its fin showing
      above the water so she can swim away; running is allowed (later, an item that calls it on other days)
- [ ] Pickups: shells, sand dollars, driftwood, sea glass, seaweed, beach plums, shark teeth, a message in a bottle
- [ ] Panama, the traveling merchant: two random days a week, shown on the calendar with a pineapple in a
      panama hat; his cart and umbrella by the boardwalk; hearts and gifts but no requests or festivals
- [x] Dock fishing and the fish split (the sea's own seven, the pond's saltwater ones in both), with leaps (Dec 13)
- [ ] Trash catches in both waters: a can, a boot and a "rare can"
- [ ] Swimming: wading in from the sand, a changing cabana, a sea turtle in the frogs' place, not in winter;
      a jellyfish fight in the water uses the beach screen with her in her usual clothes

## The Deeper Woods (drafted Dec 12, past the Deep Forest, about Lv.15-18)
- [ ] Map painting, walls, front layer, ways in and out (a patch at the Deep Forest's far edge), backdrops, music
- [ ] Pests: Jaguar and Panther (twins: golden by day, black by night; each has its own drops), Copperhead, Snapping Turtle, Chuck Will's Widow, Will-o'-the-Wisp (also drafted for the
      Graveyard: it could live in both)
- [ ] Bigfoot moves here from the Deep Forest: his footprints lead to his den, the fight there, then he's
      friendly. Once a week he plays hide-and-seek: follow his footprints through the trees to find him, and
      he leaves a gift

## Recently done (Nov 26-27)
The Deep Forest (map, walls, front layer, its seven pests with AutoSprite art and their drops), stronger
pests that keep up with the party (and Grumpy ones), the new menu (main screen, Equip, Items, Lore >
Memories), the HD look everywhere, the pool's splash and MP bar, the music stand's Play for EXP / Play for
Practice with Song Scores and Flute Mastery, hand-placed notes for all six Pep Rally songs, and many
recorded sounds (hits, troubles, fishing, garden, menus, doors, equip, the friends' big skills).

## The Deep Forest (in the game to try; the map may change)
- [ ] An unlock: it's open to anyone now. Idea: after beating a Black Bear, or at Lv.11
- [ ] Battle backdrops: `backdrops/forest_<season>` (it borrows the mountain's until then)
- [ ] Its own music (it borrows the mountain's)
- [ ] Touch up my walls and front layer: `maps/forest_spring_collision.png`, `maps/forest_spring_front.png`
- [ ] Optional: summer, fall and winter paintings (spring's is used all year until then)
- [ ] Optional: split it into a couple of screens (each needs its own painting and exit map)
- [ ] Optional: gathering spots like the mountain's (mushrooms, pinecones...), and a set place where Bigfoot turns up

## The Graveyard (later, higher level than the forest: about Lv.17-22)
Music is ready: `graveyard.wav`, `graveyard battle.wav` and `graveyard boss.wav` in `rhythm/songs`.
- [ ] Decide where it is, how it opens (idea: after the Vengeful Ghost, maybe only at night) and its levels
- [ ] Map painting, `maps/graveyard_transitions.png` (and a patch for it on the map that leads there), walls,
      front layer
- [ ] Battle backdrops: `backdrops/graveyard_<season>`
- [ ] Its pests, drafted Nov 27 (art in AutoSprite, prompts in `tools/perchance-prompts.md`):
  - [ ] Zombie Lawn Gnome: slow and tough, comes in pairs, gets back up once unless finished off
  - [ ] Bat Swarm: flies, several quick hits, hard to hit but fragile
  - [ ] Gravedigger Mole: burrows for a turn where it can't be hit, then pops up with a big hit
  - [ ] Will-o'-the-Wisp: flies, drains MP, blinds
  - [ ] Possessed Scarecrow: calls crows in mid-fight
  - [ ] Boss: the Rotten Prize Pumpkin (the Vengeful Ghost's lost pumpkin, now a jack-o'-lantern with a grudge)
- [ ] New moves they need in code: getting back up, burrowing (can't be hit), MP drain, calling for help
- [ ] Their stats, skills, drops and Lore (I'll draft them for you to review)
- [ ] Maybe the Muramatsu flute's new home (sold at Rosa's for 10,000 coins until a later area has it)

## The villagers (townsfolk: Mabel, Rosa, Mr. Hollis, Juniper, Old Pete, Milo, Gus)
- [ ] Walking art in AutoSprite, like the pests (they're simple drawn stand-ins; only their portraits are art).
      A walk and a standing loop each
- [ ] Shop interiors: touch up my starter walls and doorways (`maps/<room>_collision.png`,
      `maps/<room>_transitions.png` for cafe, music, fishshop, bar)
- [ ] Front layers for the rooms (counters, tables), like the house's
- [ ] Ideas from before: friendship hearts with each villager, gifts, little requests or quests,
      more to say as the seasons change

## Songs
- [ ] Forest music (and its battle music), if it shouldn't share the mountain's
- [ ] The graveyard's three tracks, once the area exists

## Sound effects
Recorded ones go in the art folder's `sfx/` (then `python tools/build_sfx.py`). A name ending in a number
("bite 2") is another take. The ones marked with a file name are already asked for by the game and play
a made-up sound until they exist.

**General**
- [ ] `splash.wav`: jumping into the garden pool (borrows the fish jump now); a smaller one climbing out
- [ ] `save.wav`: saving the game (plays menu_confirm now)
- [ ] The frog's healing croak (garden frogs fill everyone's HP)
- [ ] Rhythm game: the count-in beeps, a "perfect" fanfare (the frog's), tapping during the count-in
- [ ] Baby Tiny One begging, and gulping a worm

**Battle**
- [ ] `pep cutin.wav`: the Pep Rally's cut-in sweeping across, like an ultimate move
- [ ] `trouble sleep.wav` (something silly and drowsy) and `trouble hush.wav` (the owl's Hoot: songs and
      skills blocked)
- [ ] A heal chime (healing skills, Snack Break, Soak Up Rain)
- [ ] `rain.wav` (a steady loop; a made-up hiss plays until then) and `thunder.wav` (a made-up rumble until then)
- [ ] A member going down; a pest running off; the party fleeing
- [ ] The Pep meter filling up; the EXP tally ticking on the results
- [ ] Meditate (Focus has its own)

**Friends' skills without a voice yet** (a skill with a recording named after it plays it, e.g.
`sfx/Venom Burst.wav`; these are the ones most worth it)
- [ ] Kaitlyn: Karate Kick (a shout and a big thump)
- [ ] Ivy: Venom Burst, Deathroll, Snakespit, Hypnosis (also Constrict, Shed Skin)
- [ ] Tituba: Double Swipe, Pounce, Hiss, Nine Lives (also Snitch)
- [ ] Tex: Slow and Steady, Graze
- [ ] Tiny One: Dawn Chorus, A True Bird's Nest, Clear Note, Cheery Chirp (they share `tiny_songs` now)

**Pests' special moves** (none have their own sounds; hits share the generic ones). Grouped by the
sound each could share:
- [ ] A roar or bellow: Bear's Roar, Moose's Bellow, Wolf's Pack Howl, Turkey's Gobble, HOA's Noise Complaint
- [ ] A caw or call: Crow's Mocking Caw, Goat's Bleat, Owl's Hoot and Glare
- [ ] Spooky: the ghosts' Boo!, Wail, Chill Touch, Spectral Grasp, Curse, Fade Away, Gather Gloom
- [ ] Munching (healing): Bear's Honey Break, Raccoon's Snack Break
- [ ] A puff of spores: Toadstool's Spore Cloud, Puff, Soak Up Rain
- [ ] Stealing: Rat's Pilfer, Seagull's Snatch, HOA's Fine (a coin jingle)
- [ ] Odd ones: Beetle's Dung Ball (a rolling thud), Raccoon's Trash Toss (clattering cans), HOA's Citation
      and Bylaw Lecture (paper, a stamp), Wasp's Swarm Buzz, Woo's Puppy Eyes (a whimper)
- [ ] Bigfoot: Boulder Toss (a heavy crash), Ground Pound (a quake), Camera Shy (rustling leaves), a roar
- [ ] Pest voices in general: a squeak, a growl, a hiss... for when they're hit or beaten

## Battle effects (animated, made in Effekseer)
Nov 28: 26 Effekseer samples re-recorded closer are in the art folder's `effects/library/` (plus Sylph1
recoloured as moonlight), and 32 moves have one to start with (`js/data/fxuse.js`). Try and tune them in the
effect tester: http://localhost:8000/?fxtest (pick a move, pick an effect, set where it plays, size, speed,
light or paint, Preview, then Save). More sheets: put them in `effects/library/` (or `effects/<move name>.png`)
and run `python tools/build_effects.py`.
- [ ] Go through the starting set in the tester and tune or swap what doesn't fit
- [ ] Moves still without one (below); the trouble effects (poison, sleep...) too
The moves from before, with what each has now:

**Kaitlyn**
- [x] Karate Kick: a big impact burst on the pest (ToonHit)
- [x] Harvest Hymn (her strongest song, Lv.11): vines and a burst of light over every pest (Benediction)
- [ ] Thorn Nocturne, Wasp Requiem, Bramble Waltz: one each over the pests
- [ ] Frog Lullaby (sleep): drifting notes and Z's

**Ivy**
- [x] Venom Burst: a green-purple poison explosion (Dark1)
- [x] Deathroll: a spinning coil (MagicTornade)
- [x] Snakespit: a spit of venom flying to the pest (MagicWater; try "Flies from the user")
- [x] Hypnosis: swirling rings (AquaPoint)

**Tituba**
- [x] Moonlight Slash: a pale crescent slash (Sylph1 moon)
- [x] Double Swipe: two claw slashes (Claw4)
- [x] Pounce: an impact (Claw1)
- [x] Nine Lives: a soft glow around her (Aura01)

**Tex**
- [x] Shell Slam: a heavy ground impact (StairBroken)
- [x] VitaShell and Shell Up: a shell-shaped shield of light (Barrior01, Barrior03)
- [ ] Cover: a shield in front of a friend

**Tiny One**
- [x] Disarming Trill: sound waves over every pest (SonicBoom)
- [x] Dawn Chorus: a warm sunrise glow over the party (ToonLight)
- [x] A True Bird's Nest: a ring of feathers and light (Aura01, like Nine Lives)
- [x] Wake-Up Call: a burst that brings a friend back (boss_death)

**Pep Rallies** (they could each have a big one after the cut-in)
- [x] Rally Cry (Light1), Clean Slate (ToonWater), Hype Up (PowerUp), Safe and Sound (Barrior01), Grand Finale (Fireworks)
- [ ] Tangleroot Reel (roots)

**Pests**
- [x] Bigfoot: Boulder Toss (MagicMeteo), Ground Pound (Blow2)
- [x] Toadstool: Spore Cloud (MagicDark)
- [ ] Moose: Antler Charge
- [x] Owl: Hoot (SonicBoom)
- [x] Vengeful Ghost: Wail, Curse (MagicArea); HOA President: Noise Complaint (SonicBoom)

**General**
- [x] Healing (MagicHeal2), Cheery Chirp and Clear Note (HealPotion1)
- [ ] Reviving, poison, levelling up

## Animations
- [ ] Fix Ivy's victory animation
- [ ] Tiny One: a singing animation for his songs and Tweet (they use his attack loop now)
- [ ] Tituba curled up asleep (at night she stands on the quilt with sleeping Z's)
- [ ] Optional: more garden wildlife (a dragonfly or ladybug), like the bluebird, monarch, bumblebee and hummingbird

## Story and game
- [ ] After the phone test: tune Tituba's and Tex's stats and skills, their spots in town and at home,
      and how easy each meeting is to find
- [ ] Optional, smaller downloads: Tiny One's quest animations (hatching, begging, falling asleep) are
      about 15% of `party.webp` and could load only during his quest
- Wardrobe icons: the base pictures for the undershirt, skirt, boots, bikini, sunglasses and Jaguar Bikini (prompts in tools/perchance-prompts.md); till then they show as coloured tokens.
- Ruby's own art (a stand-in made from Kaitlyn's pictures for now).
