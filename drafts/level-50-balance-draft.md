# Balance for a story that ends near Lv.50: a draft

> **Built Dec 20-21:** section 6's gear is in (`js/61-gear50.js`), except what's found in places not made yet. Cancer and the HOA President are now easier when only one to
> three of the party are there (`FEW_HP`): with Ivy and some food, a bot beats Cancer about 4 times in 5 at Lv.11-12, and the HOA President at Lv.16.

Dec 20, 2026. **Steps 1 to 6 of section 8 are in the game** (levels, pests' strength, skills, Sprouts, EXP, old saves); the gear (section 6) isn't yet. It goes with `new-pests-draft.md`, which has the new pests. The user's wish: the story ends with the party at about
Lv.50, the skills spread out to match, the garden's and the music stand's EXP brought in line, and each friend with about as much gear as the others (Kaitlyn
more, Dracula fewer).

The numbers come from a small model of the game's own formulas (its group sizes, pests' EXP, levels and grumpy pests). They're a first setting, to be
checked by playing. **Changed later on Dec 20**, from the user's notes: about 500 battles to the end, Kaitlyn's kicks spread out, Ivy's Ouroboros, Tex's
Slow Cooker, Dracula's swords and cloak, the Muramatsu.

---

## 1. Where the levels come out

The party's level through the story, and about how many battles each place takes to get there with the EXP curve in section 2. Each place's pests are set
to its band (section 3).

| Heartwood | Place | Party arrives / leaves | Battles, about | Its pests | Boss |
|---|---|---|---|---|---|
| Seed | the garden, the village, the graveyard | 1 → 6 | 15 | 1-6 (the night garden 9) | |
| Sprout | the dune trail, the beach | 6 → 10 | 15 | 3-9 | Cancer **12** |
| Sapling | Mount Smoky | 10 → 15 | 30 | 9-14 | |
| Sapling | the Back Lane | 15 → 17 | 15 | 13-16 | the HOA President **18** |
| Young | down the well | 17 → 20 | 25 | 18-22 | the Doll **21** |
| Young | the Deep Forest | 20 → 23 | 30 | 19-23 | |
| Young | the Deeper Woods | 23 → 26 | 40 | 23-26 | |
| Young | Cypress Slough | 26 → 29 | 40 | 25-28 | Florida Man **30** |
| Young | Bigfoot's Den | 29 → 31 | 25 | 28-30 | Bigfoot **32** |
| Young | Bottlenose Cove | 31 → 34 | 40 | 30-33 | |
| Young | the Fermata | 34 → 36 | 30 | 32-35 | the Captain **37** |
| Great | the spooky graveyard | 36 → 39 | 40 | 36-39 | the Rotten Prize Pumpkin **40** |
| Great | the catacombs | 39 → 43 | 60 | 38-42 | the Heart Collector **43**; Dracula **46** (can't be beaten) |
| Ancient | under the Heartwood | 43 → 46 | 45 | 43-47 | the Onighee **48** (fought to the end: about 52) |
| any time | side things: Bingbong, rare drops, Kathmandu... | 46 → 50 | 70 | | Kathmandu **38**, Chumgrinder **60** |

The Young places can be done in any order, so each one's pests also come up to the party's level, as they do now (`pestLevel`: the party's level less 0-2,
at most `PEST_LV_REACH` 8 over the pest's own). With side things the party should meet the Onighee at about Lv.47-48
and finish near 50. These bands are a little lower than in `new-pests-draft.md`'s first guess, from Young on. That draft's levels will be
changed to these once this one is approved.

---

## 2. EXP to the next level

**Now:** `xpNeed(lv)` is as many pests as about the level, at what a pest of that level is worth (`2.2 + 1.05 × lv` of them). A full party meets three pests
a battle on average, so Lv.50 is about 330 battles away.

**A correction:** this draft's first curve was described as "about 730 pests, roughly 300 fights". It was really about 150 to 200 battles: the fight
size was a guess, and wrong. It also said today's curve was far too slow, which it isn't.

**The plan, for about 500 battles:** the first eight levels just as they are now, then each level a good deal longer than now up to Lv.20, and a little
longer each time after that.

```js
const XP_PACE=1;             // one number to turn after playing it: 1.2 is a fifth more battles past Lv.8, 0.8 a fifth fewer
const xpPests=lv=>lv<=8?2.2+1.05*lv:(lv<=20?10.6+3.1*(lv-8):47.8+1.1*(lv-20))*XP_PACE;
const xpNeed=lv=>Math.round(20*PEST_ATK_CURVE(lv)/PEST_ATK_CURVE(2)*xpPests(lv)/5)*5;
```

How many battles that is depends on how someone plays (Normal, at 1 to 5 pests a battle as the party grows):

| | Now | The plan |
|---|---|---|
| Fights, gardens and plays the stand often | 270 | **410** |
| Somewhere between | 330 | **520** |
| Only fights, no bosses or garden counted | 390 | **630** |

| Level | Pests to the next level (plan) | EXP to the next (plan) | EXP to the next (now) | Battles, about (plan / now) |
|---|---|---|---|---|
| 1 | 3 | 50 | 50 | 2 / 2 |
| 5 | 7 | 270 | 270 | 3-4 / 3-4 |
| 8 | 11 | 595 | 595 | 3-4 / 3-4 |
| 10 | 17 | 1,205 | 910 | 5-6 / 4 |
| 15 | 32 | 3,835 | 2,130 | 8 / 4-5 |
| 20 | 48 | 8,455 | 4,105 | 12 / 6 |
| 25 | 53 | 13,130 | 7,010 | 13 / 7 |
| 35 | 64 | 26,925 | 16,310 | 15 / 9 |
| 45 | 75 | 47,895 | 31,455 | 17 / 12 |
| 49 | 80 | 58,625 | 39,460 | 18 / 13 |

(A level that ends on a boss is shorter: the boss is most of it.) So from Lv.10 on, a level takes up to twice the battles it does today. The places' levels
are higher too, so each place still takes about 15 to 60.

**Bingbong** is worth `xpNeed` at his own level: one whole level for a party at his level, so 15 or so battles' worth at the cove.

**Bosses:** about three quarters of a level at their own level (a story boss), a whole level for the Onighee, Kathmandu and Chumgrinder.

**Grumpy pests:** unchanged (2.5 times the reward).

---

## 3. Pests' strength

`pestStats` already grows a pest's HP with the party's HP and its attack with the party's HP and defense together, so it works at any level. One thing
breaks: the extra put on past Lv.6 (`PEST_LATE_ATK` 5% a level, `PEST_LATE_HP` 3%), added on Dec 16 because the party's gear and skills made the middle
levels too easy. It keeps growing forever. By Lv.50 pests would hit three times as hard and have twice the HP. In the model:

| Level | A same-level pest takes, in plain hits from an average friend (no gear) | One of its hits takes, of an average friend's HP |
|---|---|---|
| | now / plan | now / plan |
| 10 | 8 / 8 | 16% / 16% |
| 17 | 11 / 11 | 21% / 21% |
| 30 | 18 / 13 | 31% / 22% |
| 50 | 30 / 17 | 46% / 22% |

**The plan:** that extra stops growing at Lv.17 (`late` held at 11: attack at most 1.55 times, HP at most 1.27). Past it, pests grow only by the curves.
The hits it takes still rise a little to Lv.50 without gear: the new gear in section 6 (its stronger late tiers) and the skill trees make up for it, so a
fight takes about as long at Lv.45 as at Lv.17.

```js
const late=P.boss?0:Math.min(PEST_LATE_CAP,Math.max(0,L-PEST_LATE));   // PEST_LATE_CAP=11
```

**The pests in the game now, moved to their places' bands** (their own `lv`; each one's stats at its new level are what `pestStats` already gives it
there, so it keeps its own character: a tough one stays tough). Bigfoot, Cancer, the HOA President and Chumgrinder are set by hand, as bosses are.

| Pest | Lv now → plan | HP | Attack | Defense | EXP | Coins |
|---|---|---|---|---|---|---|
| Dung Beetle | 1 (same) | 26 | 4 | 3 | 14 | 5 |
| Paper Wasp | 1 (same) | 20 | 6 | 2 | 16 | 6 |
| Garden Rat | 2 (same) | 34 | 5 | 3 | 20 | 8 |
| Saddleback | 3 (same) | 47 | 8 | 4 | 22 | 9 |
| Shy Ghost | 3 (same) | 47 | 6 | 2 | 27 | 10 |
| Spiteful Crow | 4 (same) | 57 | 8 | 3 | 28 | 11 |
| Hermit Crab | 4 (same) | 69 | 7 | 8 | 26 | 10 |
| Raccoon | 6 (same) | 84 | 12 | 5 | 36 | 14 |
| Tricky Woo | 7 (same) | 90 | 13 | 4 | 40 | 16 |
| Vengeful Ghost | 9 (same) | 110 | 19 | 4 | 55 | 20 |
| Seagull | 3 (same) | 45 | 7 | 2 | 21 | 9 |
| Ghost Crab | 4 (same) | 55 | 7 | 6 | 24 | 10 |
| Great Blue Heron | 4 → **5** | 60 → 70 | 8 → 10 | 3 → 3.2 | 26 → 31 | 10 → 12 |
| Moon Jellyfish | 5 → **6** | 60 → 69 | 8 → 9 | 3 → 3.2 | 28 → 33 | 11 → 13 |
| Brown Pelican | 6 → **7** | 105 → 118 | 9 → 10 | 4 → 4.2 | 36 → 42 | 14 → 16 |
| Horseshoe Crab | 7 → **8** | 90 → 100 | 10 → 11 | 15 → 15.9 | 40 → 46 | 15 → 17 |
| Sand Flea Swarm | 8 → **9** | 85 → 94 | 12 → 14 | 4 → 4.2 | 44 → 50 | 16 → 18 |
| Mountain Goat | 5 → **9** | 74 → 116 | 10 → 18 | 5 → 6.2 | 34 → 60 | 13 → 20 |
| Wild Boar | 7 → **11** | 109 → 157 | 14 → 23 | 6 → 7.4 | 46 → 75 | 18 → 26 |
| Black Bear | 10 → **14** | 176 → 235 | 22 → 33 | 7 → 8.7 | 80 → 121 | 30 → 40 |
| Timber Wolf | 11 → **19** | 116 → 187 | 21 → 43 | 6 → 8.9 | 70 → 143 | 24 → 39 |
| Wild Turkey | 11 → **19** | 109 → 176 | 20 → 41 | 5 → 7.4 | 68 → 139 | 22 → 36 |
| Toadstool Sprite | 12 → **20** | 132 → 207 | 21 → 42 | 7 → 10.4 | 76 → 151 | 26 → 41 |
| Honey Badger | 12 → **21** | 162 → 266 | 26 → 55 | 10 → 15.4 | 85 → 181 | 30 → 49 |
| Great Horned Owl | 13 → **22** | 134 → 214 | 28 → 58 | 5 → 7.7 | 90 → 186 | 32 → 51 |
| Bull Moose | 14 → **23** | 252 → 394 | 32 → 64 | 12 → 18.5 | 120 → 240 | 45 → 70 |
| Jaguar | 15 → **24** | 175 → 268 | 32 → 62 | 8 → 12.3 | 130 → 253 | 48 → 73 |
| Panther | 15 → **24** | 160 → 245 | 33 → 64 | 7 → 10.8 | 130 → 253 | 48 → 73 |
| Copperhead | 15 → **23** | 150 → 221 | 30 → 55 | 8 → 11.8 | 125 → 229 | 46 → 68 |
| Snapping Turtle | 16 → **25** | 235 → 352 | 31 → 59 | 15 → 23.1 | 140 → 266 | 52 → 78 |
| Chuck-will's-widow | 16 → **25** | 150 → 225 | 31 → 59 | 6 → 9.2 | 135 → 257 | 50 → 75 |
| Will-o'-the-Wisp | 17 → **26** | 145 → 214 | 33 → 61 | 5 → 7.7 | 145 → 270 | 54 → 80 |

Bosses at their new levels (still to be set by hand; these keep each one as tough against its place's pests as it is now):

| Boss | Lv now → plan | HP now → plan | Attack now → plan | EXP now → plan |
|---|---|---|---|---|
| Cancer | 10 → 12 | 640 → about 800 | 29 → 39 | 600 → 1,550 |
| the HOA President | 12 → 18 | 760 → about 1,250 | 36 → 73 | 800 → 4,750 |
| Bigfoot | 16 → 32 | 1,150 → about 2,250 | 58 → 168 | 1,500 → 16,500 |
| Chumgrinder | 30 → 60 | 4,800 → about 9,300 | 125 → 400 | 6,000 → 96,000 (a whole level at 60) |

---

## 4. Skills, spread out

**The idea:** each skill now comes at about the same point in the story as before. The old levels are turned into the new by the same rule as the bands
(up to 6 the same; after that `2 × old − 6`). Then every member gets **three new skills** at about Lv.26, 34 and 44, so the second half of the game has
something new every few levels as well.

The same rule lifts an old save (section 7), so a friend keeps the skills they had.

**Kaitlyn**

| Skill | Lv now → plan |
|---|---|
| Quick Kick, Sprout Strike | 1 |
| Frog Lullaby | 3 |
| Growth Reprise (field) | 4 |
| Bramble Waltz | 5 |
| Pest Ward (field) | 6 |
| Karate Kick | 10 → **8** |
| Wasp Requiem | 7 → 10 |
| Sun Shower (field) | 8 → 12 |
| Harvest Moon | 14 → **14** |
| Thorn Nocturne | 9 → 16 |
| Harvest Hymn | 11 → 22 |
| **Hurricane Kick** (new move) | **26**: she spins through every pest, two kicks each. Costs HP, as Harvest Moon does. |
| **Moonflower Serenade** (new song) | **34**: hits every pest, and each one may fall asleep. |
| **Heartwood Hymn** (new song) | **44**: her strongest. Hits every pest, and the party is healed a little for each hit. |

The levels something new comes at are the same as before; only the order changed (the user, Dec 20), so her three special kicks are now at 8, 14 and 26,
with songs between.

**Ivy**

| Skill | Lv now → plan |
|---|---|
| Constrict | 3 |
| Ssssss | 5 |
| Shed Skin | 6 |
| Snakespit | 9 → 12 |
| Hypnosis | 11 → 16 |
| Venom Burst | 12 → 18 |
| Deathroll | 14 → 22 |
| **Coil Lash** (new) | **26**: whips her tail across every pest, and Binds one. |
| **Neurotoxin** (new) | **34**: venom that also makes it Weak and Hushed. |
| **Ouroboros** (new) | **44**: a blessing she puts on herself, and only herself. If her HP goes to 0 while it's on, she's up again at once with half her HP and no troubles, and it's used up. It lasts until then or the fight's end, and she can cast it again. Its own icon beside her troubles. |

**Tiny One**

| Skill | Lv now → plan |
|---|---|
| Cheery Chirp | 1 |
| Peck Peck Peck | 2 |
| Clear Note | 4 |
| Dawn Chorus | 6 |
| Disarming Trill | 8 → 10 |
| A True Bird's Nest | 10 → 14 |
| Wake-Up Call | 12 → 18 |
| **Lark Ascending** (new) | **26**: heals everyone, the lowest the most. |
| **Mockingbird** (new) | **34**: sings back the last song or skill a friend used this round, as his own. |
| **Hallelujah Morning** (new) | **44**: brings back every friend who's down, with half their HP. |

**Tituba**

| Skill | Lv now → plan |
|---|---|
| Snitch, Pounce | 1 |
| Hiss | 3 |
| Fury Swipes | 6 |
| Nine Lives | 9 → 12 |
| Moonlight Slash | 11 → 16 |
| Cat Burglar | 12 → 18 |
| **Zoomies** (new) | **26**: she acts twice this round. |
| **Midnight Prowl** (new) | **34**: she slips out of sight for a turn (nothing can hit her), and her next blow is sure to be critical. |
| **Catastrophe** (new) | **44**: five slashes on random pests, each twice as likely to be critical. |

**Tex**

| Skill | Lv now → plan |
|---|---|
| Shell Up | 1 |
| Cover | 3 |
| Slow and Steady | 6 |
| Sage Advice | 8 → 10 |
| Shell Slam | 9 → 12 |
| Graze | 11 → 16 |
| VitaShell | 12 → 18 |
| **Slow Cooker** (new) | **26**: lava, taking its time. A small hit on every pest, and then they burn: a small to medium amount of damage each turn for three turns. (Power x0.5 to land and x0.4 a turn, from Strength, to start with: about as much in all as a big move, but late.) |
| **Shell Shock** (new) | **34**: a slam that leaves the pest dazed: it loses its next turn. |
| **Old Soul** (new) | **44**: for three rounds every blow on the party is halved, and he takes a share of each himself. |

**Dracula** joins late, at the party's level, with all eight of his skills (Lv.1-14 in his list). Nothing changes.

**Dizzy** is with the party only for the first days, with Rest. Nothing changes.

The user's happy with these fifteen, with the changes above (Dec 20). Each needs its picture and sound in the effect tester like any move.

### The skill trees

Now a friend gets a Sprout every level. A tree takes 24 (three branches of 1+1+1+2, three roots of three), and the Heartwood's Kinship roots give 4 more, so
every tree would be full by about Lv.21 with nothing to spend on for the other 29 levels.

**The plan:** a Sprout every **second** level (`Math.floor(lv/2)` instead of `lv − 1`). A tree is full at about Lv.40 with all the Kinship roots, or Lv.48
without. `TREE_FREE` and the roots holding up the branches (`branchRoom`) work as they are. A save from before keeps what it's grown, even if it's more
than it would have now (`sproutsOf` never goes below 0); new Sprouts come once its level catches up.

---

## 5. The garden's and the music stand's EXP

**Now:** a harvest gives the crop's own EXP (6 for a Radish to 22 for an Avocado), whatever the party's level, so after the first levels it's nothing. A crop
song gives `6 + accuracy × crop EXP`. The music stand (Ginger's) gives five times the average pest's EXP, over every pest the garden's level allows. That was
meant to be the garden's small ones, but the forests' and the beach's count too since they were added. So **a perfect Grow Little Croppies on day 1
gives 444 EXP: Lv.1 to Lv.4 in one song.** It then stays near 370 for good, and by Lv.20 it's next to nothing.

**The plan:** the garden goes by **what one pest at the party's level is worth** (`pestWorth(L) = 20 × PEST_ATK_CURVE(L) / PEST_ATK_CURVE(2)`, the same thing
`xpNeed` counts in), and the stand by a share of the level itself:

| Where | EXP (plan) | At Lv.5 | At Lv.30 |
|---|---|---|---|
| A harvest | crop EXP / 25 pests' worth (a Radish a quarter of a pest, an Avocado nearly one) | Strawberry 12 | Strawberry 105, about 0.5% of a level |
| A crop song | its harvest × (0.4 + 1.4 × accuracy) | Strawberry, perfect, 21 | 190 |
| The music stand, for EXP (once a day) | `xpNeed` × (0.05 + 0.15 × accuracy) × the song's own `xp` | Grow Little Croppies, perfect: 54, a fifth of a level | 3,845, a fifth of a level |

So a perfect song is worth a fifth of a level all the way through (Marry a Gentleman, the best, a third): about one battle's worth early on, three or so later.
Gardening stays a little extra. Tiny One's worms and
the request board give no EXP now, and the plan doesn't change that. The garden's own level (`gardenNext` 1.5 times each) only opens up crops and isn't
part of this.

---

## 6. Gear for everyone

**Now** (their own gear; anyone's accessories aside):

| | Weapons | Clothes | Accessories of their own | In all |
|---|---|---|---|---|
| Kaitlyn | 5 | 7 | 6 | 18 |
| Ivy | 4 | 1 | 2 | 7 |
| Tiny One | 2 | 2 | 3 | 7 |
| Tituba | 4 | 3 | 3 | 10 |
| Tex | 4 | 5 | 2 | 11 |
| Dracula | 1 | 0 | 0 | 1 |

Nearly all of it is for the first half: the strongest weapon a friend has is +10 to +12 Strength, and a friend at Lv.50 has about 100.

**The plan:** each friend gets about **15** (6 weapons, 5 clothes, 4 of their own accessories; Tex has six clothes, as shells are his thing), Kaitlyn **22**,
Dracula **7**, with every friend getting gear in the later tiers. **36 new things.** Tiers, by the main stat they give:

| Tier | Levels | Weapon's main stat | Where from |
|---|---|---|---|
| 1 | 1-10 | +3 to +5 | the village's shops |
| 2 | 10-20 | +7 to +12 | rare drops, chests, crafting (the ones in the game now) |
| 3 | 20-32 | +14 to +17 | the Young places' rare drops and chests, a few at the shops once the Heartwood's Young |
| 4 | 32-42 | +19 to +23 | the Fermata, the graveyard, the catacombs |
| 5 | 42-50 | +25 to +30 | under the Heartwood, bosses, Sister Colette's best crafts |

Clothes and accessories give less, as now, but in the same tiers.

### The new gear

| For | Slot | Name | Tier | What it does (ideas) | Where she gets it |
|---|---|---|---|---|---|
| Kaitlyn | weapon | **Rosewood Flute** | 3 | +15 Intelligence, +14 max MP | Ginger sells it once the Heartwood's Young |
| Kaitlyn | weapon | **the Muramatsu** (in the game now, at Tier 2 strength and for sale) | 5 | +25 Intelligence, +25 Strength, +25 max MP, +6 Luck; forgives one wrong note a song. The Strength makes her kicks stronger too: no other flute does that. It still teaches the Grand Finale | no longer sold: the Fermata, as the story says, after Ginger repads it (a save that's bought it keeps it) |
| Kaitlyn | weapon | **Bone Flute** | 4 | +20 Intelligence; each song's hit heals the party a little | the catacombs, a chest |
| Kaitlyn | clothes | **Mourning Veil** | 3 | +12 Defense; the party can't be Frozen or Scared | the Mourner's rare drop (the well) |
| Kaitlyn | accessory | **Ink Pot** | 3 | her songs may Blind | the Reef Octopus's rare drop (the cove) |
| Ivy | weapon | **Cottonmouth Fang** | 3 | +15 Strength; venom takes more | the cottonmouth's rare drop (the swamp) |
| Ivy | weapon | **Blackthorn Fang** | 5 | +27 Strength, +5 Agility | the Bramble Hound's rare drop (under the Heartwood) |
| Ivy | clothes | **Shed Silk** | 2 | +6 Defense, +4 Agility | Sister Colette: 3 Shed Skins and a Silk Cocoon |
| Ivy | clothes | **Iguana Spine Crest** | 3 | +10 Defense; whatever bites her is hurt (the Bramble Knot's thorns) | the Green Iguana's rare drop (the cove) |
| Ivy | clothes | **Spanish Moss Shawl** | 4 | +16 Defense; can't be Poisoned | Cypress Slough, a chest |
| Ivy | clothes | **Bark Sleeve** | 5 | +22 Defense, +20 max HP | under the Heartwood, a chest |
| Ivy | accessory | **Rattle Charm** | 3 | pests may be Scared at a fight's start | Sister Colette: a Copperhead's Shed Skin and the swamp's finds |
| Ivy | accessory | **Ouroboros Ring** | 5 | her venom never wears off | the catacombs, a chest |
| Tiny One | weapon | **Tin Whistle** | 2 | +9 Intelligence, +4 Agility | Ginger's |
| Tiny One | weapon | **Clay Ocarina** | 3 | +15 Intelligence, +8 max MP | Bottlenose Cove, a chest in the sea cave |
| Tiny One | weapon | **Bosun's Whistle** | 4 | +21 Intelligence; his heals are a little bigger | the Drowned Deckhand's rare drop (the Fermata) |
| Tiny One | weapon | **Dawn Whistle** | 5 | +28 Intelligence, +5 Agility | under the Heartwood, a chest in the nest |
| Tiny One | clothes | **Thimble Helmet** | 2 | +5 Defense, +3 Luck | Lil's |
| Tiny One | clothes | **Pirate's Plume** | 3 | +10 Defense, +6 Agility | the Magnificent Frigatebird's rare drop (the cove) |
| Tiny One | clothes | **Moth-Wing Cloak** | 5 | +20 Defense; can't be put to sleep | the Glow Moth's rare drop (under the Heartwood) |
| Tiny One | accessory | **Hummingbird Feather** | 4 | he acts first in every round | Ginger gives it, at four hearts (she loves birds) |
| Tituba | weapon | **Moray Tooth Claws** | 3 | +16 Strength | the Moray Eel's rare drop (the cove) |
| Tituba | weapon | **Thornclaws** | 5 | +28 Strength; blows may make it bleed (Poisoned) | the Bramble Knot's rare drop (under the Heartwood) |
| Tituba | clothes | **Captain's Tricorn** | 4 | +16 Defense, +6 Luck | the Captain, beaten (the Fermata) |
| Tituba | clothes | **Little Velvet Cape** | 5 | +22 Defense, +6 Agility | the catacombs, a chest (a cat in a cape) |
| Tituba | accessory | **Silent Collar** | 4 | pests go for her less | Sister Colette: a Moonstone Collar and Panther Whiskers |
| Tex | weapon | **Gator Tooth** | 4 | +20 Strength; a chance to Bind | the alligator's rare drop (the swamp) |
| Tex | weapon | **Ironwood Knot** | 5 | +28 Strength, +8 Defense | the Root Hand's rare drop (under the Heartwood) |
| Tex | clothes | **Barnacle Shell** | 4 | +20 Defense; blows on him hurt whoever struck | the Barnacle Back's rare drop (the Fermata) |
| Tex | accessory | **Pocket Watch** | 3 | once each fight, he acts first | the Fermata, a chest (it stopped at four bells) |
| Tex | accessory | **Old Spectacles** | 5 | Sage Advice also heals whoever he advises | the Bookworm's rare drop (the catacombs) |
| Dracula | weapon | **Muramasa** | 5 | +28 Strength; Midnight Snack drains more | under the Heartwood, a chest |
| Dracula | weapon | **Crissaegrim** | 5 | nothing to his stats, but his regular attack hits **four times** (Dec 24; eight with the Genji Gloves), those after the first on a pest at random | Sister Colette makes it (the user, Dec 20): below |
| Dracula | clothes | **Smoking Jacket** | 4 | +16 Defense, +10 max MP | the catacombs, the banquet hall, a chest (behind his door, so after the Heart Collector) |
| Dracula | clothes | **Twilight Cloak** | 5 | +22 Defense; dodges a little | under the Heartwood, a chest |
| Dracula | accessory | **Signet Ring** | 5 | his drains take more | Sister Colette (it was in her drawer all along; she doesn't say why) |
| Dracula | accessory | **Empty Mirror** | 4 | he isn't in it: pests miss him more often | the Back Lane's ruined house, a chest (only once he's joined) |

**Dracula's two swords, at Lv.47** (he's about 115 Strength): with the Crissaegrim his free attack does about 2.4 times what it does with the Muramasa, and
more than Behind You does with either, for no MP. His skills are about a fifth weaker with it. The Genji Gloves would make it six hits.

**The Crissaegrim's recipe** (a suggestion): 3 Rusty Cutlasses (the Drowned Deckhand's common drop, on the Fermata), 6 lumps of Violet Wax (the Candle Wisp's common drop,
in the catacombs), 4 Wisp Lights and 2,500 coins. Three old blades for three hits, and the violet flame to light them. It's in her craft window as soon as
Dracula's joined, whether or not Kaitlyn has come across what it takes (the user, Dec 20; every other recipe waits for that: `craftRows`), and goes once it's
made. She doesn't say where she learned to make swords.
- The deckhands are gone once the Captain's relieved, before Dracula joins, so **three Rusty Cutlasses are left stuck in the wreck's deck** to pick up: nobody
  who sold theirs, or never had one drop, is stuck.
- The catacombs' pests need to be still about after the Heart Collector, for the wax.

**All of his gear comes after the Heart Collector**, as he can't join before.

Kaitlyn's clothes: the user will add more later, ones that change how she looks. Not planned here.

Two new things for anyone: the **Bouncy Ball** (Bingbong, +8 Agility) and the **Palmetto Charm** (the Palmetto Bug: once a fight, whoever wears it gets
back up with 1 HP). In `new-pests-draft.md` the iguana's, eel's and Palmetto Bug's rare drops change to these names.

**After:**

| | Weapons | Clothes | Accessories of their own | In all |
|---|---|---|---|---|
| Kaitlyn | 7 | 8, and more to come | 7 | 22 |
| Ivy | 6 | 5 | 4 | 15 |
| Tiny One | 6 | 5 | 4 | 15 |
| Tituba | 6 | 5 | 4 | 15 |
| Tex | 6 | 6 | 4 | 16 |
| Dracula | 3 | 2 | 2 | 7 |

The gear already in the game keeps its numbers. Optimize (`OPT_EXTRA`) needs a line for each new thing whose worth isn't in its numbers.

### Their pictures (AutoSprite items, the usual words: "high quality pixel art, thin black outline, isolated on pure white background, centered")

These go into `tools/perchance-prompts.md` once this is approved.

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

---

## 7. Saves from before

A save keeps its place in the story, so its levels are lifted to match where that place now is: the same rule as the skills (up to Lv.6 the same, after that
`2 × old − 6`, so an old Lv.14 is a new Lv.22). Each friend keeps their share of the level they were on, and the skills they had. The friends' come out the
same by that rule; Kaitlyn's new order would take a song or two from her (Thorn Nocturne from an old Lv.9 or 10, Harvest Hymn from an old Lv.11 to 13), so a
save from before remembers the ones she knew. Save key `xv` goes from 2 to 3, as `xpRecurve` did on Dec 16. Their trees keep what's grown. It's done once for each save.

---

## 8. What it needs in code

1. `xpNeed` (`xpPests`), and `xpRecurve` for version 3 with the level lift.
2. `PEST_LATE_CAP` in `pestStats`.
3. New `lv`s for the pests in the game (section 3), and the bosses' numbers.
4. The skills' new levels, and the fifteen new ones (their effects, pictures and sounds in the effect tester).
5. `sproutsOf`: a Sprout every second level.
6. Harvests and crop songs by `pestWorth`, the music stand by a share of the level (and with it the day-1 jump gone).
7. The 36 new things in `EQUIP`, their sources (drops in `PEST_DROPS`, chests in the prop editor's Chests layer, crafts in `CRAFTS`, shops), their
   pictures, `OPT_EXTRA` lines; the Muramatsu taken out of the shop and made Tier 5.
8. The new pests themselves (`new-pests-draft.md`) are their own job, place by place, as each place is built.

**Steps 1-6 are done** (Dec 20). Not in the plan above, and needed: the HOA President and Bigfoot turn up at random and can't be run from, so he waits until
the party's Lv.14 and Bigfoot until Lv.28. Moonflower Serenade has no held note, as her songs play by themselves in a fight. Mockingbird goes last in the round. The gear can come in as each place is built, with stand-in pictures.

## Answered (Dec 20)

1. Length: **about 500 battles**, to be judged again when the user plays it through (`XP_PACE`).
2. The new skills: yes, with Kaitlyn's order changed, Ivy's Ouroboros as a blessing that brings her back, and Tex's Slow Cooker in place of A Hundred Winters.
3. The Muramatsu is the best flute: +25 Intelligence, Strength and max MP, +6 Luck, and it forgives one wrong note.
4. Dracula has two better swords, the Muramasa (a chest under the Heartwood) and the Crissaegrim (crafted by Sister Colette), and the Twilight Cloak.
