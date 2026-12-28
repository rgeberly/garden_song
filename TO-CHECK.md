# What's waiting for you to check or decide

Rewritten short on Dec 25, 2026. The long list, with every detail, is kept in `docs/old-lists/TO-CHECK (Dec 25).md`. Delete a line when
you're done with it. Pictures to judge are on the Good or bad page. What's still to make is in `TODO.md`.

**To try something:** put the address after the game's own (`http://localhost:8000/` here, or the live site), then New Game. Nothing's saved.

## New, not pushed yet (Dec 27, night)

- [ ] **Fish at the fishing spots**: four dark fish always circling at Mount Smoky's pond, the gulf dock and Bayside Park's dock, with the gold ring round them when you're near.
- [ ] **Battle backdrops in layers**: a fight in the garden (the pergola and cottage stay whole as the camera pushes in), Mount Smoky (its fence), the Fermata (its mast); and that a fight is still smooth on your phone and the TV.
- [ ] **Team attacks** (ideas only, nothing built): the Good or bad page, "Team attacks: which ones do you like?", or `drafts/team-attacks-draft.md`.

## Live since Dec 27 (evening: your second list)

The newest pictures are on the Good or bad page, in "Dec 27: the train in stills, the park, and the shelf".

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
