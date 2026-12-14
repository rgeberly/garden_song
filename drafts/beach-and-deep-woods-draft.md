# Draft: the Beach and the Deeper Woods

**Decided Dec 12:** the garden's beach patch is light turquoise (153,217,234); the pink patch on the town's
west edge leads to the church and clinic area; there's one shark, the Summer 4 superboss (about Lv.30), its fin
showing in the water; Bigfoot's weekly play is hide-and-seek, following his footprints; Cap'n loves the
Captain's Toenail (they're his).

These are proposals to react to. Nothing here is built yet. Strike out whatever you don't like, and tell me the names you'd rather use.

---

## The Beach (southeast of the garden)

### Where it fits
- **Getting there:** a new path out of the garden's southeast corner. It needs a new colour patch in `maps/transitions.png`, a new `ZONE_COLS` entry and a new `GARDEN_EXITS` entry. 
(Note from Rob: I added a green patch on the map/transitions.png for this)
- **Level band:** about **Lv.4 to 9**. That's a little gentler than the mountain at the top end, so the beach is a second early area rather than a late one. It also suits a place you can reach straight from home.
(Note from Rob: That sounds good for the most part, but I'd like a very dangerous shark enemy to also appear--if the player fights it at a low level, they'll certainly die, it should be tuned for level 30ish)
- **Music and backdrop:** its own beach theme (to come). Battle backdrops would be `backdrops/beach_<season>`, borrowing the garden's until they exist.
- **Map:** like the Deep Forest, it could start with **one painting used all year** and get seasonal versions later. It needs:
  - `maps/beach_<season>.png`
  - `_collision.png`
  - `_transitions.png`
  - `_front.png` (yours to paint, as always)
  - a **water/depth mask** for the swimming area (see Swimming below)

### Pests (6, plus an optional boss)
These are ideas in the game's spirit: animals that are a nuisance, not monsters. Each one's drops are common, then rare. A rare that's also gear goes through `DROP_GEAR`, like the others.

| Pest | Lv | What it does | Drops |
|---|---|---|---|
| **Ghost Crab** | 4 | Fast, comes in packs (`pack:[1,2]`), scuttles sideways. Pinch Pinch: two quick hits. | Sand Dollar / **Ghostly Claw** (Tituba weapon, +Agility) |
| **Heron** | 4 | A great blue heron (replaced the Laughing Gull, Dec 14). Tall and patient. "Spear": a sharp jab that ignores bracing. | Heron Plume / **Stillwater Charm** (accessory: more bites while fishing) |
| **Moon Jellyfish** | 5 | Floats (`fly`). Sting: poisons. Drifts out of reach: high dodge. | Jelly Blob / **Moon Jelly Charm** (accessory, poison immunity) |
| **Brown Pelican** | 6 | Big and slow. "Gulp": swallows one party member for a turn (they can't act), then spits them out. | Pelican Pouch / **Lost Sunglasses** (Kaitlyn accessory, blind immunity) |
| **Horseshoe Crab** | 7 | Very tanky shell (high defence), slow. "Shell Bash". | Molted Shell / **Ancient Carapace** (Tex gear, +Defence) |
| **Sand Flea Swarm** | 8 | Many tiny hits (`multi`), and "Bite Bite Bite" can blind. Weak to songs. | Captain's Toenail / **Sunscreen**? |
| *(boss)* **Cancer**, a giant blue crab | 10 | Lives under the dock. Shows up as a one-time fight on the dock initially (always level 10), but can also randomly spawn on summer nights (and can level up like other monsters). Two actions a round, claws that hold (`bound`). | Giant Claw / **Crab King's Crown** |

Two more ideas:
- **The Hermit Crab** (a garden pest now) could move to the beach and become beach-only. That would leave the garden for the true backyard pests. The same goes for the seagull, if you'd like the garden to feel more homey.
(Note from Rob: Make it so the hermit crab and seagull can appear in both the beach area and in the garden. I like the idea of having a few creatures that overlap habitats.)
- **Pests in the water:** the jellyfish could be the one pest that *can* bother you while swimming at the beach, unlike the pool. That's optional; say no if the water should stay a safe place.
(Note from Rob: Yes, I like the idea of the jellyfish being able to attack you in the water, but for simplicity let's have it still just show the normal beach battle screen and have Kaitlyn appear in whatever outfit she was wearing (instead of the bikini). I would also like for a giant shark to appear in the water on Summer 4th only, a superboss referencing Jaws. Maybe at some point late in the game, we can also have an item that forces it to spawn on other days.)


### Pickups (forage), a few spots a day like the mountain's
| Item | Season | Use |
|---|---|---|
| Scallop Shell, Conch Shell | all | Sell; gifts (Rosa? Lil?) |
| Sand Dollar | spring, summer | Sell; crafting at Lil's |
| Driftwood | all | Crafting; Lil loves it? |
| Sea Glass (green, blue, rare amber) | all | Sell, gifts; Lil collects it |
| Seaweed | spring, summer | A cooking ingredient (seaweed salad, a fish dish) |
| Beach Plum | summer, fall | Forage fruit: eat, cook, gift |
| Shark Tooth | rare | Sells well; a love for Cap'n? |
| Message in a Bottle | very rare | Could start little side stories later |

### Panama, the traveling merchant
- **When:** I'd suggest two days a week, for example Songday and Saturday, or a random day each week shown on the calendar with a little hat icon. Either way the calendar can show when he's in.
(Note from Rob: I like the idea of two random days, marked on the calendar. I'd like his icon to be a pineapple wearing a straw panama hat)
- **Where:** a cart with a beach umbrella stand near the boardwalk.
- **Sells:** the things nobody in town has, at a premium:
  - out-of-season seeds
  - an exotic bait (rare saltwater fish twice as likely)
  - a sun hat and a beach outfit for the wardrobe
  - a rare gear piece each visit
  - maybe a "mystery crate"
  - pina coladas
- **Buys:** beach finds at better prices than Lil.
- **Personality:** a straw panama hat, a colorful poncho, big dark sunglasses, a big smile, a dark mustache, a story about every item, and sales talk that's never quite believable. ("This pineapple? Oh chiquita, it's my last pineapple, si. Very cheap. Very good deal!") He'd have hearts and gifts like the others, but no festivals or requests, since he isn't a local.
- **Art:** like the other villagers, in Kaitlyn's style (walk and idle sheets, portrait, standing picture).

### Fishing from the dock, and splitting the fish
The beach would get its own fishing spot on the dock, with a sea backdrop for the fishing scene. Here's a proposed split based on where each fish lives in real life:

**Stream (the mountain pond) only, freshwater:** Minnow, Yellow Perch, Rainbow Trout, Largemouth Bass, Catfish, Golden Koi, Salmon (its fall run up the river).

**Beach (the dock) only, saltwater:** Flounder, Speckled Trout, Croaker, Crab, Octopus, Tarpon, Dolphin.

**Both:** Mullet and Shad. Both really do live in rivers and the sea.

**New saltwater fish to fill out the dock:**
| Fish | Notes |
|---|---|
| Red Drum | The classic Gulf catch; a love for Chason? |
| Sheepshead | Has human-looking teeth. Flavor text writes itself ("Smiles at you. You wish it wouldn't.") |
| Pompano | Pricey, a good request fish |
| Spanish Mackerel | A standard beach catch, medium value and difficulty |
| Tiger Shark | A rare big fight |
| Pufferfish | A joke catch that inflates when you reel it in |
| Stingray | A rare one that drags the line along the bottom |

One thing to keep in mind: **Tituba's story** needs a catfish (stream), and **Cap'n's loves** include dolphin, tarpon and catfish, so he'd need both spots. That's fine; it's flavour. The **Fishing Derby** festival would then need to say which water it's held at.

### Swimming at the beach
The pool code (`js/06-overworld.js`, `js/28-water.js`) is built around the garden's pool and its steps. The beach would reuse the look but change how she gets in:
- **Wading in gradually** from the sand, instead of steps. A **depth mask** painted for the beach (black dry sand through to white deep water) would set how high the water comes up her legs. The water-up-her-legs, reflection and wake drawing all carry over.
- **Changing:** at a beach cabana or changing hut, which works like the top of the pool steps.
- **The rest carries over:** HP and MP refill while soaking, the frogs' role could be taken by... a curious sea turtle?, and the bikini swim sheet works as it is.
- **Winter:** too cold for swimming ("Brr, maybe not today").

### What I could build once the art exists
- The place itself: ways in and out, pests roaming, the pests' data, drops and gear
- Pickups and Panama's shop and schedule
- The dock fishing spot and the fish split, plus the beach swimming
- New pest pictures in AutoSprite, with you checking each base picture before any animations

---

## The Deeper Woods (past the Deep Forest)

### Where it fits
- **Getting there:** a new patch at the far edge of the Deep Forest, like the dark-green one that leads in from the mountain.
- **Level band:** **Lv.15 to 18**.
- **Bigfoot** stops roaming the Deep Forest (`BIGFOOT_P`) and lives here instead.
- **Map:** painting, walls, front layer and ways in and out, like the forest's. A darker, older look: mossy giant trees, a creek, fog every morning, fireflies at night.
- **Music:** its own darker theme, or the forest's for now.

### Pests (4 new, plus Bigfoot)
| Pest | Lv | What it does | Drops |
|---|---|---|---|
| **Jaguar** | 15 | The panther's spotted, golden twin (Dec 14): out by day, by the creek. Strong; "Maul": one heavy bite that can stun. | Rosette Pelt / **Sun Rosette** (accessory, +Agility, more criticals) |
| **Panther** | 15 | A black (melanistic) jaguar, the jaguar's shadow twin: out at night. Very fast; "Pounce" from hiding (first strike). | Panther Whisker / **Shadow Claw (Tituba weapon)** |
| **Copperhead** | 15 | Venom; a rival for Ivy. | Shed Skin / **Copperhead Fang** (Ivy weapon) |
| **Snapping Turtle** | 16 | In the creek; huge defence, "Snap" can hold. | Turtle Scute / **Old Snapper's Shell** (Tex gear) |
| **Chuck Will's Widow** | 16 | Spooky night bird, its "Good Mourning" song can hit all party members with a chance to scare. | Night Jar (a jar of feathers, a play on "nightjar" bird) / **Chuck's Will** (An accessory that increases obtained EXP and coins, wearable only by Tiny One) |
| **Will-o'-the-Wisp** | 17 | At night only, floating light; makes you Confused, and fleeing is harder. | Wisp Light / **Lantern Charm** |
| **Bigfoot** (boss) | 18 here | See below. | Footprint Cast / Blurry Photo *(already exist)* |

### Bigfoot, as a set piece rather than a random meeting
- His **footprints** lead deeper each visit, and you might find hair on a branch or a half-eaten muscadine pile. That builds to his **den** at the far end of the map.
- **The fight** happens at the den: his intro lines, no running away, his outro lines (all of which exist already).
- **Afterwards** you could fight him again, say once a week, for his drops and a better chance at the Blurry Photo. Or he could become friendly and leave gifts. That's your call, and it could be a fun twist.
(Note from Rob: Maybe both? He can be friendly and give you a gift once a week, provided you "play" with him.)
---

## Questions for you
1. **Beach level band:** early (Lv.4 to 9, as above) or later?
2. **Panama:** set days or random days?
3. **Swimming:** should beach swimming be safe, or can jellyfish bother you in the water?
4. **The fish split:** OK as proposed? Do the new saltwater fish need art first, or should they wait?
5. **Bigfoot:** a one-time boss with rematches, or does he become friendly afterwards?
6. **Seagull and hermit crab:** do they move from the garden to the beach?

I think I answered all of these above, but just in case:
1) 4-9ish sounds good
2) Random days, marked on the calendar
3) Jellyfish can attack, and very rarely the shark can attack. Jellyfish spawns in the water are pretty sparse, and overall swimming feels safer than walking in unfriendly territory.
4) Sounds good as proposed (with my few edits as above). New fish will need to be created in the same style as before (first finding real pictures of fish, then using those as a reference in AutoSprite). For a gag, let's add a couple trash catches that can be found in both freshwater and saltwater: A can, a boot, and a "rare can"
