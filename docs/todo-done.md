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

## Moved from the to-do list, Dec 25, 2026

**Done overnight, Dec 20-21** (nothing pushed yet)**
- [x] (you) Read Fable's notes on the dialogue (`drafts/dialogue-notes-fable.md`) and say which to do (Dec 21: in the game)
- [x] Battle backgrounds for Cypress Slough, Bigfoot's Den, the Back Lane, Bottlenose Cove, the spooky graveyard and the sea (Dec 21)
- [x] (Dec 24) The spooky graveyard's four, the doll and the captain are drawn and animated (the art folder's `enemies/`), waiting for their places;
      the doll's halves could do with a second try, as their attacks run off the picture

**Done Dec 21, the afternoon** (not pushed yet)**
- [x] Fishing: fish that tire, weather and time of day changing what bites, a wall of records at the Chumgrinder (built that evening, below)

**Done Dec 21, the evening** (not pushed yet)**
- [x] (Dec 22) The Onighee as a fight you can try (`drafts/dungeons-draft.md` has it worked out: three parts, then Hum or fight on). Only the ending
      uses its art so far
- [x] (Dec 22) The new frog sheets (`creatures/new frog/`): hopping, sitting and a happy bounce, for every frog in the garden

**Done Dec 21, late** (not pushed yet)**
- [x] (Dec 24) The chase down the well (the second night, not built yet): "ghee ghee ghee" as it scurries through the village, then "play with me"
      as it goes down the well (your plan, Dec 21)
- [x] (Dec 22) The Onighee's other recorded voices (one head, both heads, angry, calm and defeated) in its fight and the ending

**Done Dec 21, night** (not pushed yet)**
- [x] The armoire at home: she changes behind the hutch, its double doors open and shut, and its outline is yours
- [x] Her bikini's parts: the doll's eyes, the sunglasses' whole frame, the towel's colour, and her socks coming off and on with her skirt
- [x] (Dec 22) Pick from the Nightbloom drafts D to I (`party/Kaitlyn/outfits/nightbloom/drafts/all drafts.png`)

**Done overnight, Dec 21-22** (agents; not pushed)**
- [x] (Dec 22) Pick a Dracula: four drafts in `party/Dracula/redesign drafts/all drafts.png` (B or D suggested)
- [x] (Dec 25) Bug hunt leftovers: no gold outline at the brambles; Doc's films handed in several at once play every line; the Record Wall's
      words if Cap'n's away; other pictures that load without a retry (crops, creatures, effects...)
- [x] The new frog sheets; the falls in the fishing pictures; the Onighee as a fight you can try

**Done Dec 22, the afternoon** (agents; not pushed): what to try is in `TO-CHECK.md`**
- [x] Chests hidden behind things; the Veil Lantern's own art in the ending (and its item picture); the ending's loose ends; Nightbloom on
      pale dyes; a bug hunt (three fixes) and a second one; places let go of their pictures when she leaves
- [x] (Dec 24: sheets are cut into small pieces as they load) Later: `shop_items.webp` (2048 x 8679) and `party.webp` (1024 x 10832) are taller than some phones' 8192 px picture limit:
      split them in the build if any phone shows them blank or slow
- [x] Your calls (Dec 22): the Onighee's five levels stay; Sunscreen heals and braces one friend; Nightbloom's map sheets lossless
- [x] Nightbloom on a pale dress (dark bits staying black): redone from your yellow-dress character (Dec 22)
- [x] Dracula remade in look B, left-handed (Dec 22)
- [x] Double attacks with the Genji Gloves for everyone, second plain attacks, Dracula's four-hit combo, Kaitlyn's back kick (Dec 22)
- [x] The mailbox in AutoSprite, and a broken one for the withered garden (Dec 22)
- [x] Cut-out free fixes (Dec 22): the cave cricket's walk frame 10, the garden rat's whisker tips, the dung beetle's ball (frames 18-21)
- [x] The four-leaf clover redrawn (Dec 22). The clipped lunges and the cave cricket's attack are fine as they are (you, Dec 22)

**The wide screen**
- [x] The other backgrounds widened: the gulf's two fishing pictures, the beach in winter, Deep Forest, Deeper Woods, the title (Dec 21)
- [x] The rhythm game and the title across the whole width (Dec 21)
- [x] (me) Make the falls in the fishing pictures move (Dec 22)

**Maps still to redo the careful way**
- [x] The village, Mount Smoky, the Back Lane, Cypress Slough, Bigfoot's Den
- [x] Bottlenose Cove: painted, tinted for each season, its walls, props, ways and moving water
- [x] The beach's right edge: two ways in to the cove, above and below the dune pond
- [x] The cove's sea cave leads to Panama's boat (Dec 24); its two paintings are still to come from Gemini

**Ambience**
- [x] (me) The new recordings are placed: waves, gulls, the stream, the fountain, the swamp, cave drips, the fires, and a hum at
      Sunshine's grave

**Sunshine's Song: which version plays where**
- [x] (you) All three recorded (Dec 18)
- [x] (me) The flute version, built for the rhythm game (116 notes found)
- [x] (me) The one-voice version, from the sunbeams at the grave till she's home. The duet stays unbuilt until its scene

**The opening** (`drafts/opening-story-draft.md`). Ready: the withered garden (`?withered`), Kaitlyn with her du**
- [x] (me) Built (Dec 18): `?opening` plays it; every word is at the top of `js/48-opening.js`
- [x] (me) Your notes of Dec 19: the rain comes on slowly, the letter at Grandma's pace, black between the rain and the fog, the
      garden and its music fading up together, the dry pool, and Gerald and Ruby at the funeral
- [x] (me) The new start and end of the opening, as settled in `drafts/story-bible.md`, section 5 (Dec 20). Dizzy's a stand-in (Bella, made
      brown and striped). The letter's P.S. is on its back, found at home that night (settled)
- [x] Dizzy's art (yours, built in Dec 20: her limp for walking, her sad run, the tumble, turned round; asleep and the puppy since)
- [x] Kaitlyn kneeling, planting and in the wind (Dec 21)
- [x] (me) Dizzy joins the party on Spring 2 (Dec 20, with stand-in pictures in fights too: `tools/build_dizzy.py`), and leaves it after her
      second fall, the first night once the Heartwood's a Sapling
- [x] (me) Dizzy's tour of the village, the first time she's there with Dizzy along (Dec 20, your idea): Sunshine's old round, and everyone
      on it met (`js/56-tour.js`)
- [x] (me) Your notes of Dec 20: the letter a letter at a time and a quarter faster, its pages turning, the P.S. on the back, the shock from the
      church on (blur, "???"), the shake, the wind, "Ready to play?" with a lesson, the song's progress bar and score, an A for both rewards
- [x] Kaitlyn's overwhelmed face (Dec 21)
- [x] (me) Kaitlyn can be knocked out and the fight goes on; still down at the end, she wakes at home the next day with 1 HP (Dec 20)
- [x] (you) Everyone's knocked-out picture (`tools/perchance-prompts.md`, "Knocked out"), then (me) put them in (Dec 21: made in AutoSprite and in the fights; Kaitlyn's follows her outfit, her bikini too, and Dracula's)
- [x] (you) Sad faces for all ten of them (`tools/perchance-prompts.md`, "The opening's funeral": the first thing to make) (Dec 20, overnight: in)
- [x] (you) Everyone holding a black umbrella, in darker clothes (27 sheets, listed there) (Dec 20, overnight: all ten, eight directions each; five are used. Cap'n has his flip-flops)
- [x] The coffin (Dec 21)
- [x] The frog's hop, idle and happy dance: (you) made (Dec 21, `creatures/new frog/`); (me) put them in for every frog in the garden
- [x] Grandma's real name is Sunshine (decided Dec 19)
- [x] (Dec 24: made and approved; nothing uses them yet) Sunshine's pictures, old and at six ("The ending's people" in the art list; the Sunshine Necklace's picture is in)
- [x] Ginger runs the music shop in Rosa's place; Ruby and Gerald (Old Pete's name now) have their new art too
- [x] "Marry a Gentleman" is built (192 notes) and sold by Ginger for 400c

**The valley opening up** (`drafts/world-expansion-draft.md`, section 7 is what you decided)**
- [x] (me) The brambles that block the paths until the Heartwood grows (their art is done), and a check that Starloam can be
      earned early enough for each stage (Dec 20: `js/62-gates.js`. A game from before keeps the paths it had)
- [x] (Dec 24) Brambles in the well and under the Heartwood too, some to clear on the way to the Onighee (decided Dec 20; how it works is in
      `drafts/dungeons-draft.md`, part 4)
- [x] The Muramatsu's new stats (+25 STR and INT; Ginger sells it from the Heartwood's Great, until the Fermata is built)
- [x] The Muramatsu as a legendary find, not for sale: aboard the Fermata, a hundred years late for the music shop. Ginger mends it, and writes
      when it's ready, once the Heartwood's Ancient (Dec 24)
- [x] The Heartwood's stages: each also needs the Branch of the Legend filled out far enough (decided: the table in `drafts/story-bible.md`,
      section 4) (built as far as Young: 10 kinds of pest for Sapling, Cancer and the HOA President for Young)
- [x] (Dec 24) Four or five more Starloam, no more: from the three new Legend bosses and Doc's lost films (62 with the films in, and the roots take 56; the bosses bring it to 65)
- [x] No friends to find until after the first night, Ivy the first a day or two later (she and Dizzy share the rug)
- [x] (Dec 25: `texTest('last')`) Tex: if he's still on the ice on the last day of winter, Kaitlyn goes and helps him by herself (the five-hearts door needs him)
- [x] Sapling: Cancer first, then the HOA President's summons on the porch, the talk at his door, and the inspection (he stops turning up by
      luck). Everyone in town denying they voted for him (Dec 20: `js/63-sapling.js`)
- [x] Panama and his boat: out to the Fermata from the end of the cove's sea cave (Dec 24)
- [x] Ginger points out that Sister Colette's crows are ravens, and nobody voted for the HOA President (Dec 20)
- [x] (Dec 24) The Veil Lantern that turns the graveyard spooky (both its pictures, dark and lit, are made)
- [x] (Dec 24) The catacombs under the spooky graveyard: maps, pests, a boss, and a wall that breaks to show a pot roast (its picture is made)
- [x] (Dec 24) The two nights: the first is built (Dec 20: `firstNight`, `js/50-dizzy.js`, a draft); the second is the chase (at Young) to the Back Lane and the dungeon down the well
- [x] The ghost ship: maps, crew, a boss (Dec 24)
- [x] Dizzy, Sunshine's old dog: falling on the porch steps in the opening, the letter's line about her, the first to join, then the rug
- [x] (Dec 24) Tituba walking about the map: she leads the party for a while (Dizzy's art is in)
- [x] (Dec 24) Without Kaitlyn: Tituba leads, then Dizzy (`drafts/story-bible.md`, section 3). The biggest piece of building in the story
- [x] (Dec 24) Dracula as a party member, with the Nyltiak sword: (me) he's playable, with pictures of his own (`?alltest&dracula`, Dec 21); (you) his
      looks as the boss; (me) the story that brings him in
- [x] (you) The four dungeons' plan (`drafts/dungeons-draft.md`): its three questions answered (Dec 20). The well has a third screen, the crawl
- [x] (Dec 22) The Onighee's fight both ways: humming, or fighting on against a much stronger one (very difficult, but doable)
- [x] (Dec 24, from Gemini) Their 20 maps and battle backgrounds, the doll's split, the captain's faces, the deckhand and the cook (`tools/perchance-prompts.md`);
      the well's three maps first. Their pests, the doll and the captain are made
- [x] (Dec 24) Under the Heartwood: the caverns and the final boss (the Onighee)
- [x] (Dec 25: the heights by the old house's door) The well's lore in the Back Lane, which sets him up

**Still to settle** (3 in the order above; what's decided is kept in `drafts/story-bible.md`)**
- [x] Grandma's real name is Sunshine
- [x] The final boss: the Onighee, really a brother and sister who fell down the well, Sunshine's friends as a little girl
- [x] Their names and ages: Din, 7, and Crystal, 5. It stirs now because the HOA President had the well's lid torn off
- [x] What Sunshine died of: the Onighee, after warmth, drained her light without knowing it was hers. Doc's films show its shape
- [x] Scooter grew up in Sweetbay (Ginger taught him as a child), left with his dobro, and came back. His lines only hint at it
- [x] Where the HOA President fits in: the well's lid was his doing, and he's heard giggling under his floor ever since
- [x] How Gerald and Ginger end up: they tell nobody, but after the ending the lesson book says Ginger Baker
- [x] What's in Bottlenose Cove's sea cave: a ghost ship, with Dracula's wife's quiche recipe aboard
- [x] Panama's part in the story: he wants a photo of Bigfoot, and his boat goes to the ghost ship
- [x] How Bigfoot ties in: the tunnel too small to follow comes out in his den, and he's frightened of what's in it
- [x] The HOA President does say that children fell down the well, in passing
- [x] The creature in the catacombs (the red herring): Dracula, and the five-heart quiche
- [x] What becomes of Dracula: he stays in Sweetbay, some of his powers with him
- [x] Who the player plays while he holds Kaitlyn: Tituba, then Dizzy
- [x] Dracula joins the party (in the reserves) once the Heart Collector's beaten
- [x] The HOA President's name: Ken, for now
- [x] The boss at the bottom of the well: the children's doll, grown huge (like Calcabrina)
- [x] The ending: Sunshine follows the children into the tree, then her old dog Dizzy does, and it grows to its last stage
- [x] Sunshine's last words to Kaitlyn (in the bible, section 6; (you) change any you like)
- [x] Kaitlyn's parents: left hanging till after the ending ("I don't know")
- [x] After the ending: Fight God, and Dizzy playing with the children

**People**
- [x] Gerald, Ginger and Ruby in full: days, hearts, gifts, requests, Lore pages and new things to say

**Pests and bosses**
- [x] Kathmandu, on the dune trail at night (Lv.38, Dec 21)
- [x] The swamp: alligator, cottonmouth, mosquito swarm, armadillo, nutria, and Florida Man at the fish camp (Dec 20-21)
- [x] The Back Lane: rats, crows, a possum, the Shy Ghost at night, and its cats (Dec 20; its cats are still to come)
- [x] Bottlenose Cove's pests (Dec 20-21)

**The beach**
- [x] A sea turtle (Dec 21)
- [x] A background for fights in the water (Chumgrinder, the jellyfish) (Dec 21)

**Animations**
- [x] Kaitlyn's fallen pose in her bikini (Dec 21)
- [x] More garden wildlife: a dragonfly and a ladybug (Dec 21)

**Pictures**
- [x] Five small item pictures: the Heartwood Seed, Sprout, Starloam, Till the Far Rows, Two More Rings
- [x] The Bestiary's painted scarecrow (Dec 21)
- [x] The villagers' other faces (Dec 21)
- [x] The propranolol bottle
- [x] A painted notice board (Dec 24)

**Your idea notes**
- [x] All sorted into `drafts/notes-sorted.md`, the straightforward ones done (Dec 19)
- [x] The game's name: Sunshine Song (Dec 21)

**After that: the new features**
- [x] (me) Treasure chests and Doc's lost films, a first draft (Dec 20): 35 chests, 25 films, Doc's rewards, two new Heartwood goals
- [x] (me) A Chests layer in the prop editor: move them, add them, change what's in them (Dec 20)
- [x] The chest's pictures, the small gear's, and 17 X-rays for the light box (Dec 20)
- [x] Big Bro's Backyard, the kicking game (Dec 21: `js/67-backyard.js`)
- [x] (me) Cooking by hand, a first draft (Dec 20): try it at the stove. Say if any step feels too easy, hard or long

**The user's overnight list, Dec 22 (suggestions: do what works out well, draft what needs their eye)**
- [x] 1. Dracula's idle pose: his head jerks where the loop comes round; play it back and forth, or add frames back in reverse
- [x] 2. Pests' size in fights: the same pest a different size from one fight to the next (not during a fight)? Keep each one size
- [x] 3. Scan the maps' walls, props and front layers for what's still rough (walls first, then front layer, then props; ignore what's out of reach but for her shadow)
- [x] 4. Playing the flute in church for money, once a season, on a Sunday ("Marry a Gentleman" is one of its songs), in a church dress
      from Ruby's boutique: shows on the map, no fighting in it ("I can't be fighting in my Sunday dress!"). Portrait, walk, idle, run,
      flute. One colour only
- [x] 5. A winter coat, scarf and hat from Ruby: without it her HP slowly drains outside in the cold. Walking set; she takes the coat off
      to fight
- [x] 6. Joke: Sister Colette's picture that looks like the brambles is her favorite death metal band's logo
- [x] 7. A better picture of how to hold the controller like a flute
- [x] 8. Build in Panama
- [x] 9. Kaitlyn keeps bringing up her studies: "In arachnid rehabilitation 303, we were taught that when 6 knees bend like that, it means
      it's...sad. It's sorry. It's...missing someone."; "Professor Farnon did say I had the gumption of a heifer thrice-cured from
      consumption and brucellosis. Even though I've only had brucellosis twice!"; meeting Ruby (or the first Wardrobe): marching band
      flute and a majorette at once, hence changing in seconds
- [x] 10. Livelier villagers: idling about indoors, talking to each other (talking animations), walking a little behind their counters,
      work animations (Chason cooks, Lil sorts or pets Bella, Phil shakes a drink, Sister Colette crafts, Doc reads films, Cap'n picks
      his nose or eats a pocket fry, Scooter plays and sings at a set time, pool or darts at the pub)
- [x] 11. The cat treasure chest: "It's locked...if only I were friends with a burglar..."; with Tituba in the party she strolls over,
      does her special attack at the lock, nothing; "Well...thanks for trying Tituba, but I guess cats can't pick locks."; then she
      coughs up the key (Doc's films have hinted at it). A coughing animation and sound

**The user's list, Dec 23**
- [x] Map feet and walls by the Good or bad page's answers: every map but the user's own four and the church's pews (`tools/clearance.py`, `tools/contacts.py`)
- [x] An animation for Focus and Meditate, and one for using an item, for everyone in the party (`js/85-battle-poses.js`)
- [x] A page to tap pictures good or bad on (`tools/review_page.py`)
- [x] Christmas (Dec 23: `js/86-christmas.js`)
- [x] Panama Jr.'s sparring matches and Panama Jr. Jr. (`js/88-panama-jr.js`)
- [x] Greg's locker and Greg himself, for the Genji Gloves, and the Excalipaw (Dec 24)
- [x] (you) Pick what to build first from `drafts/festivals-christmas-rhythm-draft.md`: Christmas, the festivals' contests, or the rhythm game
- [x] (you) The church's front pew on the left, marked bad on the page: what's wrong there, and may I change your pews?

**Dec 25**
- [x] Things to pick up at the beach, and junk to fish up (`js/103-beach-finds.js`)
- [x] Bigfoot asleep in his den, then friendly, and hide-and-seek once a week (`js/104-bigfoot.js`)
- [x] Five things a day to gather in the Deeper Woods (the Deep Forest's forage, an owl's feather, rarely a truffle)
- [x] A mango, sold by Panama by the sea and in the wild places (50c): Phil's Lore page always hinted he pined for one
- [x] How long the game takes (`drafts/play-time-estimate.md`)

## Christmas night, Dec 25, 2026
- [x] The sea cave's two real paintings from Gemini, in place of the stand-ins, with battle backgrounds of their own
- [x] The Deep Forest, the Deeper Woods and the Back Lane in all four seasons, maps and battle backgrounds
- [x] The Fermata seen from the water, painted
- Dec 25, evening: the empty house in the Back Lane, the notice board painted, Panama's boat, the sea cave darker with a solid waterfall

**Christmas night, Dec 25** (the user's Good or bad notes)
- [x] Painted backgrounds for the crossing and Lisa's garden; Slash, Hellfire and Hurricane Kick; the Crawl turned round; the hole and the hand
- [x] Lanterns, vase, scorecards, crate and flags; the shelf's keepsakes; the doll; Tituba's eyeroll; the shadows of the village and the Heartwood
- [x] Virtuoso without made-up notes; no coins back for an old Muramatsu; the well's voice louder


Dec 26: a world map; Dracula's excuse for the Muramatsu; Panama in the Moss Garden; the Onighee's hiding head and the Nest behind its fight; the hole under the
Heartwood and its shadow again; party Dracula's Hellfire from his coat; gathering spots in the slough and the Back Lane; the phone's menus and gift windows tidied; ideas
for a train scene before the opening (`drafts/opening-train-scene-draft.md`).

Dec 26, later: Bayside Park, west of the church square; her map painted new, laid out as the roads go; the Nest's hole down to the cavern where the Onighee is fought and the
ending plays; fights drawn in depth; Panama's stock for fights in the Moss Garden.

Dec 26, evening: fast travel from the map (and Return to Home gone), its words in sections, night, weather and moving water on it; fishing, visitors and a living pelican at
Bayside Park; Dracula about the village when he isn't in the party; Kaitlyn's shouts made ready for recordings; Dracula's idle sword mended; the Onighee's peeking head smaller.

Dec 27: the train and mail boat film built in before the opening, with the mailman's biscuit that night; Sunshine, Din and Crystal with faces of their own in the ending;
chests moved off the paths and hidden, and what's in them looked over; ten more evenings at Bayside Park (Ginger, Gerald, Phil, Lil, Scooter, Ruby, Chason, Sister Colette,
Dracula, Panama), each with a painting.

Dec 27, afternoon: the ten evenings repainted, with hearts on the answers, a card at the end and a page each in the Lore; Lil's labels lettered; chests hidden harder; the shelf on
the east wall with a painted close-up; Dizzy's portrait, stance, bite and victory; the settings page for a new game; the song editor's line smooth; the opening's brambles and mailbox;
night lights only at the lamps; Bigfoot's prints on the dirt; turtle bites only for turtles.
- Dec 29: six cutscenes picked from the ideas of Dec 28 and built (`js/128-story-scenes.js`), the meetings in every season, the 19 notes from the user's playthrough, saves kept on the disk, the desktop player.
- Dec 29, by day: Dizzy's collar, dentures, walk-up bite and own sounds; where uncaught fish are; Ruby's letter about a coat; Kaitlyn's three wins; Nightbloom's dyes cleaned up again;
  the puff of petals and the fit check; Ivy's HISS mended; designs for the sundress and everyone's winter clothes; the new outfit checklist; negative stats no longer say "+-1".
- [x] (Dec 29) The first night's bedtime scene: Dizzy brought in to her bed, Kaitlyn in hers, the creature's way out west, her chin on the bed's side, steady outlines, dark windows at night
- Dec 29, evening and night: the sunflower sundress (fights too), winter clothes for ten villagers and Bella with Santa hats over them, the stolen necklace, twenty cutscene paintings mended; and the playthrough
  notes: facing, the bedside diary, friends before bosses, skills further apart, homes for the new finds with three dishes and two crafts, everyone asleep in a fight, icons by the names, Doc at the Toad.
- Dec 30: Dracula in his chair and the other marked paintings mended; Nightbloom's pose after the petals, her walk steadier; Cap'n and Chason in winter; round icons off the party;
  Santa hats set again; stray white off dozens of item pictures; the kitchen, crafts and Record Wall drawn far cheaper; a crop's song no longer starts once she's gone off.
- Dec 30, evening: the picnic basket; the fight windows from the user's mockup; tabbing on past the Map; no chest count on arriving; Tex, Dracula's table and three more paintings mended; the banquet hall lit; Nightbloom
  one size every way, her piping, neck and boots; whole strides for seven people's walks; the Doll's fight sheet twice as sharp.
- Dec 30, night: the picnic basket's own picture, foods picked together and dropped in at once; the banquet hall and its fight's background dressed as Dracula's painting; Tex, Greg and Tituba, and Kaitlyn's skirt mended;
  the Pep bar as long as the party's window; Dracula's jabot whole.
- Dec 30, late: pushed (v250); then the necklace painting mended from the user's marks (Kaitlyn's skirt and thigh, stray fingers gone, Sunshine's boot), and Dracula's second sword taken out of his walks and stances (v251).
- Dec 31: Gerald's house inside, by day and evening; the party's bars; the map's free cursor; gear and gift words wrapping; the item cursor; fish turning smoothly; the sundress's sizes; the Back Lane's roof.
- Dec 31, by day: seven homes behind the painted doors and everyone's days from them; the kick on the map, with pots, crates, the gumball machine, Gerald's drums, the soccer ball, the catacombs' wall and the sleeping chest; six save slots, Autosave, the diary, Backups; fighting in the winter coat; the shops' letters; the sundress at Ruby's for 1000c.
- Dec 31, afternoon: Doc and Lil's homes swapped, new rooms for Lil, the President (two floors, with stairs) and Ruby (a loft); crates and pots tucked in, blended and back daily, a turned crate; the coat's ready stance, Karate Kick and flipping Harvest Moon, its diagonal map kicks; the map kick's stutter; Autosave on the Save page.
- Dec 31, evening: rooms over the shops for Chason, Cap'n and Phil, with stairs; the Slough Shack inside; FLORIDA MAN headlines there and at the old newspaper; the President's crocs; angled crates at the dune fences; a new Harvest Moon for the coat.
