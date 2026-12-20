# The four story dungeons: a draft

Dec 20, 2026. Nothing here is in the game. It follows the order settled in `story-bible.md` (section 4). The prompts for every picture are in
`tools/perchance-prompts.md`, "The story's dungeons". The chests already have their contents (`CHESTS` in `js/data/chests.js`, and the prop editor; the ones marked
`soon`); they only need places to stand.

| Dungeon | Heartwood | Screens | Level | Its one idea | Boss |
|---|---|---|---|---|---|
| Down the well | Young | 3 | 13-15 | It's dark, and the giggling tells you which way | The Doll |
| The Fermata | Young | 5 | 16-18 | It's always the same night until the bells are rung | The Captain |
| The catacombs | Great | 6 | 18-21 | What the violet light shows is only there while it's lit | Dracula, then the Heart Collector |
| Under the Heartwood | Ancient | 6 | 22-24 | Follow the hum | The Onighee |

Rules I kept to for all four:
- **Short.** No screen is only a corridor. Each has something to see, find or do, and nothing has to be walked twice for no reason.
- **One idea each**, learned in the first room, with no words explaining it.
- **A way out near the boss**, opened from the inside, so a lost fight doesn't mean walking it all again.
- **Pests that roam and can be gone round**, as everywhere else. No random fights.
- Scary by sound and shadow. Every one of them has something funny in it too.

---

## 1. Down the well (3 screens)

She climbs down after the giggling on the second night. The tunnels are only as high as a child.

| Screen | Shape | Ways | What's there |
|---|---|---|---|
| **The bottom of the well** | Square | Up the rope (top middle, a disc of night sky). A low tunnel at the right. | Wet stone, fallen bucket, the old lid in pieces (the HOA President had it thrown down here). Small handprints in the clay, at two heights. Chest `q2`. |
| **The crawl** | Landscape, long and low | In at the left. Out at the right. Small holes all along it, none she can fit in. | A tunnel scraped out by hand, just high enough if she stoops. **It's how the Onighee gets about**, and every hole shows where to. Look up the first: roots, and a tomato plant pulled halfway down from below. The second: a crack of light between floorboards, and the HOA President pacing about overhead ("...and WHO is giggling?"). The third: the foot of the Back Lane's wall, and two of Bella's lost buttons. Tomato seeds trodden in all the way along, and the same small handprints, at two heights. |
| **The playroom** | Landscape | In at the left. A hole at the far right, too small to follow. | A round clay room somebody has decorated: bottle caps, marbles, a tomato stalk in a jar, half a tea set laid for three. The Doll is sitting at the table. Chest `q1` (the second of Sunshine's scans). Black brambles over the hole (decided, Dec 20). |

**The idea:** her light only reaches a little way round her (the house's dimming code does this already). The giggle comes from the way to go,
louder as you near it, from that side of the speakers (the ambience editor's `spot` sounds do this already).
In the crawl it's ahead of her, then behind her, then overhead, though nothing has gone past. That's the whole room's job: it can be anywhere in the village, at any time, and it
has been all along.

**Pests:** Cave Cricket (jumps: hard to hit), Blind Crayfish (armoured, slow), a Bat or two.

**The Doll (Lv.15, about 1,000 HP).** A soaked rag doll as tall as the room. She dances, and the music box plays Sunshine's Song with three wrong notes.
- *Whole:* Curtsey (a slow big hit, warned a turn ahead), Music Box (some of the party fall asleep).
- *At half HP she tears in two.* Each half has 350 HP and they fight each other for the turns as much as you: whichever's hit harder acts next.
- *Beat one and leave the other too long* and she sews herself up again with 200 HP. So bring both down close together. (Nobody needs telling:
  the halves hold out their hands to each other.)
- Beaten, she's a small torn doll. D and C are stitched on the hem. Kaitlyn sews her up, and from then on she sits on the shelf at home.

**After:** the hole at the back breathes cold air. Something on the other side laughs, and runs. The rope's where you left it.

## 2. The Fermata (5 screens)

Panama poles her out from the end of the sea cave, in fog, and doesn't say a word the whole way.

| Screen | Shape | Ways | What's there |
|---|---|---|---|
| **The main deck** | Landscape | Panama's boat at the lower left. A hatch in the middle down to the gun deck. Steps at the right up to the quarterdeck (roped off at first). | Torn sails, a wheel that turns by itself. The crew walk their watch and say good evening. The same four lines, every time. The ship's bell. Chest `v4`. |
| **The gun deck** | Landscape | The hatch (top middle). A ladder down at the right. A door at the left to the galley. | Hammocks swinging in time. A card game that's been going for a hundred years (the same hand; she can tell them how it ends). Second bell. |
| **The galley** | Square | Door at the right. | A cook stirring an empty pot. **The quiche recipe**, pinned up by the stove in someone's careful hand: "He likes it with five." Chest `v2` (Sunshine's hand, for the fridge). Third bell, for supper. |
| **The hold** | Landscape | The ladder (top right). | Earth all over the floor, in boxes. One long empty coffin, broken open **from the inside**. Scratches. Rats who are doing very well. Chests `v1` (the third scan) and `v3`. Fourth bell, cracked. |
| **The quarterdeck** | Landscape | Steps at the left. | The captain at the rail with a spyglass, looking for a shore he's already reached. |

**The idea:** it's always the same night. The clock's hand doesn't move, the crew repeat themselves, and a lantern you put out is lit again when
you come back. Each bell has its own note. Ring the four in the order the crew whistle them (four notes of an
old watch song, over and over) and the rope on the steps comes undone. Wrong, and everyone sits down again and the bells are unrung.

**Pests:** Bilge Rat (steals), Barnacle Back (a turtle-shelled crab, pierced only by bites), Drowned Deckhand (holds one of the party: Bound), a Gull that's clearly dead
and hasn't noticed.

**The Captain (Lv.18, about 1,500 HP).** Proper, polite, worn out.
- Man Your Posts (two deckhands come up out of the deck), Broadside (hits everyone), Steady As She Goes (he braces), The Same Night Again (once, at a third of his HP:
  everything the fight has done to both sides is put back as it was two rounds before. Decided, Dec 20).
- He can't be beaten down to nothing. At the end he's on one knee and the log book's open. The answer picked is the end of it: **"Captain, you're relieved."** He looks
  at her for a long time. He gives her the spyglass, and the crew go below, one at a time, saying goodnight.

**After:** the fog lifts. The ship's a wreck on a sandbar, as it has been for a hundred years. The recipe is still in her bag.

## 3. The catacombs (6 screens)

Down the open grave, while the Veil Lantern's lit. Candles, bones stacked as neatly as firewood, stained glass high up with moonlight in it.

| Screen | Shape | Ways | What's there |
|---|---|---|---|
| **The stair** | Portrait | Up to the graveyard (top). An arch at the bottom. | A hundred steps and a landing. Names on the walls. (Dizzy stops at the top of these.) |
| **The long gallery** | Landscape | In at the left. Arches at the right, and at the bottom middle. | Niches of skulls. One stretch of wall is a slightly different grey. **Press A on it and it breaks: a pot roast.** Chest `k3`. |
| **The chapel** | Square | Left (from the gallery), right (a low door behind the altar). | Broken pews, a window of a woman with a snake in a garden. Five candlesticks, one lit. Chest `k1` (the fourth scan), under a pew. |
| **The library** | Landscape | Up (from the gallery), right. | Shelves to the ceiling. **The old book** about a demon in a well, with half its pages cut out. A kitchen book that's never been opened. Chest `k4`, and `k5`, which isn't a chest. |
| **The five-hearts door** | Square | Left, bottom. The door at the top. | Where all the ways meet, and the shortcut up to the graveyard. Five hearts carved in the door: "FIVE HEARTS, TOGETHER." Under it, smaller: "One at a time is also fine." Chest `k2` (the last scan). |
| **The banquet hall** | Landscape | The door (bottom middle). | A table laid for two, cobwebs on everything but the second chair. His portrait of her is turned to the wall. |

**The idea:** some things are only there in the violet light: a bridge, a door, a row of candles. The flame burns down while she's below (about ten minutes),
and goes back up at any of the lit candlesticks. When it's low the place shows what it is: empty, wet and much smaller.

**Pests:** Zombie Lawn Gnome (gets back up once), Bat Swarm, Gravedigger Mole (burrows: can't be hit for a turn), Possessed Scarecrow (in the graveyard above), the Rotten
Prize Pumpkin, Candle Wisp (drains MP).

**Dracula (Lv.20).** He can't be beaten the first time. It ends when he does (see the bible).

**Without Kaitlyn**, Tituba starts in the gallery. The shortcut by the door opens from her side, so the way home is three screens, not six.

**The Heart Collector (Lv.21, about 2,200 HP).** A tall hooded thing with a ledger and a set of scales. He looks like Death and is very tired of being told so.
- *"Payment Due"*: marks one of the party. If they're hit before their next turn, he takes a heart: 20% of their max HP until the fight's over.
- *"Interest"*: hits everyone, harder for each heart he's holding.
- *"Audit"*: he braces, and counts. Make him lose count (hit him with three different kinds of attack in the round) and every heart goes back.
- He opens with: *"Five hearts. Together. I'm owed five HEARTS."* and holds up an artichoke.

## 4. Under the Heartwood (6 screens)

The hole at the tree's foot. The music is the tree itself, very low, and somewhere in it one voice humming.

| Screen | Shape | Ways | What's there |
|---|---|---|---|
| **The fall** | Portrait | Up (a rope ladder Gerald ties). Down at the bottom. | Roots as thick as a house, black brambles pushed through them. The garden's sounds get further away. Chest `u2`. |
| **The moss garden** | Square | Top, left, right. | Green light, still water, small white flowers. The last safe place: a frog, who croaks. Anyone can be swapped here. Somebody's planted a tomato. |
| **The knots** | Landscape | Left, right, top, bottom. | The same crossroads again and again. Go the way the hum's louder, four times, and it lets you through. Go wrong and you're back at the start of it, and something giggles. Chest `u1`, the wrong way on purpose. |
| **The hall of hands** | Landscape | Left, right. | Pale root-hands hang from the roof and grab at whoever hurries. Walk, and they don't. Run, and they do. (Boots off. The first time the game asks her to slow down.) Chest `u3`. |
| **The other side of the well** | Square | Left, top right. | The small hole from the playroom, seen from within. And another, behind a rock, from Bigfoot's Den. Scratched on the wall at two heights: marks, in fives. Seventy years of them. |
| **The nest** | Landscape | Left. | Everything it ever took: tomato plants grown from dropped seeds, in rows, with sticks to hold them up. A scarf. A watering can. Half a tea set. It's been keeping a garden. |

**The idea:** *follow the hum.* It's the same sound-tells-you-the-way as the well, learned ten hours earlier.

**The brambles** (the user's idea, Dec 20: clear some to open the way, as well as following the sounds. How it works approved the same day.)

They muffle the hum. Clear the right one and the hum comes through louder, so the two ideas are one: **the sound says which, and the flute opens it.**
- Press A at one. The hum gives a few notes, and she plays them back by ear on the same four lanes as the rhythm game. Nothing falls and nothing's timed. The lanes light up
  with the notes, so it can be done with the sound off.
- Right: they draw back, and stay back. Wrong: a scratch (a little HP), a giggle, try again.
- Three notes at first, six by the end. They're Sunshine's Song, in order, so by the nest she's played its first part right through.

| Screen | What the brambles do |
|---|---|
| The fall | One, across the path. It teaches it. |
| The moss garden | None. They stop at the edge of the moss. |
| The knots | Two ways are shut each time. The hum's behind one of them. The chest's behind the other. |
| The hall of hands | One, half way. The hands stop grabbing while she plays, and sway. |
| The other side of the well | Grown over the hole from the inside. It shut itself in. Behind them, the marks on the wall. |
| The nest | The last and thickest. She plays all but the last note, and something on the other side hums it. They open by themselves. "Play with me." |

In the fight, when it's cornered, they close in round it. Each turn of humming, they loosen.

**Pests:** Root Hand (grabs: Bound), Glow Moth (Asleep), Bramble Hound (a pack), Blight Grub (Poisoned, and eats MP). At most three to a screen. It should feel emptier than
the catacombs, not fuller.

**The Onighee (Lv.24, about 3,000 HP in three parts).**
1. *One head.* Skitters: it's only hittable on some turns, when it stops to giggle. "Play with me."
2. *Two heads*, arguing. Each has its own turn. Hit the one that's talking and the other laughs and loses its next move. "You let go!" "YOU let go!"
3. *Cornered.* It stops using moves with names. Every hit it lands is twice as hard, and between them it backs away. This is where Kaitlyn's line comes: "(It isn't mean. It's cornered.)"
   From then on **everything's still there, but a new command is at the top of the list: Hum.** Four turns of humming, holding on while it lashes out. Nobody has to be told to
   stop hitting it.
4. *If she keeps hitting it.* **Decided (Dec 20): it can be won by fighting too, and that's the hardest fight in the story. Very difficult, but doable.** Two rounds of hitting
   it after the Hum command comes up, and it stops backing away:
   - It gets back up, with about 4,500 HP more, and both heads stop arguing. They've got somebody else to be angry with.
   - Three turns a round, hitting half as hard again as in part 2. "Don't let go" (holds two of the party at once), "Down the hole" (one of them is out of reach for a round), and
     the hum itself, sung wrong (undoes whatever's been made stronger).
   - Nothing unfair: no knocking anyone out in one blow from full health, and its biggest hits are warned a turn ahead.
   - Made for a party of about Lv.27 in good gear. At Lv.24 it's possible, just.
   - **Hum never leaves the list.** She can stop at any time, and it takes the same four turns. Losing puts her back at the nest's door, with both ways open again.
   - Won by force, it's the same ending. Only the silence before it is longer, and the first hum is Kaitlyn's, by herself. No prize for it and no scolding, either.

It goes straight into the ending: `?ending` plays the draft of it now.

---

## What's cheap and what isn't

**Cheap:** every screen is a place like the others (walls, props and ways from the prop editor or a script once it's painted), the dark round her, the sounds that lead, the
bells, the knots, the hands, the pot roast.

**Not cheap:** the Without Kaitlyn stretch (the party has to be able to go about without her, and a fight to go on with her down), and walking art for Tituba and Dizzy.

**The order I'd build them in:** the well (small, and it proves the sound idea), then the ship, then the catacombs, then the roots. Each can be painted while the one before is
being built.

## Settled (Dec 20)

1. The Captain's "The Same Night Again" stays: once, two rounds undone.
2. The Onighee can be won by humming **or** by fighting, and fighting is the much harder way (its part 4, above).
3. Six screens each for the catacombs and the roots. To be looked at again once they can be walked through.
4. The well has a third screen, the crawl, between the bottom and the playroom.
