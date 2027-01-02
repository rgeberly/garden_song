# What's waiting for you to check or decide

Rewritten short on Dec 25, 2026. The long list, with every detail, is kept in `docs/old-lists/TO-CHECK (Dec 25).md`. Delete a line when
you're done with it. Pictures to judge are on the Good or bad page. What's still to make is in `TODO.md`.

**To try something:** put the address after the game's own (`http://localhost:8000/` here, or the live site), then New Game. Nothing's saved.

## Newest (Jan 1, 2027, night): the gear tiers (on the live site, v258)
- **Crafts** take at most 5 of any one thing now, most 3 or less. Same materials.
- **Kathmandu, the lawn gnome and the palmetto bug** get back up once again, as they were meant to (a bug had stopped it since December 26).
- [ ] **Good or bad page**, "Jan 1, night": 14 pictures
- [ ] **Leaves** in the Equip page, shops, crafts and Items: one to five, a gold flower for the very best, a clover for one of a kind
- [ ] **Directions**: the old Clay Ocarina chest (Bottlenose Cove) and the old shawl chest (Cypress Slough) hold directions now; Sister Colette makes them. What Kaitlyn says: `say` in `js/data/chests.js`
- [ ] **Greg's rematch** and his letter: `?alltest`, then `shipTest('gregagain')` in the console. New words to read: `gregNext`, `gregAgain`, `gregAgainAsk`, `gregAgainWon`, `gregCat`, `gregLetter` in `SHIPW`, `js/92-fermata.js`
- [ ] **Panama Jr.** at Lv.24, 34 and 45: `jrTest(1)` (or 2, 3)
- [ ] **New gear's own words**: `GT_NEW`, `js/157-gear-tiers.js`
- [ ] **To decide**: the Eight-Leaf Clover (+8 Luck) is in an open chest in the same cove, and can be walked up to early too. Leave it?
- [ ] **To read next**: `drafts/ultimate-gear-draft.md`

## Jan 1, 2027, evening: the orchard, the quail, and your comments
- [ ] **Good or bad page**, "Jan 1, evening": 17 pictures
- [ ] **The Old Orchard**: `?alltest&orchard`, or past the clinic once the Heartwood's Young (words: `ORCHW`, `js/155-orchard.js`)
- [ ] **The quail**: mend the quail house (boards and wire from Lil), then Chason's letter the next morning. To skip ahead: `?alltest&orchard`, then `quailTest(5)` in the console (words: `QW`, `js/156-quail.js`)
- [ ] **Crop stars**, **Scooter's tip jar**, **birthdays** (words: `TIPW`, `BDAYW`, `js/152-tips-birthdays.js`)
- [ ] **Re-setting an accessory** with Sister Colette: `?alltest`, then `resetTest()` in the console
- [ ] **Memories**: play "Something in the Garden", and read the seven new names
- [ ] **The map**: the orchard, and Gerald's house on the right side
- [ ] **Running from the HOA President** when he comes back
- [ ] **Ideas to answer**: ultimate gear (the private page), `drafts/evenings-and-matchmaking-draft.md`, `drafts/photo-album-draft.md`

## Jan 1, 2027: your notes from that night, and the festival games
- [ ] **The kick**: quicker, and she can walk straight out of it; circle only kicks and cancels now, R1 (or Shift) runs
- [ ] **Kicks and petting Dizzy in every outfit**, all eight ways
- [ ] **Festival games**: new backgrounds, tables, scorecards and cup pose after your comments (Good or bad page, "Jan 1, afternoon"); `?alltest&fest=spring` (or summer, fall)
- [ ] **Nightbloom's spin kick** and the sundress's kicks and hair, from the page's comments
- [ ] **New words**: the fireworks told of all day (`FIRE_SAY`, `js/97-festivals.js`), and the hosts' reminder after the last contest
- [ ] **Sell extras** at Gerald's and Lil's
- [ ] **Trying clothes on** in a shop before you buy them
- [ ] **The notice board's pay**: about double, more gifts, and 150c more when it's cleared
- [ ] **Ginger and feathers** (words: `FIND_WORDS.Ginger`, `js/134-homes-for-finds.js`)
- [ ] **Tiny One's twigs and pinestraw**: a counter, and her line when there's enough
- [ ] **Speed** in dyed clothes, on the laptop and the TV

## Dec 31, last thing: your playthrough notes, and the Windows download
- [ ] **Leaving rooms**: right up against the door, it can still be picked
- [ ] **Sunshine Song for Windows**: `https://rgeberly.github.io/garden_song/download/` (try it on another computer if you can)
- [ ] **The rooms after your comments** (on the Good or bad page, "Dec 31, late"): Cap'n's, Chason's, the President's, Phil's chess board, the shack's chest
- [ ] **Bayside Park**: down the stepping stones to the beach, right to the wet sand; the new way at the bottom right, to and from the church square's near corner
- [ ] **Scooter's requests** while he plays (words: `SCOOTW`, `js/80-village-life.js`)
- [ ] **Keepers walking round their counters** and home at 6 PM
- [ ] **Chason's knives and punching bag** (`?alltest&home=chasonup`), and the other new rooms' cut-outs
- [ ] **The log in front** in the Deep Forest's and Deeper Forest's fights, on a wide screen
- [ ] **The Items page**: one window at the foot says what the picked kind holds
- [ ] Cap'n on half a hot dog (words: `FIND_WORDS`, `js/134-homes-for-finds.js`)

## Dec 31, evening: bugs, and her size in the homes
- [ ] **Changing at the armoire**: pressing things meanwhile does nothing
- [ ] **Her size in everyone's homes and Gerald's house**, the walls refitted to it
- [ ] **Music**: if it ever stops for more than a few seconds, tell Claude (the game keeps a note of why)

## Before that (Dec 31, late): Scooter sings: four songs; "Alone and Forsaken" waits till you know if it's a cover
- [ ] **Scooter by the fountain**, noon to 6 PM on even days: `?alltest&new=scooter`; at the Tipsy Toad: `?alltest&new=scootertoad`
- [ ] **The spring garden's new mix**
- [ ] **Ruby asks about Brittany**: `?alltest&new=brittany`, then talk to her (words: `BRITTANY_ANSWERS`, `js/38-folk-lines.js`)

## Dec 31, night: the stairs, and your notes on the rooms
- [ ] **The stairs** at the Bistro, the Toad, the Chumgrinder and the HOA President's, up and down: the top steps should hold still
- [ ] **Behind the counters** at those three shops
- [ ] **The chum grinder** on Cap'n's counter (words: `GRINDW`, `js/147-chumgrinder.js`)
- [ ] **The clippings** in the shack, up close (`?alltest&home=shack`; headlines: `HOMEW.wall`, `js/148-clippings.js`), and Florida Man's chest in there
- [ ] New words in the rooms: Scooter's cards and fridge, Phil's chess board, dog bed and bowl (`HOMEW`)

## Dec 31, evening: rooms over the shops, and the Slough Shack

Pictures are on the Good or bad page, in "Dec 31, evening". Not pushed yet.

- [ ] **Chason's, Cap'n's and Phil's rooms**, up the stairs in their shops: `?alltest&home=chasonup` (or `capnup`, `philup`). In a real game they let her up at 2 hearts. Scooter has his house to himself
- [ ] **The Slough Shack**: `?alltest&home=shack`; its clippings, and three more headlines at the old newspaper (`?alltest&home=oldpaper`). The words are in `HOMEW` (`js/146-homes.js`)
- [ ] **Kick** Chason's punching bag, and the pile of cans in the shack
- [ ] **Harvest Moon in the coat**, new clip: `?alltest`, then `dcWear('coat')` in the console

## Dec 31, afternoon: your changes from the page

Pictures are on the Good or bad page, in "Dec 31, afternoon". Not pushed yet.

- [ ] **The President's two floors**: `?alltest&home=kenhome`, then up the stairs at the back right
- [ ] **Lil's new house, Doc's in the Back Lane, Ruby's loft**: `?alltest&home=lilhome` (or `dochome`, `rubyroom`). New words for all of them in `HOMEW` (`js/146-homes.js`)
- [ ] **Crates and pots**: moved, blended, back every day, about half empty. Move any of them in the prop editor (reload its page first)
- [ ] **The coat's fights**: `?alltest`, then `dcWear('coat')` in the console

## Dec 31, by day: homes, the kick, saving, the coat

Pictures are on the Good or bad page, in "Dec 31, by day".

- [ ] **Seven homes**: `?alltest&home=gingerhome` (or `dochome`, `kenhome`, `lilhome`, `philhome`, `oldpaper`, `rubyroom`); `homeTest('lilhome',23)` in the console for an hour. A door opens while they're in, or once you're at 2 hearts (Doc: 3). The words are all mine: `HOMEW` in `js/146-homes.js`
- [ ] **Everyone's mornings and evenings**: they come out of their own doors now; only Gerald comes down the road
- [ ] **The kick**: tap cancel (B, H, circle); hold it to run. Weak pests, crates and pots, the gumball machine and the newspaper's stuck door in the Back Lane, Gerald's drums, the old soccer ball at the park, the wall in the catacombs, the sleeping chest in the graveyard
- [ ] **Moving crates and pots**: the prop editor's Chests and pots layer
- [ ] **Saving**: Load Game, six slots, Autosave on the menu's Save page, the diary by her bed, "Saving...", Backups for files
- [ ] **Fighting in the winter coat**: `?alltest`, then `dcWear('coat')` in the console
- [ ] **Letters from the shops**: `shopLetterTest()` in the console; the words are `SLW` in `js/140-shop-letters.js`

## Pushed Dec 31 (v252): your playthrough notes

Pictures are on the Good or bad page, in "Dec 31".

- [ ] **Gerald's house**: up Mount Smoky, 6 AM to 10 PM; him in it from 8 PM on nights he isn't at the Toad. `?alltest&cabin` (`&cabin=evening`). All its words are mine: `GERW` at the top of `js/138-geralds-house.js`
- [ ] **The party's bars** as you walk, and the picnic basket's; square hides them
- [ ] **The map's cursor** on the left stick; **fish** turning smoothly; long **gear and gift words** wrap at one size; the flute stays on the item picked
- [ ] **The sundress** at one size; the **roof** at the lane's north end
- [ ] **Ideas to say yes or no to**: who lives behind each door, the kick, a player for friends: `drafts/doors-and-kick-draft.md`

## Pushed Dec 30 (v251)

- [x] **The necklace painting** (skirt, thigh, Sunshine's boot), from your marks: `?alltest&new=neck`, or the Good or bad page
- [ ] **Dracula's one sword** as he walks about (he had two, and they popped in and out)

## Pushed Dec 30 (v250): your notes on the evening's pictures

Pictures are on the Good or bad page, in "Dec 30, night".

- [ ] **The picnic basket**, with the basket itself: pick foods, then Pack (F, square, or a tap), or just go back; one question, and they all drop in. Items > Picnic Basket, in your own game or `?alltest`
- [ ] **The banquet hall** dressed as in Dracula's painting, and his fight's background with it: `?alltest&catacombs`, then `catTest('dracula')` in the console
- [ ] **Tex, Greg and Tituba** (yours, with her ear notch) and the **Pep bar** as long as the party's window; **Dracula's jabot** whole in every frame

## This evening, pushed too (Dec 30: your comments, the picnic basket)

Pictures are on the Good or bad page, in "Dec 30, evening".

- [ ] **The fight windows** as in your mockup: party left, commands middle with Auto and Speed in the corner, enemies right
- [ ] **L and R go on past the Map** in the menu (Q and E too)
- [ ] **No chest count as you arrive** somewhere; Kaitlyn's map still has it
- [ ] **Nightbloom** walking and standing: one size every way she faces, whole piping, no black by her neck
- [ ] **Whole strides** for Chason and six others in their walks facing right
- [ ] **The Doll** is twice as sharp in her fight: `?alltest&well`, then `wellTest('doll')`

## Earlier today, pushed too (Dec 30: your Good or bad notes)

Pictures are on the Good or bad page, in "Dec 30".

- [ ] **Dracula sits** in his chair as Kaitlyn finds him, legs crossed, chin on his hand: `?alltest&catacombs`, then `catTest('dracula')` in the console
- [ ] **The paintings you marked**, mended: Greg and Tituba, both of Tex's, both of the necklace's, and Ivy's (hers by season)
- [ ] **Nightbloom's own pose** after the petals, by the pool, at the armoire and in the boutique; her walk and idle steadier
- [ ] **Status icons** only by the party's names in a fight; the Zs and other looks stay. Pests keep theirs beside them, as their names aren't on the screen
- [ ] **Cap'n and Chason in their winter clothes**: walk through the village any winter morning before 8, or at 6 PM
- [ ] **Santa hats** set again on Lil, Phil, Cap'n and Chason, and in Kaitlyn's bow and thumbs-up
- [ ] **Item pictures**: stray white cleaned from the new ones and a few dozen older ones
- [ ] **Faster**: the kitchen, Sister Colette's crafts and Cap'n's Record Wall drew the whole room behind them sixty times a second, the slowest screens in the game. They don't now

## New last night, pushed Dec 30 (Dec 29, night: your playthrough notes)

Pictures are on the Good or bad page, in "Dec 29, night".

- [ ] **Facing things**: only what Kaitlyn faces is outlined and picked. Try the Tipsy Toad's door with Tituba outside it, and villagers standing together
- [ ] **Going to bed** is by the diary on her bedside table now, in the house
- [ ] **Cancer waits for Ivy or Tituba, the HOA President for both.** Skills come further apart; a game from before keeps every move it knew
- [ ] **What finds are for**: dozens of new loves and dislikes, three dishes (Pecan Pie, Fiddlehead Skillet, Seaweed Salad), two crafts of Sister Colette's (Sea Glass Chime,
      Graveyard Posy). Words and lists: `js/134-homes-for-finds.js`
- [ ] **Asleep in a fight**: Kaitlyn nods off on her feet in all four fighting outfits, the others each in their own way, with Zs
- [ ] Attack stays put; Deathroll's instant defeat has no number
- [ ] **Doc at the Tipsy Toad** any night Kaitlyn's looking for him about Tituba, however late
- [ ] **The Sunflower Sundress**: `?alltest`, then `dcWear('sundress')` in the console, or buy it at Lil's
- [ ] **Winter clothes with Santa hats**: `?alltest&xmas=carols`.
- [ ] **The stolen necklace**: `?alltest&new=neck`

## New today, pushed Dec 30 (Dec 29: your eleven-item list)

Pictures of most of this are on the Good or bad page, in "Dec 29, today".

- [ ] **The first night again, with your changes** (Dec 29, evening): http://localhost:8000/?alltest&new=night1 , then New Game (the live site has it too, once this is pushed:
      https://rgeberly.github.io/garden_song/?alltest&new=night1). New: the creature slips out by the gap in the fence and west behind the mossy tree; Kaitlyn brings Dizzy in to her bed,
      goes to her own and talks to herself (the lines about Panama's cat man only if she's heard his; the link has them on); "Goodnight, Dizzy."; the coffee line in the morning, and a gentle
      shake. Dizzy's chin stays on her bed's side, she's one size lying and standing, and neither she nor Kaitlyn's outline wobbles. The house's windows are dark at night now, every night.
      Words: `DIZW`, `js/50-dizzy.js`
- [ ] **Dizzy's gear**: Secondhand Dentures (160c, +4 Strength, her Gum becomes Chomp) and a Red Collar (140c, +3 Defense, +6 HP) that shows on her everywhere. Lil sells both
      while Dizzy's along. When she stops coming along the collar stays on her and the dentures go back in the bag
- [ ] **Dizzy walks up to bite**, slowly, and walks back
- [ ] **Dizzy's sounds**: five little huffs cut from her crying, one at random, and a yelp, in place of the made-up sound
- [ ] **Fish not caught yet** say when they bite and where, in Lore > Fish (only waters that are open yet)
- [ ] **Three new wins for Kaitlyn**, one at random: `?alltest&win=vtoss`, `vbow` or `vthumb`, then win any fight. Her bikini and Nightbloom keep their own
- [ ] **Nightbloom's dyes**, cleaned up again: whole flowers, unbroken piping, clean soles. My advice is to keep all the colors
- [ ] **Changing by the pool in Nightbloom, the Sunday Dress or the Winter Coat**: a puff of petals, then she shows off what she's in (a turn all the way round; also by the
      Wardrobe). Your line about the coat is said before she changes out of it for a swim, once a day. `js/129-fit-check.js`
- [ ] **Ruby's letter** about sweater weather and a coat, on Fall 4, if she hasn't one (`mailTest('rubycoat')` in the console, then the mailbox). Two versions, one for if they've
      never met. Words: `js/71-mail.js`. The cold does work: about 1% of her HP every 2.5 seconds outdoors in winter, never below a tenth
- [ ] **A slip in the ending, mended**: Dizzy's one line ("Thank you.") had Sunshine's face beside it since Sunshine got her own; it's Dizzy's portrait now (`?ending=dawn`)
- [ ] **What a new outfit needs**, every picture and animation, with what it costs: `drafts/new-outfit-checklist.md`

## New, pushed Dec 30 (Dec 28)

- [ ] **The desktop player**: the "Sunshine Song" shortcut on your desktop. Full screen with no bar (F11 leaves it, Alt+F4 quits), needs nothing else open. Your saves
      are the same ones as in the browser pane here, and are kept on the disk, with older copies, in the art folder's `saves/`

- [ ] **Slot 3** is a game set back to where yours was: Summer 1, Lv.10, both trees bare, no chests opened
- [ ] **Dizzy**: as big when she falls as when she walks, and lying quietly as Kaitlyn runs past her. In the ending her eye closes softly now
- [ ] **The boutique's top clothes rack**: walk behind it; she shows through the wheel and between the clothes
- [ ] **Six more scenes told over paintings** (Dizzy by the fire, mending the doll, Dracula's long table, the Captain at dawn, Greg's Excalipaw, into the light), and the meetings by season,
      in her Winter Coat when it snows. Ivy's HISS was mended again on Dec 29 (her tongue whole, Kaitlyn slimmer). One line of Kaitlyn's to Dizzy had to change: "You can't get up, can you?" is "That's as far as you can get, isn't it?" now (`DIZW`)
- [ ] **Your 19 notes from playing**, all done. The ones worth a look:
      - **Auto battle**: square in a fight (or G, or tap "Auto"). It goes off as each new fight starts; Pep Rallies are saved for you
      - **Dizzy's scare**: `?alltest`, then `dizzyTest('night')` in the console, or your next new game. Kaitlyn's new lines: `DIZW` in `js/50-dizzy.js`
      - **Festivals**: `?alltest&fest=spring`. What people say waits for a press, bigger; the stalls open at nine and are gone once the fair's over
      - **Music**: the boutique is off the beach, so it has the garden's now; the ship has the graveyard's for the moment; nothing under the Heartwood until your song
      - **Finds at Bayside Park and the graveyard**, some for each season (`js/103-beach-finds.js`), and catfish at the park's dock, summer and fall nights

- [ ] **Meeting Ivy, Tiny One, Tituba and Tex over paintings**, in the opening's style: every line as it was. Quickest to see in Lore > Memories with `?alltest`, or on the
      Good or bad page. Which part of a painting shows as someone speaks: `MEET_AT`, `js/126-meetings.js`
- [ ] **Fermata**, Kaitlyn's last Pep Rally (it was Grand Finale; the rhythm game's the same). Eight balls, each a bit under a third of a Rally Cry, on one enemy at random: 2.5 Rally Cries on
      one enemy alone, about the same as one on three, less on four or five (`pow:0.5, balls:8`, `js/01-content.js`): `?alltest`, fill the Pep meter, pick it. A save that has the flute gets a word about it
- [ ] **The twelve team attacks you asked for changes to**, and **Five Hearts** (under Team Up now, once a fight, off the Pep meter, about twice five turns): strong enough?
- [ ] **Team attacks, all of them** (26): "Team Up" among the commands in a fight. Kaitlyn and Dizzy have Good Girls from the start (an older save too). To see any one of them
      straight away: `?alltest&team=goodgirls`, or one of these after `team=`: `charmer boot duet birds delivery moons bowling slowdance macabre stakes` (Kaitlyn's), `lullaby kitty reach
      fangs behavior porch nightday cook night myday` (the friends' own), `memories sleight eclipse` (three of them), `musicians` (Kaitlyn has to be down), `fivehearts` (any
      five standing). What to judge: do they feel strong enough, or too strong? Each is about a third more than both turns apart (`pow` beside each, `js/124-team-moves.js`)

## Live since Dec 27 (evening: your second list)

- [ ] **Fish at the fishing spots**: four dark fish always circling at Mount Smoky's pond, the gulf dock and Bayside Park's dock, with the gold ring round them when you're near.
- [ ] **Battle backdrops in layers**: a fight in the garden (the pergola and cottage stay whole as the camera pushes in), Mount Smoky (its fence), the Fermata (its mast); and that a fight is still smooth on your phone and the TV.

- [ ] **Looking around**: the right stick alone moves the view off Kaitlyn and lets it come back; L1 + the stick zooms, pressed in is 100%. On a phone, drag one finger
      across the map (two still zoom). How far it goes: `LOOK_FAR` in `js/06-overworld.js`
- [ ] **The opening's new sound**: the old first garden song plays from the first train picture until the cat gets away in the village; Kaitlyn's new line comes
      before the air flute; and Dizzy cries where she fell until Kaitlyn strokes her (how loud and how often: `CRY`, `js/50-dizzy.js`, or the sound editor)
- [ ] **The Onighee's new voices**: "Play with me" with one head as the fight starts, both heads when it calls for help, twisted once it's enraged (`?alltest&onighee`)
- [ ] **The train scene as stills**, with your lines as you wrote them: `?opening`, then New Game. Two new pictures, the conductor's talk and the mailman holding
      out the packet. Back asks whether to skip it; it's in Lore > Memories too. Words: `WAYW`, `js/111-way-to-sweetbay.js`
- [ ] **Off the boat to the garden**: up the dock, after a Siamese cat, across the grass well below the church, and through an empty village. Seven new lines
      (`OPW.park`, `cat`, `chase`, `catGone`, `quiet`, `js/48-opening.js`), and Kaitlyn knows the cat again when she meets Tituba (`tituMeets`, `js/20-friends.js`)
- [ ] **The shelf at home**: three planks in the room and close up, labels halfway down each plank, six keepsakes out and the rest in the trunk. Whatever's out
      does everyone a small good turn. Too much, too little? `SHELF_FX`, `js/120-keepsake-shelf.js`; `festTest('fall','shelf')` in the console
- [ ] **Your version of Sunshine's Song** is in the game (120 notes)
- [ ] **Panama's evening** goes by the sunset now, and Gerald's ends about 7:25 in the morning, to match their paintings. A few of Panama's words changed ("before sundown")

## Live since Dec 27 (afternoon: your list)

- [ ] **A new game's settings page**: New Game now asks for the screen, FPS, effects, difficulty and controller buttons first (Nintendo's too: its A, on the right, confirms)
- [ ] **The song editor's playback line** runs smoothly now, for Sunshine's Song too
- [ ] **Hearts on the evenings' answers**, a card at the end, and the evening on each villager's Lore page ("?" until it's been done). Words: `EVE_TELL`, `EVE_WENT`, `js/119-evening-hearts.js`
- [ ] **Chason's picnic goes by the sunset**, so a few of his words changed (`js/116-chason-colette.js`)
- [ ] **Chests**: some can't be seen at all now, only their gold ring as she comes near; ones with a scene stand in the open
- [ ] **The shelf at home** is on the east wall by the chest; the pans there are gone
- [ ] **Dizzy**: a slower stance, a bite of her own, she curls up when you win, and a new portrait in the menu
- [ ] **The opening**: brambles from the start, and the mailbox stays put the morning after
- [ ] **Night lights** only at the lamps themselves, all of the church's windows lit; **Bigfoot's prints** only on the dirt
- [ ] **What Dracula dislikes** is peasant-y things now, not official papers

## Live since Dec 27 (overnight)

The newest pictures are on the Good or bad page, in "Dec 27: ten evenings at the park" and "Dec 27: hidden chests".

- [ ] **Travel by the map** (`?alltest&map`; N on a keyboard, the touchpad or the left stick on a controller): pick a place, Confirm, Yes. 15 minutes for each map
      crossed, coming in by the path she'd have walked. "Return to Home" is gone from Settings; picking the garden brings her to the front door.
      The words are in sections now, and the map gets dark, rains, snows and has moving water
- [ ] **An evening with Cap'n at Bayside Park** (a try: the other villagers' only if you like it): `?alltest&date` puts her at the park with him under the lamp; `?alltest&date=ask` at his shop, to ask him first. In your own game: five hearts, then "Bayside Park?" when she talks to him. Is he funny enough, is it too long, and may it end in a kiss? Words: `DATEW`, `js/108-park-dates.js`
- [ ] **Ten more evenings at Bayside Park** (Dec 27): `?alltest&evening=ginger` (or gerald, phil, lil, scooter, ruby, chason, colette, dracula, panama) puts her
      there with them. In your own game: five hearts, then "Bayside Park?" in their talk window. Dracula's may end in a kiss; Panama's in one for Panama Jr.; the
      rest are friends'. Each has a painting, a keepsake for the shelf, a letter that morning, and different words the second time. Words, one file for two people:
      `js/113-ginger-gerald.js`, `114-phil-lil.js`, `115-scooter-ruby.js`, `116-chason-colette.js`, `117-dracula-panama.js`
- [ ] **The mailman's biscuit**: two new lines with Dizzy by the fire the first night (`OPW.biscuit`, `biscuit2` in `js/48-opening.js`)
- [ ] **Chests moved off the paths** (14 of them; the Dune Trail's is behind the bench) and hidden better; Doc's two films about Bigfoot's foot and the HOA President's back changed places, so
      each is where it belongs. `js/data/chests.js`; the prop editor's Chests layer moves any of them
- [ ] **The shelter's roof** at Bayside Park fades while she's under it
- [ ] **Fishing at Bayside Park**, off the end of the dock: your list, plus red drum and sheepshead, as winter had only shad. All right?
- [ ] **Walking about Bayside Park**: her boots should stay on the dock's planks, off the bank's edge and off the flower bed's stones; the beach grass covers her boots
- [ ] **The park's visitors** (`visitTest('Lil')` in the console, or anyone's name): one of them on most dry days, mostly after 6 PM. Words: `PARKW`, `js/107-bayside.js`
- [ ] **The pelican** moves on his post, and one flies past now and then while you fish
- [ ] **Dracula out and about** when he isn't in your party: somewhere else each evening (plaza, church square, graveyard, Doc's, the park, always the Toad last). His new
      lines are in `DRACW`, `js/93-catacombs.js`
- [ ] **Kaitlyn's shouts** are ready for voices: 17 lines, silent until recorded. Drop a recording on each in the sound effects editor ("Kaitlyn's shouts")
- [ ] **Doc's evening at the park**: `?alltest&doc`, or `?alltest&doc=ask` to be asked. Find his two bones in the sky, then make a constellation of your own;
      it's in the bay on clear nights ever after. Words: `DATEW.Doc`, `js/109-doc-evening.js`
- [ ] **Bella's evening at the park**: `?alltest&bella`. Three throws of the ball, the pelican, and the "kiss". Words: `DATEW.Bella`, `js/110-bella-evening.js`
- [ ] **One sweetheart at a time**: kissing somebody else asks "What about Cap'n?" first, and he says something about it once. No hearts lost, and Bella never counts
- [ ] **After an evening at the park** the view follows her again all the way home (it stayed behind after any of the three)
- [ ] **The Knots' bottom right corner**: she can't get locked in it any more (nor at the left edge of the village or the graveyard, which had the same trap)
- [ ] **Dracula's sweep**: a little swish of his coat with each backdash (made up; drop a recording on "Dracula's backdash" in the sound effects editor if you'd rather)
- [ ] **The Skills page** says what each move grows with, beside its MP: INT, STR, AGI, DEF. What heals a share says Max HP; moves nothing changes say nothing
- [ ] **The map's chests**: how many are left, under each place's name and beside each place inside it. Home is listed; nothing she hasn't been into is
- [ ] **Your painting of Cap'n's kiss** in the game: it opens on the whole dock, then drifts in
- [ ] **Sunshine in the ending** with her own pictures, old and as a little girl (`?ending`, and `?ending=dawn` for the garden).
- [ ] **Stopping a memory**: Lore > Memories, pick one, press Back.
- [ ] **Din and Crystal in the ending** (`?ending`): your own two designs, standing before Kaitlyn and walking up into the light, and all three with their faces in the talk box, a glow behind each.
- [ ] **AutoSprite's unused drafts**: 39 characters are in a folder there called "Old drafts (safe to delete)". All of them are saved in the art folder or were only working sheets.
- [ ] **Puppy Dizzy brown and brindle**, in the photograph of train picture 3 and in the ending (`?ending=dawn`): on the Good or bad page. (All the other train pictures, and Doc's kiss, you've said yes to)
- [ ] **The Nest and the way further down** (`?alltest&roots=onighee`): the creature says its line and drops down a hole; she can follow it or go back up first.
      The fight and the ending are at the very bottom. The Nest has ordinary pests now, Bingbong and Panama Jr. Jr. among them. Words: `ROOTW` (`hole2`,
      `follow`, `down`, `deep`, `afterHole`), `js/94-roots.js`
- [ ] **Fights in depth**: whoever stands nearer hides whatever passes behind them, such as Dracula's fireballs behind Kaitlyn; the swirl of a cast goes round
      the whole of a tall fighter
- [ ] **Ivy's last picture**: two new versions on the Good or bad page, C and D
- [ ] **Her map, painted in as she goes** (`&map=start` and `&map=chapter` show it part drawn). After 10 of Doc's films gold dots show where chests or secrets are left. Words: `WMAPW`, `js/106-world-map.js`
- [ ] **Doc's film rewards moved**: the light at 10 films (it was 17), the 600 coins at 17. All right?
- [ ] **Dracula and the Muramatsu**: he owns up when Ginger opens the case (he heard "Muramasa"), and has a line for the coffin and one for the
      crate in the hold. If he isn't along, he says it later. Words: `SHIPW.dracula`, `js/92-fermata.js`
- [ ] **Panama in the Moss Garden**, with his cart, on the way to the Onighee, if she's met him; he sells things for fights there now
- [ ] **Meeting the Onighee**: its real head peers round a root by the yellow scarf,
- [ ] **The hole under the Heartwood** again, and the Heartwood's shadow: a round leafy crown on a straight trunk
- [ ] **Dracula's Hellfire** comes out of his coat in your party too
- [ ] **Hurricane Kick** crosses at an even speed
- [ ] **Things to gather in Cypress Slough and the Back Lane**, four and five a day
- [ ] **Phone menus**: friends' pictures fill their boxes in color, bigger tab names, and villagers in their shops have a softer frame. A gift
      window shows their hearts, not your coins

## Pushed Dec 26 (v243), still to try

- [ ] **The Fermata's crossing** has a painted sea, by night and by day (`?alltest&cave=boat`, then ask Panama)
- [ ] **Lisa's garden** in Dracula's memory is painted: morning, then torchlight, with real earth in front of her (no mirrored rocks) (`?alltest&catacombs`, `catTest('bite')`)
- [ ] **Meeting the Onighee** is closer up; watch it with `?alltest&roots=onighee`
- [ ] **Dracula's Slash** has its fire following the sword, and he stands still for **Hellfire**
- [ ] **Hurricane Kick** goes through the pests, lands behind them and hops back
- [ ] **The Crawl**: the hole to the garden and the brambles are both on the east now; the hole under the Heartwood is painted, and the Heartwood's shadow is bigger and rounder
- [ ] **The night of the well**: "play with me" is louder and the creature quicker (`?alltest&well=night`). Loud enough, not too loud?
- [ ] **Virtuoso** plays the same notes as Normal, judged more closely. Nothing made up
- [ ] **Festivals**: lanterns all round the fountain, smaller flowers and real scorecards, melon crate and flags
- [ ] **Home**: the doll on her pillow, keepsakes on the shelf
- [ ] **A draft**: the enemies listed at the top left, on a wide screen (add `&foelist` to the address). Yes or no?

## Pushed Dec 25 (v242), still to try

- [ ] **The sea cave** (`?alltest&cave`): darker, steps up to the ledge, and a waterfall you can't see through until she's behind it
- [ ] **The empty house in the Back Lane** (`?alltest&emptyhouse`, or `&emptyhouse=door` to go in by the door): opens once the Doll's mended. With
      Dracula along, look in the mirror and open the chest. Words: `EHW`, `js/105-empty-house.js`
- [ ] **The notice board** is your painted one, a paper up for each request, and the west festival stall faces out from the fountain
- [ ] **The Deep Forest, the Deeper Woods and the Back Lane change with the seasons**, maps and battle backgrounds, and the two forests are
      three times sharper. Start in a season with `?alltest&new=summer`, `fall` or `winter`
- [ ] **The Fermata is painted** on the way out to her, and so is Panama's boat; he poles it (`?alltest&cave=boat`, then ask Panama)
- [ ] **Bella walks properly**, all eight ways (`?alltest`, any day in the village after 8 AM)
- [ ] **Bloody Mary** (`?alltest&new=mary`): your Raisin Hell scene, everyone's finger going up at once. The small boxes over people are my
      words, the rest yours (`EURW`, `js/99-eureka.js`)
- [ ] **Kaitlyn's "eureka" about Sister Colette** (`?alltest&new=eureka`): after three of the hints, once each
- [ ] **The Heartwood off its color** (`?alltest&new=sick`): from the Heart Collector's end until it's Ancient, purple now like the brambles, with a short scene. Words:
      `SICKW`, `js/100-sick-tree.js`
- [ ] **Doc's check-ups** (`?alltest&new=checkup`): 300 coins, an X-ray, and one of two small lasting bonuses for each friend, changeable
      next season. Words and bonuses: `js/102-checkups.js`
- [ ] **Lore > Memories** now runs from the letter to the ending (`?alltest&new=memories`)
- [ ] **The graveyard's two tracks** are in: walking in the spooky graveyard, and fights there and in the catacombs. I picked their loop
      points by measuring; do they sound right?
- [ ] **Dizzy gets up properly**, and shivers when she's soaked, in the opening (`?opening`)
- [ ] **Bigfoot at home** (`?alltest&bigfoot`): he no longer turns up by luck in the Deep Forest. His footprints cross the Deeper Woods to
      his den, he's asleep in his nest, and you wake him for the fight. Then he's friendly, and once a week he plays hide-and-seek for a
      gift (the last place is a hard one, and his prints give out partway). Beaten, he always gives the photo Panama wants: before, it was a 6% drop, and the ship's story could be stuck without it. Words:
      `BIGW`, `js/104-bigfoot.js`
- [ ] **Battle balance** (`drafts/battle-balance-dec25.md`): about 10,000 fights played by a program. Changed: Ghost Crab packs are smaller for a
      party of two, the Doll is easier, and the Deeper Woods, Kathmandu and Chumgrinder are harder
- [ ] **Max HP after loading a save** counts skill trees and Heartwood roots at once now (it could be too low until a level-up)
- [ ] **Things to pick up at the beach**, more after a storm, and **junk to fish up** (a can, a boot, a rare can)
- [ ] **Things to gather in the Deeper Woods**, five a day
- [ ] **A mango**, sold by Panama away from the village (50c): Phil's page said he pined for one, and there wasn't one in the game
- [ ] **A test cutscene**, Meeting Ivy (33 seconds; sent to you, and in the art folder's `cutscenes/meeting ivy/`). Not in the game

## Decisions only you can make

Decided Dec 25: the Ancient Heartwood keeps its 15 roots until your playthrough, and the Onighee by force stays very hard.

- [ ] **Items in fights** (`drafts/items-balance-draft.md`): is 3 healing things a friend a fight right? Should raw crops heal less in a fight?
- [ ] **The Heartwood's later stages** need the Doll and the Captain beaten (Great) and the Heart Collector (Ancient): all right?
- [ ] **The Fermata** has no music, only sea and timbers, so the bells can be heard: all right?
- [ ] **The Excalipaw**: +33 Strength, +6 Luck, +8% critical hits. Right for Tituba's best weapon?
- [ ] **The Spyglass**: +12% critical hits, and can't be Blinded: all right?
- [ ] **Panama**: met as soon as the dune trail opens (now), or first in the slough?
- [ ] **Prices and pay**: the Sunday Dress (800c), Winter Coat (600c), playing in church (150c to 700c), Sister Colette's fees
- [ ] **The painted notice board**, seen straight on: use it for the board's screen?
- [ ] **Eight small things on your own maps**, circled in `overnight/maps-check/the 8 map items.png`: yours, in the prop editor
- [ ] **Credits, if you want them spent**: Sunshine's walks; Dracula's sheathed sword on the right hip; the Winter Coat's diagonals; the
      whole Doll with an X for an eye, to match her half

## The best test: play it through

The whole story is in the game now. An automatic player got through all of it without an error, but only you can say how it feels. If
you'd rather jump about:

| Part | Address |
|---|---|
| The opening, and its night walk home | `?opening`, `?opening=walk` |
| Dizzy's tour of the village | `?alltest&tour` |
| Down the well | `?alltest&well` |
| The sea cave | `?alltest&cave` |
| The Fermata; its captain; Greg on the bridge | `?alltest&ship`, `&ship=captain`, `&ship=greg` |
| The Veil Lantern and the catacombs; Dracula; the morning after | `?alltest&catacombs`, `&catacombs=dracula`, `&catacombs=after` |
| Without Kaitlyn | `?alltest&without` |
| Under the Heartwood (headphones: nobody's heard it yet) | `?alltest&roots` |
| The Onighee; the ending | `?alltest&onighee`, `?ending` |
| Kaitlyn's map | `?alltest&map` |
| The festivals | `?alltest&fest=spring`, `summer`, `fall` |
| Christmas | `?alltest&xmas=week`, `eve`, `day` |
| Kathmandu; Florida Man | `?alltest&kathmandu`, `?alltest&florida` |

What I'd most like to hear about each: is it too easy or too hard, is anything confusing, and do any words sound wrong?

## Things that need your ears, eyes or hands

- [ ] **On your phone**: is the village smooth now? If not, `?bench` there says what's slow
- [ ] **On a real controller**: Settings > Controls (rebinding), Flute grip, L2 to bend a held note, the Backyard's three buttons
- [ ] **On the TV**: the size of the words in the talk box, and fights and fishing across the whole screen
- [ ] **By ear**: Under the Heartwood's hum, the ship's timbers, the two little item sounds, the wind at the grave, Bingbong's lines
- [ ] **The rhythm game**: golden phrases, the three arrangements (Settings > Song arrangement), and no circles on the flute: still clear
      when to hit?
- [ ] **Battle impact**: too much shake anywhere?
- [ ] **Nightbloom**: her colors walking, running and fighting, in a few dyes (`nbTest()` in the console, or the Wardrobe)
- [ ] **Fishing**: the "fight" bar, a longer cast for bigger fish, and Cap'n's Record Wall

## Words of mine to read, and change as you like

Each is a list near the top of its file.

| What | Where |
|---|---|
| Dizzy joining, the first night | `DIZW`, `js/50-dizzy.js` |
| The village tour | `TOURW`, `js/56-tour.js` |
| The HOA President's letter and inspection | `SAPW`, `js/63-sapling.js` |
| Kathmandu, Florida Man | `KATHW`, `FLORW`, `js/65-wild-bosses.js` |
| The well; the Fermata; the catacombs; the roots; without Kaitlyn | `WELLW` 91, `SHIPW` 92, `CATW` 93, `ROOTW` 94, `WKW` 95 |
| The ending | `ENDW`, `js/51-ending.js` |
| The festivals; Christmas | `js/97-festivals.js`, `XMASW` in `js/86-christmas.js` |
| Panama; overheard chats | `PANW` 79, and `drafts/village-life-words.md` |
| Cap'n's wall; Chason's letters; Doc's reports | `CAPW` 70, `MAILW` 71, `FILMS` 53 |
| Kaitlyn's studies; Tituba and the chest; church and cold | `STUDYW` 83, `TITUCW` 82, `DRESSW` 77, `COLDW` 78 |
| More for Dracula at each heart (not in the game yet) | `drafts/dracula-hearts-draft.md` |
