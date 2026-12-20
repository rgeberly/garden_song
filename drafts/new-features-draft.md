# New things to do: a draft

**Dec 20: chests, Doc's films and cooking by hand are in the game now** as first drafts (`js/53-chests.js`, `js/54-cooking.js`), a little smaller than
planned below: 35 chests in the places there are and 14 waiting for the dungeons, and 25 films, not 40. The boy in the last scans became two heads. Still only
ideas: the check-ups, Big Bro's Backyard, and sections 6 to 8.

Dec 19, 2026. Nothing here is in the game. Four of these can be tried on a page of their own:
http://localhost:8000/tools/tryouts.html (keyboard, taps or a controller).

## What you decided (Dec 19)

- **Yes:** treasure chests, Doc's X-ray films to collect, his check-ups (with small boosts that last), Big Bro's Backyard, and
  cooking by hand.
- **Some of** section 7 (people) and section 8 (smaller things): still to pick which.
- **Not yet:** the maps, the opening, the story and the loose ends on the to-do list (wide battle and fishing pictures, Panama)
  come first.
- **Still open:** the boy in Sunshine's last scans (part of settling the story), and who writes the film reports.

## My picks, in order

1. **Treasure chests, with Doc's lost X-ray films inside some of them.** One idea does three jobs: chests, a collectible, and a
   reason to visit Doc. It also carries the story. The most worth having.
2. **Doc's check-ups.** Small, funny, and you've already made all the art for it.
3. **Cooking by hand**, always optional. You've already recorded the sounds (chopping, the stove, stirring, boiling, burning).
4. **Big Bro's Backyard**, the kicking game. The most fun to play of the four, but the least needed.
5. **A crafting minigame: I'd leave it out.** Reasons below.

I searched for what players say about minigames and collectibles (the links are at the end; I went by the search summaries, not
every page in full). The same few things come up again and again, and I've tried to stick to them:

- **Optional, short, and never in the way of the story.** The loudest complaints are about minigames you have to play to get on.
- **Say what you'll win before you start.**
- **Don't put real power behind them**, or people who don't enjoy them feel punished. A little is fine.
- **A repeated minigame needs a "just do it" button.** Cooking games that make you play every time get called tedious fast.
- **A hidden chest has to be worth the detour**, and too many chests make every chest dull.

## 1. Treasure chests

**How many:** about 40 in all, two or three in each outdoor place, one in a few rooms. Each opens once and stays open. No
respawning.

**Where:** the maps are good for this, because she can walk behind buildings now. A chest can peek out from behind a roof or a
tree: enough to notice, not enough to be sure. One easy one in each place, one that takes looking, and in some a third that
takes a friend.

**What's in them:**

| | Share | What |
|---|---|---|
| Doc's films | about half | see below |
| Supplies | a quarter | better than what she can buy at that point |
| Gear found nowhere else | about six | one for each friend, and one for Kaitlyn |
| Coins | the rest | "120 coins and a Hot Toddy. Somebody's emergency stash." |

**Chests that need a friend.** She has to have them in the party and press A. This gives everyone something to do outside a fight:

- **Tituba** picks a lock. (She's a cat burglar. It's on her card.)
- **Ivy** slips through a gap in a wall and nudges the chest out.
- **Tiny One** flies up to one on a ledge and drops it.
- **Tex** leans on a boulder until it gives up.
- **Kaitlyn** plays a song for one that's asleep. (Why is a chest asleep? Nobody asks.)

**A chest that isn't a chest.** Once or twice, it's the raccoon, wearing it. A fight with better drops than usual.

**Seasons:** a chest on the frozen pond, one behind brambles until the Heartwood grows, one at low tide.

**Needed from you:** a chest, closed and open, in the characters' style (AutoSprite). I drew one in code for the try.

## 2. Doc's lost films

Dragon Quest's medal king, but he's a radiologist.

**The story:** the storm on the day of the funeral blew open the clinic window and took his whole library with it. Forty films,
all over the valley. He's too embarrassed to tell anyone but Kaitlyn. The clinic wall has forty empty hooks.

**Finding one** shows it on the light box with his report. They're little jokes to collect:

> CAT, AP. Indication: won't eat. Findings: there is a key in the stomach. IMPRESSION: 1. Key. 2. The cat is not sorry.

> FOOT, THREE VIEWS. Indication: "stepped on something." Findings: fishhook, fishhook, fishhook, sand dollar. IMPRESSION: Cap'n.

> CHEST. Indication: curiosity. Findings: the patient would not stop flexing. IMPRESSION: Chason. Please book a longer slot.

> CHEST. Indication: none given. Findings: no image obtained. Equipment normal. IMPRESSION: Sister Colette. Will not repeat.

**Bringing them back:** he hangs them up, lit, and you can look at any of them again. The wall filling in is half the reward.
His list of prizes is taped to the door from the start, so the next one is always in sight:

| Films | What he gives |
|---|---|
| 3 | Cure-All Tonics, three |
| 6 | a lead apron (clothes, anyone: +4 Defense, can't be Poisoned) |
| 10 | a free check-up for everyone (section 3) |
| 15 | the Light Box (chests show on the map of a place once you've been there a while) |
| 20 | the Reflex Hammer (Tex, +12 Strength, now and then Binds) |
| 26 | a deed to one of the cots in the clinic ("It's yours. I'll knock.") |
| 32 | the Stethoscope (accessory: shows a pest's HP and weakness from the first turn) |
| 40 | the scene below, and something of Sunshine's |

**Where it goes.** The last five are Sunshine's own scans. Each one's darker than the last. Doc hung them in order once and
couldn't look at them again. With all five up and the lights off, the dark part isn't just dark: it has a shape. A boy, standing
very still. That's the first time Kaitlyn sees who she's up against, and it points to the well in the Back Lane.

None of it can be missed, and only the last scene needs all forty. Scooter could sell a rumor about where one is.

## 3. Doc's check-ups

You've drawn X-rays of Kaitlyn and all four friends, and Doc reading each one. This uses all of it.

Once someone's joined, Doc will X-ray them for 300 coins. He reads the report out loud, very excited, and finds an "incidental
finding": pick one of two small things about them, for good. Come back another season to change it.

| | One | Or the other |
|---|---|---|
| Kaitlyn | Flautist's lungs: songs cost 1 less MP | Remarkable calves: kicks hit 6% harder |
| Ivy | Second venom gland: poison lasts a turn longer | Very long spine: dodges 5% more |
| Tiny One | Enormous syrinx: healing songs give 8% more | Hollow bones: always moves first in round one |
| Tituba | Whiskers like antennae: steals work 8% more | Lands on her feet: the first blow each fight does half |
| Tex | Dense shell: +5% Defense | Very old heart: +20 HP |

**Tituba's key.** Doc already says "There's a cat who swallowed a key. Very rare." It's her. The key opens one particular chest.

**X-raying pests** could come later: give Doc three of a pest's usual drop and its Bestiary page gets an X-ray, its rare drop
named, and the party hits it 5% harder. That would make the common drops worth keeping.

## 4. Big Bro's Backyard

Chason holds the pads behind the bistro, before opening and after closing. Kick high, body or low as the ring closes. He speeds
up, and after ten he starts switching at the last moment. Every tenth is a big one: hold it, and let go in the gold. Thirty
kicks, about 45 seconds. You can't fail it, only do better.

**Belts:** White, Yellow, Orange, Green, Blue, Black, by how clean it was. A new belt is kept for good, and each adds 2% to her
kicks and a pinch of crit. Once a day it gives EXP. After that it's just for fun.

**In the try:** it feels best when the press and the hit are the same instant, so her kick starts already extended. The
last-moment switch is the part that makes it more than the rhythm game again.

**Later, maybe:** the friends take turns (Ivy dodges, Tituba swats), or the HOA President's face goes on the pads at five hearts.

## 5. Cooking by hand

At her stove, each recipe gets two buttons. **Cook it** is what there is now. **Cook it myself** is three quick steps, about
fifteen seconds: chop on the beat, flip with the needle in the gold, hold to season up to a line.

- One star: what it always was. Two: a quarter more healing. Three: half again as much, and a loved gift for whoever likes that
  kind of food.
- It's never worse than the quick way, so there's no reason to dread it.
- A dish made with three stars once can be cooked that well forever with the quick button, for a little more time. That's the
  answer to it getting old.
- Different dishes mix the steps: soup is stir and season, tacos are chop and flip.

## 6. Crafting: what I'd do instead of a minigame

There are only thirteen things to craft, most made once. A minigame would be learned and then never used again. What Sister
Colette's crafting lacks is a reason to come back, so instead:

- **She does one thing a season that she won't explain**, from something odd you bring her. It's always good. It's never what you
  expected.
- **Re-setting a charm:** hand back an accessory and one rare drop, and move its bonus to a different stat.

## 7. People, now that the villagers are all here

- **Ginger and Gerald.** Their lines already lean toward each other. I'd tell it in four small scenes over a year: he asks her to
  teach him to read a drum part; Kaitlyn carries a note each way and isn't told what's in them; he plays at the Winter Recital
  with her on piano, and his first words on stage are her name, said right; and after that, a sign in the shop window with a new
  name on it, for anyone who gets the joke.
- **Scooter's busking.** With your songs, he'd play by the fountain 4 to 6 PM, louder as she walks up, the field music stepping
  aside. A tip jar (a coin fills a heart a little), and at four hearts she can sit in on flute.
- **Raisin Hell.** One night in the fall, everyone at the Toad. Lil and Ruby start the evening doing each other's hair, argue by
  nine, and make up by eleven. A dance floor using the rhythm game, a drinking contest nobody wins because Sister Colette is in
  it, and Bella finally let inside.

## 8. Smaller things I noticed

- **What now?** After the opening there's nothing to say where to go. A short list in the menu, three lines at most ("Gerald
  might know what's eating your tomatoes"), would help a new player, and it's easy to ignore.
- **The funeral and after.** Everyone still says their first hello as if they've never met her. Lil and Doc now say something
  else, as they spoke to her that day. The rest could each have a line of their own (they're in `OPW.again`, for you to write).
- **Birthdays.** One each, on the calendar. A gift that day counts double.
- **Fishing has no wall of fame.** The biggest of each fish could hang at the Chumgrinder.
- **The map.** A page showing the valley, the places she's been, and where each friend in town is likely to be now.
- **Letters.** A mailbox by the gate: thank-yous from requests, and now and then a page Sunshine wrote years ago. Cheap to
  make, and good at making a place feel lived in.

## What I need from you

1. Which of these to build, and in what order. (Mine: chests and films, check-ups, cooking, the backyard.)
2. Is the boy in Sunshine's scans too much, or right?
3. Should the extras give small permanent bonuses (belts, findings), or only looks, gifts and laughs?
4. The films: will you write some of the reports? You know this world better than I do, and Doc's voice is yours.

## Where that came from

- [Kotaku: Ode to the JRPG mini-game](https://kotaku.com/ode-to-the-jrpg-mini-game-476486950)
- [Push Square: Final Fantasy 7 and its minigame problem](https://pushsquare.com/news/2026/06/final-fantasy-7-revelation-will-address-rebirths-excessive-minigame-problem)
- [Digitec: When too many mini-games spoil the experience](https://www.digitec.ch/en/page/when-too-many-mini-games-spoil-the-gaming-experience-32987)
- [Designing for curiosity: treasure chests in open-world games (study)](https://eprints.whiterose.ac.uk/id/eprint/229069/1/manuscript_Designing_for_Curiosity.pdf)
- [No Rest for the Wicked players on hidden chests that aren't worth it](https://forum.norestforthewicked.com/t/hidden-chest-rewards-feel-underwhelming-and-undermine-exploration/16409)
- [Dragon Quest wiki: Mini medals](https://dragon-quest.org/wiki/Mini_medal)
- [Stardew Valley forum: the mechanics players like least](https://forums.stardewvalley.net/goto/post?id=3462)
