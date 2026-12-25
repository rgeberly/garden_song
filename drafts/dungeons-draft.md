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

### Greg's locker (settled, Dec 24: the riddle, then the fight)

Where the Genji Gloves are. The three riddles and three fights this was picked from: `genji-gloves-draft.md`.

**The locker** stands on the gun deck, among the hammocks: four letter wheels, and scratched into the door a G, a rest, an E and a G, over "IF FOUND, RETURN TO:". The
notes spell his name and the rest is the R. Three hints, for whoever wants them:
- the crew's roll in the captain's log has one name rubbed out ("four letters, and he never stopped talking about his gloves")
- the shanty book in the galley marks every rest with a big R
- Ginger, asked back home: "A rest is a note too, you know. It only holds still."

A wrong name gets one knock from inside. The right one opens it, and it's empty but for a note: *"Nice try. The big bridge. Midnight. Bring friends. - G."*

**Greg (about Lv.48)** is "on the big bridge" from then on (your idea, Dec 24): Sweetbay hasn't got one, so he's on the boardwalk in Cypress Slough, by Florida Man's
fish camp, and the two of them don't agree what it's called. Florida Man puts five bucks on the little one. Greg is very large, very cheerful, not dead: he never asked anyone where the
ship was going. He'll wait as long as she likes, so the locker can be opened at the ship's own level and the fight kept for much later.
- He wears the gloves, so everything he does lands twice.
- Every other turn he draws another famous sword from his back and announces it. One is a fake that always does 1, and he never notices.
- At half HP: "Now I'm using BOTH hands!", and two swords at once.
- Beaten, he calls time out: there's one he's never drawn, the most legendary blade of them all, saved for a truly worthy opponent. It's the **Excalipaw** (yours, Dec 24),
  Tituba's best weapon (+33 Strength, +6 Luck, +8% critical hits). "This is for a CAT!"
- Then he laughs, takes the gloves off and writes her name under his. Lost, nothing's lost: he'd love to go again.

**All of it's in the game** (`?alltest&ship=greg`, `shipTest('gregfight')`).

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

---

## The Onighee's fight, as built, Dec 22

It's in the game as `js/72-onighee.js`, with nothing leading to it yet. To try it: `?alltest&onighee`, start a new game, and the fight begins as soon as she's in the
garden (`&onighee=3` begins at its third part). In the console, `onigheeTest(4)` or `onigheeTest('cornered')`; `onigheeTest(1, 52, false)` sets the party's level and comes back
to the garden after a win, without the ending. Every word is a first draft: `ONIW` and the `PESTS` entries at the top of that file.

**Your idea is in: the six limbs, the eight, and the split down the middle.** The old three parts became five, with fighting on as a sixth. It's always Lv.48, however strong
the party is. It never falls before the end: when a part's HP runs out, it changes.

| # | It is | HP | Turns a round | What it does | What brings the next part |
|---|---|---|---|---|---|
| 1 | **One head.** "Play with me." | 1,600 | 1 | **Skitters.** After Skitter (a hit) or Little Hands (a hit, Bound 60%) it's out of reach till its next turn. It can't keep that up: after one or two it stops for **"Ghee Ghee Ghee!"** (everyone may be Scared), and until its next turn it can be hit. So: brace, heal and Focus while it's away, and hit it when it giggles. | its HP |
| 2 | **Two heads**, arguing | 4,200 | 2, one each | Yank, "Mine!" (two hits). Now and then the short-haired head shouts **"You let go!"** and does nothing else. **Hit it before the other head's turn** and the other head laughs and loses its move. Leave it, and the other answers **"No, YOU let go!"**, and the next blow (Both At Once) is doubled: a wind-up that can be stopped. Nobody explains it. The log only says "The other head laughs!" | its HP |
| 3 | **Six limbs.** A second pair of arms grows out of its shoulders, folded like a mantis's | 4,200 | 2 | Insects. **Snatch** (a mantis's grab: a hard hit, Bound 50%), **Hands All Over** (four quick hits), **Chirr** (it rubs its hands together like a cricket: a little to everyone, Hushed 45%, so no songs or skills), **Shed** (it sheds its skin and every trouble on it, and guards: only when it has troubles) | its HP |
| 4 | **Eight limbs.** Four more grow, and it stands on all eight: the two-headed spider. The scariest | 3,600 | 2 | Spiders. **Pounce** (its hardest single hit), **Two Bites** (one from each head, Poison 50%), **Spin** (wraps one in its hair: Bound), **Two Giggles** (everyone may be Scared), **Up Into the Roots**: it's gone, out of reach, for the rest of that round, and the next round it **Drops** on everyone. That's its biggest, and it's warned a round ahead. | its HP |
| 5 | **Cornered.** The same spider, backed up, shaking. The brambles grow in round it. The music stops. | - | 1 | No more moves with names. It lashes out, about twice as hard as a Pounce at first. Kaitlyn: **"(It isn't mean. It's cornered.)"** From here **Hum is at the top of her commands, and never leaves.** Each hum is the next phrase of Sunshine's Song (the hummed recording), the brambles loosen, and it lashes out less hard (1.9, 1.65, 1.4, then 1.15 times a plain hit). It can't be beaten here: hits land, and count. | **4 hums: won.** Or hit it in **2 rounds**: part 6 |
| 6 | **Fought on.** "It stops backing away." Both heads, angry (your "both heads angry" recording). | 10,000 | 3 | Pounce, Two Bites, **Don't Let Go** (holds two of the party at once: both Bound), **Down the Hole** (one of them is pulled down a hole, out of sight and reach for a round; never the last one standing), **The Hum, Sung Wrong** (a little to everyone, and every guard, shell, cover, charge and mending is undone; it uses it most when there's something to undo), **Gathers Itself**, then the round after, **All Eight At Once** on everyone | its HP: won. Hum still works: 4 hums, counted from when it got up |

**Fair, as you settled it.** Nothing takes anyone from full HP to nothing in one blow (the biggest I measured took 63% of somebody's HP, a Pounce on the weakest of them unbraced). Its
two biggest (Drops, All Eight At Once) and the doubled blow in part 2 are each warned a turn or a round ahead.

**Which voice plays when** (each is set by move in the effect tester, `?fxtest`, pest "Onighee"; the first is in the sound editor as "The Onighee: Play with me"):

| When | Recording |
|---|---|
| The fight opens | play with me |
| Part 1's giggle; "You let go!" | gheegheeghee (head 1) |
| "No, YOU let go!"; the other head laughing | gheegheeghee (head 2) |
| The head comes apart; Two Giggles | gheegheeghee (both heads) |
| More arms; more legs; getting back up to fight on | gheegheeghee (both heads angry) |
| Down the Hole | play with me |
| The fourth hum: it stops | gheegheeghee (both heads calm defeated) |

Nobody but the Onighee says "play", so the ending's "wanna go play with them?" still lands.

**How it ends.** Either way the fight doesn't end with a victory screen. Hummed: "...It's stopped.", and the cavern fades into the ending. By force: "It doesn't get up.", no
music, a long silence, then the same ending with a longer wait before the first hum. Everyone standing gets the EXP quietly (a whole level's worth), with no prize for either way.
**The ending's creature is the spider now** (`?ending` shows it too): cornered and shivering; as the song reaches it, it sinks down to rest with its two heads leaning together;
where the harmony comes in **it comes apart down the middle, like the doll: two halves, each with one head, two arms and two legs, standing apart on all fours**; and the two
halves settle into two small children sitting with their knees drawn up, a boy with short hair and a smaller girl with long hair. Then the two lights, as before. Who they are is
still only said afterwards, by Sunshine.

**Losing** puts her back where the fight began with everyone as they were (for now that's the garden; the real way in should pass `onLose` to put her at the nest's door).

**Measured** (the game's own battle code played by a bot, `overnight/sim.js`'s way; the party all at one level):

| Party | How | Won | Rounds | Notes |
|---|---|---|---|---|
| Lv.48, every piece of gear | fight to cornered, then hum | 3 of 3 | 24 | parts change at about rounds 4, 6, 13 and 20; the hardest single blow took 63% of somebody's HP |
| Lv.47, only gear the shops sell | the same | 3 of 3 | 24 | one friend down at the end in one of them |
| Lv.52, every piece of gear | fight on to the end | 1 of 3 | 37 | 13 to 20 rounds of part 6; one loss with 1,163 HP left on it |
| Lv.48, every piece of gear | fight on to the end | 0 of 2 | 34 | lost with 2,074 and 5,773 left: "possible, just" |

Few fights each (they take a while to play out), with a stock of 18 healing dishes, so take them as a rough guide. The fights to the end were measured with 11,000 HP in part 6; I
then set it to 10,000. The bot heals sensibly but doesn't know to hit "You let go!" or to brace before a Drop, so a person should do a little better.

**Art made for it** (AutoSprite, 81 credits; the same character as the first Onighee, each new form drawn from the two-headed one so they match):
`enemies/onighee six/` (stance, attack: the mantis strike, attack2: a scuttle and jabs, grow: the arms growing in) and `enemies/onighee eight/` (stance, attack: the pounce,
attack2: the two bites, cornered, grow: the legs growing in, calm, calm split: coming apart down the middle, settle: the halves becoming children). The prompts are with the
character's poses in AutoSprite ("Six limbs", "Eight limbs spider", "Eight calm", "Split in two", "Two halves", and the two "budding" ones the growing starts from).

**Still to do, or yours to decide**
- The way in (the nest, its door, and where losing puts her).
- Whether the friends should have anything to do while she hums. Now they can guard, heal, or keep hitting it (which is how fighting on begins, on the second round of it).
- The two children could use portraits or proper little sprites of their own for the talk after; the ending still shows them as lights.
- A hole in the cavern floor for Down the Hole, and something to see while it's up in the roots (now it just isn't there).
- The brambles are the Heartwood gates' own pieces, drawn over the field.

### Changes after your first play, Dec 22

- **Music:** the graveyard's boss song (`music_graveyard_boss`), none while it's cornered, the second boss theme once it fights on. A Pep Rally or a song now comes back to
  whichever of those is on. The quiet stretch you heard was a bug in how a song's "turn the music down" met a track's loop (the old track was turned back up, not the one playing).
- **Voices:** about twice as loud, and each starts as its move starts, not as it lands.
- **Cornered:** it takes a hit in three different rounds to turn it. The first: "It flinches, and pulls its legs in under it. It isn't fighting back." The second: "It's backed
  right up into the brambles. There's nowhere left for it to go." The third: it stops backing away.
- **It calls help** as parts 2, 3, 4 and 6 begin: a Root Hand (part 2), two Root Hands (3), two Bramble Hounds (4), a Hound and a Hand (6), and again with **Come Play!** five
  rounds later once they're beaten. They slink away when it's cornered. They're the caverns' own pests, here early.
- **New moves:** Tag! (three hits, part 1), Tug of War (three hits, Weak), Pattycake (everyone, Confused), Cat's Cradle (everyone, Bound), and **Itsy Bitsy: eight hits on
  whoever** (the spider, parts 4 and 6). "Down the Hole" is "Right Down the Hole".
- **Tougher:** HP 2,600 / 5,000 / 5,000 / 3,600, fought on 9,000; Attack up 15 to 30%.
- **The test party** (`?alltest&onighee`, `onigheeTest()`) now has its best gear on, every Sprout spent and 13 of the Heartwood's 15 roots.
- **Bestiary:** all four forms after a win, and the Root Hand and Bramble Hound if any were beaten.

Measured with that party at Lv.48 (a bot; 12 snacks and 3 cakes, three bites each as fights now allow): before, humming won 3 of 3 in 18 rounds with nobody hurt; now 6 of 6 in
about 30 rounds, one friend down on average (up to three) and 11 of the 15 things eaten. The bot plays no Pep Rallies, so you should be quicker.
