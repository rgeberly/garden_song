# What's waiting for you to check or decide

Rewritten short on Dec 25, 2026. The long list, with every detail, is kept in `docs/old-lists/TO-CHECK (Dec 25).md`. Delete a line when
you're done with it. Pictures to judge are on the Good or bad page. What's still to make is in `TODO.md`.

**To try something:** put the address after the game's own (`http://localhost:8000/` here, or the live site), then New Game. Nothing's saved.

## New since your last push (v241), not pushed yet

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

- [ ] **The Onighee, beaten by force** instead of humming: nearly impossible at Lv.46 to 50 (0 of 30 tries). Is that what you want?
- [ ] **The Ancient Heartwood** needs all 15 roots: 56 of the 64 Starloam in the game, so the ending asks for nearly everything there is to do.
      I suggest 12 roots (38 Starloam). See `drafts/play-time-estimate.md`, which also says how long the game takes
- [ ] **Cutscenes**: more of them? This one took about 100 AutoSprite credits, stills and a second try included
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
