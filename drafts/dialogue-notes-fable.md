# Dialogue notes: a fresh read (Dec 20, 2026)

**In the game since Dec 21**, all but F5 (Doc's "It's only... everybody I've ever looked after." stays: the user likes it). Big note 1: he goes
over them every nightmare, dictating the same report, and the font is always red. Big note 2: nobody has the idea, he's out of hooks. Big note 3:
an acknowledgement ("Sunshine's grandbaby."), not a guess. E7 is "...It was YOU?".

Read against `drafts/story-bible.md`, `FOLK_TALK` / `38-folk-lines.js` and `OPW` for the voices. Nothing in the game was changed.
Only lines worth changing are listed. Every suggestion is as short as, or shorter than, the line it replaces. "Now" lines are quoted
exactly, to search for.

## The five most worthwhile changes

1. **Doc "couldn't look at them again"** (`js/53-chests.js`, `scanScene`). It contradicts the bible and `OPW.again.Doc` ("I look every
   night"). His not being able to stop looking is the point of him. Fix under Films, F8.
2. **"...There was somebody else in the room."** (same scene). Doc solves the mystery out loud. The bible has him write the second head
   off as motion, and stop there. End on his denial. Fix F11.
3. **"That wasn't a raccoon."** (`DIZW.fine`). The bible wants the player blaming a pest for the scratching and the shadow at this point.
   This line rules the pest out on night one. Fix D3.
4. **"You've done enough looking out for me."** (`DIZW.cant`). It's the ending's line ("You've watched out for me for so long"), spent on
   the third day, before it's been earned. Fix D4.
5. **The ending's narration and its two "waiting" lines** (`ENDW.tired`, `lantern`, `glow`). "It's only ever been cold" says Din's line
   before Din does; "(So she hums.)" tells us what we're about to hear; "It's waiting for something" explains the last scene just before
   it happens. Fixes E1 to E3, E6.

Runner-up: Cap'n, Phil and Chason on the tour each repeat their own line from the funeral the day before (T2, T4, T5).

---

## js/50-dizzy.js: `DIZW`

| # | Where | Now | Suggested | Why |
|---|---|---|---|---|
| D1 | `join`, 1st | "What is it, girl? You want to come with me?" | "You want to come along, Dizzy?" | `OPW.up`, a minute earlier in the same scene, is "What is it, girl? You want to go out?" (and `TOURW.start` opens with it again). Three times in one morning. |
| D2 | `join`, 2nd | "Okay, okay! You can come along. But we take it slow. And no more stairs." | "Okay, okay! You can come. But we take it slow." | `OPW.stairs` ("Nope. Not the stairs.") made the stairs joke seconds before. Once is funnier. |
| D3 | `fine`, 2nd | "That wasn't a raccoon." | "...Big for a raccoon." | Keeps the pest in the frame, as the bible's blame table wants, and still leaves the doubt. |
| D4 | `cant`, 2nd | "It's okay. You've done enough looking out for me. You stay here by the fire, and I'll see to the garden." | "It's okay. It's okay. You keep the rug warm, and I'll see to the garden." | Saves "looking out for me" for the ending. She's also explaining the scene. |
| D5 | `leaves` | "Dizzy needs to rest. She stays home from here on." | "Dizzy stays home to rest." | "From here on" tells the player the plan. The bible: "a scare, not the end." |
| D6 | `stay`, 1st | "(Something's out there. By the Heartwood.)" | "(Something's out in the garden.)" | She's indoors and can't know where. Let the walk to the tree show it. |

**Already works, leave alone:** `noise`, `shadow`, `no` ("Wait there, I'm com-": she tells Dizzy to wait a second time, and this time
Dizzy doesn't, which nobody needs to point out), `fell`, `morning` ("Morning, Dizzy. ...Dizzy?" is the best line in the scene),
`DIZZY_PATS`, the Rest description and her role line ("would follow you anywhere, slowly").

## js/56-tour.js: `TOURW`

Lil's first two lines are the user's and weren't touched.

| # | Where | Now | Suggested | Why |
|---|---|---|---|---|
| T1 | `start`, 1st K line | "What is it, girl?" | "Where to, girl?" | See D1. |
| T2 | `stops["Cap'n"]`, 2nd | "Oh. Hey. You're Sunshine's grandbaby. Cap'n Dolph. This here's The Chumgrinder: rods, reels, bait, chum. Don't ask what's in the chum." | "Oh. Hey, googan. Cap'n Dolph. I was the one in flip-flops. Rods, reels, bait, chum. Don't ask what's in the chum." | He spoke to her at the grave; he can't only now work out who she is. Lil's own line shows the way ("I'm Lil, if it didn't stick"). "Googan" is his word; "grandbaby" is Gerald's. The flip-flops call back his funeral line. |
| T3 | `stops.Lil`, last | "Looks like she's taking you on her round. Go on. She knows it better than any of us." | "Go on, then. She knows the round better than any of us." | The first half explains what the player has just been told. |
| T4 | `stops.Phil`, 3rd | "Your grandma looked in every evening on her way home, just to see we were all behaving. Dizzy'd go straight to her water bowl. It's still under the bar." | "Your grandma looked in most evenings, on her way home. Dizzy'd go straight to her water bowl. It's still under the bar." | "To make sure we were all behaving" is word for word his line at the funeral (`OPW.goodbyes`). The bowl is the new thing; get to it. |
| T5 | `stops.Chason`, 3rd | "Your grandma had Sunday lunch here every week. Same order. And one sausage end for this one, cut in four. She's got no back teeth." | "Sundays your grandma saved a sausage end for this one. I'd cut it in four. She's got no back teeth." | "Every Sunday, same order" is his funeral line again. |
| T6 | `stops.Scooter`, 2nd | "Scooter. I'm the music round here, when the weather's nice. Tips welcome. Requests... tolerated." | "Scooter, darlin'. I'm the music round here, when it ain't rainin'. Tips welcome. Requests extra." | "Requests... tolerated" is Phil's dryness. Scooter drops his g's, says "darlin'" and "ain't", and charges for everything. |
| T7 | `stops.Scooter`, last | "Worst one I ever had. Best one, too." | "Still is. Ain't paid her, neither." | The neat turn-around ending. A joke is more like him. |
| T8 | `stops.board`, 2nd K | "Folks pin up what they need, and somebody helps. Grandma always took one down. Every single day." | "Grandma took one down every day. Said it was on her way." | The board explains itself when it opens. Keep the part about Grandma. |
| T9 | `stops.board`, 3rd K | "...Okay. I guess that's my job now." | "...Okay. Let's see what they need." | She says how she feels about it. She already promised at the grave; here she can just do it. |
| T10 | `stops.Phil`, 2nd (small) | "...The rest of the day I'm wherever the coffee is." | "...The rest of the day I just look in shops." | Coffee is Lil's bit ("Before coffee, I'm a raisin"); his own hello says he wanders the shops and at the café he "orders nothing". |

**Already works:** `ask` ("Dizzy keeps looking back at you."), `declined`, Lil's "No basket today, Diz? Look at you. Off the clock.",
Cap'n's courier and fish heads, Phil's "Course I did. She's a regular.", all of Ginger (one pencil; "Nobody will listen. I mean... I
won't listen. Unless you want me to." is exactly her), Chason's "Do I still have sausage ends. Sis.", and Gerald, whose "I think she just
wanted this one to have the walk" is what the whole tour is for. Each stop is five lines and one small fact about Sunshine: the right
size.

## js/51-ending.js: `ENDW`

Not touched: `goodbye`, `dizzy`, `thanks`, "You only had to ask" and "Go on ahead... I'll be right behind you" (all decided in the bible).

| # | Where | Now | Suggested | Why |
|---|---|---|---|---|
| E1 | `tired`, 2nd | "(...It's cold. That's all. It's only ever been cold.)" | "(...It's shivering.)" or cut it | She reaches the answer before the children give it ("We were so cold"). Let her see something, not conclude it. "It isn't mean. It's cornered." is enough. |
| E2 | `lantern`, 1st | "(She lights the lantern. Nothing happens. Nothing ever did for him, either.)" | "(...Nothing. It never worked for him, either.)" | Everywhere else her brackets are her own thoughts, in her voice ("(I should find Grandma first.)"). This is a narrator, under her portrait. We can see her light it. |
| E3 | `lantern`, 2nd | "(So she hums.)" | cut | The hum starting says it. |
| E4 | `who`, Sunshine's 2nd | "They were my very best friends. I was told they'd moved away." | "They were my very best friends. Mama said they'd moved away." | "I was told" is stiff for her. In the letter she talks like a person. |
| E5 | `who`, last | "...They fell." | "...The well." | "They fell" tells the player the plot. "The well" is her putting it together, and Din's next line does the telling. |
| E6 | `glow` | "(It's almost there. It's waiting for something.)" | "(...Not yet?)" | The next line is "...What are you waiting for, Grandma?" Two "waiting"s in a row, and the first explains the scene. Keep the question, which pays off the letter. |
| E7 | `sorry`, K | "...That's okay." | Keep, or "...It was YOU?" | A real choice. If this is the first time the player learns who ate the tomatoes (the bible: "in the last hour"), her surprise is the laugh, and it answers `OPW.tomatoes`. If it was shown earlier in the caverns, "...That's okay." is right. |
| E8 | `town`, Gerald | "...Forty years I pruned that tree." | "...I pruned the last one by hand." | It isn't that tree: he pruned the old one. He also opens with "Forty years" at the funeral. "By hand" sets up the ladder. |

**Already works:** `beside` ("...Grandma." and nothing else). "...Din?" / "I'm here." "I pushed first." "You didn't let go. You came
with me." is the best line in the draft: it settles seventy years of "YOU let go!" without anyone saying what it settles. "We didn't
know it was you." Ruby's chair. Doc's "I don't have a better word. I looked for one." The children talk like children all the way
through; don't let anyone tidy them.

## js/53-chests.js: `FILMS`, `FILM_GIFTS`, `handFilms`, `scanScene`

| # | Where | Now | Suggested | Why |
|---|---|---|---|---|
| F1 | `FILMS`, "HAND, BOTH" (Lil) | "Findings: ring, ring, ring, ring, price tag, ring. IMPRESSION: Lil. She offered me a deal on one of them during the exposure." | "Findings: six rings. One still has its price tag. IMPRESSION: Lil. She offered me a deal on it during the exposure." | Cap'n's film ("fishhook, fishhook, fishhook, sand dollar") is the same joke, and Bella's is a third list. Keep the list for Cap'n. |
| F2 | `FILMS`, "HANDS, BOTH" (Ginger) | "...She played a scale on the plate. IMPRESSION: Ginger. I asked her to hold still. She asked what key." | "...She ran a scale on the plate. IMPRESSION: Ginger. I asked her to stop. She asked what key." | "I told her to hold still" should belong to Sunshine's January film alone, so it lands when the five are stacked. |
| F3 | `FILMS`, "CHEST. SUNSHINE. DECEMBER" | "The dark patch is larger. It has no edges. It isn't tissue. It isn't air. It isn't in any of my books. She brought me soup." | "The dark patch is larger. No edges. It isn't tissue and it isn't air. I've been through my books. She brought me soup." | Three "It isn't"s in a row is a drumbeat. The soup is the line; get there plainly. |
| F4 | `FILMS`, "BIRD, AP" (small) | "...I ran all the way to the front desk. IMPRESSION: Normal, for a bird. I have apologized to the front desk." | "...I ran to tell the front desk. IMPRESSION: Normal, for a bird. We do not have a front desk." | Optional. He works alone, and it's a better last beat. |
| F5 | `handFilms`, first time, 2nd line | "I haven't told anyone. It's only films. It's only... everybody I've ever looked after." | "I haven't told anyone. They're only films. ...Everybody in town's in there." | The "it's only X, it's only Y" turn. Same thought, said the way he'd say it. |
| F6 | `handFilms`, one of hers | "...One of these is hers. Put that down. No. Sorry. Give it to me. I'll hang it at the end." | "...That one's hers. I've been reading it from memory. Give it here. It goes at the end." | See big note 1: tells us how he "looks every night" at films that blew away. |
| F7 | `scanScene`, 1st | "That's all five of hers." | keep | |
| F8 | `scanScene`, 2nd | "I hung them up in order, once. I couldn't look at them again." | "Every night, I've looked. In order. One at a time." | Contradicts the bible and `OPW.again.Doc`. And it sets up the stack: he's only ever looked one at a time. |
| F9 | `scanScene`, Kaitlyn | "...What if you don't hang them in order? What if you put them all on at once?" | "...What if they all went up at once?" | Half the length. (Or see big note 2 for a version where nobody has the idea.) |
| F10 | `scanScene`, Kaitlyn | "Doc. She did hold still." | "Doc. She said she was." | She wasn't in the room. She's read his January report: "I told her to hold still. She said she was." His own words back to him. |
| F11 | `scanScene`, last | "...There was somebody else in the room." | "...It's motion. It has to be." | He mustn't solve it. The player keeps the shape; he keeps the excuse. |

**Already works:** nearly all of the reports. Doc's dry form ("Indication / Findings / IMPRESSION") carries the jokes without help. The
cat ("The cat is not sorry"), the tortoise, the snake, the raccoon in his coat, Gerald's knee, Bella's receipt (it pays off "Doc owes
me for three lamps"), the President's spine, Ruby's heels. "CHEST, SELF, 3 AM" is funny until the last word and then isn't. "HAND,
RIGHT... She wanted a copy for the fridge" is Sunshine before any of it, and the kindest thing in the file. Her five films are right
as they are apart from F3, and March's empty "IMPRESSION:" should never be filled in. Sister Colette's ("no image obtained... Will not
repeat") is a hint and no more. The gift lines are fine; "I have another one. I have several. I worry." and "I'd only listen to my own
with it" are both him.

---

## Bigger notes

1. **Which films does Doc look at every night? (contradiction.)** The bible and `OPW.again.Doc` say he looks at Sunshine's scans every
   night. `handFilms` says his whole library blew out of the window on the day of the funeral, and hers are among the lost films. Both
   can be true if he's been going over them from memory, which is sadder and more like him. F6 and F8 do that in two lines. Otherwise
   hers shouldn't be among the lost ones.
2. **Who thinks of stacking the films.** Kaitlyn has the idea from nowhere. The bible gives the finding to Doc's not letting go ("that's
   how we see the shape"). A version where nobody has the idea: there are no hooks left, so he hangs the fifth over the others "just
   for now". Replace his "One over the other? That isn't... nobody does that." with "I'm out of hooks. Here. Over the others, for now."
   and drop her question. Then "...It's a shape." as it is.
3. **The tour forgets the funeral was yesterday.** Everyone on it stood at the grave with her, but several meet her cold. Kaitlyn not
   knowing their names is right (they were all "???" to her). Them not knowing her isn't. T2 fixes the worst; Phil's "We don't open till
   six, friend" is fine only because he sees the dog first.
4. **Funeral lines said twice.** Phil (behaving), Chason (every Sunday, same order) and, in the ending, Gerald (forty years) each reuse
   their own goodbye. T4, T5, E8.
5. **"What is it, girl?" three times, the stairs joke twice** on Spring 2 (`OPW.up`, `DIZW.join`, `TOURW.start`). `OPW`'s are the
   user's, so the other two give way. D1, D2, T1.
6. **The ending should finish on the sunflowers.** The bible's last beat is the pruning joke, with the collar already on the branch "by
   then". In the code `ENDW.collar` plays after `ENDW.prune`, so the game ends on a bracketed aside. Move `collar` to before `town` (she
   looks up at the tree, sees it, then everyone arrives), or show the collar with no line at all. If the line stays, decide who hung
   it: "Somebody's polished it" only works if it wasn't her.
7. **Brackets under Kaitlyn's portrait.** In `OPW` they're her thoughts, first person. `ENDW.lantern` and `ENDW.collar` use them as
   third-person narration. Pick one use. E2 and E3 put the lantern back in her voice.
8. **Keep "play" out of the gap.** The bible: nobody says "play" between "play with me" and "wanna go play with them?". `ENDW` is clean.
   Worth a search when the caverns and the well are written. Ginger's film said "played a scale"; F2 takes it out anyway.
9. **"Hold still" and "motion" are a set-up.** January's "I told her to hold still. She said she was." and Bigfoot's "IMPRESSION: Motion
   blur" both prepare Doc's excuse in the scan scene. Bigfoot's is a good, quiet plant. Ginger's "hold still" was one too many (F2).
10. **The town scene is short of people.** Four speak. A first draft, so only a pointer: the bible has the whole town marvel, and one
    silent look from Sister Colette (no line) and a "Mornin', Count" would cost two beats. Not needed for the scene to work.
