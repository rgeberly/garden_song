# Items in a fight: balance (Dec 22, 2026)

For the user to approve. It's in the game now so it can be tried; every rule and number is in one place,
the block headed "ITEMS IN A FIGHT" in `js/26-items.js` (`FIGHT_SNACKS`, `FIGHT_BITES`, `fightOK`, `bitesLimited`).
Out of a fight nothing has changed.

## What was wrong

Everything that healed could be used in a fight, with no limit, and the strongest things were cheap:

- A **Honey Bun** (28c) healed the whole party 20%; **Herbal Tea** (24c) gave everyone 20% MP. A crop sells for 26-168c,
  so one harvest pays for a stack. Shops sell 99 at a time.
- The big plates healed everyone most of the way: Sampler 65% HP / 40% MP (1000c), Phil's Feast 70/50 (2500c),
  The White Whale 80/50 (3000c).
- Cooked dishes cost only crops and half an hour: Hearty Greens Stew 55% HP to everyone, and with three stars 85%;
  Crab Boil ★★★ 90% HP / 40% MP to everyone; Royal Honey Cake ★★★ a full revive plus 45/45 to everyone.
- Raw crops pile up by themselves (25 plots).

What a normal player holds (an estimate from prices and yields, not measured): by the middle of the game (Lv.15-25)
a few thousand coins spare and 10-40 of several crops, so 20+ buns, teas and muffins without noticing and a handful
of cooked dishes; late (Lv.35+) tens of thousands of coins, so as many Samplers and Feasts as wanted, and three-star
dishes from the garden for nothing. One turn of one friend then undid a boss's whole round, every round.

## The rules now

1. **Meals can't be eaten in a fight.** No cooked dish (any stars) and nothing off the Bistro's or the Tipsy Toad's
   menu, except the quick bites and drinks below. So nothing bought or cooked heals the whole party in a fight:
   that's Tiny One's and Kaitlyn's songs' job again. (Sunscreen, the sand fleas' rare find, still does: 20% and a brace.)
2. **Quick things still work**, one friend each: raw crops, forage, finds, and seven things from the menus
   (`FIGHT_SNACKS`): Blueberry Muffin, Soft Pretzel, Lavender Latte, Honey Mead, Protein Shake, Liquid Courage,
   Angel Food Cake (the one bought revive).
3. **Each friend can be fed three things a fight** (`FIGHT_BITES`) that give HP or MP. After that: "Kaitlyn is full."
   Supplies, cures, thrown things, a revive and Liquid Courage don't count.
4. Supplies are as they were.
5. Food that heals but can't be used in a fight says **"Not in fights."** after what it does, in the bag and the shops.

No healing numbers were changed, so every item's words are still true out of a fight.

## Before and after (in a fight)

| Thing | Heals | Before | Now |
|---|---|---|---|
| Honey Bun (28c) | everyone 20% HP | yes | no |
| Herbal Tea (24c) | everyone 20% MP | yes | no |
| Mug of Cider, Hot Toddy (200c) | everyone 20% HP + 10% MP / 25% MP | yes | no |
| Chicken Pot Pie, Pink Lemonade (300c) | everyone 40% HP / 40% MP | yes | no |
| Shrimp & Grits, Gumbo, Chowder, Wine | everyone 35-50% | yes | no |
| Sampler, Phil's Feast, The White Whale | everyone 65-80% HP, 40-50% MP | yes | no |
| Quiche, Omelette, Steak & Eggs, Tacos, Crab Cakes, Salmon, Toad-in-the-Hole | one friend 30-60% | yes | no |
| All 15 cooked dishes, ★ to ★★★ | up to everyone 90% HP, full revive | yes | no |
| Blueberry Muffin (18c), Soft Pretzel (18c) | one friend 35% HP | yes | yes, counts |
| Lavender Latte (22c), Honey Mead (38c) | one friend 35% / 45% MP | yes | yes, counts |
| Protein Shake (80c) | one friend 20% HP, fired up | yes | yes, counts |
| Liquid Courage (200c) | fired up | yes | yes |
| Angel Food Cake (500c) | revive, 40% HP | yes | yes |
| Raw crops (Radish 10% ... Avocado 55% HP + 55% MP) | one friend | yes | yes, counts |
| Forage and finds (15-40%) | one friend | yes | yes, counts |
| Sunscreen, cures, lids, thrown things | as before | yes | yes |

Most a fight's items can now give one friend: three Avocados. Most they can give everyone at once: Sunscreen's 20%.

## The list's order

It was crops first, then everything else. It now follows the bag: the Items page (bought things, crops, forage and
finds, each by kind, what it does and worth), then Battle Items; favourites first in each.

## For the user to decide

- Is three a friend a fight right? (`FIGHT_BITES`; 2 is stricter, 4-5 kinder for the long last fights.)
- Should raw crops heal less in a fight, or the Avocado be cut (55/55 is a lot for something that grows on a tree)?
- Should the Angel Food Cake count, or be limited (now: no limit, 500c each, a turn each)?
- A limit on how many of a thing the bag holds (say 9 of a snack) wasn't made: with the three-a-fight rule the size of
  the stack matters much less, and it would change what saves hold. Easy to add in the shops (`qtyMax`) if wanted.
- Any of the plates that should be a fight snack after all (one line: `FIGHT_SNACKS`).
- The Sapling chapter's boss fights were measured with the old rules; if Cancer or the HOA President now feel too
  hard with only Ivy along, their `few` numbers are the place to ease them.
