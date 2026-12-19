# Draft: the Heartwood's story, the valley opening up, and new places

Dec 17, 2026. Ideas talked over with the user, and their answers (section 7). Only the seed and planting are being built so far. Dialogue is a first pass for the user
to rewrite. The art for all of it is in `tools/perchance-prompts.md`.

---

## 1. The Heartwood in the opening

### The backstory (told in pieces, never all at once)

The round stone ring in the garden is where the valley's **old Heartwood** stood. Grandma Sunshine tended it her whole
life, and as long as it lived, the valley stayed well. It's been failing for a few years ("something dark is creeping
in where it doesn't belong", her letter), and it died when she did. That's why the garden is withered when Kaitlyn
arrives. Its last seed is what she finds.

Who knows what:
- **Old Pete** knew the old tree. He helped Sunshine prune it for forty years, which is why he prunes now. He's the one
  who tells Kaitlyn what the seed is.
- **Sister Colette** knows more than she says. Hints only (as always with her): she might call it "the valley's heart"
  and change the subject.
- **Nobody** knows where the dark comes from. That's the final area's secret (section 3).

### Changes to the opening draft (`drafts/opening-story-draft.md`)

**Scene 1 (arriving):** the stone ring at the top of the garden is empty, bare dirt. No tree, no seed. Kaitlyn might
glance at it:

> **Kaitlyn** *(questioning)*: There used to be a tree right there. A huge one. ...Where did it go?

**Scene 6 (the grave):** after Sunshine's Song, as the sunbeams break through, one beam falls on something in the fresh
earth of the grave, glowing faintly. Every player gets this, whatever their score (the necklace still needs 95%).

> **Kaitlyn** *(questioning)*: Something's shining...
>
> *She kneels and brushes the soil away: a seed, warm in her hand, with a soft light inside it.*
>
> **Kaitlyn** *(amazed)*: A seed? It's... warm.

The player gets the **Heartwood Seed** (a key item).

**Scene 7 (home again):** instead of going straight to the tomatoes, she goes to the empty ring.

> **Kaitlyn** *(determined)*: Right where the big tree was. That feels right.
>
> *She plants the seed in the middle of the ring. A pale glow, a chime, and the faint ring of light on the soil: the
> Heartwood's Seed stage.*
>
> **Kaitlyn** *(warm-smile)*: Grow big, okay? Grandma would want you to.

From here the Heartwood page opens in the menu (until then its tab is hidden), and Starloam starts counting.

**The first talk with Old Pete after planting** (a one-time scene, his lines):

> **Old Pete**: You planted it in the ring. ...Good. That's where it belongs.
>
> **Old Pete**: That was the old Heartwood's spot. Your grandma and me, we pruned that tree forty years. Kept this whole
> valley green, that tree did. Then it started going grey, same time the pests got mean.
>
> **Old Pete**: It went the night she did. Didn't think it'd left a seed.
>
> **Old Pete**: You look after it. Grow its roots deep, and it'll push back whatever's out there. I'll keep the branches
> tidy when you need me.

---

## 2. The valley opening up as the Heartwood grows

### The barriers: blight brambles

Black, thorny brambles with a faint violet glow, grown across a path where it leaves a map: the dark from Sunshine's
letter. They're solid (part of the walls while they stand). When the Heartwood reaches the stage that opens them, its
roots have spread under the valley: the next time she's near, they shrivel, crumble to ash and drift away (a short
animation, a sound), and stay gone.

Touching one the first time: one short line, never again (the user dislikes over-explaining):

> **Kaitlyn** *(questioning)*: These thorns are... cold. Like they're keeping something out.

### What opens when

| Heartwood stage | Roots grown | Opens |
|---|---|---|
| (none, then Seed) | 0 | the garden, the village, the church square, the rooms, the graveyard's normal side (Sunshine's grave) |
| Sprout | 1 | the dune trail and the beach |
| Sapling | 3 | the mountain |
| Young Heartwood | 6 | the Deep Forest and the Deeper Woods |
| Great Heartwood | 10 | the graveyard's lantern (the spooky graveyard) and the Back Lane |
| Ancient Heartwood | 15 | the final area |

Where the brambles stand: across the garden's path to the dune trail; the garden's path to the mountain; the
mountain's path into the Deep Forest; round the graveyard's lantern; at the Back Lane's ends; at the final area's way in.

### The spooky graveyard: the Veil Lantern

An old iron lantern on a post at the graveyard's east side, by the wall, behind brambles until the Great Heartwood. Touch
it and it lights with a violet flame: the graveyard fades into its spooky painting (`graveyard_spooky`, already built),
with its own music, pests and the way east into the Back Lane at night. Touch it again and the flame goes out, and the
graveyard fades back to normal. It goes out by itself when she leaves, so the normal graveyard is always what she walks
into. Sunshine's grave is on the normal side, so the opening is never affected.

### Things to check before this goes in

- **Starloam has to be earnable early.** Sprout needs 1 root (2 Starloam), easy from harvests and meeting townsfolk.
  Sapling needs 3 roots (about 7 Starloam). Each stage's roots must be affordable from goals the player can reach in the
  places already open. I'll go through every goal (for example "Find Bigfoot" needs his cave, which opens at Young, and
  fishing goals need somewhere to fish) and move any that can't be reached in time.
- **Tiny One's egg is on the mountain** (under the big pine), so he'd join after Sapling. Ivy (the garden, day 5),
  Tituba (the village) and Tex (the garden pool, winter) are all reachable from the start.
- **The pests' levels** already rise in this order (the beach about Lv.4, the forests 11-17), so the gating fits.
- **Saves from before**: a save that's already been everywhere keeps everything open (its Heartwood counts as Ancient
  for the gates, or the gates only apply to new games: the user's call).

---

## 3. New places

### The Back Lane (the graveyard's east side to the Tipsy Toad's alley)

A narrow, overgrown lane running behind the shops: crooked board fences, an old stone well, back doors with crates and
fish bones, washing lines, a stray-cat haunt. It's where Tituba comes from: her alley walk at 6 PM starts here. At night,
a few lanterns and glowing cat eyes. Opens at the Great Heartwood (it's the spooky side's way out).

- **Size**: a long strip, landscape, about 960 x 540 world px.
- **Ways**: the graveyard at the left edge; the Tipsy Toad's alley at the right edge (the town's `TITU_ALLEY`, top
  middle of the town map).
- **Pests**: rats, crows, a possum; at night the Shy Ghost.
- **A find**: a cat colony that Tituba knows (lines for her, maybe a cat-themed item for her tree).

### Bigfoot's Den (inside the Deeper Woods' rocks)

The Deeper Woods already has a den in the rocks set aside for him. Inside: a cave lit by glowing mushrooms, a dripping
pool, bones, a huge nest of pine boughs at the back, and cave paintings Bigfoot made of himself, all blurry (the Blurry
Photo, his rare drop, is a joke about the same thing). Bigfoot is fought at the back.

- **Size**: portrait, about 640 x 860 world px (the way in at the bottom, the nest at the top).
- **Pests**: bats, cave crickets; Bigfoot.
- **Goal**: the Heartwood's "Find Bigfoot".

### The swamp (east of the dune trail, to the beach's east side)

"Cypress Slough" (or another name): cypress knees and Spanish moss, black still water with lily pads, a winding plank
boardwalk, an old fish camp shack on stilts with an airboat tied up, fireflies at night. It joins the dune trail's
east/northeast end to the beach's east side, making a loop.

- **Size**: landscape, about 1080 x 720 world px.
- **Ways**: the dune trail at the left edge; the beach at the bottom right.
- **Pests**: alligators (and a big one as a mini-boss), cottonmouths, mosquito swarms, armadillos, nutria.
- **Florida Man** (a joke boss): shirtless, flip-flops, a lawn chair. Every move is named like a headline:
  "Steals a Golf Cart", "Wrestles an Alligator", "Throws a Live Possum", "Refuses to Leave the Drive-Thru". He'd
  appear now and then at the fish camp.
- **Panama** lives at the fish camp (the user's character to come): he could warn about Kathmandu, sell bait, and
  have a fishing spot off his dock.
- **When it opens**: with the beach (Sprout), or later as its own step.

### The final area (Ancient Heartwood)

The source of the dark: whatever has been creeping into the valley. Ideas to choose from:
- **The Hollow under the old Heartwood**: the dead tree's roots go down into a cavern beneath the valley, where the
  blight began. Reached from the garden's ring once the new Heartwood is Ancient.
- **A mountain top above the clouds**: a high bald where the blight pours in, past the summit.

The first ties the whole game to the garden and Sunshine. Its boss would be the dark itself.

---

## 4. Kathmandu (a boss on the dune trail at night)

A cat-man: a werewolf of a feline sort, tall and lean, a jaguar's rosettes on dark fur, a ragged mane, glowing gold eyes.

**When he appears**: on the dune trail after dark, not every night: about one night in six, and always on a Holiday
night. Too strong for early players, who'll meet him at the beach's opening (Sprout), so either:
- he only appears once the party is Lv.12 (as Cancer waits for Lv.7), or
- he's meant to be run from at first, and beaten later.

**Signs before he's seen** (all from systems the game already has):
- giant cat prints in the sand, crossing the trail ahead of her;
- a distant yowl (a sound to record);
- two gold eyes glinting in the sea oats, gone when she looks.

**Moves:**
- **Pounce**: a big single hit on whoever's weakest.
- **Night Yowl**: everyone may be Scared.
- **Moon Rake**: claws across the whole party.
- **Shredding Frenzy**: a flurry of hits on one.
- **Nine Lives**: once, when beaten, he gets up again at half HP. (Tituba has Nine Lives too; she'd have a line.)

**Lines** (a boss's intro and outro): low, purring, a little theatrical. He's a predator who enjoys the hunt.

**Drops**: a common one (a Moon Whisker), and a rare piece of gear (a collar or claw charm for Tituba).

**Panama's warning** (when he's made), something like:

> **Panama**: You walk them dunes at night, you keep your eyes open, hear? There's a cat out there. Big one. Walks on
> two legs. Folks call him Kathmandu.

---

## 5. Order of work (a suggestion)

1. The mountain repainted (Smoky Mountains) and wired in, as the garden was.
2. The opening's seed and planting; the Heartwood tab hidden until then; Old Pete's scene.
3. The brambles and gates, and the goal check (section 2).
4. The Veil Lantern and the spooky graveyard.
5. Kathmandu.
6. The Back Lane, then the swamp, then Bigfoot's Den.
7. The village repainted (last: its layout ties into the townsfolk's routes, so it's kept to its current map).
8. The final area.

## 6. Questions for the user

1. Should the gates apply to saves from before, or only to new games?
2. Kathmandu: wait for Lv.12, or meant to be run from at first?
3. The swamp: open with the beach (Sprout), or later?
4. The final area: the Hollow under the old Heartwood, or the mountain top above the clouds (or something else)?
5. Panama: where does he live and what's his story? (The fish camp in the swamp is a suggestion.)

---

## 7. The user's decisions (Dec 17)

**Gates**: apply to every save (the user is starting a new game anyway). The Back Lane opens **with the mountain**
(Sapling): it's an optional area for flavour and finds, with lore about its **old well**. The swamp opens **with the
forests** (Young), its pests a little tougher than the Deeper Woods'. The graveyard's spooky side (Great) is a step up
again.

| Heartwood stage | Opens |
|---|---|
| Seed | the garden, the village, the church square, the rooms, the graveyard's normal side |
| Sprout | the dune trail and the beach |
| Sapling | the mountain and the Back Lane |
| Young Heartwood | the Deep Forest, the Deeper Woods and the swamp |
| Great Heartwood | the Veil Lantern (the spooky graveyard) and, through it, the catacombs |
| Ancient Heartwood | under the Heartwood (the final area) |

**The catacombs** (new): in the spooky graveyard some graves stand open, and stairs lead down into catacombs, inspired
by Castlevania: candlelit stone halls, bone niches, iron gates, stained glass far above, a crypt at the bottom.

**Showing how dangerous a place is** (being built): arriving in an outdoor place where pests roam, its name and the
pests' usual level there show for about 5 seconds ("Dune Trail · Lv 4"), and again each time she comes back.

**Kathmandu**: can appear at any level, Lv.20, stronger than Bigfoot but not as strong as Chumgrinder. Meeting him
early means running, or dying trying. The user likes a little too much danger in an RPG at times.

**Florida Man** knows Cap'n (and maybe Chason) and says so.

**Panama**: a drifter who lives in his mobile market stand, a cart with a canopy. He turns up at the fish camp in the
swamp, at the beach, or now and then on the village square (but only after she's met him at the beach or the fish
camp). He sells different things in each place. He's a caricature of a friend of the user's: he acts as if he's always
completely serious, but says outlandish things. He loves pineapples, Cuban cigars and playing his mariachi instruments,
has a big grin and an easy laugh, always written "jajaja". (Items he sells were talked about before: to gather from
the user again when he's made.)

### The story's arc to the end

1. **The catacombs**: going down, we think we've found the source of the dark. We beat a creature there, but it's a red
   herring, and it leaves clues pointing elsewhere.
2. **Home again**: the Heartwood doesn't look as healthy as it did (a sickly tint, a few grey leaves). Now the goal is
   everything that helps it: every root, every goal, up to the Ancient Heartwood.
3. **The Ancient Heartwood**: it reaches its full height, and it feels like the day is saved. Then an ominous hole opens
   at its base, black brambles pushing out of it and pulling the ground apart.
4. **Under the Heartwood**: maze-like caverns among giant tree roots and glowing moss, with spooky grabbing creatures
   (something like Zelda's ReDeads), down to the final boss.
5. **The final boss** (the user's favourite idea so far, still open): **the ghost of the boy who fell down the Back
   Lane's well**. He had a crush on Sunshine when she was Kaitlyn's age, and he's convinced Kaitlyn is her. The well's
   lore in the Back Lane sets him up long before. After the fight, Kaitlyn plays (or hums) Sunshine's Song to him and his
   spirit is set at ease. The user wants a tangible villain with a face (in the spirit of Dracula, Golbez, Emet-Selch,
   the Dragonlord), not a vague darkness.

### Music

**Recorded and decided (Dec 18).** The flute version (`rhythm/songs/sunshine_flute.wav`, `sunshine_backing.wav`) is what Kaitlyn
plays at the grave in the opening. The one-voice hummed version (`music/Sunshine Hum (full song, 1 hummer with backing
track).wav`) plays in the opening too, some time after. The duet (`Sunshine Hum (duet, no backing).wav` and `(duet, backing
only).wav`, two women together from about 1:40) is **saved for a later scene, when Kaitlyn is reunited with Sunshine's
spirit**. Before that:

The user is splitting Sunshine's Song's flute parts for the rhythm game, and has made a stripped-down version that's
mostly humming, sentimental and nostalgic, with a humming duet of two female voices from about 1:40. Places for it:
- the opening, after she's played the song at the grave, while she's still mourning; or walking home; or reading the
  end of the letter;
- a flashback scene;
- the ending: Sunshine's spirit joining Kaitlyn for the duet (perhaps after the ghost is laid to rest).


**Arriving labels** (built Dec 17): every place's name fades in at the top left, with the pests' level where they roam;
going into the house it says "Home Sweet Home". The opening must set `G.story.opened=false` while it plays (she finds
the house empty), and true when it's done, so that label stays away until then.

**The town's name**: Sweetbay (the user's pick, Dec 17; "Willowbrook" was a placeholder that stuck), after the sweetbay magnolia of the Gulf coast.
