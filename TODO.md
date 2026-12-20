# Garden Song to-do list

What's still to make or do, as of Dec 19, 2026. Tick a box by changing `[ ]` to `[x]`. **(you)** is yours to make, **(me)**
is mine, usually once the art is there. What's finished was moved to `docs/todo-done.md`.

- Art prompts: `tools/perchance-prompts.md` (in the order I'd make them; finished ones are in `tools/art-done.md`).
- Every editor and tester: `EDITOR-TOOLS.md`.
- Story: `drafts/opening-story-draft.md` and `drafts/world-expansion-draft.md`.

## The order (decided Dec 19)

1. **Finish the maps**: the village's four changes, the church square, the rooms' front walls (just below).
2. **Finish the opening**: its art and your read-through ("The story").
3. **Settle the story**: the questions under "The story", before anything more is built on it.
4. **Loose ends**: battle and fishing pictures for the wide screen, and Panama.
5. **Then the new features** you approved ("After that: the new features", near the end).

## Next up

**The village's four changes** (its walls and props were just redone, so only small changes after this)
- [ ] (you) Edit the village painting in all four seasons: Big Bro's Bistro more manly, Lil's stall full of sorted junk, the
      cottage at the lower left as the HOA President's house, all with the same doors and footprints; and Gerald's stand on
      the green at the bottom, where the single tree stands, well clear of the President's yard
- [ ] (me) Switch them in, fix just those four places in `tools/town_map.py`, rebuild the fountain and its reflection, and
      put night lights in the new windows
- [x] What the HOA President's door does: it opens a crack, after his summons, for the talk that leads to the fight (`drafts/story-bible.md`,
      section 4)
- [x] (me) Gerald's stand on the green, with the garden's old shop (seeds, yard, selling crops) and him at it by day. It's the
      old market stand's picture for now; the new village painting replaces it

**The church square** (the last map in the old style)
- [ ] (you) Its spring painting, to match the new village
- [ ] (me) Its walls, props, ways out, lights, and the townsfolk's walks across it
- [ ] (you, optional) Summer, fall and winter

**The rooms' front walls** (each room's door and front wall should match its new outside)
- [ ] (you) Seven edits, each from the room's painting and a picture of its outside (`references/outside/`): the house, music
      shop, Tipsy Toad, Chumgrinder, clinic and boutique; the bistro's after its new outside
- [ ] (me) Lift the door's strip out of each into the room we have, and cut the front wall's layer again

**Mount Smoky's fishing pictures**
- [ ] (you) Spring, summer and fall, wide; winter too if you'd like winter fishing there
- [ ] (me) Set where the water is in each, make the falls move, and cut the tall ones from them

**Battle backgrounds**
- [ ] (you) New ones for the garden and Mount Smoky, every season, wide (8 pictures), to match the new maps
- [ ] (you) The others widened: dune trail (4), beach (2), Deep Forest, Deeper Woods; and the gulf's two fishing pictures
      and the title
- [ ] (me) Battles across the whole width of a wide screen, then fishing, the rhythm game and the title
- [ ] (me) Cut the tall ones for phones from the new wide ones

**Maps still to redo the careful way**
- [x] The village, Mount Smoky, the Back Lane, Cypress Slough, Bigfoot's Den
- [x] Bottlenose Cove: painted, tinted for each season, its walls, props, ways and moving water
- [x] The beach's right edge: two ways in to the cove, above and below the dune pond
- [ ] What's in the cove's sea cave: she can walk into its mouth, but it leads nowhere yet

**Ambience**
- [x] (me) The new recordings are placed: waves, gulls, the stream, the fountain, the swamp, cave drips, the fires, and a hum at
      Sunshine's grave
- [ ] (you) Listen as you walk about, and change what's too loud or soft in the ambience editor

## Sunshine's Song: which version plays where

| Version | Files (in the art folder) | Where it plays |
|---|---|---|
| Flute and backing track (1:55) | `rhythm/songs/sunshine_flute.wav`, `sunshine_backing.wav` | The opening: Kaitlyn plays it at the grave (the rhythm game), and any time she visits the grave after |
| One voice humming, soft backing (2:40) | `music/Sunshine Hum (full song, 1 hummer with backing track).wav` | The opening, some time after she plays it at the grave |
| Two voices humming, two stems (2:45) | `music/Sunshine Hum (duet, no backing).wav`, `Sunshine Hum (duet, backing only).wav` | **Saved for later**: a poignant scene when Kaitlyn is reunited with Sunshine's spirit. The second voice joins at about 1:40 |

- [x] (you) All three recorded (Dec 18)
- [x] (me) The flute version, built for the rhythm game (116 notes found)
- [ ] (you) Tidy its notes in the song editor (`sunshine`)
- [x] (me) The one-voice version, from the sunbeams at the grave till she's home. The duet stays unbuilt until its scene

## The story

**The opening** (`drafts/opening-story-draft.md`). Ready: the withered garden (`?withered`), Kaitlyn with her duffel bag
(`?duffel`), the church, clinic, church square and graveyard, the Heartwood Seed and its planting, and now the songs
- [x] (me) Built (Dec 18): `?opening` plays it; every word is at the top of `js/48-opening.js`
- [ ] (you) Play it through and edit the words
- [x] (me) Your notes of Dec 19: the rain comes on slowly, the letter at Grandma's pace, black between the rain and the fog, the
      garden and its music fading up together, the dry pool, and Gerald and Ruby at the funeral
- [x] (me) The new start and end of the opening, as settled in `drafts/story-bible.md`, section 5 (Dec 20). Dizzy's a stand-in (Bella, made
      brown and striped). The letter's P.S. is on its back, found at home that night (settled)
- [ ] (you) Play the new opening (`?opening`) and change any words (the top of `js/48-opening.js`)
- [ ] (you) **Dizzy's art**, and Kaitlyn kneeling (`tools/perchance-prompts.md`, "Dizzy, and the rest of the new opening")
- [x] (me) Dizzy joins the party on Spring 2 (Dec 20, with stand-in pictures in fights too: `tools/build_dizzy.py`), and leaves it after her
      second fall, the first night once the Heartwood's a Sapling
- [ ] (you) Read the words for her joining and the first night (`DIZW` at the top of `js/50-dizzy.js`): they're mine, from the story notes
- [x] (me) Dizzy's tour of the village, the first time she's there with Dizzy along (Dec 20, your idea): Sunshine's old round, and everyone
      on it met (`js/56-tour.js`)
- [ ] (you) Read the tour's words (`TOURW` at the top of `js/56-tour.js`): all mine but Lil's first two lines
- [x] (me) Your notes of Dec 20: the letter a letter at a time and a quarter faster, its pages turning, the P.S. on the back, the shock from the
      church on (blur, "???"), the shake, the wind, "Ready to play?" with a lesson, the song's progress bar and score, an A for both rewards
- [ ] (you) Kaitlyn's overwhelmed face, and her hair in the wind facing northwest (`tools/perchance-prompts.md`, "Dizzy, and the rest of the new opening")
- [x] (me) Kaitlyn can be knocked out and the fight goes on; still down at the end, she wakes at home the next day with 1 HP (Dec 20)
- [ ] (you) Everyone's knocked-out picture (`tools/perchance-prompts.md`, "Knocked out"), then (me) put them in
- [ ] (you) How fast is it on your phone now? Settings > Show FPS, in the village in the rain, and again with Special Effects at Off
- [ ] (you) Sad faces for all ten of them (`tools/perchance-prompts.md`, "The opening's funeral": the first thing to make)
- [ ] (you) Everyone holding a black umbrella, in darker clothes (27 sheets, listed there)
- [ ] (you) The coffin, then (me) put it in
- [ ] (you) The frog's hop, idle and happy dance, then (me) put them in for every frog in the garden
- [x] Grandma's real name is Sunshine (decided Dec 19)
- [ ] (you) Grandma Sunshine's portrait; the Sunshine Necklace's picture
- [x] Ginger runs the music shop in Rosa's place; Ruby and Gerald (Old Pete's name now) have their new art too
- [x] "Marry a Gentleman" is built (192 notes) and sold by Ginger for 400c

**The valley opening up** (`drafts/world-expansion-draft.md`, section 7 is what you decided)
- [ ] (me) The brambles that block the paths until the Heartwood grows (their art is done), and a check that Starloam can be
      earned early enough for each stage
- [ ] Brambles in the well and under the Heartwood too, some to clear on the way to the Onighee (decided Dec 20; how it works is in
      `drafts/dungeons-draft.md`, part 4)
- [ ] The Muramatsu as a legendary find, not for sale (decided Dec 20: aboard the Fermata, a hundred years late for the music shop;
      `drafts/story-bible.md`, section 3)
- [ ] The Heartwood's stages: each also needs the Branch of the Legend filled out far enough (decided: the table in `drafts/story-bible.md`,
      section 4)
- [ ] Four or five more Starloam, no more: from the three new Legend bosses and Doc's lost films (62 with the films in, and the roots take 56; the bosses bring it to 65)
- [ ] No friends to find until after the first night, Ivy the first a day or two later (she and Dizzy share the rug)
- [ ] Tex: if he's still on the ice on the last day of winter, Kaitlyn goes and helps him by herself (the five-hearts door needs him)
- [ ] Sapling: Cancer first, then the HOA President's summons on the porch, the talk at his door, and the inspection (he stops turning up by
      luck). Everyone in town denying they voted for him
- [ ] Panama and his boat: the swamp, the photo of Bigfoot, then out to the Fermata from the end of the cove's sea cave
- [x] Ginger points out that Sister Colette's crows are ravens, and nobody voted for the HOA President (Dec 20)
- [ ] (you, optional) A raven's croak in `sfx/crows.mp3`'s place
- [ ] The Veil Lantern that turns the graveyard spooky: (you) its lit picture, (me) the rest
- [ ] The catacombs under the spooky graveyard: maps, pests, a boss, and a wall that breaks to show a pot roast ((you) its picture)
- [ ] The two nights: the first is built (Dec 20: `firstNight`, `js/50-dizzy.js`, a draft); the second is the chase (at Young) to the Back Lane and the dungeon down the well
- [ ] The ghost ship in the cove's sea cave: maps, crew, a boss
- [x] Dizzy, Sunshine's old dog: falling on the porch steps in the opening, the letter's line about her, the first to join, then the rug
- [ ] (you) Dizzy's art, and Tituba walking about the map: both lead the party for a while
- [ ] Without Kaitlyn: Tituba leads, then Dizzy (`drafts/story-bible.md`, section 3). The biggest piece of building in the story
- [ ] Dracula as a party member, with the Nyltiak sword: (me) he's playable, with stand-in pictures (`?alltest&dracula`, Dec 20); (you) his
      pictures and animations, both as the boss and after; (me) the story that brings him in
- [x] (you) The four dungeons' plan (`drafts/dungeons-draft.md`): its three questions answered (Dec 20). The well has a third screen, the crawl
- [ ] (me) The Onighee's fight both ways: humming, or fighting on against a much stronger one (very difficult, but doable)
- [ ] (both) Six screens each for the catacombs and the roots: see how they play, then decide
- [ ] (you) Their 20 maps, bosses and pests (`tools/perchance-prompts.md`, "The story's dungeons"), the well's three first
- [ ] The ending: (me) a first draft is in (`?ending`, Dec 20); (you) its people, the Onighee and the tree's last stage; the creature's own hum, one
      voice and then two (a stand-in is made from the duet)
- [ ] Under the Heartwood: the caverns and the final boss (the Onighee)
- [ ] The well's lore in the Back Lane, which sets him up

**Still to settle** (3 in the order above; what's decided is kept in `drafts/story-bible.md`)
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

## People

- [x] Gerald, Ginger and Ruby in full: days, hearts, gifts, requests, Lore pages and new things to say
- [ ] (you) Read their lines and change what doesn't sound like them (`js/38-folk-lines.js`, "Ginger, Gerald and Ruby")
- [ ] (you, optional) The inside of Gerald's cabin on Mount Smoky (he's in its yard for now; after ten you only hear drums)
- [ ] Panama, who lives in his market cart: the fish camp, the beach, and the village square once she's met him. What he sells
      still needs gathering up
- [ ] (you) Scooter's performing animations, and some real songs for his busking by the fountain; then (me) have him play them
      4 to 6 PM, louder the nearer she is, with a tip jar
- [ ] A mango (Phil loves them): a crop, a find, or something sold at the beach
- [ ] Lil's "Raisin Hell" party at the Tipsy Toad in the fall: Lil and Ruby, friends one minute and rivals the next (Lil after
      Phil, Ruby after Scooter), and Sister Colette outlasting everyone

## Pests and bosses

- [ ] Kathmandu, on the dune trail at night (Lv.20)
- [ ] The swamp: alligator, cottonmouth, mosquito swarm, armadillo, nutria, and Florida Man at the fish camp
- [ ] The Back Lane: rats, crows, a possum, the Shy Ghost at night, and its cats
- [ ] Bigfoot's Den: bats, cave crickets, and Bigfoot himself, moved there from the Deep Forest. After that he's friendly,
      and plays hide-and-seek once a week
- [ ] The spooky graveyard (about Lv.17-22): Zombie Lawn Gnome, Bat Swarm, Gravedigger Mole, Possessed Scarecrow, the Rotten
      Prize Pumpkin; the Will-o'-the-Wisp is made and could live there too
- [ ] New moves they need in code: getting back up, burrowing, MP drain, calling for help
- [ ] Bottlenose Cove's

## The beach

- [ ] Things to pick up: shells, driftwood, sea glass, seaweed, beach plums, shark teeth, a message in a bottle
- [ ] Junk to fish up in both waters: a can, a boot and a "rare can"
- [ ] A sea turtle that swims near her
- [ ] A background for fights in the water (Chumgrinder, the jellyfish)
- [ ] Optional: an item that calls Chumgrinder on other days

## Music

- [ ] The graveyard's three tracks are ready (`graveyard`, `graveyard battle`, `graveyard boss` in `rhythm/songs`), waiting
      for its spooky side
- [ ] The beach, the forests, the swamp, Bigfoot's Den and the Back Lane still borrow other places' music. The ambience
      editor can give any place a track of its own

## Sound effects

Recordings go in the art folder's `sfx/`, then `python tools/build_sfx.py`. A name ending in a number ("bite 2") is
another take. The ones with a file name are already asked for by the game, which plays something else until they exist.

**General**
- [ ] `splash.wav` (the garden pool borrows the fish jump), `save.wav` (borrows menu_confirm)
- [ ] `bella whine.wav`, `bella tilt.wav`
- [ ] The rhythm game: the count-in, a "perfect" fanfare
- [ ] Baby Tiny One begging, and gulping a worm

**Battle**
- [ ] `pep cutin.wav`: the Pep Rally's cut-in sweeping across
- [ ] `trouble sleep.wav` (something silly and drowsy) and `trouble hush.wav` (songs and skills blocked)
- [ ] A member going down; a pest running off; the party fleeing
- [ ] The Pep meter filling up; the EXP tally ticking on the results

**Skills with no recording of their own** (one named after the skill plays by itself, e.g. `sfx/Venom Burst.wav`; many have
had other sounds set in the effect tester, so only where something's missing)
- [ ] Kaitlyn: Karate Kick
- [ ] Ivy: Venom Burst, Deathroll, Snakespit, Hypnosis, Constrict, Shed Skin
- [ ] Tituba: Double Swipe, Pounce, Hiss, Nine Lives, Snitch
- [ ] Tex: Slow and Steady, Graze
- [ ] Tiny One: Dawn Chorus, A True Bird's Nest, Clear Note, Cheery Chirp (they share `tiny_songs`)

**Pests' special moves**, by the sound each could share
- [ ] A roar or bellow: Bear's Roar, Moose's Bellow, Wolf's Pack Howl, Turkey's Gobble, HOA's Noise Complaint
- [ ] A caw or call: Crow's Mocking Caw, Goat's Bleat, Owl's Hoot and Glare
- [ ] Spooky: the ghosts' moves (you've recorded a set of ghost voices: pick which goes where)
- [ ] Munching: Bear's Honey Break, Raccoon's Snack Break
- [ ] A puff of spores: Toadstool's Spore Cloud and Puff
- [ ] Stealing: Rat's Pilfer, Seagull's Snatch, HOA's Fine (a coin jingle)
- [ ] Odd ones: Beetle's Dung Ball, Raccoon's Trash Toss, HOA's Citation and Bylaw Lecture, Wasp's Swarm Buzz, Woo's Puppy Eyes
- [ ] Bigfoot: Boulder Toss, Ground Pound, Camera Shy, a roar

## Battle effects

Tune them in the effect tester: http://localhost:8000/?fxtest. More sheets go in the art folder's `effects/library/` (or
`effects/<move name>.png`), then `python tools/build_effects.py`.
- [ ] Moves that could still use one: Thorn Nocturne, Wasp Requiem, Tangleroot Reel, the Moose's Antler Charge, reviving,
      levelling up
- [ ] A last look through the rest in the tester

## Animations

- [ ] Fix Ivy's victory animation
- [ ] Tiny One: a singing animation for his songs and Tweet (they use his attack for now)
- [ ] The friends' walks around the map (yours, when you get to them)
- [ ] Kaitlyn's fallen pose in her bikini (she stands, faint, for now)
- [ ] Optional: more garden wildlife (a dragonfly, a ladybug)

## Pictures

- [ ] Five small item pictures: the Heartwood Seed, Sprout, Starloam, Till the Far Rows, Two More Rings
- [ ] The Bestiary's painted scarecrow
- [ ] The villagers' other faces, a painted notice board, and the propranolol bottle
- [ ] Optional: the Deep Forest in summer, fall and winter (the map, and its battle backgrounds)

## Your idea notes

- [x] All sorted into `drafts/notes-sorted.md`, the straightforward ones done (Dec 19)
- [ ] (you) Say which music loops need fixing (http://localhost:8000/tools/loop-test.html)
- [ ] (you) Decide the game's name
- [ ] Three magic sounds still without a place: stone slide, floating pad, button click

## After that: the new features

You liked these on Dec 19; they wait until the maps, the opening, the story and the loose ends are done. Details and what's
decided: `drafts/new-features-draft.md`. To try four of them: http://localhost:8000/tools/tryouts.html
- [x] (me) Treasure chests and Doc's lost films, a first draft (Dec 20): 35 chests, 25 films, Doc's rewards, two new Heartwood goals
- [x] (me) A Chests layer in the prop editor: move them, add them, change what's in them (Dec 20)
- [ ] (you) A chest, closed and open; nine small gear pictures; and change any film report you like (`FILMS` in `js/53-chests.js`)
- [ ] Doc's check-ups, each giving a small boost for good
- [ ] Big Bro's Backyard, the kicking game
- [x] (me) Cooking by hand, a first draft (Dec 20): try it at the stove. Say if any step feels too easy, hard or long
- [ ] People (section 7) and smaller things (section 8): some of them; you'll pick which

## Optional

- [ ] Gathering spots in the Deeper Woods, the swamp and the Back Lane
- [ ] Smaller downloads: Tiny One's quest animations could load only during his quest
- [ ] More outfits for Kaitlyn: a sundress, a church outfit
