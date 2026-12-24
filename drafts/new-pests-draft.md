# New pests for the cove, the well, the Fermata, the catacombs and under the Heartwood: a draft

> **Built Dec 20-21:** the cove's, the slough's, the Back Lane's possum, the den's two and Bingbong are in the game (`js/60-new-pests.js`). After play tests with a
> bot, the slough's, den's and cove's have about 30% more HP and 15-25% more attack than the tables here. The dungeons' are drawn and animated, waiting for their places.

Dec 20, 2026. Nothing here is in the game. Most of the dungeons' pests were already named in `dungeons-draft.md` and have their prompts in
`tools/perchance-prompts.md`. They're kept here, with what each one does. **New** marks my additions. The cove had none, so all of its pests are new,
Bingbong among them (the user's idea).

The levels follow the **level-50 plan** (the story's end around Lv.50). They're a first guess: `level-50-balance-draft.md` settles them, a little lower from Young on. Next to each
place is the level band it has now, or the one its draft gave it.

## The levels, place by place (the plan)

| Heartwood | Place | Lv now / in its draft | Lv in the plan | Boss |
|---|---|---|---|---|
| Seed | the garden, the village | 1-9 | 1-6 | |
| Sprout | the dune trail, the beach | 3-8 | 4-10 | Cancer 10 → **12** |
| Sapling | Mount Smoky | 5-10 | 9-15 | (Black Bear 15) |
| Sapling | the Back Lane | (none yet) | 11-16 | HOA President 12 → **18** |
| Young | down the well | 13-15 | 18-22 | the Doll 15 → **23** |
| Young | the Deep Forest | 11-14 | 19-25 | |
| Young | the Deeper Woods | 15-17 | 23-28 | |
| Young | Cypress Slough | (none yet) | 24-29 | Florida Man **30** |
| Young | Bigfoot's Den | (none yet) | 27-30 | Bigfoot 16 → **31** |
| Young | **Bottlenose Cove** | (none yet) | **27-32** | (none) |
| Young | the Fermata | 16-18 | 30-34 | the Captain 18 → **35** |
| Great | the spooky graveyard | 17-22 | 33-38 | Rotten Prize Pumpkin **38** |
| Great | the catacombs | 18-21 | 36-42 | Dracula 20 → **45** (can't be beaten); the Heart Collector 21 → **42** |
| Ancient | under the Heartwood | 22-24 | 43-48 | the Onighee 24 → **48** (fought to the end: about 52) |
| Any time | the dune trail at night | | | Kathmandu 20 → **38** (meant to be run from at first) |
| Any time | the sea, Summer 4 | | | Chumgrinder 30 → **60** |

---

## Bingbong (the user's idea): the game's "metal slime"

**What he is:** a little green ball, about as big as a frog, with stubby hands and feet and a face that's mostly grin. He says his name: "Bingbong!"
Nobody knows where he comes from. Everybody in Sweetbay has a theory.

**Where:** most often at **Bottlenose Cove** (about one fight in ten there). Now and then, about one fight in sixty, in the other places from Young on:
the swamp, the Deeper Woods, Bigfoot's Den, the well, the Fermata, the spooky graveyard, the catacombs and under the Heartwood. Always at the level of
the place he's in. He comes in ones, twos or threes, sometimes mixed in with the place's own pests.

**On the map:** the other pests come for her. He **runs away from her**, bouncing, and is easy to spot: a green ball doing a lot of bouncing. The
user's wish: a little chase, never a frustrating one.
- He hops, with a short stop between hops, so on average he's **a little quicker than her walk and well under her run**. Running, she always catches up.
- After about **5 seconds of being chased he's out of puff**: he sits down panting for 2 seconds, and that's the moment to catch him.
- He only starts running when she's close (about two of her heights), and stops once she's well away, so he doesn't race off across the map.
- He can't leave the map or go through walls, and he never hides where she can't reach. Touching him starts the fight, from any side.
- If she loses him, he wanders back into view after a while.

**In a fight:**
- **8 HP**, whatever his level.
- **Every hit does 1 damage.** A critical hit does 3, and an inspired move does 3 a hit. Songs, skills, venom and poison all do 1.
- **He dodges 35%** of physical blows (as the jaguar does).
- **He's first every round** (very high Agility), and **runs off** at the end of each round he survives: 40% of the time, 60% once he's been hit.
- **None of the troubles touch him but Asleep**, and that only a quarter as often as usual. **Ivy's Deathroll finishes off a sleeping Bingbong**, as it does any
  sleeping pest. That's the expert's trick, and nobody's told it.
- His moves: **Boing** (a weak bounce off one of the party), **Raspberry** (blows one, which does nothing at all), **Bingbong!** (shouts his name, which is
  also nothing). He's not dangerous, only slippery.
- **What to bring:** moves with many hits, as each hit does 1. Peck Peck Peck (3), Fury Swipes (4), Thorn Nocturne (5), Cloud of Bats (4), Cat Burglar (3),
  the Genji Gloves (each hit twice), and anything that crits often: Tituba, and Dracula's Behind You, which can't be dodged.

**What he's worth:**
- **EXP:** **a whole level** (the user, Dec 20): one Bingbong at the party's own level is worth what that level takes, for everyone who was in the
  fight. If the party is above his level he's worth that level's amount, so it's less than a whole level to them, and grinding him far below the party
  is slow.
- Two or three together are rare (1 in 6 Bingbong fights), and as each runs off on his own, getting all three is a real prize.
- **Beating one is an event:** a fanfare of its own instead of the victory jingle, "BINGBONG!" stamped across the screen (as the rhythm game's rating
  is), and the EXP bar filling slowly with a level-up at the end.
- **Coins:** very few. He doesn't carry any.
- **Drops:** Bingbong Fuzz, often. It sells for a good price at Lil's, as a small treat for the grind. The rare drop is the **Bouncy Ball**, an accessory
  for anyone: +8 Agility, and the wearer acts a little sooner.
- The Bestiary counts them. No Heartwood goal: grinding stays a choice.

**New code he needs:** damage held to 1 a hit (`tiny` or similar on the pest), running off at a round's end (no pest does that yet), avoiding her on
the map instead of chasing, and his place in other areas' pest lists with its own small chance.

**His picture** (AutoSprite, the usual pest words): "high quality pixel art, a small round lime green fuzzy ball creature with stubby little arms and
feet, big round eyes and a huge goofy grin, bouncing, facing toward the left side of the screen. RPG enemy sprite, thin black outline, plain empty
background, no shadow". Animations: `stance` (bouncing in place), `walk` (bouncing along), `attack` (a body slam), and if possible `flee` (spins round
and bounces off).

---

## Bottlenose Cove (all new, Lv.27-32)

A tropical jungle cove, tide pools, a waterfall and the sea cave's mouth. The Gulf coast's wilder side, and a bit of Florida's oddness.

| Pest | Lv | What it does | Rare drop (ideas, for the gear plan) |
|---|---|---|---|
| **Bingbong** | area's | above | Bouncy Ball |
| **Green Iguana** | 27 | Drops out of a palm tree: on the map it waits in the leaves, and a fight with it starts with its free hit. Then **Sunbathe**: braces and heals a little by day. | Iguana Spine Crest (Ivy, clothes) |
| **Magnificent Frigatebird** | 28 | The sky's pirate. **Steals** from the party (items, as the seagull's fries are stolen) and **Mugs** one of them: a hit, and steals a few coins. Flies. | Pirate's Plume (Tiny One, clothes) |
| **Moray Eel** | 29 | In the tide pools and the sea cave. **Lunges out of its hole**: a big hit on one, then it's back in the rocks for a turn (can't be hit, like the mole's burrowing). | Moray Tooth Claws (Tituba, weapon) |
| **Reef Octopus** | 30 | **Ink**: blinds everyone; **Eight Arms**: holds two of the party at once (Bound). Fragile. | Ink Pot (Kaitlyn, acc: songs can Blind) |
| **Palmetto Bug** | 30 | A Florida cockroach the size of a cat. **Won't die**: the first time it would fall, it's back up with 1 HP ("It's STILL alive!"). Sometimes **flies at your face** (Scared). | Palmetto Charm (anyone, acc: gets back up once a fight) |
| Bat Swarm | 28 | the den's and the catacombs' bats, at the sea cave's mouth | |

No boss here: the cove's for exploring, Bingbong and the way out to the Fermata.

---

## Down the well (Lv.18-22; the Doll 23)

Planned: Cave Cricket, Blind Crayfish, a Bat or two. The well is the Onighee's own tunnels, and it should feel small and odd. The user asked for a
frightening pest here, in the spirit of Zelda's Redead: **the Mourner** (below the table).

| Pest | Lv | What it does |
|---|---|---|
| Cave Cricket | 18 | Jumps: **dodges** a lot (30%). Chirps loudly: the next song played against it is Hushed. |
| Blind Crayfish | 19 | Armoured (high Defense), slow. **Can't be Blinded or Scared**, and its claws Bind. |
| Bat Swarm | 19 | Several hits on random members (`multi`). |
| **Mudpuppy** (new) | 20 | A real salamander with a funny name, as long as a child's arm. Slippery: **Wriggles free** of Bound and Asleep at once, and its **Slime** makes one of the party Weak. |
| **Jack-in-the-Box** (new) | 21 | One of the Onighee's toys, cranked by nobody. **Pop!**: Scares everyone the first round, then hits hard on the turn it's wound up (warned a turn ahead by its music). A child's laugh when it's beaten. Only in the playroom's tunnel. |
| **The Mourner** (new, the user's wish) | 22 | below |

### The Mourner (Lv.22): the well's frightening one

**What it is:** a tall, stooped figure of the well's grey clay, wet through, too thin, arms hanging past its knees. No face, only a dark hollow where a
mouth would be, and a veil of fine roots over its head like a widow's. Nobody says what it is. The well took the grief of everyone who stood at the
top seventy years ago, and the clay at the bottom has been shaped by it ever since. (That's a hint for the Bestiary's words, and never spelled out.)
It's not cruel. It's mourning, and it wants someone to hold.

**On the map:** it stands still in the bottom of the well and along the crawl, where the tunnel's wider, facing one way. When she comes near, its
head turns slowly to follow her, and the room's sounds fall away.
- If she comes **near it in front of it**, it **wails**: the screen shakes and goes grey, she's **held still** where she stands for about two seconds
  ("Kaitlyn can't move!"), and it shuffles over to her, slowly. The fight starts when it reaches her, and her party begins it **Frozen** (below).
- It turns slowly, so she can get by **behind it** while its head is turned away, and then nothing happens.
- It walks at a crawl and gives up after a few steps. She can always get away if she isn't frozen.
- Only one or two in the whole well. It's more frightening seen than fought.

**In a fight:**
- **Wail**: everyone in the party has a chance to be **Frozen** (they lose their next turn, as Bound costs one; a grey look of its own, and a sound).
  At the start of a fight it began by wailing, everyone is Frozen for the first round.
- **Cling**: it grabs one of the party and holds on (Bound), and **drains** a little of their HP into its own each turn it holds them. It lets go when
  it's hit hard, or when the one it holds is knocked out.
- **Slow:** it always acts last.
- **Songs soothe it:** Lullaby always puts it to sleep, and it doesn't wail asleep. Its HP is high, so the way through is to make it sleep and hit it
  hard.
- Beaten, it doesn't fall. It sits down, folds its arms round itself, and goes back to clay. "(It was only sad.)"

**Rare drop:** the **Mourning Veil** (Kaitlyn, clothes: the party can't be Frozen or Scared). Its common drop is **Well Clay**, for crafting.

It also stands in the **other side of the well**, under the Heartwood, older and paler (Lv.46), where the Onighee's two holes meet.

The Doll: as planned in `dungeons-draft.md`.

## The Fermata (Lv.30-34; the Captain 35)

Planned: Bilge Rat, Barnacle Back, Drowned Deckhand, a Gull that's dead and hasn't noticed.

| Pest | Lv | What it does |
|---|---|---|
| Bilge Rat | 30 | **Steals** an item, then tries to run off with it. |
| Barnacle Back | 31 | So armoured that only **bites** hurt it properly (Ivy's and Tex's bites, Dracula's Midnight Snack: full damage; anything else a quarter). |
| Drowned Deckhand | 32 | **Grabs** one of the party (Bound), and **calls for help**: another deckhand comes up through the deck. The Captain's Man Your Posts uses the same move. Common drop: a **Rusty Cutlass**, for the Crissaegrim. |
| Dead Gull | 31 | Steals food as the seagull does. Goes **see-through** now and then: blows pass through it for a turn. One flip-flop in its beak. |
| **Loose Cannon** (new) | 33 | A cannon rolling about the gun deck on its own. Slow and very heavy. **Fires** a big hit at a random one, *pest or party*, and is **Bound** for a turn after each shot (it rolls back with the recoil). Gun deck only. |
| **Hardtack Weevils** (new) | 30 | A ship's biscuit crawling with weevils. In the galley only. **Nibble** drains MP. Its common drop is a Hardtack Biscuit, which nobody should eat. |

The Captain: as planned.

## The spooky graveyard and the catacombs (Lv.33-42)

Planned: Zombie Lawn Gnome, Bat Swarm, Gravedigger Mole, Possessed Scarecrow, the Rotten Prize Pumpkin, Candle Wisp. The Will-o'-the-Wisp could live
in the graveyard too.

| Pest | Where | Lv | What it does |
|---|---|---|---|
| Possessed Scarecrow | graveyard | 33 | **Scares** everyone; crows come with it (a pack of Spiteful Crows, raised to its level). |
| Zombie Lawn Gnome | both | 34 | **Gets back up** once with half its HP (as the Palmetto Bug, with more). |
| Will-o'-the-Wisp | graveyard | 35 | as in the Deeper Woods, raised to its level. |
| Gravedigger Mole | both | 36 | **Burrows**: can't be hit for a turn, then comes up under one of the party. |
| Bat Swarm | catacombs | 36 | as in the well, stronger. |
| Candle Wisp | catacombs | 38 | **Drains MP** from one of the party into its own HP. Songs hit it half as hard again (`songWeak`). Common drop: **Violet Wax**, for crafting Dracula's Crissaegrim. |
| **Bookworm** (new) | the library | 39 | A fat grub in glasses that eats pages. **Shush**: one of the party is Hushed (no songs or skills). Its rare drop is a torn page from the old book, a clue. |
| Rotten Prize Pumpkin | graveyard | 38 | boss: the graveyard's own. |

Dracula, the Heart Collector: as planned.

## Under the Heartwood (Lv.43-48; the Onighee 48)

Planned: Root Hand, Glow Moth, Bramble Hound (a pack), Blight Grub. The dungeons draft said "it should feel emptier than the catacombs", but the user
wants more kinds here (Dec 20): it's six screens, the last dungeon, and four pests would wear thin. So it has **eleven of its own and two from the
well**, each screen its own few. The quiet can come from fewer fights, not fewer kinds: at most three to a screen, as planned, and none in the moss
garden.

Its theme: **things that wait underground for years** (as the Onighee has, seventy of them), **roots and brambles**, and **what the Onighee took and
kept**: toys, and a garden.

| Pest | Lv | What it does |
|---|---|---|
| Root Hand | 43 | **Grabs** (Bound), and holds on: the one held can't be swapped out. In the hall of hands, many. |
| Glow Moth | 44 | **Dust**: puts some of the party to sleep. |
| **Mole Cricket** (new) | 44 | A real Gulf coast pest that eats roots, here the size of a dog, with digging claws like a mole's. **Burrows** (out of reach for a turn), and comes up **under the back row**: it goes for whoever's furthest from the front. |
| Blight Grub | 45 | **Poisons**, and eats MP. |
| **Bramble Knot** (new) | 45 | A rolling ball of the black brambles, with no face at all. **Thorns:** whoever hits it with a physical blow takes some back. Songs, skills that aren't blows, and venom are safe. Clearing the brambles with the flute elsewhere is the hint. |
| **Giant Pill Bug** (new) | 45 | A roly-poly as big as a wheelbarrow. **Rolls up**: nothing physical hurts it for a turn, then **rolls** over one of the party. Harmless-looking, and the brambles' grabbing hands leave it alone. |
| Bramble Hound | 46 | Comes in packs (`pack`), and the pack hits harder (`packBonus`), as the wolves do. |
| **The Echo** (new) | 46 | A pale shape with nothing inside it, the size of a child, made of the hum. It **copies**: each turn it uses the last move anyone in the party used, back at them (a song heals it; Harvest Moon hits them all). In the knots, where every crossroads is the same one again. Hard to see: it's see-through, as the Dead Gull is now and then. |
| **The Mourner** (from the well) | 46 | as in the well, older and paler. Only in the other side of the well. |
| **Seventeen-Year Cicada** (new) | 46 | A cicada nymph, brown and hunched, that's waited underground most of its life, with its shell beginning to split down the back. **Waits** a turn or two doing nothing, then **sheds**: it comes out of its shell full grown, green and red-eyed, healed, and its **Screech** Hushes everyone. Beat it before it sheds. |
| **Tin Drummer** (new) | 47 | A wind-up tin soldier with a drum, a toy the Onighee took, still marching. **Drums**: the other pests act sooner and hit harder while it plays. Beat it first. Its key turns by itself. In the other side of the well and the nest. |
| Jack-in-the-Box | 47 | from the well, with the Tin Drummer. |
| **Hornworm** (new) | 47 | A tomato hornworm grown huge in the Onighee's garden: green, fat, with the little horn. **Chews**, healing itself a little with each hit. The answer to who's been eating the tomatoes, one more time, in passing (it isn't, but it's eaten a lot of them). |
| **Clay Child** (new) | 48 | Two little figures the Onighee made from the well's clay to play with, holding hands. Always come as a pair. **"Let go!"**: when one's hit, the other fights harder that turn. When one falls, the other just sits down beside it and stops. (The story's "let go" again, small, just before the nest. Its words are the Bestiary's only.) |

**Where each one is** (the five screens with pests; the moss garden has none):

| Screen | Pests |
|---|---|
| The fall | Root Hand, Glow Moth, Mole Cricket, Bramble Hound |
| The knots | The Echo, Bramble Knot, Glow Moth, Giant Pill Bug |
| The hall of hands | Root Hand (many), Seventeen-Year Cicada, Blight Grub, Bramble Knot |
| The other side of the well | The Mourner, Tin Drummer, Jack-in-the-Box, Mole Cricket |
| The nest | Hornworm, Clay Child, Tin Drummer, Giant Pill Bug, Blight Grub |

Bingbong turns up now and then on any of them but the nest.

---

## The others already planned (not in this request, for the full count)

- **The Back Lane** (Lv.11-16): rats, crows, a possum, the Shy Ghost at night, and its cats.
- **Cypress Slough** (Lv.24-29): alligator (a big one as a mini-boss), cottonmouth, mosquito swarm, armadillo, nutria; Florida Man at the fish camp.
- **Bigfoot's Den** (Lv.27-30): bats, cave crickets, Bigfoot moved there.
- **Kathmandu** on the dune trail at night.

With these and the above, the game would have about **78 kinds of pest**.

## New things pests would do (code to write)

Already in the game: dodging, packs, stealing, Bound, Asleep, Scared, Weak, Hushed, Confused, Poisoned, Venom, Blinded, several hits, hitting everyone,
piercing, hiding to heal.

New:
1. **Bingbong's**: 1 damage a hit, running off at a round's end, running away on the map (and tiring), his own fanfare.
2. **Getting back up** (the Palmetto Bug, the gnome).
3. **Out of reach for a turn** (the mole's burrowing, the eel's hole, the gull going see-through). One move, three looks.
4. **Draining MP** (the candle, the grub, the weevils).
5. **Calling for help** (the deckhand, the Captain's Man Your Posts).
6. **Only bites hurt it** (the Barnacle Back).
7. **A free first hit** (the iguana dropping from its tree).
8. **Holding two at once** (the octopus; the Onighee's "Don't let go" needs it too).
9. **The Mourner's**: standing still and turning its head to follow her, the wail that holds her still on the map, Frozen (a turn lost, its own look),
   and holding on while draining HP.
10. **Thorns**: a physical blow hurts whoever struck it (the Bramble Knot).
11. **Copying** the party's last move (the Echo).
12. **Changing partway** (the cicada shedding; the Onighee's parts could use it too).
13. **Lifting the other pests** while it's standing (the Tin Drummer), and **a pair** that answers each other (the Clay Children).
14. **Going for the back row** (the Mole Cricket).

## The pictures still to make (AutoSprite, the usual pest words)

Planned already in `tools/perchance-prompts.md`: cricket, crayfish, bilge rat, barnacle, drowned deckhand, dead gull, candle, root hand, glow moth, bramble hound, grub,
gnome, bats, mole, scarecrow, pumpkin. New, to add there once these are approved:

| Folder | Description |
|---|---|
| `enemies/bingbong/` | (above) |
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

## Answered (Dec 20)

1. Bingbong is worth **a whole level**, and beating one should be exciting.
2. He **runs** on the map, but isn't frustrating to catch.
3. All the new pests are wanted.
4. **More kinds under the Heartwood**: it's six screens. Done above.
5. **A frightening pest in the well**, in the spirit of Zelda's Redead: the Mourner, above.

## Panama Jr. (Dec 23, 2026: the user's idea)

> **Built Dec 23** (`js/88-panama-jr.js`), both, as below but for the little one: the user made him **Panama Jr. Jr.**, Panama Jr. but smaller, who runs
> faster than Bingbong, wherever Bingbong is and rarer (one in eight). Three levels, 20 HP, 45% dodge.

The whittled pineapple boy. Panama calls him his son and nobody questions it. The user asked for a boss who's surprisingly tough (a nod to
Jinx in Super Mario RPG) or a rare find worth even more than Bingbong. **My pick: both, as two different things.**

**1. Panama Jr., the sparring partner.** He's sitting on the cart. "He would like to fight you. I would not." Three matches, each harder, one a day at most:

| Match | When | Level | What's new |
|---|---|---|---|
| 1 | Once she's met Panama and the party's Lv.12 | party's level | Tiny Kick, Pit Toss. She'll expect a joke; he hits like a grumpy pest of her level |
| 2 | Heartwood at Young | party's level + 2 | Crown Spin (hits everyone), and two turns a round |
| 3 | Heartwood at Great | Lv.45 at least | Sugar Rush (two turns become three below half HP), and **Pineapple Express**: once a fight, one of the party down to 1 HP, never knocked out |

- Physical blows only, no troubles, no healing: a clean fight about bracing, Tex's cover and Tituba's dodging.
- He can't be poisoned or put to sleep ("He is a pineapple"). He can be Bound. Nobody's knocked-out sleep at home: losing costs nothing, as it's sparring.
- He never speaks. Panama says what he means: "He says you drop your left side. He says it with love."
- Prizes: match 1, a Whittled Charm (accessory: +4 to every stat); match 2, 2,000 coins and a heart with Panama; match 3, the **Pineapple Belt**
  (accessory: Karate Kick, Quick Kick and friends' plain attacks +15%, and one more turn at the start of a fight, one time in four).
- After the third he bows, gets back on the cart, and doesn't move again while she's looking.

**2. The liquid metal one: Bingbing**, Bingbong's golden little brother. About one Bingbong in twelve is him instead. Two hits land for 1 each at
most, he runs away sooner, and he's worth **three levels**. Same art as Bingbong recoloured gold, so it costs no credits.

To decide: is it both, or just one? Are three matches right? Should he be found on the map as a pest too, or only through Panama?
