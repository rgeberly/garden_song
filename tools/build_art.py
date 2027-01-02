"""Turn the hand-made crop, soil, market stand and shop item pictures into
game-ready sprite sheets.

    python tools/build_art.py [source folder]      (needs: pip install numpy opencv-python)

The source folder (default: the kaitlyns-garden-song-art folder next to the game,
where the full-size originals live) holds
    crops/Sprout.png, crops/Baby <crop>.png, crops/Mature <crop>.png
    Soil.png, MarketStand.png
    shop items/<exact shop item name>.png
    creatures/<Name>-spritesheet.png     animation frames in a grid of 256px cells
    crops/<Name>-spritesheet.png         garden effects (the music note), same layout
    crops/harvest <Crop>.png             the picked crop, shown in the bag and at the stall
    shop items/<Tree> sapling.png        a fruit tree's sapling: sold instead of a seed, and
                                         what stands in the stone ring just after planting
    party/<Name>-ready-spritesheet.png   a party member's ready-for-their-turn loop, same layout
    party/<Name>-battle.png              their still battle stance (Kaitlyn's is pose.png)
    party/<Name>-attack-spritesheet.png  their attack, same layout
    party/<Name>-portrait.png            their face for menus and conversations
    party/<Name>/<Name> - ready - spritesheet.png   (and so on) the same, kept in a folder
    party/<Name>/<Name> - baby.png, <Name> (baby)-beg.png, <Name> - baby portrait.png
                                         a member who starts out as a baby (Tiny One)
    scenes/<name>.png                    full pictures shown in story scenes
    fishing/Spinning Rod.png, Spinning Reel.png   the fishing game's rod and reel (or Rod.png,
                                         Reel.png), each with a -spritesheet.png played as it winds
    logo.png  or  logo frame.png          the title screen's logo (white background):
                                          with the words, or a frame the game writes them on
Pictures can be PNG or JPEG (animation sheets must be PNG, for their transparency) and
may have a white background: white touching the edge of the picture is
removed (light grey shadows on it become see-through shadows). Each picture is
trimmed, shrunk to game size and packed into
    assets/sprites/crops.png        crops, soil and the stand
    assets/sprites/shop_items.webp  shop pictures (lossy colour, exact edges: under a quarter of a PNG's size)
    assets/sprites/creatures.png    creature and garden-effect animation frames
    assets/sprites/party.webp       party members' battle frames (drawn at 2x, like pose.png)
    assets/sprites/portrait_<name>.png   party portraits, as tall as Kaitlyn's portrait.png
    assets/scenes/<name>.jpg        story pictures, 1080 px wide
with their positions written to js/data/art.js.
"""
import cv2, numpy as np, os, re, sys, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glass, outline

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAPS_ONLY = '--maps' in sys.argv          # (python tools/build_art.py --maps: just the places: build_maps)
SCENES_ONLY = '--scenes' in sys.argv      # (python tools/build_art.py --scenes: just the battle backdrops and story/fishing scenes)
ENEMIES_ONLY = '--enemies' in sys.argv    # (--enemies: just the pests' pictures and animations, ENEMY_ART and ENEMY_ANIM)
PARTY_ONLY = '--party' in sys.argv        # (--party: just party.webp, the members' portraits and sleeping pictures; then build_red.py and build_style.py, for Kaitlyn's own frames)
CREATURES_ONLY = '--creatures' in sys.argv    # (--creatures: just creatures.png, CREATURE_ART and FX_ART)
ITEMS_ONLY = '--items' in sys.argv        # (--items: just crops.png and shop_items.webp, CROP_ART and SHOP_ART)
_args = [] if ENEMIES_ONLY else [x for x in sys.argv[1:] if not x.startswith('--')]          # (after --enemies: the pests' names)
SRC = _args[0] if _args else os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art')
OUT = os.path.join(ROOT, 'assets', 'sprites')

# On-screen size, in device px (3 per game px), of a full 1024px source picture.
# Pictures keep their sizes relative to each other within a group.
CANVAS_PX = {'sprout': 84, 'baby': 126, 'mature': 162, 'soil': 108, 'stand': 300,
             'baby tree': 150, 'mature tree': 228, 'damaged': 126, 'harvest': 120, 'sapling': 120}
# harvest pictures named in the plural: the crop's name in the game
HARVEST_ALIAS = {'blueberries': 'blueberry', 'muscadines': 'muscadine', 'strawberries': 'strawberry',
                 'tomatoes': 'tomato', 'beets': 'beet', 'carrots': 'carrot', 'radishes': 'radish'}
# planted, a sapling's roots are underground: the share of its picture's height kept, from the top
SAPLING_KEEP = {'avocado': 0.69, 'muscadine': 0.78, 'satsuma': 0.72}   # (the pixel-art saplings, Dec 15: down to where their roots spread)
# the fruit trees' seed pictures, made by mistake (they're sold as saplings): left out
SHOP_SKIP = {t + ' seed' for t in ('satsuma', 'muscadine', 'avocado')}
# fruit trees grow in the stone rings and stand taller than the bed crops
TREES = {'satsuma', 'muscadine', 'avocado'}
CROP_GROUPS = ('sprout', 'baby', 'mature', 'baby tree', 'mature tree', 'damaged')
SHOP_BOX = 240          # shop pictures are fitted into this square, in device px
# Pure white enclosed by the picture (between leaves, inside a handle) is also
# background, but only where the art itself has no big white parts: every crop,
# and these shop items. Smallest hole cleared, in source px.
CROP_HOLE = 40
# Yard decorations shown in the garden reuse their shop pictures, at this height
# (device px) on the map: {key in the game: shop item name}.
DECOR = {'fountain': ('frog fountain', 168), 'bath': ('bird bath', 162),
         'arch': ('flower arch', 300), 'lantern': ('stone lantern', 186)}
# Creatures that flutter around the garden: width of one frame in device px.
CREATURE_W = {'bluebird': 66, 'monarch': 48, 'music note': 39, 'earthworm': 48, 'bumblebee': 34, 'hummingbird': 46,
              'cardinal': 70, 'carolina wren': 50, 'kestrel': 86, 'dragonfly': 44, 'ladybug': 24, 'sea turtle': 92}
CREATURE_FLIP = {'carolina wren'}       # (drawn facing left: they all face right)
# creatures that stay on the ground instead of flying across the garden (garden effects)
GROUND_CREATURES = {'earthworm'}
CREATURE_CELL = 256
# the garden's frogs (creatures/new frog/Frog <move>-spritesheet.png, 256 px cells, one frog facing right, standing in the same
# place in every cell: FROG_FOOT, the middle of its feet): how many of each move's frames are kept (the rest are it sitting
# still again), and FROG_W, how wide its sitting body is in the sheet (3 px a garden px). Each frame is packed trimmed, with
# where its corner is from the foot: FX_ART['frog idle'|'frog hop'|'frog happy'] = [x, y, w, h, ox, oy]
FROG_KEEP = {'idle': 24, 'hop': 16, 'happy': 20}
FROG_FOOT, FROG_W = (128, 164), 66
LINE_PAD = 3            # room round a frame for its thin black line (outline.py)
# ...and these, where the background caught inside is off-white too (between legs, inside loops)
SHOP_SOFT_HOLES = {'music stand': 40, 'mossy wrap': 400}
# ...and these, white themselves on white: cut out by their outline instead (none since the
# pixel-art cut-out, which keeps white things whole; kept for a picture that needs it)
SHOP_CUTOUT = set()
# Shop pictures and harvested crops are AutoSprite pixel art with a dark outline, cut out
# with remove_white(pixel=True): the background flood can't slip through the outline's
# corners (into a spoon's shine), and background caught inside the picture is cleared when
# the outline rings it all round (find_pockets: a handle's gap, a hanger, a packet's hole,
# between leaves), down to POCKET_MIN source px. White lettering on a dark label and the
# shine in a black eye are ringed in dark too: these keep theirs (0) or only clear bigger
# ones (eyes and letters are under 800 px, the gaps beside them far more). Seed packets are
# photos covered in lettering: none unless listed here (their hanging holes).
POCKET_MIN = 30
SHOP_POCKET_MIN = {'twilight coat': 0, 'soccer ball': 0, 'judge card': 0, 'melon crate': 0, 'flute polish': 0, 'shell polish': 0, 'eye drops': 0, 'fang polish': 0, 'honey mead': 0,
                   'white undershirt': 0,   # (it's white all over, inside its outline: the user, Dec 20)
                   'bouncy ball': 0,        # (its eyes and teeth: the user, Dec 21)
                   'exotic bait': 0,        # (the box's white lettering: Dec 21)
                   'frog charm': 1000, 'coffee': 1000, 'live bait': 1000,
                   'squash seed': 1000, 'sunflower seed': 1000, 'muscadine seed': 1000}
# A soft glow round the outline, cleared up to the outline (glow_bg)
SHOP_GLOW = {'angel food cake', 'ghostly claw', 'collard greens seed'}   # (the claw's pale glow, the packet's pale rim: Dec 15)
# ...and studio photos: cut out with photo_cutout (pale ones on a pale backdrop need gentler
# settings, see photo_cutout). The pests' drops that were photos were redrawn as pixel art on
# Dec 2, 2026 and are cut out like the rest.
SHOP_PHOTOS = {'collard greens seed': (2.0, 6)}
# Shop pictures with a pale painted shadow under them (the game draws its own): below this
# share of the picture's height, pale greyish beige is cleared.
SHOP_FLOOR = {'music stand': 0.65}
# seed packets whose white body touches the white background: filled back in (fill_packet)
SHOP_PACKETS = {'squash seed', 'lemongrass seed'}
# white all over, inside an outline that the background's white seeps through: cut along the outline instead (closed_cut)
SHOP_CLOSED = {'white undershirt', 'moonwhisker choker', 'ghost pipes', 'magnolia blossom'}      # (the choker's thin white whiskers went with the background: Dec 22)
# ...and what's still background inside such an outline, cleared from points (the choker's ring, its clasp's loop)
SHOP_CLOSED_HOLES = {'moonwhisker choker': [(512, 395), (512, 315), (508, 310), (516, 320), (505, 316), (520, 314)]}
# pixel art whose own white is never the background's pure white: cleared exactly, wherever it is (pure_cut; Dec 30: the posy's bells had been bitten into)
SHOP_PURE = {'mourning lace': (240, 12), 'graveyard posy': (245, 30), 'sea glass chime': (243, 30), 'pecan pie': (243, 1e9), 'fiddlehead skillet': (243, 1500), 'seaweed salad': (243, 1e9)}      # (from how white; and how big a patch of it inside the outline is a gap, not a shine)
# thin white things with dark marks of their own at the edge: no fleck clean-up (defleck)
SHOP_CREAM = {'hollow stump', 'sailcloth poncho', 'turkey call', 'root-knit cardigan'}          # (their specks are creamier: defleck's wider range)
SHOP_PALE_EDGE = {'moonwhisker choker', 'panther whisker', 'heron plume', 'moonlit feather', 'edelweiss', 'spanish moss', 'sprout',
                  'ghostly locket', 'silver flute', 'hot toddy', 'pale root', 'stethoscope'}      # (their own thin silver and glass)
SHOP_HOLES = {'spanish moss': 5, 'red spider lily': 5, 'flower arch': 12,         # (the white between its slats and vines: the user, Dec 22; its white flowers aren't pure white)
              'harvest basket': 2000, 'coffee': 2000, 'watering can': 2000, 'seed apron': 2000, 'moonstone collar': 2000,
    'lavender latte': 2000, 'chamomile tea': 2000, 'soft pretzel': 2000, 'brass whistle': 2000,   # (handles, a pretzel's holes, a whistle's cord)
    'claw charm': 5000, 'reed whistle': 5000, 'bandit mask': 5000, 'fancy collar': 5000, 'lost ring': 5000,   # (cords, eye holes, rings)
    'trellis kit': 800, 'mountain bell': 2000, 'scale charm': 2000, 'wooden dentures': 5000,
    'herbal tea': 5000, 'hot toddy': 10000, 'mug of cider': 10000,   # (handles, past the white in the drink)
    'bamboo rod & reel': 5000,   # (between the rod and its line)
    'strawberry seed': 3000, 'tomato seed': 3000}   # (hanging holes in a red packet)
# Party members in battle, sized on their first ready frame, in sheet px (the game draws
# these at 2 device px each): Kaitlyn as tall as her pose.png battle stance (189 px),
# Ivy and Tex by their length.
PARTY_FIT = {'kaitlyn': ('h', 189), 'ivy': ('w', 70), 'tiny': ('h', 66), 'tituba': ('h', 84), 'tex': ('w', 150)}
# party members the game has (PARTY_INFO in js/04-state.js); others in party/ (future
# members) are left out of party.webp until they join the game
PARTY_IN_GAME = {'kaitlyn', 'ivy', 'tiny', 'tituba', 'tex'}
# a member's own names for their moves: what the game calls them (attack: their plain hit,
# spell: what plays for their skills)
PARTY_MOVE_NAMES = {'bite': 'attack', 'specialslash': 'spell', 'withdraw': 'spell'}
# loops with more frames than the game can show (a skill plays in 1.4 s): keep every Nth
PARTY_FRAME_STEP = {('tex', 'spell'): 2, ('tituba', 'spell'): 2, ('tex', 'fumble'): 2}
# loops only ever shown small (Tex stuck on the ice): stored at this share of their size,
# which the game is told (k) so it can draw them at the right size
PARTY_SMALL = {'fumble': 0.5}
# party folders named differently from the member's id in the game
PARTY_IDS = {'tiny one': 'tiny'}
# a baby's still picture and begging loop, by their height in sheet px (drawn smaller in the nest)
BABY_H = 90
HATCH_H = 90            # an egg hatching: the egg's height in sheet px
# Places with painted maps and their own walls: their size in the game (world px, as in
# js/17-places.js) and the walls' grid (world px per cell). The mountain's walls come from
# its painting unless maps/mountain_collision is there; MOUNTAIN_OPEN marks parts of the
# painting as open anyway (shares of its width and height: x, y, w, h).
# Enemies with white background caught between their legs: clear pure-white pockets
# whose middle is below this share of the picture's height, at least this big (px).
ENEMY_POCKETS = {'seagull': (0.58, 60), 'crow': (0.5, 200), 'goat': (0.0, 1500), 'boar': (0.5, 2000), 'bear': (0.5, 2000)}
# Enemy pictures with a transparency checkerboard painted in (no real transparency)
ENEMY_CHECKERED = set()
# Enemy pictures on flat white whose own white parts touch the background (Tricky Woo's paw):
# cleared only where they match the background exactly, so the fur stays
ENEMY_FLAT = {'woo', 'crayfish', 'glowmoth'}
# White background caught inside a picture, cleared from these points (the picture's own px):
# the white joined to each point (clear_holes). For gaps that are too like the picture's own
# white to find by rule (between a goat's horns and head, an octopus's tentacles).
ENEMY_HOLES = {'beetle': [(357, 638)], 'wasp': [(776, 608), (591, 1001)], 'crab': [(301, 486), (325, 485)],
               'goat': [(172, 433), (290, 451)], 'boar': [(796, 923)], 'hoa': [(857, 585)], 'heron': [(565, 760)],
               # (Dec 21: between the nightjar's legs, the cave cricket's legs, the copperhead's coils, the reef octopus's tentacles)
               'nightjar': [(509, 802)], 'cavecricket': [(630, 417), (759, 558), (684, 556), (492, 728)],
               'copperhead': [(403, 556), (568, 628), (481, 905)],
               'octopus': [(261, 659), (500, 726), (598, 804), (735, 791), (653, 816), (754, 816), (767, 816), (661, 830), (236, 831), (449, 856)]}
ENEMY_HOLES['deadgull'] = [(838, 216), (756, 323), (687, 387), (903, 188), (888, 199), (629, 502), (752, 724), (740, 763)]      # (the holes in its wings and tail)
# still pictures with nothing pure white of their own (or only bits smaller than this many px): every patch of pure white at
# least that big is background, wherever it is (white_gaps: between a bramble's stems, the coils of a jack-in-the-box, Dec 24)
ENEMY_GAPS = {'gnome': 24, 'brambleknot': 3, 'weevils': 60, 'molecricket': 16, 'mourner': 8, 'pumpkin': 8, 'cicada': 16, 'jackbox': 20, 'tindrummer': 400, 'deckhand': 12, 'mudpuppy': 24, 'scarecrow': 6}
SHOP_POINT_HOLES = {'sea glass chime': [(512, 165)], 'shiny button': [(443, 443), (592, 443), (592, 595), (443, 595)],   # (its four holes)
    # (the loops of their ties and bows, and between the top's strings: the user, Dec 20)
    'red bikini': [(434, 119), (585, 119), (511, 350), (230, 648), (793, 648), (260, 695), (763, 695), (291, 730), (732, 730)],
    'jaguar bikini': [(430, 75), (591, 75), (511, 349), (190, 633), (831, 633), (752, 725), (271, 727)],
    'heirloom melon seed': [(510, 127)],   # (its hanging hole, beside a white logo)
    'octopus': [(626, 664), (608, 765), (655, 622), (581, 708), (629, 753)],   # (the two slivers between its body and the tentacle under it)
    # (just the handle's gap: a hole size would also clear the lemon slices' and the cup's own white)
    'pink lemonade': [(777, 409)], 'double espresso': [(760, 518)],
    # (Dec 21: the toddy's handle, which a hole size left; white caught among two saplings' roots)
    'hot toddy': [(817, 507)], 'muscadine sapling': [(512, 879), (497, 864)], 'satsuma sapling': [(451, 735), (412, 753), (459, 838), (497, 868)]}
# Kaitlyn's expressions share one body: white slivers between her hair and her outline there
PORTRAIT_HOLES = {'kaitlyn': [(100, 798), (881, 764)]}
PORTRAIT_HOLES_OF = {'kaitlyn-overwhelmed': [(195, 574), (804, 538), (815, 560), (881, 724), (137, 772), (880, 771)],
                     'kaitlyn-happy-tears': [(860, 729), (141, 769)]}      # (and one expression's own)
# Animated enemies (AutoSprite sheets, 256 px cells): enemies/<name>/<name>-<kind>-spritesheet.png
# for these kinds (attack2: a second attack, played instead of the first half the time). Kept at their own size and enlarged in the game (hard-edged pixel art), all
# kinds at the scale that makes the battle stance's first frame the enemy's battle height. They
# face left like the still pictures; ENEMY_ANIM_FLIP lists sheets drawn facing right.
ENEMY_ANIM_KINDS = ('stance', 'walk', 'attack', 'attack2', 'dead', 'dive', 'fin', 'breach', 'split', 'two', 'two attack', 'cornered', 'calm', 'calm split', 'rocking', 'grow', 'settle', 'kneel', 'winged')      # (dead: the possum, playing it; dive, fin, breach: Chumgrinder going under and coming up, Dec 21; calm to settle the Onighee's; kneel the Fermata's Captain's; winged the cicada's, once it's shed)
# sheets that don't begin with the pest's stance: a frame of it is put in front to size and place them by, and left out of the game
ENEMY_ANIM_LEAD = {('shark', 'fin'), ('shark', 'breach'), ('onighee', 'two'), ('onighee', 'two attack'), ('onighee', 'calm split'), ('onighee', 'rocking'),
                   ('onighee6', 'grow'), ('onighee8', 'grow'), ('onighee8', 'calm split'), ('onighee8', 'settle')}      # (the Onighee's later forms, Dec 22: enemies/onighee six, onighee eight)
# one with a great many moves: kept a little smaller, most of its moves every other frame (played at half the rate: ENEMY_FPS_OF in
# 00-core.js), or its sheet would be too big for a phone to unpack
ENEMY_KEEP_OF, ENEMY_HALVED = {'onighee': 0.58}, {'onighee'}
# kinds kept as every other frame, by pest (the Onighee's six- and eight-limbed forms: their sheets would be too big for a phone)
ENEMY_HALVE_KINDS = {'onighee6': ('stance', 'grow'), 'onighee8': ('stance', 'attack2', 'cornered', 'grow', 'calm', 'calm split', 'settle')}
ENEMY_ANIM_KEEP = 0.7     # (build_enemies: how much of its height in a fight a pest made in 512 px cells keeps in its sheet)
ENEMY_ANIM_FLIP = {('hoa', 'walk'),       # (the HOA President's walk was made facing right)
                   ('snapper', 'attack'), ('nightjar', 'attack')}   # (their second tries, the user's picks, Dec 15)
# a flash drawn into a sheet, taken out (as the raccoon's slash was): the wisp's bursts of light (Dec 15)
ENEMY_ANIM_TRIM = {('willo', 'attack')}     # (trim_glow)
# the rooms: the town's shops and the bar, the church and the clinic, inside: maps/<room> (or a
# maps/<room>/ folder holding one picture), painted square since Dec 13, 2026 (a room seen from
# above with its walls cut away), with maps/<room>_collision and maps/<room>_transitions (the
# doorway out: the town's red, or the church square's pink); 600 world px square in the game
ROOMS = ('cafe', 'music', 'fishshop', 'bar', 'church', 'clinic', 'boutique')   # (the boutique: Miss Ruby's, on the beach, Dec 14)
ROOM_SIZE = (600, 600)
# outdoor places painted once for all year, in a folder of their own (maps/<folder>/): the church
# square off the town's west edge, and the beach southeast of the garden (painted 1344 x 756,
# made 700 world px tall so it fills the tallest view)
PLACE_FOLDERS = {'beach': 'beach', 'trail': 'dune trail', 'den': 'bigfoot den', 'swamp': 'swamp'}   # (the dune trail between the garden and the beach, Dec 14)
# Kaitlyn's house: maps/house interior (painted 864 x 1152 since Dec 13), in the game 512 wide;
# maps/house interior (fires) is the same room with its fires and candles lit (FIRE_LAYER)
HOUSE_SIZE = (512, 683)
# the garden (maps/garden/garden_<season>, painted 3072 square; Dec 17, 2026), a place like the others since
# then: its walls, ways in and out and props from tools/garden_map.py; its paintings kept full size, as WebP
GARDEN_SIZE = (864, 864)
GARDEN_PAINT = 3072
# the Deep Forest (maps/forest_<season>, painted 768 square): one painting for now, used all year
# (Dec 14: the Deep Forest repainted 1024 square and the Deeper Woods past it, 640 world px square so she's
# her size next to their trees (they were 1152, and she looked tiny); the dune trail painted 864 x 1152,
# 540 x 720 (she's about half again as tall as its bench); the graveyard up the church square's top path)
PLACE_SIZE = {'garden': GARDEN_SIZE, 'mountain': (1080, 1446), 'town': (720, 720), 'forest': (640, 640), 'square': (720, 720), 'beach': (1244, 700),
              'deepwoods': (640, 640), 'trail': (540, 720), 'graveyard': (720, 720),
              'backlane': (1244, 700), 'den': (720, 960), 'swamp': (1244, 700), 'cove': (1244, 700),       # (Dec 18: the Back Lane, Bigfoot's Den, the swamp, Bottlenose Cove)
              **{r: ROOM_SIZE for r in ROOMS}}
PLACE_GRID = 4
SEASON_NAMES = ('spring', 'summer', 'fall', 'winter')
# entry/exit maps (maps/<area>_transitions): the colour for each place a patch leads to
# (Paint's palette; the garden's maps/transitions uses the same red, gold and blue)
ZONE_DESTS = ('garden', 'town', 'mountain', 'house', 'cafe', 'music', 'fishshop', 'bar', 'forest',
              'beach', 'square', 'church', 'clinic', 'trail', 'deepwoods', 'graveyard', 'boutique', 'backlane', 'den', 'swamp', 'cove')   # (new ones go at the end)
ZONE_COLS = {'garden': (34, 177, 76), 'town': (237, 28, 36), 'mountain': (255, 201, 14), 'house': (0, 162, 232),
             'cafe': (255, 127, 39), 'music': (163, 73, 164), 'fishshop': (63, 72, 204), 'bar': (185, 122, 87),
             'forest': (0, 100, 40), 'beach': (153, 217, 234), 'square': (255, 174, 201), 'church': (200, 191, 231),
             'clinic': (181, 230, 29), 'trail': (239, 228, 176), 'deepwoods': (112, 146, 190), 'graveyard': (136, 0, 21),
             'boutique': (255, 242, 0), 'backlane': (64, 128, 128), 'den': (96, 64, 32), 'swamp': (90, 120, 40), 'cove': (128, 0, 255)}
# how near a patch's colour must be (summed over red, green and blue): the newer, paler colours
# exactly, as they're also found in the faded copies the older maps were painted over
ZONE_TOL = {'beach': 12, 'square': 12, 'church': 12, 'clinic': 12, 'trail': 12, 'deepwoods': 12, 'graveyard': 12, 'boutique': 12, 'backlane': 12, 'den': 12, 'swamp': 12, 'cove': 12}
# the areas with entry/exit maps, and their size in the game (world px; the house in painting px)
AREA_ZONE_SIZE = {'garden': GARDEN_SIZE, 'town': (720, 720), 'mountain': (1080, 1446), 'forest': (640, 640), 'house': HOUSE_SIZE,
                  'square': (720, 720), 'beach': (1244, 700), 'deepwoods': (640, 640), 'trail': (540, 720), 'graveyard': (720, 720),
                  'backlane': (1244, 700), 'den': (720, 960), 'swamp': (1244, 700), 'cove': (1244, 700), **{r: ROOM_SIZE for r in ROOMS}}
# the story's four dungeons (Dec 24): a line each in dungeon_places.py
import dungeon_places as DP
PLACE_SIZE.update({k: DP.size(k) for k in DP.KEYS}); AREA_ZONE_SIZE.update({k: DP.size(k) for k in DP.KEYS}); ZONE_DESTS += DP.KEYS; ZONE_COLS.update(DP.COLS); ZONE_TOL.update({k: 12 for k in DP.KEYS})
# Bayside Park (Dec 26), off the church square's west path: after the dungeons, as a place's number in the ways pictures is its place in ZONE_DESTS
# (so a dungeon place added now has to go after it here too, or every ways picture must be built again)
PLACE_SIZE['bayside'] = AREA_ZONE_SIZE['bayside'] = (1244, 700); ZONE_DESTS += ('bayside',); ZONE_COLS['bayside'] = (0, 200, 160); ZONE_TOL['bayside'] = 12
# (Gerald's house on Mount Smoky, Dec 31. A new place goes after it.)
PLACE_SIZE['cabin'] = AREA_ZONE_SIZE['cabin'] = (600, 600); ZONE_DESTS += ('cabin',); ZONE_COLS['cabin'] = (170, 90, 40); ZONE_TOL['cabin'] = 12
# (the old orchard past the clinic, Jan 1 2027: after the cabin. A new place goes after it.)
PLACE_SIZE['orchard'] = AREA_ZONE_SIZE['orchard'] = (864, 864); ZONE_DESTS += ('orchard',); ZONE_COLS['orchard'] = (120, 200, 60); ZONE_TOL['orchard'] = 12
# (the seven homes, Dec 31, homes_map.py: rooms gone into by a knock, js/146-homes.js, so no ways picture has a patch to one and they aren't in ZONE_DESTS)
HOME_KEYS = ('gingerhome', 'dochome', 'kenhome', 'kenup', 'lilhome', 'philhome', 'oldpaper', 'rubyroom', 'chasonup', 'capnup', 'philup', 'shack')
PLACE_SIZE.update({k: (600, 600) for k in HOME_KEYS}); AREA_ZONE_SIZE.update({k: (600, 600) for k in HOME_KEYS})
MOUNTAIN_OPEN = [(0.34, 0.90, 0.21, 0.10)]
# Enemies (enemies/<Name>.png|jpg): their key in the game and height in battle (device px).
# Pixel art smaller than that is enlarged with hard edges.
ENEMIES = {'dung beetle': ('beetle', 190), 'paper wasp': ('wasp', 220), 'garden rat': ('rat', 250),
           'saddleback': ('saddleback', 190), 'seagull': ('seagull', 230), 'hermit crab': ('crab', 240),
           'spiteful crow': ('crow', 260), 'shy ghost': ('ghost', 250), 'raccoon': ('raccoon', 230),
           'tricky woo': ('woo', 250), 'vengeful ghost': ('vghost', 300), 'hoa president': ('hoa', 360),
           'mountain goat': ('goat', 240), 'wild boar': ('boar', 230), 'black bear': ('bear', 320),
           # the Deep Forest's
           'timber wolf': ('wolf', 250), 'wild turkey': ('turkey', 240), 'toadstool sprite': ('toadstool', 180),
           'honey badger': ('badger', 180), 'great horned owl': ('owl', 250), 'bull moose': ('moose', 520), 'bigfoot': ('bigfoot', 380),
           # the beach's (Dec 15)
           'ghost crab': ('ghostcrab', 200), 'heron': ('heron', 340),
           # (Dec 16: the rest of the beach's, Cancer the giant blue crab and the Summer 4 shark)
           'moon jellyfish': ('jelly', 250), 'pelican': ('pelican', 290), 'horseshoe crab': ('horseshoe', 170),
           'sand fleas': ('fleas', 210), 'cancer': ('cancer', 330), 'great white': ('shark', 360),
           # the Deeper Woods' (Dec 15)
           'jaguar': ('jaguar', 250), 'panther': ('panther', 250), 'copperhead': ('copperhead', 210),
           'snapping turtle': ('snapper', 220), "chuck will's widow": ('nightjar', 210), 'wisp': ('willo', 260),
           # (Dec 20: made in AutoSprite, tools/autosprite_pests.py) Bottlenose Cove's
           'bingbong': ('bingbong', 135), 'green iguana': ('iguana', 220), 'frigatebird': ('frigate', 310), 'moray eel': ('moray', 290),
           'reef octopus': ('octopus', 260), 'palmetto bug': ('palmetto', 190),
           # Cypress Slough's, the Back Lane's possum, Bigfoot's Den's
           'alligator': ('gator', 140), 'cottonmouth': ('cottonmouth', 250), 'mosquito swarm': ('mosquito', 270), 'armadillo': ('armadillo', 170),
           'nutria': ('nutria', 190), 'possum': ('possum', 190), 'bat swarm': ('bats', 260), 'cave cricket': ('cavecricket', 240),
           # (Dec 21: the two bosses out there, js/65-wild-bosses.js)
           'florida man': ('florida', 400), 'kathmandu': ('kathmandu', 440), 'panama jr': ('panjr', 250),      # (Panama Jr.'s are tools/make_panama_jr.py's until he has his own)
           # (Dec 21: the last fight's; so far only the ending draws it: js/51-ending.js)
           'onighee': ('onighee', 380), 'onighee six': ('onighee6', 450), 'onighee eight': ('onighee8', 370),
           'root hand': ('roothand', 320), 'bramble hound': ('bramblehound', 260)}      # (the Onighee calls them: 72-onighee.js, Dec 22)
# the four dungeons' (Dec 24): the spooky graveyard's, the well's, the Fermata's, the catacombs', the roots', and the bosses' own
ENEMIES_DUNG = {'gnome': ('gnome', 210), 'mole': ('mole', 230), 'scarecrow': ('scarecrow', 380), 'pumpkin': ('pumpkin', 390), 'doll': ('doll', 560), 'doll left': ('dollleft', 500),
                'doll right': ('dollright', 500), 'captain': ('captain', 420),
                'mourner': ('mourner', 430), 'blind crayfish': ('crayfish', 240), 'mudpuppy': ('mudpuppy', 150), 'jack in the box': ('jackbox', 340),
                'bilge rat': ('bilgerat', 270), 'barnacle back': ('barnacle', 230), 'drowned deckhand': ('deckhand', 380), 'dead gull': ('deadgull', 260),
                'candle wisp': ('candle', 200), 'bookworm': ('bookworm', 260), 'loose cannon': ('cannon', 230), 'hardtack weevils': ('weevils', 170),
                'glow moth': ('glowmoth', 260), 'mole cricket': ('molecricket', 150), 'blight grub': ('grub', 190),
                'bramble knot': ('brambleknot', 230), 'pill bug': ('pillbug', 165), 'echo': ('echo', 300),
                'cicada': ('cicada', 210), 'tin drummer': ('tindrummer', 320), 'hornworm': ('hornworm', 190), 'clay children': ('claychild', 230)}
ENEMIES.update(ENEMIES_DUNG)
# their still pictures (only the Bestiary's list and a stand-in while a sheet loads) are kept at half size, or enemies.webp, always in memory, would double
ENEMY_SMALL = {k for k, h in ENEMIES_DUNG.values()}
SLEEP_W = 300          # a party member's sleeping picture, px wide
SLEEP_HOLE = 150       # (curled up, the white gaps between paws and tail are smaller)
PORTRAIT_H = 312        # Kaitlyn's portrait.png height, in px
STANCE_HOLE = 400       # white showing through a coil of a battle stance is background too
SCENE_W = 1080          # story pictures fill the 360-wide screen at 3 device px each


PIC_EXT = ('.png', '.jpg', '.jpeg')


def pics(folder):
    """Every picture (PNG or JPEG) in a folder of the art folder."""
    return sorted(f for f in glob.glob(os.path.join(SRC, folder, '*.*'))
                  if os.path.splitext(f)[1].lower() in PIC_EXT and '-spritesheet' not in f.lower())


def named_pics(folder):
    """(lower-case name, path) of each picture in a folder of the art folder: loose pictures
    by their file name, and for a subfolder holding exactly one picture (the favorite left
    after trying several versions), that picture under the subfolder's name."""
    found = {os.path.splitext(os.path.basename(f))[0].strip().lower(): f for f in pics(folder)}
    for d in sorted(glob.glob(os.path.join(glob.escape(os.path.join(SRC, folder)), '*', ''))):
        name = os.path.basename(os.path.dirname(d)).strip().lower()
        inside = pics(os.path.join(folder, os.path.basename(os.path.dirname(d))))
        if len(inside) == 1: found.setdefault(name, inside[0])
        elif inside: print('  skipped', folder + '/' + name, '-', len(inside), 'pictures (keep just one)')
    return sorted(found.items())


def find_pic(base):
    """base + .png/.jpg/.jpeg, whichever exists (or None)."""
    for e in PIC_EXT:
        if os.path.exists(base + e): return base + e
    return None


# Each area's map files are kept together in its own folder of maps/ (Dec 13, 2026: maps/garden/,
# maps/town/, maps/mountain/, maps/forest/, maps/house/, maps/beach/, maps/church square/ and each
# room's): its painting(s), walls, front layer(s), ways in and out and guides. MAP_SKIP: folders
# that aren't an area's (old versions).
MAP_SKIP = ('old', 'new folder')
MAP_EXTRA = ('collision', 'front', 'transitions', 'guide', 'zones', 'fires', 'draft', 'copy', 'props')   # (not a painting)


def map_dirs():
    """maps/ and each area folder in it"""
    root = os.path.join(SRC, 'maps')
    return [root] + [d.rstrip('\\/') for d in sorted(glob.glob(os.path.join(glob.escape(root), '*', '')))
                     if os.path.basename(d.rstrip('\\/')).lower() not in MAP_SKIP]


def map_pic(name):
    """maps/<name> (.png/.jpg), loose in maps/ or in whichever area folder holds it"""
    for d in map_dirs():
        f = find_pic(os.path.join(d, name))
        if f: return f
    return None


def map_paintings():
    """(folder name, painting) for each area folder of maps/ holding exactly one painting (the
    rest of its pictures being its walls, front layer, ways in and out and guides)"""
    out = []
    for d in map_dirs()[1:]:
        ps = [f for f in pics(os.path.relpath(d, SRC)) if not any(w in os.path.basename(f).lower() for w in MAP_EXTRA)]
        if len(ps) == 1: out.append((os.path.basename(d).strip().lower(), ps[0]))
    return sorted(out)


def load(path):
    a = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if a.ndim == 2: a = cv2.cvtColor(a, cv2.COLOR_GRAY2BGRA)
    if a.shape[2] == 3: a = cv2.cvtColor(a, cv2.COLOR_BGR2BGRA)
    return a


_disk = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


def find_pockets(c, bg, minpx=30, dark=150, share=0.8):
    """Background caught inside a pixel-art picture: light colourless patches ringed all
    round by its dark outline (a handle's gap, a hanger, a packet's hole, between leaves),
    unlike a white petal or a shine, which has the picture's own shading round it."""
    mx = c.max(axis=2); lo = c.min(axis=2); darkm = mx < dark
    light = ((lo > 225) & (mx - lo < 18) & ~bg).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(light, connectivity=4)
    out = np.zeros(bg.shape, bool)
    for i in range(1, n):
        if st[i, 4] < minpx: continue
        x, y, w, h = st[i, :4]; p = 9
        y0, y1, x0, x1 = max(0, y - p), y + h + p, max(0, x - p), x + w + p
        comp = (lab[y0:y1, x0:x1] == i).astype(np.uint8)
        ring = cv2.dilate(comp, _disk(7)).astype(bool) & ~cv2.dilate(comp, _disk(2)).astype(bool)
        if ring.any() and darkm[y0:y1, x0:x1][ring].mean() >= share:
            out[y0:y1, x0:x1] |= comp.astype(bool)
    return out


def glow_bg(a, dark=160, close=5):
    """Everything outside a picture's outline, a soft glow round it too: flooded from the
    edges over anything not dark, with the outline thickened by `close` px first so small
    breaks in it hold, then grown back up to it."""
    c = a[..., :3].astype(np.int16); darkm = c.max(axis=2) < dark
    wall = cv2.dilate(darkm.astype(np.uint8), _disk(close)).astype(bool)
    n, lab = cv2.connectedComponents((~wall).astype(np.uint8), connectivity=4)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge) & ~wall
    for _ in range(close + 2):
        bg = cv2.dilate(bg.astype(np.uint8), _disk(1)).astype(bool) & ~darkm
    return bg


def cut_logo(im):
    """the title logo off its white: what's white out from the edges, and the white caught between the vines, but not the
    shine on the gold letters (white ringed by gold) or on the sun's face"""
    c = im[:, :, :3]; lo = c.min(2).astype(np.int16); sat = c.max(2).astype(np.int16) - lo
    w = ((lo > 232) & (sat < 14)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(w, connectivity=4)
    h, wd = w.shape; hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV); gold = (hsv[:, :, 0] > 14) & (hsv[:, :, 0] < 34) & (hsv[:, :, 1] > 40) & (hsv[:, :, 2] > 190)
    bg = np.zeros((h, wd), bool); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    for k in range(1, n):
        m = lab == k
        if k in edge: bg |= m; continue
        if st[k, 4] < 12: continue
        ring = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & ~m
        if gold[ring].mean() < 0.4: bg |= m
    # the edge's own softness: how far from white each pixel by the background is
    near = cv2.dilate(bg.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    a = np.where(bg, 0, 255).astype(np.float32); soft = np.clip((255 - lo) / 110.0, 0, 1) * 255
    e = near & ~bg & ~gold; a[e] = np.minimum(a[e], np.maximum(soft[e], 0))
    k = np.clip(a / 255.0, 0.02, 1)[..., None]; col = np.where(e[..., None], np.clip((c - 255 * (1 - k)) / k, 0, 255), c)
    out = np.dstack([col, a]).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats((out[:, :, 3] > 60).astype(np.uint8))      # (specks of the white's grain)
    for q in range(1, n):
        if st[q, 4] < 14: out[lab == q] = 0
    ys, xs = np.nonzero(out[:, :, 3] > 20); return out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def remove_white(a, hole=0, soft_holes=False, pixel=False, pockets=0):
    """Clear the white background that touches the picture's edge (and enclosed
    pure-white holes of at least `hole` px, when asked). `pixel`: pixel art with an
    outline, flooded side to side only so it can't slip through the outline's corners;
    `pockets`: also clear background the outline rings all round, down to that many px."""
    if (a[..., 3] < 250).mean() > 0.02:          # already has real transparency
        return a
    c = a[..., :3].astype(np.float32)
    # how far from the background: white, or the picture's own off-white (a light grey or
    # cream along its edges is treated as its white)
    lo = c.min(axis=2)
    ref = float(np.median(np.concatenate([lo[0], lo[-1], lo[:, 0], lo[:, -1]])))
    dist = np.clip((ref if 190 < ref < 240 else 255) - lo, 0, 255)
    chroma = c.max(axis=2) - c.min(axis=2)
    # background-ish: near white, or a light colourless shadow
    soft = ((dist < 70) & (chroma < 16)).astype(np.uint8)
    n, lab = cv2.connectedComponents(soft, connectivity=4 if pixel else 8)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    if pockets: bg |= find_pockets(c, bg, pockets)
    if hole:
        # enclosed pockets: pure white, or (soft_holes) any light colourless white
        pocket = ((dist < 40) & (chroma < 20)) if soft_holes else (dist < 8)
        n, lab, st, _ = cv2.connectedComponentsWithStats((pocket & ~bg).astype(np.uint8), connectivity=8)
        for i in range(1, n):
            if st[i, 4] >= hole: bg |= lab == i
    alpha = np.ones(dist.shape, np.float32)
    # shadows on the white become a see-through dark tint, pure white goes away
    alpha[bg] = np.clip((dist[bg] - 10) / 110, 0, 1)
    out = c.copy()
    shadow = bg & (alpha > 0)
    out[shadow] = 40                               # shadow colour (dark, tinted by alpha)
    # soften the cut edge and take the white glow out of edge colours
    band = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) & (~bg)
    band = band.astype(bool)
    ea = np.clip((dist[band] - 6) / 50, 0.15, 1)
    alpha[band] = ea
    out[band] = np.clip((c[band] - (1 - ea)[:, None] * 255) / ea[:, None], 0, 255)
    res = np.dstack([out, alpha * 255]).astype(np.float32)
    # drop specks that are not part of the main picture
    solid = (alpha > 0.5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    if n > 2:
        big = st[1:, 4].max()
        for i in range(1, n):
            if st[i, 4] < big * 0.002: res[lab == i, 3] = 0
    return np.clip(res, 0, 255).astype(np.uint8)


def closed_cut(im, src, thr=215, d=2):
    """A white thing on white (the undershirt: the user, Dec 20): its outline, a little thickened so no gap lets the
    background through, is flooded round from the edges; what's left is the thing."""
    c = src[..., :3]; line = cv2.dilate((c.min(axis=2) < thr).astype(np.uint8), np.ones((2 * d + 1, 2 * d + 1), np.uint8))
    ff = (1 - line).astype(np.uint8); mask = np.zeros((ff.shape[0] + 2, ff.shape[1] + 2), np.uint8)
    cv2.floodFill(ff, mask, (0, 0), 2)
    bg = cv2.dilate((ff == 2).astype(np.uint8), np.ones((2 * d + 1, 2 * d + 1), np.uint8)).astype(bool) & (c.min(axis=2) >= thr)
    out = im.copy(); out[..., :3] = c; out[..., 3] = np.where(bg, 0, 255).astype(np.uint8)
    return out


def pure_cut(src, thr, least):
    """a picture whose background is pure white and nothing of its own is: cleared exactly (SHOP_PURE)"""
    bg = src[..., :3].min(axis=2) >= thr; n, lab, st, _ = cv2.connectedComponentsWithStats(bg.astype(np.uint8), connectivity=4)
    bg = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least or st[i, 0] == 0 or st[i, 1] == 0 or st[i, 0] + st[i, 2] == bg.shape[1] or st[i, 1] + st[i, 3] == bg.shape[0]]); out = src.copy(); out[..., 3] = np.where(bg, 0, 255).astype(np.uint8)
    return out


def defleck(im, src, wide=9, tint=42):
    """the half-white pixels left just outside a dark outline (the user, Dec 30: white bits, seen on a dark ground): pale and colourless, in a
    strip no wider than `wide`, the cut on one side and the outline on the other. Each is as much of the outline as it's dark, and black"""
    c = src[..., :3].astype(np.float32); lo, hi = c.min(axis=2), c.max(axis=2); a = im[..., 3]
    k = np.ones((wide, wide), np.uint8); out = a < 40; dark = (hi < 75) & (a > 200)
    pale = (lo > 95) & (hi - lo < tint) & (a > 40)
    near = lambda m, r: cv2.dilate(m.astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)) > 0
    f = pale & ~(cv2.dilate(cv2.erode(pale.astype(np.uint8), k), k) > 0)           # (not a white thing of its own)
    n, lab = cv2.connectedComponents(f.astype(np.uint8), connectivity=4); keep = np.zeros(n, bool)
    size = np.bincount(lab.ravel(), minlength=n).astype(float); by = lambda m: np.bincount(lab[m & f], minlength=n) / np.maximum(size, 1)
    keep = (by(near(out, 2)) > .12) & (by(near(dark, 2)) > .12) & (by(near(out, wide)) > .8); keep[0] = False; f = keep[lab]
    if not f.any(): return im
    r = im.copy(); r[f, :3] = 18; r[f, 3] = np.clip((255 - lo[f]) / 235. * 255, 0, 255) * (lo[f] < 215); return r


def fill_packet(im, src, least=0.01):
    """A seed packet whose white body reaches the background's white: the cut-out leaves
    the body see-through. Its outline is its solid part's convex hull, and what was cleared
    inside that is put back, where it's one stretch of at least `least` of the picture (the
    body), not small gaps like a hang hole or the teeth of a crimped edge."""
    solid = (im[..., 3] > 128).astype(np.uint8)
    pts = cv2.findNonZero(solid)
    hull = np.zeros(solid.shape, np.uint8)
    cv2.fillConvexPoly(hull, cv2.convexHull(pts), 1)
    cleared = ((hull > 0) & (im[..., 3] < 250)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cleared, connectivity=4)
    back = np.zeros(solid.shape, bool)
    for i in range(1, n):
        if st[i, 4] >= least * solid.size: back |= lab == i
    back = cv2.dilate(back.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & (hull > 0)
    out = im.copy()
    out[back, :3] = src[back, :3]
    out[back, 3] = 255
    return out


def remove_edge_colour(a, tol=14, flat=False):
    """Clear a plain background of any colour (black, grey...) that touches the edge:
    pixels within tol of the edge's typical colour, connected to the edge. White
    backgrounds go through remove_white, which keeps soft shadows."""
    if (a[..., 3] < 250).mean() > 0.02:
        return a
    c = a[..., :3].astype(np.float32)
    edge = np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]])
    bgc = np.median(edge, axis=0)
    if bgc.min() > 225 and not flat:
        return remove_white(a)
    near = (np.abs(c - bgc).max(axis=2) < tol).astype(np.uint8)
    n, lab = cv2.connectedComponents(near, connectivity=4)
    ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, ids[ids > 0])
    out = a.copy(); out[..., 3] = np.where(bg, 0, 255).astype(np.uint8)
    # a 1px soft edge
    soft = cv2.erode((~bg).astype(np.uint8), np.ones((3, 3), np.uint8))
    out[..., 3] = np.where((~bg) & (soft == 0), 160, out[..., 3])
    solid = (out[..., 3] > 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    if n > 2:
        big = st[1:, 4].max()
        for i in range(1, n):
            if st[i, 4] < big * 0.002: out[lab == i, 3] = 0
    return out


def remove_checker(a):
    """Clear a transparency checkerboard painted into a picture: colourless pixels at the
    checks' two levels, joined to the edge, plus enclosed pockets of the pattern (between
    legs and arms). Recognised by being flat at those two levels, unlike grey fur."""
    c = a[..., :3].astype(np.float32); grey = c.mean(axis=2); chroma = c.max(axis=2) - c.min(axis=2)
    edge = np.concatenate([grey[:6].ravel(), grey[-6:].ravel(), grey[:, :6].ravel(), grey[:, -6:].ravel()])
    lo, hi = np.percentile(edge, 8), np.percentile(edge, 92)
    near = (chroma < 16) & (grey > lo - 14) & (grey < hi + 14)
    n, lab, st, _ = cv2.connectedComponentsWithStats(near.astype(np.uint8), connectivity=4)
    ids = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, ids[ids > 0])
    atlo, athi = np.abs(grey - lo) < 9, np.abs(grey - hi) < 9
    for i in range(1, n):
        if i in ids or st[i, 4] < 120: continue
        m = lab == i
        if (atlo[m] | athi[m]).mean() > 0.85 and atlo[m].mean() > 0.2 and athi[m].mean() > 0.2: bg |= m
    # JPEG smudges around the outline belong to the background too
    grown = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    bg |= grown & (chroma < 30) & (grey > lo - 30)
    out = a.copy(); out[..., 3] = np.where(bg, 0, 255).astype(np.uint8)
    keep = (~bg).astype(np.uint8)
    out[..., 3] = np.where((keep == 1) & (cv2.erode(keep, np.ones((3, 3), np.uint8)) == 0), 170, out[..., 3])
    solid = (out[..., 3] > 0).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid, connectivity=8)
    if n > 2:
        big = st[1:, 4].max()
        for i in range(1, n):
            if st[i, 4] < big * 0.01: out[lab == i, 3] = 0
    return out


SHOP_POINT_MOST = {'red bikini': 0.1, 'jaguar bikini': 0.1}      # (a gap that big is still background: between a bikini top's strings)
def clear_holes(im, src, points, tol=40, chroma=30, most=0.05):
    """Clear the white (within tol of pure white, nearly colourless, in the source picture)
    joined to each point, with a 1px soft rim: background caught inside a picture."""
    c = src[..., :3].astype(np.float32)
    light = (((255 - c.min(axis=2)) <= tol) & ((c.max(axis=2) - c.min(axis=2)) <= chroma) & (im[..., 3] > 0)).astype(np.uint8)
    n, lab = cv2.connectedComponents(light, connectivity=4)
    hole = np.zeros(light.shape, bool)
    for x, y in points:
        if 0 <= y < lab.shape[0] and 0 <= x < lab.shape[1] and lab[y, x] > 0:
            m = lab == lab[y, x]
            if m.sum() < most * m.size: hole |= m           # (never a big part of the picture)
    out = im.copy(); out[hole, 3] = 0
    rim = cv2.dilate(hole.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~hole
    out[rim, 3] = np.minimum(out[rim, 3], 150)
    return out


def white_gaps(im, src, least):
    c = src[..., :3]; n, lab, st, _ = cv2.connectedComponentsWithStats(((c.min(axis=2) >= 249) & (im[..., 3] > 0)).astype(np.uint8), connectivity=4)
    pts = []
    for i in range(1, n):
        if st[i, 4] >= least: yy, xx = np.where(lab == i); pts.append((int(xx[0]), int(yy[0])))
    return clear_holes(im, src, pts) if pts else im


# White specks left round a pest's still picture (Dec 21): bits of the background a pixel or two big, caught in the crooks of its
# outline, which the flood from the edges (4-connected) doesn't reach. Any patch of the background's own colour up to ENEMY_SPECK px
# that lies against the cleared background is cleared too; ENEMY_SPECKS: pests with such bits further in (between Bigfoot's
# fingers, in Kathmandu's fur): (how far in, in the picture's px, and how big a patch)
ENEMY_SPECK = (2.5, 60)
ENEMY_SPECKS = {'bigfoot': (9, 40), 'kathmandu': (9, 40)}
def clear_specks(im, src, near=2.5, most=60, tol=14):
    c = src[..., :3].astype(np.float32); bgc = np.median(np.concatenate([c[0], c[-1], c[:, 0], c[:, -1]]), axis=0)
    m = ((np.abs(c - bgc).max(axis=2) < tol) & (im[..., 3] > 0)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=4)
    if n < 2: return im
    d = cv2.distanceTransform((im[..., 3] > 0).astype(np.uint8), cv2.DIST_L2, 3)
    lo = np.full(n, 1e9, np.float32); np.minimum.at(lo, lab.ravel(), d.ravel())
    sel = (st[:, 4] <= most) & (lo <= near); sel[0] = False
    out = im.copy(); out[sel[lab], 3] = 0
    return out


def keep_undershirt(im, a):
    """Kaitlyn's white undershirt reaches the bottom edge, so a cut-out of a white or
    checkered background takes it too: put back the white joined, through white only, to
    the middle of the bottom edge."""
    im = im.copy()
    c = a[..., :3].astype(np.float32); grey = c.mean(axis=2); chroma = c.max(axis=2) - c.min(axis=2)
    H, W = grey.shape
    white = ((grey > 215) & (chroma < 25)).astype(np.uint8)
    bx = [x for x in range(int(W * 0.4), int(W * 0.6)) if white[H - 1, x]]
    if bx:
        n, lab = cv2.connectedComponents(white, connectivity=4)
        keep = lab == lab[H - 1, bx[len(bx) // 2]]
        if keep.sum() < 0.15 * H * W:
            # and its rim, out to the drawn line around it
            rim = cv2.dilate(keep.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & (im[..., 3] < 255) & (chroma < 45)
            m = keep | rim
            im[m, :3] = a[m, :3]; im[m, 3] = 255          # (its own colours: the cut may have tinted them)
    return im


def clear_low_pockets(a, below, least):
    """Clear pure-white pockets of background caught inside a picture (between legs)
    whose middle is below this share of its height and at least `least` px big, for
    pictures whose subject has white parts of its own higher up."""
    c = a[..., :3].astype(np.float32)
    white = (a[..., 3] > 200) & ((255 - c.min(axis=2)) < 14) & ((c.max(axis=2) - c.min(axis=2)) < 10)
    n, lab, st, cen = cv2.connectedComponentsWithStats(white.astype(np.uint8), connectivity=8)
    out = a.copy()
    for i in range(1, n):
        if st[i, 4] >= least and cen[i][1] > below * a.shape[0]: out[lab == i, 3] = 0
    return out


def clear_floor(a):
    """Clear a pale shadow painted on the ground under a foot (in some of Tex's ready frames): flat, pale and
    greyish, wider than a claw, at the very bottom of the picture; and specks beside it."""
    on = a[..., 3] > 0; ys = np.nonzero((a[..., 3] > 40).any(1))[0]
    if not len(ys): return a
    low = np.zeros(on.shape, bool); low[ys[-1] - int((ys[-1] - ys[0]) * 0.14):] = True
    hsv = cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2HSV); pale = on & low & (hsv[..., 2] >= 125) & (hsv[..., 1] < 78)
    n, lab, st, _ = cv2.connectedComponentsWithStats(pale.astype(np.uint8), connectivity=8)
    wide = [i for i in range(1, n) if st[i, 2] >= 12]
    if not wide: return a
    gone = np.isin(lab, wide); out = a.copy()
    edge = (cv2.dilate(gone.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (a[..., 3] < 200)
    out[gone | edge, 3] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((out[..., 3] > 0).astype(np.uint8), connectivity=8)
    out[np.isin(lab, [i for i in range(1, n) if st[i, 4] < 14]), 3] = 0
    return out


def cutout(a):
    """Cut a picture's subject out of a plain background by its outline (GrabCut), for
    pictures where the subject itself is partly white and remove_white would eat it."""
    bgr = np.ascontiguousarray(a[..., :3]); h, w = bgr.shape[:2]
    mask = np.zeros((h, w), np.uint8); bgd = np.zeros((1, 65), np.float64); fgd = np.zeros((1, 65), np.float64)
    cv2.grabCut(bgr, mask, (int(w * 0.04), int(h * 0.04), int(w * 0.92), int(h * 0.92)), bgd, fgd, 6, cv2.GC_INIT_WITH_RECT)
    fg = np.isin(mask, [1, 3]).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(fg)
    if n > 1: fg = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)     # just the biggest piece
    out = a.copy(); out[..., 3] = cv2.GaussianBlur(fg * 255, (3, 3), 0)
    return out


def photo_cutout(a, grad=7.0, tint=26):
    """Cut a studio photo's subject out by its outline, then peel off the soft shadow and
    leftover backdrop around it: smooth, colourless areas joined to the cut's rim. Pale
    subjects need a lower grad and tint or the peel eats into them."""
    fg = (cutout(a)[..., 3] > 128).astype(np.uint8)
    bl = cv2.GaussianBlur(np.ascontiguousarray(a[..., :3]).astype(np.float32), (0, 0), 1.6)
    grey = bl.mean(axis=2); chroma = bl.max(axis=2) - bl.min(axis=2)
    slope = np.hypot(cv2.Sobel(grey, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(grey, cv2.CV_32F, 0, 1, ksize=3)) / 4
    smooth = ((slope < grad) & (chroma < tint) & (fg == 1)).astype(np.uint8)
    n, lab = cv2.connectedComponents(smooth, connectivity=4)
    rim = cv2.dilate(1 - fg, np.ones((3, 3), np.uint8)) & fg
    ids = np.unique(lab[(rim == 1) & (smooth == 1)])
    keep = cv2.morphologyEx(((fg == 1) & ~np.isin(lab, ids[ids > 0])).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(keep, connectivity=8)
    if n > 1:
        keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= st[1:, 4].max() * 0.04]).astype(np.uint8)
    # fill pinholes the peel left inside
    h, w = keep.shape
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - keep, connectivity=4)
    for i in range(1, n):
        x, y, bw, bh, area = st[i]
        if area < keep.sum() * 0.02 and x > 0 and y > 0 and x + bw < w and y + bh < h: keep[lab == i] = 1
    out = a.copy(); out[..., 3] = cv2.GaussianBlur(keep * 255, (3, 3), 0)
    return out


def trim(a, pad=2):
    ys, xs = np.nonzero(a[..., 3] > 8)
    y0, y1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + 1 + pad)
    x0, x1 = max(0, xs.min() - pad), min(a.shape[1], xs.max() + 1 + pad)
    return a[y0:y1, x0:x1]


def shrink(a, s):
    f = a.astype(np.float32); al = f[..., 3:4] / 255; f[..., :3] *= al
    w, h = max(1, round(a.shape[1] * s)), max(1, round(a.shape[0] * s))
    g = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA)
    al = g[..., 3:4] / 255
    g[..., :3] = np.where(al > 1e-3, g[..., :3] / np.maximum(al, 1e-3), 0)
    return np.clip(g + 0.5, 0, 255).astype(np.uint8)


def foot(a):
    """Where it stands: middle of the lowest solid rows, and the bottom row."""
    m = a[..., 3] > 128
    ys = np.nonzero(m.any(1))[0]; bot = ys.max()
    xs = np.nonzero(m[max(0, bot - max(2, a.shape[0] // 16)):bot + 1].any(0))[0]
    return int(round((xs.min() + xs.max()) / 2)), int(bot)


def grid_frames(path, C=CREATURE_CELL, offset=False):
    """Every non-empty CxC grid cell of an animation sheet, in reading order, all cut
    to one shared box so the animation doesn't wobble (offset: also where that box starts
    in the cell, x and y)."""
    a = load(path)
    cells = [a[r*C:(r+1)*C, c*C:(c+1)*C] for r in range(a.shape[0] // C) for c in range(a.shape[1] // C)]
    n = [int((x[..., 3] > 20).sum()) for x in cells]
    cells = [x for x, k in zip(cells, n) if k > max(n) * 0.05]   # skip empty cells and stray specks
    m = np.zeros((C, C), bool)
    for x in cells: m |= x[..., 3] > 20
    ys, xs = np.nonzero(m)
    out = [x[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for x in cells]
    return (out, int(xs.min()), int(ys.min())) if offset else out


def bbox(a):
    ys, xs = np.nonzero(a[..., 3] > 20)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def pack(items, width=1024):
    """Shelf-pack (name, image) pairs; returns the sheet and {name: [x,y,w,h]}."""
    items = sorted(items, key=lambda it: -it[1].shape[0])
    x = y = shelf = 0; pos = {}
    for name, im in items:
        h, w = im.shape[:2]
        if x + w > width: x, y, shelf = 0, y + shelf + 2, 0
        pos[name] = [x, y, w, h]; x += w + 2; shelf = max(shelf, h)
    sheet = np.zeros((y + shelf, width, 4), np.uint8)
    for name, im in items:
        x, y, w, h = pos[name]; sheet[y:y + h, x:x + w] = im
    return sheet, pos


def party_files():
    """Each party member's pictures: {id: {kind: path}}, kind being ready, battle, attack,
    spell, victory, portrait, baby, babybeg or babyportrait. Loose in party/ as
    <Name>-<kind>[-spritesheet].png, or in a folder party/<Name>/ as
    "<Name> - <kind> - spritesheet.png", "<Name> (baby)-beg.png" and the like."""
    out = {}
    def kind_of(stem, name):
        k = stem.lower()
        if k.startswith(name): k = k[len(name):]
        k = k.replace('spritesheet', '')
        return ''.join(ch for ch in k if ch.isalnum())
    files = [(f, None) for f in glob.glob(os.path.join(SRC, 'party', '*.*'))]
    for d in glob.glob(os.path.join(glob.escape(os.path.join(SRC, 'party')), '*', '')):
        folder = os.path.basename(os.path.dirname(d)).strip().lower()
        files += [(f, folder) for f in glob.glob(os.path.join(glob.escape(d), '*.*'))]
    for f, folder in files:
        if os.path.splitext(f)[1].lower() not in PIC_EXT: continue
        stem = os.path.splitext(os.path.basename(f))[0].strip()
        name = folder or stem.split('-')[0].strip().lower()
        # in a member's folder, pictures may be named after the folder or after any other name
        # of the same member ("party/Tiny One/Tiny-ready-spritesheet.png"); a picture named after
        # neither is its own kind
        mid = PARTY_IDS.get(name, name)
        names = sorted({n for n, i in PARTY_IDS.items() if i == mid} | {mid, name}, key=len, reverse=True)
        own = next((n for n in names if stem.lower().startswith(n)), None)
        kind = kind_of(stem, name) if not folder else kind_of(stem, own) if own else kind_of(stem, '')
        out.setdefault(PARTY_IDS.get(name, name), {})[kind] = f
    return out


def rod_ends(a):
    """A rod picture's handle end and tip (x, y): the middle of its lowest and highest rows."""
    m = a[..., 3] > 8; ys = np.nonzero(m.any(1))[0]; n = max(2, len(ys) // 100)
    top = np.nonzero(m[ys[0]:ys[0] + n].any(0))[0]; bot = np.nonzero(m[ys[-1] - n:ys[-1] + 1].any(0))[0]
    return [round(float(bot.mean()), 1), int(ys[-1]), round(float(top.mean()), 1), int(ys[0])]


def solid_inside(a, t=30):
    """Pale parts a background remover left half see-through (light metal on white), and
    pinholes, made solid again, as they looked on white; the outer edge keeps its soft fade."""
    m = (a[..., 3] >= t).astype(np.uint8)
    inner = cv2.erode(m, np.ones((3, 3), np.uint8)).astype(bool) & (a[..., 3] < 255)
    pin = np.zeros(m.shape, bool)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - m, connectivity=4)      # and pinholes
    for i in range(1, n):
        x, y, w, h, area = st[i]
        if area <= 40 and x > 0 and y > 0 and x + w < a.shape[1] and y + h < a.shape[0]: pin |= lab == i
    al = a[..., 3:4].astype(np.float32) / 255; out = a.copy()
    flat = np.clip(a[..., :3] * al + 255 * (1 - al) + 0.5, 0, 255).astype(np.uint8)
    out[..., :3][inner] = flat[inner]; out[..., 3][inner] = 255
    if pin.any():                                 # pinholes take the colour around them
        rgb = np.ascontiguousarray(out[..., :3])
        out[..., :3] = cv2.inpaint(rgb, pin.astype(np.uint8), 2, cv2.INPAINT_TELEA); out[..., 3][pin] = 255
    return out


def sheet_frames(path):
    """The frames of a one-row animation sheet (cells about as wide as it is tall), all cut
    to one shared box so the animation doesn't wobble."""
    a = load(path); n = max(1, round(a.shape[1] / a.shape[0])); cw = a.shape[1] // n
    fr = [a[:, i * cw:(i + 1) * cw] for i in range(n)]
    fr = [solid_inside(f) for f in fr if (f[..., 3] > 8).any()]
    al = np.max([f[..., 3] for f in fr], axis=0); ys, xs = np.nonzero(al > 8)
    return [f[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for f in fr]


def fit_to(still, frame, pad=40):
    """The still picture scaled and moved to sit exactly where the same thing is in an
    animation frame (found by matching their shapes); returns it on the frame's canvas,
    grown by pad on every side, and that canvas's offset (pad)."""
    def grey(a): return (cv2.cvtColor(a[..., :3], cv2.COLOR_BGR2GRAY).astype(np.float32) * (a[..., 3] / 255.)).astype(np.float32)
    big = cv2.copyMakeBorder(frame, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
    G = grey(big); best = None
    s0 = frame.shape[0] / still.shape[0]
    for s in np.linspace(s0 * 0.85, s0 * 1.15, 31):
        t = shrink(still, s)
        if t.shape[0] > G.shape[0] or t.shape[1] > G.shape[1]: continue
        r = cv2.matchTemplate(G, grey(t), cv2.TM_CCOEFF_NORMED); _, v, _, at = cv2.minMaxLoc(r)
        if best is None or v > best[0]: best = (v, t, at)
    v, t, (x, y) = best
    out = np.zeros_like(big); out[y:y + t.shape[0], x:x + t.shape[1]] = t
    print('  still fitted to the animation: match %.2f' % v)
    return out


# Kaitlyn's flutes, in the game's order (FLUTE_INFO in js/00-core.js), and the shop picture
# each is made from (shop items/<Name>, mouthpiece at the top)
FLUTES = [('recorder', 'wooden recorder'), ('silver', 'silver flute'), ('dizi', 'mystic dizi'),
          ('fife', 'bamboo fife'), ('muramatsu', 'muramatsu'), ('rosewood', 'rosewood flute'), ('boneflute', 'bone flute'),
          ('driftflute', 'driftwood flute')]
FLUTE_HAND_LEN = 60     # in her hand (flutes.png): this long laid flat, in device px
FLUTE_BIG_LEN = 200     # the menu cursor (flutes_big.png): mouthpiece to foot, in device px


def flute_axis(a):
    """A flute picture's mouthpiece and foot (x, y): its direction from the body (the top
    55% of it, above any tassel or flowers at the foot), through its topmost point."""
    m = a[..., 3] > 128
    ys, xs = np.nonzero(m)
    top, bot = ys.min(), ys.max()
    body = ys < top + (bot - top) * 0.55
    pts = np.stack([xs[body], ys[body]], 1).astype(float)
    c = pts.mean(0)
    _, _, vt = np.linalg.svd(pts - c, full_matrices=False)
    d = vt[0] if vt[0][1] > 0 else -vt[0]                      # pointing down, to the foot
    allp = np.stack([xs, ys], 1).astype(float)
    t = (allp - c) @ d
    return c + d * t.min(), c + d * t.max()


def build_flutes():
    """flutes.png: each flute laid flat, mouthpiece to the right, for her hand; flutes_big.png:
    each as painted, for the menu cursor, with its centre, angle (mouthpiece to foot, degrees)
    and length in FLUTE_PTR."""
    pics = dict(named_pics('shop items'))
    order, small, big, ptr = [], [], [], []
    for key, name in FLUTES:
        f = pics.get(name)
        if not f: continue
        a = load(f); cut = remove_white(a, CROP_HOLE)
        a = trim(defleck(cut, a) if key == 'driftflute' else cut, 4)
        (mx, my), (fx, fy) = flute_axis(a)
        ang = np.degrees(np.arctan2(fy - my, fx - mx)); ln = np.hypot(fx - mx, fy - my)
        # in her hand: turned so the foot points left and the mouthpiece right
        h, w = a.shape[:2]; D = int(np.hypot(w, h)) + 4
        R = cv2.getRotationMatrix2D(((mx + fx) / 2, (my + fy) / 2), ang - 180, 1.0)
        R[0, 2] += D / 2 - (mx + fx) / 2; R[1, 2] += D / 2 - (my + fy) / 2
        flat = trim(cv2.warpAffine(a, R, (D, D), flags=cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)), 0)
        small.append(shrink(flat, FLUTE_HAND_LEN / ln))
        s = FLUTE_BIG_LEN / ln
        g = shrink(a, s)
        big.append(g); ptr.append([round(float((mx + fx) / 2 * s), 1), round(float((my + fy) / 2 * s), 1), round(float(ang), 1), round(float(ln * s))])
        order.append(key)
    if not order: return None
    def strip(ims):
        cw, ch = max(i.shape[1] for i in ims) + 2, max(i.shape[0] for i in ims) + 2
        sheet = np.zeros((ch, cw * len(ims), 4), np.uint8); offs = []
        for i, im in enumerate(ims):
            ox, oy = (cw - im.shape[1]) // 2, (ch - im.shape[0]) // 2
            sheet[oy:oy + im.shape[0], i * cw + ox:i * cw + ox + im.shape[1]] = im; offs.append((ox, oy))
        return sheet, cw, ch, offs
    ssheet, scw, sch, _ = strip(small)
    bsheet, bcw, bch, boffs = strip(big)
    for p, (ox, oy) in zip(ptr, boffs): p[0] += ox; p[1] += oy
    cv2.imwrite(os.path.join(OUT, 'flutes.png'), ssheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    cv2.imwrite(os.path.join(OUT, 'flutes_big.png'), bsheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    print('flutes.png', scw, 'x', sch, 'cells; flutes_big.png', bcw, 'x', bch, 'cells -', ', '.join(order))
    return {'meta': {'cw': scw, 'ch': sch, 'order': order}, 'big': {'cw': bcw, 'ch': bch}, 'ptr': ptr}


def build_tackle():
    """The fishing game's rod and reel (fishing/ in the art folder) packed into
    assets/sprites/fishing.png; returns where each is in it. Each is the first of its names
    found (fishing/Spinning Rod.png, or Rod.png), with an animation played while the reel
    winds when there's a sheet beside it (Spinning Rod-spritesheet.png). A rod also has its
    handle end and tip [bx, by, tx, ty] after its place, for the game to lay it along a line;
    the reel's still picture is fitted onto its frames, so all share one box."""
    FISH_PICS = {'rod': ['spinning rod', 'rod'], 'reel': ['spinning reel', 'reel']}
    FISH_BOX = {'rod': 900, 'reel': 360}         # at most this tall/wide (device px)
    FISH_HOLES = {'reel': 300}                   # white seen through gaps (px at least) cleared too
    have = {os.path.splitext(os.path.basename(f))[0].strip().lower(): f for f in pics('fishing')}
    sheets = {os.path.splitext(os.path.basename(f))[0].lower().replace('-spritesheet', '').strip(): f
              for f in glob.glob(os.path.join(SRC, 'fishing', '*-spritesheet.png'))}
    tackle, ends = [], {}
    for key, names in FISH_PICS.items():
        name = next((n for n in names if n in have), None)
        if not name: continue
        still = trim(remove_white(load(have[name]), FISH_HOLES.get(key, 0)))
        frames = sheet_frames(sheets[name]) if name in sheets else []
        if key == 'reel' and frames:             # one shared box for the still and every frame
            pad = 40; frames = [cv2.copyMakeBorder(f, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)) for f in frames]
            still = fit_to(still, frames[0][pad:-pad, pad:-pad], pad)
            al = np.max([f[..., 3] for f in frames + [still]], axis=0); ys, xs = np.nonzero(al > 8)
            still, frames = [f[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for f in [still] + frames][0],                 [f[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for f in frames]
        box = FISH_BOX[key]
        s = min(1, box / max(still.shape[:2])); still = shrink(still, s)
        if frames:
            fs = min(1, box / max(frames[0].shape[:2])) if key == 'rod' else s
            frames = [shrink(f, fs) for f in frames]
        tackle.append((key, still)); tackle += [(key + '_spin%d' % i, f) for i, f in enumerate(frames)]
        if key == 'rod':
            ends['rod'] = rod_ends(still)
            if frames:
                al = np.max([f[..., 3] for f in frames], axis=0)
                ends.update({key + '_spin%d' % i: rod_ends(np.dstack([al] * 4)) for i in range(len(frames))})
        print('  fishing', key, '-', name, still.shape[1], 'x', still.shape[0], '+', len(frames), 'frames')
    fmeta = {}
    if tackle:
        fsheet, pos = pack(tackle, 2048)
        cv2.imwrite(os.path.join(OUT, 'fishing.png'), fsheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        for key in FISH_PICS:
            if key not in pos: continue
            fmeta[key] = pos[key] + ends.get(key, [])
            spin = sorted((k for k in pos if k.startswith(key + '_spin')), key=lambda k: int(k[len(key) + 5:]))
            if spin: fmeta[key + '_spin'] = [pos[k] + ends.get(k, []) for k in spin]
        print('fishing.png -', fsheet.shape[1], 'x', fsheet.shape[0], '-', ', '.join(sorted(fmeta)))
    return fmeta


def save_jpg(src, out, maxw=SCENE_W):
    a = load(src); s = min(1.0, maxw / a.shape[1])
    im = shrink(a, s) if s < 1 else a
    al = im[..., 3:4] / 255.0
    cv2.imwrite(out, (im[..., :3] * al).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])


def folder_pic(area):
    """a room's or place's painting kept in a folder of its own (maps/<folder>/, one picture)"""
    if area in DP.PLACES: return map_pic(DP.PLACES[area][2])
    name = PLACE_FOLDERS.get(area, area)
    return dict(map_paintings()).get(name) if (area in ROOMS or area in PLACE_FOLDERS) else None


def build_maps():
    """the places' paintings, walls, ways in and out, and front layers (python tools/build_art.py
    --maps runs just this, and writes just their lines of js/data/art.js)"""
    os.makedirs(os.path.join(ROOT, 'assets', 'places'), exist_ok=True)
    season_walls = {}
    tr = None                  # (the garden's own transitions picture, until Dec 17: it's a place like the others now)
    # doors and ways in and out of the town, mountain and house: maps/<area>_transitions,
    # painted over a faded copy of the area (ZONE_COLS: one colour per place it leads to).
    # Saved on a 4-px grid as assets/sprites/<area>_zones.png, each cell the number of the place
    # in ZONE_DESTS (0: nothing). She also arrives in the middle of the patch for where she came
    # from. (The garden's own is maps/transitions, above.)
    azones = {}
    for area, (W, H) in AREA_ZONE_SIZE.items():
        f = map_pic(area + '_transitions')
        if not f: continue
        t = cv2.imread(f)[..., ::-1].astype(int)
        idx = np.zeros(t.shape[:2], np.uint8)
        # patches painted over the painting itself (not a faded copy, like the forest's): only
        # what differs from the painting counts, so its own colours aren't taken for patches
        changed = np.ones(t.shape[:2], bool)
        orig = map_pic(area + '_spring') or map_pic(area) or folder_pic(area) \
            or (map_pic('house interior') if area == 'house' else None)
        if orig:
            o = cv2.imread(orig)
            if o is not None and o.shape[:2] == t.shape[:2]:
                d = np.abs(t - o[..., ::-1].astype(int)).sum(2) > 60
                if d.mean() < 0.5: changed = d          # (a faded copy differs nearly everywhere: left as it was)
        for i, dest in enumerate(ZONE_DESTS):
            idx[(np.abs(t - np.array(ZONE_COLS[dest])).sum(2) < ZONE_TOL.get(dest, 90)) & changed] = i + 1
        gw, gh = W // 4, H // 4
        cv2.imwrite(os.path.join(OUT, area + '_zones.png'), cv2.resize(idx, (gw, gh), interpolation=cv2.INTER_NEAREST))
        azones[area] = [gw, gh]
        print(area + '_zones.png', gw, 'x', gh, '-', ', '.join(d for i, d in enumerate(ZONE_DESTS) if (idx == i + 1).any()))
    # walls for the places with painted maps: maps/<place>_collision if there is one
    # (black = blocked, white = open), or for the mountain worked out from its spring
    # painting: the light grass and the tan trail are open (all of it that joins the
    # trail), dark trees, rock, water and sky are not. Saved at a quarter of the place's
    # size (PLACE_GRID world px per cell) as assets/sprites/<place>_collision.png.
    pcols = []
    for place, size in PLACE_SIZE.items():
        gw, gh = size[0] // PLACE_GRID, size[1] // PLACE_GRID
        # (a cell is open if most of it is; for the places laid out by tools/place_maps.py, only if
        # all of it is, so her feet never get a few px into what's blocked: the user's rule that
        # the walls and the front layer work together, Dec 13)
        # (the user's own hand-made walls, maps/<place>_collision2, are read the usual way: as drawn)
        strict = place in getattr(__import__('place_maps'), 'SPEC', {}) and not map_pic(place + '_collision2')
        def place_wall(m, out):
            cv2.imwrite(os.path.join(OUT, out), np.where(cv2.resize(m.astype(np.uint8) * 255, (gw, gh), interpolation=cv2.INTER_AREA) > (254 if strict else 128), 255, 0).astype(np.uint8))
        # each season's own (maps/<place>_<season>_collision), as <place>_collision_<season>.png
        for when in SEASON_NAMES:
            f = map_pic(place + '_' + when + '_collision')
            if f: place_wall(cv2.imread(f, cv2.IMREAD_GRAYSCALE) > 128, place + '_collision_' + when + '.png'); season_walls.setdefault(place, []).append(when)
        # (maps/<place>_collision2: the user's own hand-made walls, which win over the generated
        # <place>_collision that tools/trace_places.py writes; Dec 13, the beach)
        cf = (map_pic(place + '_collision2') or map_pic(place + '_collision')
              or map_pic(place + '_spring_collision'))
        if cf:
            m = cv2.imread(cf, cv2.IMREAD_GRAYSCALE) > 128
        elif place == 'mountain' and map_pic('mountain_spring'):
            a = cv2.imread(map_pic('mountain_spring'))
            hsv = cv2.cvtColor(cv2.GaussianBlur(a, (5, 5), 0), cv2.COLOR_BGR2HSV).astype(int)
            H, S, V = hsv[..., 0], hsv[..., 1], hsv[..., 2]
            trail = (H >= 6) & (H <= 26) & (S >= 40) & (V >= 100)
            grass = (H >= 26) & (H <= 52) & (S >= 80) & (V >= 100)
            walk = (trail | grass).astype(np.uint8)
            h0, w0 = walk.shape
            for fx, fy, fw, fh in MOUNTAIN_OPEN:            # the shaded foot of the trail
                walk[int(fy * h0):int((fy + fh) * h0), int(fx * w0):int((fx + fw) * w0)] = 1
            walk = cv2.morphologyEx(walk, cv2.MORPH_CLOSE, np.ones((11, 11), np.uint8))
            walk = cv2.morphologyEx(walk, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
            n, lab = cv2.connectedComponents(walk)
            m = lab == lab[int(0.5 * h0), int(0.46 * w0)]   # what joins the trail mid-way up
        else:
            continue
        place_wall(m, place + '_collision.png')
        pcols.append(place); print(place + '_collision.png', gw, 'x', gh, '(' + ('painted' if cf else 'from the map') + ')')
    hcol = map_pic('house_collision')
    if hcol:
        m = cv2.imread(hcol, cv2.IMREAD_GRAYSCALE)
        cv2.imwrite(os.path.join(OUT, 'house_collision.png'), np.where(cv2.resize(m, HOUSE_SIZE, interpolation=cv2.INTER_NEAREST) > 128, 255, 0).astype(np.uint8))
    # the house's painting, and its fires: where the lit painting differs from the plain one,
    # that much of the lit one (the rest see-through), for the game to flicker (15-house.js)
    hp = map_pic('house interior')
    if hp:
        a = load(hp)[..., :3]
        cv2.imwrite(os.path.join(OUT, 'map_house.jpg'), a, [cv2.IMWRITE_JPEG_QUALITY, 90])
        lit = map_pic('house interior (fires)')
        if lit:
            b_ = load(lit)[..., :3]
            if b_.shape == a.shape:
                d = np.abs(b_.astype(int) - a.astype(int)).sum(2).astype(np.float32)
                al = np.clip((d - 18) / 70, 0, 1)
                al = cv2.GaussianBlur(al, (0, 0), 1.6) * (cv2.dilate((d > 40).astype(np.uint8), np.ones((15, 15), np.uint8)) > 0)
                cv2.imwrite(os.path.join(OUT, 'house_fire.webp'), np.dstack([b_, (al * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 90])
                print('house_fire.webp', a.shape[1], 'x', a.shape[0])
    # front layers: maps/<season>_front and maps/house_front, transparent pictures of what
    # Kaitlyn walks behind (tree tops, the roof...), drawn over her
    fronts = []
    # (and the withered garden's, for the opening: maps/withered_front, first made from
    # spring's with the withered painting's colours)
    for key in ('house',):
        f = map_pic(key + '_front')
        if not f: continue
        a = load(f)
        cv2.imwrite(os.path.join(OUT, 'front_' + key + '.webp'), glass.see(key, a), [cv2.IMWRITE_WEBP_QUALITY, 90])
        fronts.append(key)
    # and the places' the same way: maps/<place>_<season>_front (the town's and mountain's).
    # One saved with no see-through at all (a white background) has its white taken as empty.
    for place in PLACE_SIZE:
        f = map_pic(place + '_front')          # (one for all year: a room, the square, the beach)
        if f and (place in ROOMS or place in PLACE_FOLDERS or place in DP.PLACES):
            a = load(f)
            if a[..., 3].any():
                cv2.imwrite(os.path.join(OUT, 'front_' + place + '.webp'), glass.see(place, a), [cv2.IMWRITE_WEBP_QUALITY, 90]); fronts.append(place)
        for when in ('spring', 'summer', 'fall', 'winter'):
            f = map_pic(place + '_' + when + '_front')
            if not f: continue
            a = load(f)
            if a[..., 3].min() == 255: a[a[..., :3].min(2) > 240, 3] = 0
            if not a[..., 3].any() or place == 'garden': continue          # (the garden's is packed with its props: map_edit.py's FRONT_PIECES)
            cv2.imwrite(os.path.join(OUT, 'front_' + place + '_' + when + '.webp'), a, [cv2.IMWRITE_WEBP_QUALITY, 90])
            fronts.append(place + '_' + when)
    pmaps = {}
    for f in [g for d in map_dirs() for g in pics(os.path.relpath(d, SRC))]:
        base = os.path.splitext(os.path.basename(f))[0].lower()
        # only <place>_<season>: not walls, front layers, drafts or working copies
        if '_' not in base or any(w in base for w in ('collision', 'front', 'draft', 'copy', 'transitions', 'guide', 'props')): continue
        where, when = base.split('_', 1)
        if where == 'garden':           # (full size, as WebP: sharp at every zoom on a 1080p screen; its withered one for the opening)
            a = load(f)[..., :3]; a = cv2.resize(a, (GARDEN_PAINT, GARDEN_PAINT), interpolation=cv2.INTER_AREA) if a.shape[1] != GARDEN_PAINT else a
            cv2.imwrite(os.path.join(ROOT, 'assets', 'places', base + '.webp'), a, [cv2.IMWRITE_WEBP_QUALITY, 86])
        else: save_jpg(f, os.path.join(ROOT, 'assets', 'places', base + '.jpg'), 2160)
        pmaps.setdefault(where, []).append(when)
    # the rooms, and the places painted once in a folder of their own: the same all year ('all')
    for room, f in map_paintings():
        key = next((k for k, v in PLACE_FOLDERS.items() if v == room), room)
        if key not in ROOMS and key not in PLACE_FOLDERS: continue
        save_jpg(f, os.path.join(ROOT, 'assets', 'places', key + '.jpg'), 2160)
        pmaps[key] = ['all']; print('painting', key)
    for key in DP.KEYS:
        if folder_pic(key): save_jpg(folder_pic(key), os.path.join(ROOT, 'assets', 'places', key + '.jpg'), 2160); pmaps[key] = ['all']; print('painting', key)

    import room_maps; room_maps.assets()             # (the rooms' props: what she walks behind, drawn in step with her)
    import season_tint; season_tint.refresh()        # (the beach, the slough and the dune trail in each season)
    return dict(season_walls=season_walls, tr=tr, azones=azones, pcols=pcols, hcol=hcol, fronts=fronts, pmaps=pmaps)


def build_items():
    """crops.png (crops, soil, the stand, saplings, yard decorations) and shop_items.webp"""
    crops, meta = [], {}
    def add(key, path, group, keep=1.0):
        a = load(path); s = CANVAS_PX[group] / max(a.shape[:2])
        im = trim(remove_white(a, CROP_HOLE if group in CROP_GROUPS else 0, pixel=group == 'harvest',
                               pockets=POCKET_MIN if group == 'harvest' else 0))
        if keep < 1: im = trim(im[:round(im.shape[0] * keep)])
        im = shrink(im, s)
        ax, ay = foot(im)
        crops.append((key, im)); meta[key] = {'ax': ax, 'ay': ay}
    for f in pics('crops'):
        base = os.path.splitext(os.path.basename(f))[0].lower()
        if base == 'sprout': add('sprout', f, 'sprout')
        elif base == 'damaged plant': add('damaged', f, 'damaged')
        elif base.startswith('harvest '):
            crop = base[len('harvest '):].strip()
            add('harvest ' + HARVEST_ALIAS.get(crop, crop), f, 'harvest')
        else:
            for stage in ('baby', 'mature'):
                if base.startswith(stage + ' '):
                    crop = base[len(stage) + 1:].strip()
                    add(stage + ' ' + crop, f, stage + (' tree' if crop in TREES else ''))
    for key, name, group in (('soil', 'Soil.png', 'soil'), ('stand', 'MarketStand.png', 'stand')):
        p = os.path.join(SRC, name)
        if os.path.exists(p): add(key, p, group)
    for name, f in named_pics('shop items'):
        if name.endswith(' sapling'):
            tree = name[:-len(' sapling')].strip()
            add('sapling ' + tree, f, 'sapling', SAPLING_KEEP.get(tree, 1.0))
    for key, (item, h) in DECOR.items():
        hits = [f for f in pics('shop items')
                if os.path.splitext(os.path.basename(f))[0].strip().lower() == item]
        if not hits: continue
        im = trim(remove_white(load(hits[0]), SHOP_HOLES.get(item, 0)))
        im = shrink(im, h / im.shape[0]); ax, ay = foot(im)
        crops.append(('decor ' + key, im)); meta['decor ' + key] = {'ax': ax, 'ay': ay}
    sheet, pos = pack(crops)
    cv2.imwrite(os.path.join(OUT, 'crops.png'), sheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    for k in meta: meta[k]['r'] = pos[k]

    shop, smeta = [], {}
    for name, f in named_pics('shop items'):
        if name in SHOP_SKIP: continue
        src = load(f)
        edge = np.concatenate([src[0, :, :3], src[-1, :, :3], src[:, 0, :3], src[:, -1, :3]])
        if name in SHOP_PHOTOS: im = photo_cutout(src, *SHOP_PHOTOS[name])
        elif np.median(edge, axis=0).min() < 200: im = remove_edge_colour(src)          # a plain coloured background
        elif name in SHOP_CUTOUT: im = cutout(src)
        elif name in SHOP_SOFT_HOLES: im = remove_white(src, SHOP_SOFT_HOLES[name], soft_holes=True)
        else: im = remove_white(src, SHOP_HOLES.get(name, 0), pixel=True,
                               pockets=SHOP_POCKET_MIN.get(name, 0 if name.endswith(' seed') else POCKET_MIN))
        if name in SHOP_GLOW: im[glow_bg(src), 3] = 0
        if name in SHOP_POINT_HOLES: im = clear_holes(im, src, SHOP_POINT_HOLES[name], 70, 40, SHOP_POINT_MOST.get(name, 0.05))
        if name in SHOP_PACKETS: im = fill_packet(im, src)
        if name in SHOP_CLOSED: im = closed_cut(im, src)
        if name in SHOP_CLOSED_HOLES: im = clear_holes(im, src, SHOP_CLOSED_HOLES[name], 70, 40, 0.2)
        if name in SHOP_FLOOR:
            hsv = cv2.cvtColor(np.ascontiguousarray(im[..., :3]), cv2.COLOR_BGR2HSV)
            floor = (hsv[..., 2] > 140) & (hsv[..., 1] < 85); floor[:int(im.shape[0] * SHOP_FLOOR[name])] = False
            im[floor, 3] = 0
        if name in SHOP_PURE: im = pure_cut(src, *SHOP_PURE[name])
        if name not in SHOP_PALE_EDGE and name not in SHOP_PHOTOS: im = defleck(im, src, 13, 78) if name in SHOP_PURE else defleck(im, src, 13, 110) if name in SHOP_CREAM else defleck(im, src)
        im = trim(im)
        im = shrink(im, SHOP_BOX / max(im.shape[:2]))
        shop.append((name, im))
    ssheet, spos = pack(shop, 2048)          # (wide, as WebP allows 16383 px of height and phones like no side past 8192)
    cv2.imwrite(os.path.join(OUT, 'shop_items.webp'), ssheet, [cv2.IMWRITE_WEBP_QUALITY, 90])
    smeta = {k: spos[k] for k, _ in shop}
    return meta, smeta, sheet, crops, ssheet, shop


def anim_cell(path):
    """An AutoSprite sheet's frame size: 256 px, or 512 for one made bigger (the padded big cats'
    attacks, 2560 px wide: five frames across); the HOA President's 2048-wide stance is 8 x 256."""
    w = cv2.imdecode(np.fromfile(path, np.uint8), cv2.IMREAD_UNCHANGED).shape[1]
    return w // 5 if w % 5 == 0 and w // 5 > 256 else 256


def trim_glow(big=150, rim=15):
    """A frame with a flash drawn in it (the wisp's bursts of white light, out past its hand): each
    big solid patch of near-white (its own highlights are small and scattered) taken out with all
    round it within rim px (the burst's spikes and outline), and any bits left floating loose
    beyond the pest's own outline or tiny (its shards). Made for a burst out past the pest's left."""
    def f(im):
        out = im.copy(); rgb = im[..., :3].astype(int)
        pale = (im[..., 3] > 0) & (rgb.min(2) > 240)
        n, lab, st, _ = cv2.connectedComponentsWithStats(pale.astype(np.uint8), connectivity=8)
        for i in range(1, n):
            if st[i, 4] >= big:
                out[cv2.dilate((lab == i).astype(np.uint8), np.ones((rim, rim), np.uint8)) > 0, 3] = 0
                x, y, w, h = st[i, :4]               # (and all out past it, on the far side from the pest)
                out[max(0, y - 4 * rim):y + h + 4 * rim, :x + w + rim, 3] = 0
        n, lab, st, _ = cv2.connectedComponentsWithStats((out[..., 3] > 0).astype(np.uint8), connectivity=8)
        if n > 2:
            main = 1 + int(np.argmax(st[1:, 4])); left, right = st[main, 0], st[main, 0] + st[main, 2]
            for i in range(1, n):
                if i != main and (st[i, 4] < 40 or st[i, 4] < 400 and (st[i, 0] <= left + 2 or st[i, 0] >= right)): out[lab == i, 3] = 0
        return out
    return f


# (Dec 21) the panther's white claw-swipe drawn into its attack (the game draws its own marks): each big light, colourless patch
# of a frame taken out with the paler fringe round it, and what's left loose; and the white the cave cricket's sheets have caught
# between its feelers in some frames (it has no white of its own): (least px in a 256 px cell, how light, how colourless, fringe,
# and whether the dark line drawn round the patch goes too)
ENEMY_ANIM_PALE = {('panther', 'attack'): (150, 150, 26, 3, False), ('cavecricket', 'stance'): (12, 215, 22, 3, True), ('cavecricket', 'walk'): (12, 215, 22, 3, True),
                   ('cavecricket', 'attack'): (12, 215, 22, 3, True),
                   ('kathmandu', 'attack2'): (25, 232, 14, 1, False)}      # (a patch of white left under his arm in one frame)
# bits a sheet has floating loose of the pest (a scrap before the possum's nose as it plays dead, ink spatter by the mosquitoes):
# anything smaller than this share of its biggest piece goes
ENEMY_ANIM_LOOSE = {('possum', 'dead'): 0.02, ('mosquito', 'stance'): 0.012, ('mosquito', 'attack'): 0.012}
# (Dec 22, free fixes from the cut-out check, instead of new animations)
def rat_whiskers(f):
    """the garden rat's whisker tips came out red and yellow in most frames: recoloured the whiskers' own pale grey (left of its face only)"""
    out = f.copy(); b, g, r = [out[..., i].astype(int) for i in range(3)]; w = f.shape[1]
    bad = (out[..., 3] > 0) & (((r - g > 90) & (r - b > 90)) | ((r > 170) & (g > 150) & (b < 90) & (r - b > 110)))
    xs = np.arange(w)[None, :]; ys = np.nonzero((f[..., 3] > 20).any(1))[0]; x0 = np.nonzero((f[..., 3] > 20).any(0))[0]
    if not len(x0): return f
    bad &= xs < x0[0] + 0.4 * (x0[-1] - x0[0])
    out[bad, 0], out[bad, 1], out[bad, 2] = 178, 190, 200
    return out
def beetle_blob(f):
    """a pale beige ball the dung beetle's walk sprouts in front of its head (frames 18-21): its beige and the outline round it taken out"""
    b, g, r = [f[..., i].astype(int) for i in range(3)]
    blob = ((f[..., 3] > 0) & (r > 180) & (g > 150) & (r - b > 40) & (r - b < 120)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(blob, connectivity=8); w = f.shape[1]
    keep = [i for i in range(1, n) if st[i, 4] >= 30 and st[i, 0] + st[i, 2] / 2 < 0.26 * w]
    if not keep: return f
    m = np.isin(lab, keep).astype(np.uint8); hull = np.zeros_like(m)
    cv2.fillPoly(hull, [cv2.convexHull(np.argwhere(m > 0)[:, ::-1].astype(np.int32))], 1)
    gone = (cv2.dilate(hull, np.ones((9, 9), np.uint8)) > 0) & (np.arange(w)[None, :] < 0.3 * w)      # (the ball, its rim and what it covered, never the head)
    out = f.copy(); out[gone, 3] = 0
    return drop_loose(out, 0.01)
ENEMY_ANIM_MEND = {('cavecricket', 'walk'): lambda fr: fr[:10] + [fr[9].copy()] + fr[11:],          # (frame 10's broken feelers and pale leg: frame 9 again)
                   ('rat', 'stance'): lambda fr: [rat_whiskers(f) for f in fr], ('rat', 'walk'): lambda fr: [rat_whiskers(f) for f in fr],
                   ('beetle', 'walk'): lambda fr: [beetle_blob(f) if 18 <= i <= 21 else f for i, f in enumerate(fr)]}
def drop_loose(f, share):
    n, lab, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 20).astype(np.uint8), connectivity=8)
    if n < 3: return f
    small = np.isin(lab, [i for i in range(1, n) if st[i, 4] < share * st[1:, 4].max()])
    out = f.copy(); out[small, 3] = 0
    return out
def trim_pale(f, least, light, grey, rim, ink=False):
    rgb = f[..., :3].astype(int); a = f[..., 3] > 0
    pale = (a & (rgb.min(2) >= light) & (rgb.max(2) - rgb.min(2) <= grey)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(pale, connectivity=8)
    big = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least])
    if not big.any(): return f
    out = f.copy(); out[big, 3] = 0
    near = cv2.dilate(big.astype(np.uint8), np.ones((2 * rim + 1, 2 * rim + 1), np.uint8)) > 0
    out[near & (rgb.min(2) >= 70) & (rgb.max(2) - rgb.min(2) <= grey + 10), 3] = 0          # (its greyer edge, not the dark paw beside it)
    if ink: out[near & ((rgb.max(2) < 70) | (rgb.min(2) >= 170)), 3] = 0
    near = cv2.dilate(big.astype(np.uint8), np.ones((16 * rim + 1, 16 * rim + 1), np.uint8)) > 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((out[..., 3] > 0).astype(np.uint8), connectivity=8)
    if n > 2:
        main = st[1:, 4].max()
        for i in range(1, n):
            if st[i, 4] < main * 0.02 and (near[lab == i]).any(): out[lab == i, 3] = 0       # (bits of its outline left loose)
    return out


# (Dec 24) the dungeons' pests, mended for free: what each sheet has wrong is by its line in ENEMY_ANIM_MEND below
def clear_white(f, least=5, thr=246, grey=8, left=1.0, holes=False):
    """background left in small gaps (the dead gull's wings, between a spring's coils): patches of near-pure white, and their pale rim"""
    lo = f[..., :3].min(2).astype(int); sat = f[..., :3].max(2).astype(int) - lo; w = f.shape[1]
    m = ((f[..., 3] > 20) & (lo >= thr) & (sat <= grey)).astype(np.uint8); m[:, int(w * left):] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    ok = [i for i in range(1, n) if st[i, 4] >= least]
    if holes:                                     # (the gull: only round holes, and none on its own white head, near its yellow beak)
        b, g, r = [f[..., i].astype(int) for i in range(3)]; ys, xs = np.nonzero((f[..., 3] > 20) & (r > 150) & (g > 110) & (r - b > 60))
        bx, by = (np.median(xs), np.median(ys)) if len(xs) else (0, 0)
        ok = [i for i in ok if min(st[i, 2], st[i, 3]) >= 4 and st[i, 4] > 0.42 * st[i, 2] * st[i, 3] and np.hypot(st[i, 0] + st[i, 2] / 2 - bx, st[i, 1] + st[i, 3] / 2 - by) > 48]
    big = np.isin(lab, ok)
    if not big.any(): return f
    near = (cv2.dilate(big.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (lo >= thr - 22) & (sat <= grey + 14)
    out = f.copy(); out[big | near, 3] = 0; return out
def drop_cut(f, sides='LRTB'):
    """loose bits cut off by the picture's own edge (a weevil half out of it) taken out"""
    a = (f[..., 3] > 20).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8)
    if n < 3: return f
    main = 1 + int(np.argmax(st[1:, 4])); e = set()
    if 'L' in sides: e |= set(np.unique(lab[:, :2]))
    if 'R' in sides: e |= set(np.unique(lab[:, -2:]))
    if 'T' in sides: e |= set(np.unique(lab[:2]))
    if 'B' in sides: e |= set(np.unique(lab[-2:]))
    out = f.copy(); out[np.isin(lab, list(e - {0, main})), 3] = 0; return out
def round_cut(f, side, deep=14, least=5, inside=False):
    """where a frame's cut off straight at one side (a flame's top, a wing's tip, a tail), the flat end rounded off"""
    k = {'T': 0, 'R': 1, 'B': 2, 'L': 3}[side]; g = np.rot90(f, k).copy(); a = g[..., 3] > 20
    ys = np.nonzero(a.any(1))[0]
    if not len(ys): return f
    y0 = ys[0]
    if y0 > 1 and not inside: return f                       # (not cut off: it doesn't reach the edge; `inside`: cut short of it)
    row = np.concatenate([[False], a[y0] | a[min(y0 + 1, a.shape[0] - 1)], [False]]).astype(int); d = np.diff(row)
    for s, e in zip(np.nonzero(d == 1)[0], np.nonzero(d == -1)[0]):
        L = e - s
        if L < least: continue
        D = min(deep, max(2, round(L * 0.5))); c = (s + e - 1) / 2
        for t in range(D):
            if y0 + t >= a.shape[0]: break
            half = L / 2 * np.sqrt(1 - ((D - t - 0.5) / D) ** 2); xs = np.arange(max(0, s - 2 * D), min(a.shape[1], e + 2 * D))
            mine = (xs >= s - 1 - t) & (xs <= e + t)                      # (only this run, not its neighbours)
            g[y0 + t, xs[mine & (np.abs(xs - c) > half + (t if L > 3 * D else 0))], 3] = 0
    return np.rot90(g, -k).copy()
def breathe(f, n=12, k=0.03):
    """a still frame made to breathe: a little taller and back, from its feet, its pixels kept hard"""
    ys = np.nonzero((f[..., 3] > 20).any(1))[0]; y0, y1 = ys[0], ys[-1] + 1; out = []; body = f[y0:y1]; H = y1 - y0
    for i in range(n):
        h = H + round(H * k * (1 - np.cos(2 * np.pi * i / n)) / 2); g = np.zeros_like(f)
        b = cv2.resize(body, (f.shape[1], h), interpolation=cv2.INTER_NEAREST); top = max(0, y1 - h); g[top:y1] = b[h - (y1 - top):]; out.append(g)
    return out
def roll(f, n=24):
    """the bramble knot rolling: its ball turned right round (its own walk's runners were cut off flat), standing on the ground"""
    a = f[..., 3] > 20; ys, xs = np.nonzero(a); y1 = ys.max(); H, W = a.shape
    full = f.copy(); c = ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
    back = cv2.warpAffine(f, cv2.getRotationMatrix2D(c, 180, 1), (W, H), flags=cv2.INTER_NEAREST); low = np.arange(H)[:, None] > ys.max() - 14
    fill = low & (full[..., 3] < 20) & (back[..., 3] > 20); full[fill] = back[fill]; out = []        # (the thorns cut off under it, from its top)
    for i in range(n):
        g = cv2.warpAffine(full, cv2.getRotationMatrix2D(c, 360 * i / n, 1), (W, H), flags=cv2.INTER_NEAREST)
        g = drop_loose(g, 0.05); yy = np.nonzero((g[..., 3] > 20).any(1))[0]; out.append(np.roll(g, int(y1 - yy.max()), axis=0))
    return out
def scraps(f, least=60):
    """the dolls' cut-out bits taken out: loose scraps (a puff of stuffing and a drop of water are kept), and red or pure-white tips on what's left"""
    n, lab, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 20).astype(np.uint8), connectivity=8)
    b, g, r = [f[..., i].astype(int) for i in range(3)]; out = f.copy(); main = 1 + int(np.argmax(st[1:, 4]))
    for i in range(1, n):
        if i == main: continue
        w = lab == i; water = np.median((b - r)[w]) > 25 and st[i, 4] >= 12
        if st[i, 4] < least and not water: out[w, 3] = 0
    red = (out[..., 3] > 0) & (r > 120) & (g < 70) & (b < 70) & (r - g > 90); out[red, :3] = (30, 45, 70)
    return out
def no_drips(f, top=0.7, wide=6):
    """what hangs from the doll's hem (grey streaks that came and went) taken out: anything thinner than `wide` below `top` of her height"""
    a = (f[..., 3] > 20).astype(np.uint8); ys = np.nonzero(a.any(1))[0]; y = int(ys[0] + top * (ys[-1] - ys[0]))
    keep = cv2.dilate(cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((1, wide), np.uint8)), np.ones((3, 3), np.uint8)); out = f.copy(); low = np.arange(f.shape[0])[:, None] > y
    out[(keep == 0) & low, 3] = 0
    return drop_loose(out, 0.02)
def no_threads(f, share=0.36, wide=4):
    """the ends of thread at her torn side, broken into black and white dashes: anything thinner than `wide` at the left of her"""
    a = (f[..., 3] > 20).astype(np.uint8); xs = np.nonzero(drop_loose(f, 0.3)[..., 3].max(0) > 20)[0]; x = xs[0] + share * (xs[-1] - xs[0])
    keep = cv2.dilate(cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((wide, wide), np.uint8)), np.ones((3, 3), np.uint8)); out = f.copy()
    out[(keep == 0) & (np.arange(f.shape[1])[None, :] < x), 3] = 0
    return out
def sway(f, n=24, deg=1.3):
    """a still frame made to sway a little on its feet, and back"""
    ys, xs = np.nonzero(f[..., 3] > 20); c = (float((xs.min() + xs.max()) / 2), float(ys.max())); H, W = f.shape[:2]; p = 6
    g = cv2.copyMakeBorder(f, 0, 0, p, p, cv2.BORDER_CONSTANT).astype(np.float32); a = g[..., 3:] / 255; g[..., :3] *= a; out = []
    for i in range(n):
        q = cv2.warpAffine(g, cv2.getRotationMatrix2D((c[0] + p, c[1]), deg * np.sin(2 * np.pi * (i + 0.5) / n), 1), (W + 2 * p, H), flags=cv2.INTER_LANCZOS4)
        al = q[..., 3:] / 255; rgb = q[..., :3] / np.maximum(al, 0.05); o = np.dstack([np.clip(rgb, 0, 255), np.where(al > 0.5, 255, 0)]).astype(np.uint8); out.append(o)
    return out
def gap(f, grow=3):
    """background left in the gap between a doll half's arm and her skirt: near-white, and the pale rim round it"""
    lo = f[..., :3].min(2).astype(int); sat = f[..., :3].max(2).astype(int) - lo; on = f[..., 3] > 20
    n, lab, st, _ = cv2.connectedComponentsWithStats((on & (lo >= 225) & (sat <= 18)).astype(np.uint8), connectivity=8)
    big = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 25]).astype(np.uint8)
    if not big.any(): return f
    for _ in range(grow): big |= ((cv2.dilate(big, np.ones((3, 3), np.uint8)) > 0) & on & (lo >= 150) & (sat <= 34)).astype(np.uint8)
    out = f.copy(); out[big > 0, 3] = 0; return out
each = lambda fn: lambda fr: [fn(f) for f in fr]
some = lambda which, fn: lambda fr: [fn(f) if i in which else f for i, f in enumerate(fr)]
pick = lambda *ix: lambda fr: [fr[i] for i in ix]
def then(*fs):
    def go(fr):
        for f in fs: fr = f(fr)
        return fr
    return go
ENEMY_ANIM_FROM = {('cicada', 'winged'): 'stance'}      # (a kind made from another kind's sheet: the cicada's stance opens its wings at once, so that's kept for once it's shed)
# (Dec 24, the user: one half of the torn doll dripped water and stood in puddles)
def doll_dry(f, fluff=False):
    """the water AutoSprite had her drip (drops, puddles, runs down from her hem and hands) and loose scraps taken out; in an attack the balls of stuffing she throws stay"""
    out=f.copy(); hsv=cv2.cvtColor(f[...,:3],cv2.COLOR_BGR2HSV); H,S,V=[hsv[...,i].astype(int) for i in range(3)]; a=f[...,3]>20
    ys=np.nonzero(a.any(1))[0]
    if not len(ys): return f
    wet=a&(((H>92)&(H<116)&(V>178)&(S>60))|((f[...,:3].min(2)>238)&(S<14))); wet=(cv2.dilate(wet.astype(np.uint8),np.ones((3,3)))>0)&a&((V>150)|(S<40))&~((H<35)&(S>25)); a2=(a&~wet).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(a2,connectivity=8); big=1+int(np.argmax(st[1:,4])); body=lab==big; keep=body.copy()
    y0,y1=np.nonzero(body.any(1))[0][[0,-1]]; h=y1-y0+1
    o=cv2.morphologyEx(body.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4,4)))>0; o=cv2.dilate(o.astype(np.uint8),np.ones((3,3)))>0
    low=np.arange(f.shape[0])[:,None]>y0+0.40*h; keep&=o|~low
    n2,l2,s2,_=cv2.connectedComponentsWithStats(keep.astype(np.uint8),connectivity=8); keep=l2==1+int(np.argmax(s2[1:,4]))
    if fluff:
        for i in range(1,n):
            if i==big or st[i,4]<40: continue
            m=lab==i; r=st[i,2]/max(1,st[i,3])
            if 0.55<r<1.8 and V[m].mean()>150 and S[m].mean()<70: keep|=m
    out[~keep,3]=0; return out
# (Dec 24, the user: her right half's eye is an X of thread, as on the little doll she's sewn up into; AutoSprite made it a hole)
def x_eye(f, r=7.5):
    """the hole of an eye and the streaks under it sewn over with an X: the darkest round patch in the face, its cloth filled in from round it"""
    hsv = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV); on = f[..., 3] > 20; V = hsv[..., 2].astype(int); H, S = hsv[..., 0].astype(int), hsv[..., 1].astype(int)
    tan = (on & (H > 10) & (H < 24) & (S > 60) & (S < 170) & (V > 120)).astype(np.float32); near = cv2.blur(tan, (31, 31))
    d = cv2.morphologyEx((on & (V < 48)).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    n, lab, st, c = cv2.connectedComponentsWithStats(d, connectivity=8); best = None
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if 45 <= a <= 260 and w <= 20 and h <= 24 and near[int(c[i][1]), int(c[i][0])] > 0.34 and (best is None or a > st[best, 4]): best = i
    if best is None: return f
    x, y, w, h, _ = st[best]; cx, cy = x + w / 2, y + min(h, w + 2) / 2
    box = np.zeros(on.shape, np.uint8); box[max(0, y - 3):y + h + 13, max(0, x - 3):x + w + 3] = 1
    hole = cv2.dilate(((V < 100) & (box > 0) & on).astype(np.uint8), np.ones((3, 3), np.uint8)) & box & on.astype(np.uint8)
    hair = (S > 150) & (H < 12) & (V > 60); hole[hair] = 0
    out = f.copy(); q = cv2.inpaint(f[..., :3].copy(), hole, 5, cv2.INPAINT_TELEA); rng = np.random.RandomState(7).randint(-9, 10, on.shape)
    q = np.clip(q.astype(int) + rng[..., None], 0, 255); out[hole > 0, :3] = q[hole > 0]
    K = 4; big = np.zeros((on.shape[0] * K, on.shape[1] * K), np.uint8); P = lambda px, py: (int((px) * K), int((py) * K))
    for a, b in (((-r, -r * .86), (r, r * .9)), ((r * .92, -r), (-r * .9, r * .86))): cv2.line(big, P(cx + a[0], cy + a[1]), P(cx + b[0], cy + b[1]), 255, int(2.9 * K), cv2.LINE_AA)
    m = cv2.resize(big, on.shape[::-1], interpolation=cv2.INTER_AREA) > 120; out[m & on, :3] = (22, 30, 48)
    lit = np.roll(m, 1, 0) & ~m & on; out[lit, :3] = (out[lit, :3] * 0.72).astype(np.uint8)          # (a little shade under the thread)
    return out
ENEMY_ANIM_MEND.update({
    ('gnome', 'attack'): then(lambda fr: fr[:12] + fr[13:], each(lambda f: clear_white(drop_loose(f, 0.03), 3, 215, 40, 0.42))),
    ('mole', 'stance'): then(pick(*range(14), *range(17, 25)), each(lambda f: clear_white(f, 20))), ('mole', 'walk'): each(lambda f: clear_white(f, 20)), ('mole', 'attack'): each(lambda f: clear_white(f, 20)),
    ('scarecrow', 'attack'): each(drop_cut), ('pumpkin', 'attack2'): each(drop_cut),
    ('jackbox', 'stance'): then(pick(0, 1, 2, 5, 6, 7, 8, 13, 14, 15, 20, 21, 22, 23), each(clear_white)),       # (the others have a second crank on its left)
    ('jackbox', 'walk'): each(lambda f: clear_white(drop_loose(f, 0.1))), ('jackbox', 'attack'): each(clear_white),
    ('bilgerat', 'attack'): lambda fr: [round_cut(f, 'R') if 8 <= i <= 11 else f for i, f in enumerate(fr[:8] + fr[9:])],       # (frame 8's a smear)
    ('deckhand', 'stance'): each(lambda f: clear_white(f, 3)), ('deckhand', 'walk'): each(lambda f: clear_white(f, 3)), ('deckhand', 'attack'): each(lambda f: clear_white(f, 3)),
    ('deadgull', 'stance'): each(lambda f: clear_white(f, 12, holes=True)), ('deadgull', 'walk'): each(lambda f: clear_white(f, 12, holes=True)), ('deadgull', 'attack'): each(lambda f: clear_white(f, 12, holes=True)),
    ('candle', 'attack'): some(range(12, 19), lambda f: round_cut(f, 'T', 26)),
    ('cannon', 'stance'): then(pick(*([21] * 7 + [2, 12, 2] + [21] * 5 + [22])), each(lambda f: clear_white(drop_loose(f, 0.02), 3, 235, 20, 0.45))),      # (awake and smouldering, not going off over and over)
    ('cannon', 'walk'): each(lambda f: drop_loose(f, 0.02)),
    ('cannon', 'attack'): some(range(9, 19), lambda f: round_cut(f, 'L', 20)),
    ('weevils', 'stance'): pick(0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1),                                        # (past that the top ones' heads are cut off)
    ('weevils', 'attack'): each(lambda f: clear_white(drop_cut(f), 3, 215, 30)),
    ('glowmoth', 'stance'): each(lambda f: drop_loose(f, 0.01)), ('glowmoth', 'attack'): each(lambda f: drop_loose(f, 0.01)),
    ('molecricket', 'attack'): some((19, 20, 21), lambda f: drop_loose(f, 0.05)),
    ('grub', 'walk'): some((9, 20), lambda f: round_cut(f, 'R', 10, inside=True)), ('grub', 'attack'): each(lambda f: drop_loose(f, 0.02)),
    ('brambleknot', 'walk'): lambda fr: roll(clear_white(fr[4], 2, 150, 40)),
    ('brambleknot', 'stance'): each(lambda f: clear_white(f, 2, 150, 40)), ('brambleknot', 'attack'): each(lambda f: clear_white(f, 2, 150, 40)),
    ('pillbug', 'attack'): lambda fr: fr[:13] + fr[14:],                                                                             # (frame 13's flat on one side)
    ('hornworm', 'attack'): then(lambda fr: fr[:14] + fr[15:], each(lambda f: clear_white(drop_loose(f, 0.02), 4, 235, 14, 0.27))),
    ('cicada', 'stance'): lambda fr: breathe(fr[0]), ('cicada', 'winged'): lambda fr: fr[1:24], ('cicada', 'attack'): each(lambda f: round_cut(f, 'T', 12)),
    # (the Doll, her drips and threads as they were came and went from frame to frame; her halves' heads were cut off flat where they hop)
    ('doll', 'stance'): lambda fr: sway(scraps(no_drips(fr[17]))), ('doll', 'attack'): each(scraps), ('doll', 'attack2'): each(scraps),
    ('dollleft', 'stance'): each(lambda f: scraps(doll_dry(f))), ('dollleft', 'attack'): each(lambda f: round_cut(scraps(drop_cut(gap(f))), 'T', 5, 12)),
    ('dollright', 'stance'): each(lambda f: x_eye(scraps(no_threads(gap(f))))),
    ('dollright', 'attack'): then(lambda fr: fr[:19] + fr[20:], each(lambda f: drop_cut(gap(f))), lambda fr: [scraps(f if 9 <= i <= 11 else no_threads(f)) for i, f in enumerate(fr)], some((6, 7, 8, 11), lambda f: round_cut(f, 'T', 12, 12)), lambda fr: [f if i in (9, 10) else x_eye(f) for i, f in enumerate(fr)]),
})


def enemy_sheet(name):
    """one animated pest's sheet, assets/sprites/enemy_<key>.webp: (key, its ENEMY_ANIM entry), or None without a stance"""
    key, h = ENEMIES[name]
    folder = os.path.join(SRC, 'enemies', name)
    sheets = {k: os.path.join(folder, '%s-%s-spritesheet.png' % (name, ENEMY_ANIM_FROM.get((key, k), k))) for k in ENEMY_ANIM_KINDS}
    sheets = {k: p for k, p in sheets.items() if os.path.exists(p)}
    if 'stance' not in sheets: return None
    A, aframes = {}, []
    x0, y0, x1, y1 = bbox(grid_frames(sheets['stance'], anim_cell(sheets['stance']))[0])
    # (a stance made in 512 px cells, as the beach's of Dec 16 are, is kept at ENEMY_ANIM_KEEP of its height in a
    # fight: sharper than the 256 px ones, but no more than a phone can hold)
    fit = min(1.0, ENEMY_KEEP_OF.get(key, ENEMY_ANIM_KEEP) * h / (y1 - y0)) if anim_cell(sheets['stance']) != 256 else 1.0
    y1 = y0 + (y1 - y0) * fit
    line = float(np.clip(2 * (y1 - y0) / h, 0.95, 1.7)); P = LINE_PAD                      # (its thin black line: about 2 px of the screen's in a fight)
    for ak, p in sheets.items():
        C = anim_cell(p); fr = grid_frames(p, C)
        if (key, ak) in ENEMY_ANIM_PALE:
            least, light, grey, rim, ink = ENEMY_ANIM_PALE[(key, ak)]; fr = [trim_pale(f, least * (C // 256) ** 2, light, grey, rim * (C // 256), ink) for f in fr]
        if (key, ak) in ENEMY_ANIM_LOOSE: fr = [drop_loose(f, ENEMY_ANIM_LOOSE[(key, ak)]) for f in fr]
        if (key, ak) in ENEMY_ANIM_MEND: fr = ENEMY_ANIM_MEND[(key, ak)](fr)
        if C != 256:
            # a sheet made bigger and padded (the pest made smaller in its frame, so a lunge stays in
            # it): scaled so its first frame, its battle stance, is as tall as the stance sheet's
            fx0, fy0, fx1, fy1 = bbox(fr[0]); k = (y1 - y0) / (fy1 - fy0)
            fr = [shrink(f, k) if fit < 1 else cv2.resize(f, (max(1, round(f.shape[1] * k)), max(1, round(f.shape[0] * k))), interpolation=cv2.INTER_AREA) for f in fr]
        if (key, ak) in ENEMY_ANIM_TRIM: fr = [trim_glow()(f) for f in fr]
        if (key, ak) in ENEMY_ANIM_FLIP: fr = [np.ascontiguousarray(f[:, ::-1]) for f in fr]
        ax, ay = foot(fr[0])
        if (key, ak) in ENEMY_ANIM_LEAD: fr = fr[1:]
        if key in ENEMY_HALVED and ak not in ('stance', 'attack', 'two attack'): fr = fr[::2]
        if ak in ENEMY_HALVE_KINDS.get(key, ()): fr = fr[::2]
        for i, f in enumerate(fr): aframes.append(('%s %d' % (ak, i), outline.even_line(cv2.copyMakeBorder(f, P, P, P, P, cv2.BORDER_CONSTANT), line, own_dark=True)))
        A[ak] = {'ax': ax + P, 'ay': ay + P, 'n': len(fr)}
    A['k'] = round(h / (y1 - y0), 4)
    asheet, apos = pack(aframes, 2048)
    cv2.imwrite(os.path.join(OUT, 'enemy_%s.webp' % key), asheet, [cv2.IMWRITE_WEBP_QUALITY, 95])
    for ak in ENEMY_ANIM_KINDS:
        if ak in A: A[ak]['f'] = [apos['%s %d' % (ak, i)] for i in range(A[ak].pop('n'))]
    A['img'] = 'assets/sprites/enemy_%s.webp' % key
    print('enemy animation', key, ', '.join('%s %d' % (k, len(A[k]['f'])) for k in sheets), 'x%.2f' % A['k'],
          '- enemy_%s.webp' % key, asheet.shape[1], 'x', asheet.shape[0])
    return key, A


def build_enemies():
    """enemies.webp (the still pictures) and each animated pest's enemy_<key>.webp"""
    # enemies: background cleared, trimmed and sized for battle, standing on their bottom
    eframes, emeta = [], {}
    for name, f in named_pics('enemies'):
        if name not in ENEMIES: continue
        key, h = ENEMIES[name]
        src = load(f)
        im = remove_checker(src) if name in ENEMY_CHECKERED else remove_edge_colour(src, 8 if key in ENEMY_FLAT else 14, key in ENEMY_FLAT)
        if key in ENEMY_POCKETS: im = clear_low_pockets(im, *ENEMY_POCKETS[key])
        if key in ENEMY_HOLES: im = clear_holes(im, src, ENEMY_HOLES[key])
        if key in ENEMY_GAPS: im = white_gaps(im, src, ENEMY_GAPS[key])
        if (src[..., 3] < 250).mean() <= 0.02:
            im = clear_specks(im, src, *ENEMY_SPECK)
            if key in ENEMY_SPECKS: im = clear_specks(im, src, *ENEMY_SPECKS[key])
        im = trim(im, 0)
        s = h / im.shape[0]
        if s > 1:   # small pixel art: hard-edged enlargement
            im = cv2.resize(im, (round(im.shape[1] * s), round(im.shape[0] * s)), interpolation=cv2.INTER_NEAREST)
        else:
            im = shrink(im, s)
        P = LINE_PAD; q = 2 if key in ENEMY_SMALL else 1
        if q > 1: im = shrink(im, 1 / q)
        ax, ay = foot(im)
        im = outline.even_line(cv2.copyMakeBorder(im, P, P, P, P, cv2.BORDER_CONSTANT), 1.5 / q, own_dark=True)     # (a thin black line round it)
        eframes.append((key, im)); emeta[key] = {'ax': ax + P, 'ay': ay + P, **({'q': q} if q > 1 else {})}
    # their animations: each kind's frames cut to one shared box, standing on the first
    # frame's feet. Each pest's frames go in a sheet of its own (assets/sprites/enemy_<key>.webp),
    # loaded only while that pest is about: all of them in one would be too big to decode on a phone.
    # (several at a time; with names after --enemies just those are made again, and the others keep their lines of art.js)
    only = [n for n in sys.argv[2:] if n in ENEMIES] if ENEMIES_ONLY else []
    eanim = {}
    if only:
        with open(os.path.join(ROOT, 'js', 'data', 'art.js'), encoding='utf-8') as fh: eanim = json.loads(re.search(r'^const ENEMY_ANIM=(.*);', fh.read(), re.M).group(1))
    import concurrent.futures as cf
    with cf.ProcessPoolExecutor(int(os.environ.get('KGS_WORKERS', 4))) as ex:      # (KGS_WORKERS=2 when memory's short)
        for r in ex.map(enemy_sheet, only or list(ENEMIES)):
            if r: eanim[r[0]] = r[1]
    if eframes:
        esheet, epos = pack(eframes)
        cv2.imwrite(os.path.join(OUT, 'enemies.webp'), esheet, [cv2.IMWRITE_WEBP_QUALITY, 95])
        for k in emeta: emeta[k]['r'] = epos[k]
        print('enemies.webp', esheet.shape[1], 'x', esheet.shape[0], '-', ', '.join(sorted(emeta)))
    return emeta, eanim


def build_creatures():
    """creatures.png: the garden's creatures and effects; their frames and kinds"""
    # creatures and garden effects: every non-empty grid cell is a frame, in reading
    # order; all frames share one crop box so the animation doesn't wobble
    frames, cmeta, kind = [], {}, {}
    sheets = [(f, 'creature') for f in sorted(glob.glob(os.path.join(SRC, 'creatures', '*-spritesheet.png')))]
    sheets += [(f, 'fx') for f in sorted(glob.glob(os.path.join(SRC, 'crops', '*-spritesheet.png')))]
    for f, k in sheets:
        name = os.path.basename(f)[:-len('-spritesheet.png')].strip().lower()
        if os.path.exists(os.path.join(os.path.dirname(f), name + ' (pixel)-spritesheet.png')): continue      # (redrawn as pixel art: that one's used)
        name = re.sub(r' \(pixel\)$', '', name)
        if name in GROUND_CREATURES: k = 'fx'
        kind[name] = k
        box = grid_frames(f)
        if name in CREATURE_FLIP: box = [np.ascontiguousarray(x[:, ::-1]) for x in box]
        sc = CREATURE_W.get(name, 54) / box[0].shape[1]
        for i, x in enumerate(box): frames.append((name + ' %d' % i, shrink(x, sc)))
        cmeta[name] = len(box)
    frog = {}
    for f in sorted(glob.glob(os.path.join(SRC, 'creatures', 'new frog', 'Frog *-spritesheet.png'))):
        move = os.path.basename(f)[len('Frog '):-len('-spritesheet.png')].strip().lower()
        a, C = load(f), CREATURE_CELL
        cells = [a[r*C:(r+1)*C, c*C:(c+1)*C] for r in range(a.shape[0] // C) for c in range(a.shape[1] // C)]
        cells = cells[:FROG_KEEP.get(move, len(cells))]
        if move == 'idle': x0, _, x1, _ = bbox(cells[0]); frog['sc'] = FROG_W / (x1 - x0)
        frog[move] = cells
    for move, cells in frog.items():
        if move == 'sc': continue
        name = 'frog ' + move; kind[name] = 'fx'; cmeta[name] = len(cells); frog[move] = []
        for i, x in enumerate(cells):
            x0, y0, x1, y1 = bbox(x); g = shrink(x[y0:y1, x0:x1], frog['sc'])
            frames.append((name + ' %d' % i, g))
            frog[move].append([round((x0 - FROG_FOOT[0]) * frog['sc']), round((y1 - FROG_FOOT[1]) * frog['sc']) - g.shape[0]])
    if frames:
        csheet, cpos = pack(frames)
        cv2.imwrite(os.path.join(OUT, 'creatures.png'), csheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        cmeta = {n: [cpos['%s %d' % (n, i)] + (frog[n[5:]][i] if n.startswith('frog ') else []) for i in range(k)] for n, k in cmeta.items()}
    return cmeta, kind


def build_party():
    """party.webp: the party members' battle frames; and their portraits, expressions and sleeping pictures"""
    # party members: the ready loop, sized by PARTY_FIT on its first frame; the still
    # battle stance is fitted to the width of that first frame and stands where it does.
    # ax,ay is where the feet (or belly) touch the ground, within each frame.
    pframes, pmeta, pfaces, psleep = [], {}, [], []
    for name, F in sorted(party_files().items()):
        if name not in PARTY_IN_GAME:
            print('  party/' + name + ': not in the game yet (add it to PARTY_IN_GAME once it is)'); continue
        if 'ready' not in F: continue
        for own, mk in PARTY_MOVE_NAMES.items():
            if own in F and mk not in F: F[mk] = F[own]
        box = grid_frames(F['ready'])
        if name == 'tex': box = [clear_floor(x) for x in box]
        x0, y0, x1, y1 = bbox(box[0])
        how, size = PARTY_FIT.get(name, ('h', 189))
        sc = size / ((y1 - y0) if how == 'h' else (x1 - x0))
        for i, x in enumerate(box): pframes.append((name + ' %d' % i, shrink(x, sc)))
        ax, ay = round((x0 + x1) / 2 * sc), round(box[0].shape[0] * sc) - 1
        pmeta[name] = {'n': len(box), 'ax': ax, 'ay': ay}
        still = F.get('battle')
        if still:
            im = trim(remove_white(load(still), STANCE_HOLE), 0)
            im = shrink(im, (x1 - x0) * sc / im.shape[1])
            pframes.append((name + ' stance', im))
            # its bottom-centre on the first ready frame's
            pmeta[name]['stance'] = {'bw': im.shape[1], 'ax': im.shape[1] // 2, 'ay': im.shape[0] - 1 + (round(box[0].shape[0] * sc) - round(y1 * sc))}
        # the attack and spell: their first frame is the resting pose, sized and grounded like the ready loop's
        # (a victory loop may not start from the resting pose: it's drawn at the spell's scale,
        # and so is a fumble loop: Tex stuck on his back)
        msc = {}
        for move in ('attack', 'spell', 'victory', 'fumble'):
            hit = F.get(move)
            if not hit: continue
            abox = grid_frames(hit)[::PARTY_FRAME_STEP.get((name, move), 1)]
            if name == 'tex' and move != 'fumble': abox = [clear_floor(x) for x in abox]
            ax0, ay0, ax1, ay1 = bbox(abox[0])
            asc = size / ((ay1 - ay0) if how == 'h' else (ax1 - ax0))
            if move in ('victory', 'fumble'): asc = msc.get('spell', msc.get('attack', sc))
            msc[move] = asc
            small = PARTY_SMALL.get(move, 1)
            for i, x in enumerate(abox): pframes.append((name + ' ' + move + ' %d' % i, shrink(x, asc * small)))
            pmeta[name][move] = {'n': len(abox), 'ax': round((ax0 + ax1) / 2 * asc * small), 'ay': round(ay1 * asc * small) - 1}
            if small != 1: pmeta[name][move]['k'] = small
        # a baby: its still picture and begging loop, BABY_H tall, standing on their bottom-centre
        if F.get('baby'):
            im = trim(remove_white(load(F['baby']), STANCE_HOLE), 0)
            im = shrink(im, BABY_H / im.shape[0])
            pframes.append((name + ' baby', im)); ax, ay = foot(im)
            pmeta[name]['baby'] = {'ax': ax, 'ay': ay}
        # the baby's loops (begging, falling asleep, asleep) are painted at one scale in their
        # cells: all sized by the begging loop's first frame and placed on its feet, so one
        # follows on from another without a jump
        if F.get('babybeg'):
            beg, ox, oy = grid_frames(F['babybeg'], offset=True)
            bx0, by0, bx1, by1 = bbox(beg[0]); bsc = BABY_H / (by1 - by0)
            fx, fy = (bx0 + bx1) / 2 + ox, by1 + oy                  # the feet, in cell px
            for bk, key in (('babybeg', 'beg'), ('babyfallasleep', 'fallasleep'), ('babyasleep', 'asleep')):
                if not F.get(bk): continue
                fr, ox, oy = grid_frames(F[bk], offset=True)
                for i, x in enumerate(fr): pframes.append((name + ' ' + key + ' %d' % i, shrink(x, bsc)))
                pmeta[name][key] = {'n': len(fr), 'ax': round((fx - ox) * bsc), 'ay': round((fy - oy) * bsc) - 1}
        # an egg hatching (in the member's folder, named for the egg): the egg HATCH_H tall
        hatch = next((v for k, v in F.items() if 'hatching' in k), None)
        if hatch:
            fr = grid_frames(hatch)
            ex0, ey0, ex1, ey1 = bbox(fr[0]); hsc = HATCH_H / (ey1 - ey0)
            for i, x in enumerate(fr): pframes.append((name + ' hatch %d' % i, shrink(x, hsc)))
            pmeta[name]['hatch'] = {'n': len(fr), 'ax': round((ex0 + ex1) / 2 * hsc), 'ay': round(ey1 * hsc) - 1, 'eh': HATCH_H}
        # a "portrait 2" wins over the first one, and keeps its whole square (the animal sits
        # smaller in it on purpose), where the first is trimmed to the animal
        for pk, out in (('portrait', name), ('babyportrait', name + '-baby')):
            if F.get(pk + '2'): im = remove_white(load(F[pk + '2']))
            elif F.get(pk): im = trim(remove_white(load(F[pk])), 0)
            else: continue
            cv2.imwrite(os.path.join(OUT, 'portrait_' + out + '.png'), shrink(im, PORTRAIT_H / im.shape[0]),
                        [cv2.IMWRITE_PNG_COMPRESSION, 9])
            pfaces.append(out)
        # curled up asleep (on the bed at home: "<Name> - sleeping"): a still picture of its own,
        # SLEEP_W px wide, drawn at a share of its stance's width (SLEEP_SIZE in 20-friends.js)
        if F.get('sleeping'):
            im = trim(remove_white(load(F['sleeping']), SLEEP_HOLE), 0)
            im = cv2.copyMakeBorder(shrink(im, SLEEP_W / im.shape[1]), 4, 4, 4, 4, cv2.BORDER_CONSTANT)
            cv2.imwrite(os.path.join(OUT, name + '_sleeping.png'), outline.even_line(im, 2, own_dark=True), [cv2.IMWRITE_PNG_COMPRESSION, 9])
            psleep.append(name)
    # expressions for talk: party/<Name>/<name>-portrait-<expression>.png|jpg, trimmed like the
    # portrait and saved as portrait_<id>-<expression> ("battle shout" -> kaitlyn-battle-shout);
    # one with a checkerboard painted in behind it has that cleared instead of white
    for d in sorted(glob.glob(os.path.join(glob.escape(os.path.join(SRC, 'party')), '*', ''))):
        mid = PARTY_IDS.get(os.path.basename(os.path.dirname(d)).strip().lower(), os.path.basename(os.path.dirname(d)).strip().lower())
        if mid not in PARTY_IN_GAME: continue
        for f in sorted(glob.glob(os.path.join(glob.escape(d), '*.*'))):
            mm = re.match(r'.*portrait\s*-\s*(.+)$', os.path.splitext(os.path.basename(f))[0], re.I)
            if not mm or os.path.splitext(f)[1].lower() not in PIC_EXT: continue
            out = mid + '-' + re.sub(r'\s+', '-', mm.group(1).strip().lower())
            a = load(f)
            edge = np.concatenate([a[0, :, :3], a[-1, :, :3], a[:, 0, :3], a[:, -1, :3]])
            im = remove_checker(a) if np.median(edge, axis=0).min() < 235 else remove_white(a)
            if mid == 'kaitlyn': im = keep_undershirt(im, a)
            if mid in PORTRAIT_HOLES: im = clear_holes(im, a, PORTRAIT_HOLES[mid] + PORTRAIT_HOLES_OF.get(out, []), 90, 35)
            im = trim(im, 0)
            cv2.imwrite(os.path.join(OUT, 'portrait_' + out + '.png'), shrink(im, PORTRAIT_H / im.shape[0]),
                        [cv2.IMWRITE_PNG_COMPRESSION, 9])
            pfaces.append(out)
    # a thin black line round each (outline.py), with room for it; Kaitlyn's goes on when build_style.py
    # packs her frames in a sheet of their own
    P = LINE_PAD
    for i, (n, im) in enumerate(pframes):
        im = cv2.copyMakeBorder(im, P, P, P, P, cv2.BORDER_CONSTANT)
        if not n.startswith('kaitlyn '): im = outline.even_line(im, 0.6 if ' fumble ' in n else outline.BATTLE_T, own_dark=True)
        pframes[i] = (n, im)
    for d in pmeta.values():
        for o in [d] + [v for v in d.values() if isinstance(v, dict)]:
            if 'ax' in o: o['ax'] += P; o['ay'] += P
        if 'stance' in d: d['stance']['bw'] = round(d['stance']['bw'])
    if pframes:
        psheet, ppos = pack(pframes)
        # lossy WebP (with alpha) is well under half the size of a PNG for these painted frames;
        # quality 85 looks the same as 95 at the 2x they're drawn, and is 30% smaller
        cv2.imwrite(os.path.join(OUT, 'party.webp'), psheet, [cv2.IMWRITE_WEBP_QUALITY, 85])
        for n, d in pmeta.items():
            d['ready'] = [ppos['%s %d' % (n, i)] for i in range(d.pop('n'))]
            if 'stance' in d: d['stance']['r'] = ppos[n + ' stance']
            for move in ('attack', 'spell', 'victory', 'fumble'):
                if move in d: d[move]['f'] = [ppos['%s %s %d' % (n, move, i)] for i in range(d[move].pop('n'))]
            if 'baby' in d: d['baby']['r'] = ppos[n + ' baby']
            for key in ('beg', 'fallasleep', 'asleep', 'hatch'):
                if key in d: d[key]['f'] = [ppos['%s %s %d' % (n, key, i)] for i in range(d[key].pop('n'))]
    return pmeta, pfaces, psleep, (psheet if pframes else None)


def main():
    meta, smeta, sheet, crops, ssheet, shop = build_items()

    cmeta, kind = build_creatures()
    pmeta, pfaces, psleep, psheet = build_party()
    emeta, eanim = build_enemies()

    # battle backdrops (backdrops/<season>, and backdrops/mountain_<season> for fights on the
    # mountain; loose or a folder holding one picture), the rhythm game's background and its four
    # note gems (rhythm/background, rhythm/notes), and maps of other places
    # (maps/<place>_<season>): JPEGs for the game, no wider than the screen needs
    def save_jpg(src, out, maxw=SCENE_W):
        a = load(src); s = min(1.0, maxw / a.shape[1])
        im = shrink(a, s) if s < 1 else a
        al = im[..., 3:4] / 255.0
        cv2.imwrite(out, (im[..., :3] * al).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
    os.makedirs(os.path.join(ROOT, 'assets', 'scenes'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'assets', 'places'), exist_ok=True)
    backs = []
    for k, f in named_pics('backdrops'):
        k = '_'.join(k.split()); backs.append(k)
        save_jpg(f, os.path.join(ROOT, 'assets', 'scenes', 'backdrop_' + k + '.jpg'))
    # the newest version wins: background 3, then 2, then the first
    bg = (find_pic(os.path.join(SRC, 'rhythm', 'background 3')) or find_pic(os.path.join(SRC, 'rhythm', 'background 2'))
          or find_pic(os.path.join(SRC, 'rhythm', 'background')))
    if bg: save_jpg(bg, os.path.join(ROOT, 'assets', 'scenes', 'rhythm_bg.jpg'))
    wide = find_pic(os.path.join(SRC, 'rhythm', 'background wide'))      # (the same meadow from further back, for a wide screen)
    if wide: save_jpg(wide, os.path.join(ROOT, 'assets', 'scenes', 'rhythm_bg_wide.jpg'))
    nmeta = []
    gems = find_pic(os.path.join(SRC, 'rhythm', 'notes'))
    if gems:
        a = remove_white(load(gems), 0)
        n, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 128).astype(np.uint8), connectivity=8)
        big = sorted(range(1, n), key=lambda i: -st[i, 4])[:4]
        cells = []
        for i in sorted(big, key=lambda i: st[i, 0]):           # left to right: one per lane
            x, y, w, h = st[i, :4]
            g = a[max(0, y - 2):y + h + 2, max(0, x - 2):x + w + 2]
            cells.append(shrink(g, 96 / max(g.shape[:2])))
        gsheet, gpos = pack([('gem %d' % i, c) for i, c in enumerate(cells)], width=512)
        cv2.imwrite(os.path.join(OUT, 'notes.png'), gsheet, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        nmeta = [gpos['gem %d' % i] for i in range(len(cells))]
    M = build_maps()
    season_walls, tr, azones, pcols, hcol, fronts, pmaps = (M[k] for k in ('season_walls', 'tr', 'azones', 'pcols', 'hcol', 'fronts', 'pmaps'))

    # the rhythm game's flute (rhythm/flute: the hit line, end to end across the screen) and
    # vine (rhythm/vine: climbing both sides as the combo grows), loose or in a one-picture folder;
    # the wooden rail down each side (rhythm/rail: one whole pillar, stacked end to end) and the
    # rating's ink stamp (rhythm/stamp: an empty ring, tinted to the rank's colour)
    RHY_SIZE = {'flute': ('w', 1044), 'vine': ('h', 600), 'rail': ('w', 126), 'stamp': ('w', 300)}
    rpics = []
    for name, f in named_pics('rhythm'):
        if name not in RHY_SIZE: continue
        im = trim(remove_white(load(f), 40, soft_holes=True))
        side, px_ = RHY_SIZE[name]
        im = shrink(im, min(1.0, px_ / im.shape[1] if side == 'w' else px_ / im.shape[0]))
        cv2.imwrite(os.path.join(OUT, 'rhythm_' + name + '.png'), im, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        rpics.append(name); print('rhythm_' + name + '.png', im.shape[1], 'x', im.shape[0])

    # story pictures: flattened onto black and saved as JPEG at screen width
    os.makedirs(os.path.join(ROOT, 'assets', 'scenes'), exist_ok=True)
    scene_names = []
    for f in pics('scenes'):
        a = load(f); s = SCENE_W / a.shape[1]
        im = shrink(a, s); al = im[..., 3:4] / 255.0
        flat = (im[..., :3] * al).astype(np.uint8)
        name = '_'.join(os.path.splitext(os.path.basename(f))[0].strip().lower().split())
        cv2.imwrite(os.path.join(ROOT, 'assets', 'scenes', name + '.jpg'), flat, [cv2.IMWRITE_JPEG_QUALITY, 88])
        print('scene', name, flat.shape[1], 'x', flat.shape[0]); scene_names.append(name)
    wide_pics = build_wide(backs, scene_names)

    fmeta = build_tackle()
    flutes = build_flutes()
    # the title logo: logo (with the words) or logo frame (the game writes the words on it)
    logo_kind = None
    for lk, name in (('words', 'logo'), ('frame', 'logo frame')):
        f = find_pic(os.path.join(SRC, name))
        if not f: continue
        im = cut_logo(load(f)); im = shrink(im, min(1.0, 1020 / im.shape[1]))
        cv2.imwrite(os.path.join(OUT, 'logo.png'), im, [cv2.IMWRITE_PNG_COMPRESSION, 9])
        logo_kind = lk; print('logo.png', im.shape[1], 'x', im.shape[0], '(' + lk + ')')
        break

    # townsfolk portraits (people/<Name>, or people/<Name>/ holding one picture), as tall as Kaitlyn's.
    # A loose picture's version number goes ("Gus 3" is Gus). The folders of those with their own
    # walking art (FOLK in build_people.py) hold several pictures, so they're left to that.
    people = {}
    for name, f in named_pics('people'):
        name = re.sub(r'\s+\d+$', '', name)
        fn = 'portrait_' + '-'.join(''.join(ch if ch.isalnum() else ' ' for ch in name).split()) + '.png'
        im = trim(remove_white(load(f), 150), 0)                 # and the white caught between strands of hair
        cv2.imwrite(os.path.join(OUT, fn), shrink(im, PORTRAIT_H / im.shape[0]), [cv2.IMWRITE_PNG_COMPRESSION, 9])
        people[name] = 'assets/sprites/' + fn

    with open(os.path.join(ROOT, 'js', 'data', 'art.js'), 'w', encoding='utf-8') as fh:
        fh.write('/* Made by tools/build_art.py: sheet positions [x,y,w,h] in device px;\n'
                 '   ax,ay is where a crop/soil/stand picture stands on the ground. */\n')
        fh.write('const CROP_ART=' + json.dumps(meta, separators=(',', ':')) + ';\n')
        fh.write('const SHOP_ART=' + json.dumps(smeta, separators=(',', ':')) + ';\n')
        fh.write('const CREATURE_ART=' + json.dumps({n: v for n, v in cmeta.items() if kind[n] == 'creature'}, separators=(',', ':')) + ';\n')
        fh.write('const FX_ART=' + json.dumps({n: v for n, v in cmeta.items() if kind[n] == 'fx'}, separators=(',', ':')) + ';\n')
        fh.write('const PARTY_ART=' + json.dumps(pmeta, separators=(',', ':')) + ';\n')
        fh.write('const PARTY_PORTRAITS=' + json.dumps(sorted(pfaces)) + ';\n')
        fh.write('const PARTY_SLEEPING=' + json.dumps(sorted(psleep)) + ';\n')
        fh.write('const ENEMY_ART=' + json.dumps(emeta, separators=(',', ':')) + ';\n')
        fh.write('const ENEMY_ANIM=' + json.dumps(eanim, separators=(',', ':')) + ';\n')
        fh.write('const NOTE_ART=' + json.dumps(nmeta, separators=(',', ':')) + ';\n')
        fh.write('const PLACE_MAPS=' + json.dumps(pmaps, separators=(',', ':')) + ';\n')
        fh.write('const GARDEN_ZONES=' + ('true' if tr else 'false') + ';\n')
        fh.write('const FISH_ART=' + json.dumps(fmeta, separators=(',', ':')) + ';\n')
        fh.write('const PLACE_COLS=' + json.dumps(pcols) + ';\n')
        fh.write('const SEASON_WALLS=' + json.dumps(season_walls) + ';\n')
        fh.write('const ZONE_DESTS=' + json.dumps(list(ZONE_DESTS)) + ';\n')
        fh.write('const AREA_ZONES=' + json.dumps(azones) + ';\n')
        fh.write('const SCENES=' + json.dumps(sorted(scene_names)) + ';\n')
        fh.write('const WIDE_PICS=' + json.dumps(wide_pics) + ';\n')
        fh.write('const TITLE_LOGO=' + json.dumps(logo_kind) + ';\n')
        fh.write('const BACKDROPS=' + json.dumps(sorted(backs)) + ';\n')
        fh.write('const RHYTHM_BG=' + ('true' if bg else 'false') + ';\n')
        fh.write('const RHYTHM_PICS=' + json.dumps(sorted(rpics)) + ';\n')
        fh.write('const FRONT_LAYERS=' + json.dumps(fronts) + ';\n')
        fh.write('const HOUSE_MASK=' + ('true' if hcol else 'false') + ';\n')
        fh.write('const PEOPLE_PORTRAITS=' + json.dumps(people, separators=(',', ':')) + ';\n')
        if flutes:
            fh.write('const FLUTE_META=' + json.dumps(flutes['meta'], separators=(',', ':')) + ';\n')
            fh.write('const FLBIG_META=' + json.dumps(flutes['big'], separators=(',', ':')) + ';\n')
            fh.write('const FLUTE_PTR=' + json.dumps(flutes['ptr'], separators=(',', ':')) + ';\n')
    print('crops.png', sheet.shape[1], 'x', sheet.shape[0], '-', len(crops), 'pictures:', ', '.join(sorted(meta)))
    print('shop_items.webp', ssheet.shape[1], 'x', ssheet.shape[0], '-', len(shop), 'pictures')
    print('creatures.png', ', '.join('%s %d frames' % (n, len(v)) for n, v in cmeta.items()))
    if psheet is not None:
        print('party.webp', psheet.shape[1], 'x', psheet.shape[0], '-',
              ', '.join('%s %d frames%s' % (n, len(d['ready']), ' + stance' if 'stance' in d else '') for n, d in pmeta.items()))


def maps_only():
    """just the places (build_maps), and just their lines of js/data/art.js"""
    M = build_maps()
    lines = {'PLACE_MAPS': json.dumps(M['pmaps'], separators=(',', ':')), 'GARDEN_ZONES': 'true' if M['tr'] else 'false',
             'PLACE_COLS': json.dumps(M['pcols']), 'SEASON_WALLS': json.dumps(M['season_walls']), 'ZONE_DESTS': json.dumps(list(ZONE_DESTS)),
             'AREA_ZONES': json.dumps(M['azones']), 'FRONT_LAYERS': json.dumps(M['fronts']), 'HOUSE_MASK': 'true' if M['hcol'] else 'false'}
    path = os.path.join(ROOT, 'js', 'data', 'art.js')
    with open(path, encoding='utf-8', newline='') as fh: txt = fh.read()
    for k, v in lines.items():
        txt, n = re.subn(r'^const ' + k + r'=[^\r\n]*;(?=\r?$)', lambda m: 'const ' + k + '=' + v + ';', txt, flags=re.M)
        if n != 1: raise SystemExit('art.js has no line for ' + k)
    with open(path, 'w', encoding='utf-8', newline='') as fh: fh.write(txt)
    print('art.js: ' + ', '.join(lines))


# Wide paintings (Dec 20, 2026): 16:9 ones for the wide screen, `backdrops wide/<key>` and `scenes wide/<name>` in the
# art folder, keyed as the tall ones are. Each is built twice: whole, as <file>_wide.jpg (WIDE_PICS in art.js lists
# them), and, when there's no tall painting of the same name in backdrops/ or scenes/, a tall 3:4 piece of it in its
# place (WIDE_CROP: how far across the piece's middle is). Their edges fade into the paper: trimmed (WIDE_EDGE).
WIDE_W, WIDE_EDGE = 1920, 0.016
WIDE_CROP = {'spring': .5, 'summer': .5, 'fall': .5, 'winter': .5, 'mountain': .5, 'fishing': .62, 'fishing_bay': .53}


def build_wide(backs, names):
    """the wide paintings; backs and names (the tall ones made already) gain those cut from wide ones"""
    out, made = os.path.join(ROOT, 'assets', 'scenes'), []
    for folder, have, pre in (('backdrops wide', backs, 'backdrop_'), ('scenes wide', names, '')):
        for k, f in named_pics(folder):
            k = '_'.join(k.split()); a = load(f)[..., :3]
            H, W = a.shape[:2]; ex, ey = round(W * WIDE_EDGE), round(H * WIDE_EDGE)
            a = a[ey:H - ey, ex:W - ex].astype(np.uint8); H, W = a.shape[:2]
            jpg = lambda name, im: cv2.imwrite(os.path.join(out, name + '.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 88])
            jpg(pre + k + '_wide', cv2.resize(a, (WIDE_W, round(H * WIDE_W / W)), interpolation=cv2.INTER_AREA)); made.append(pre + k)
            if k not in have:
                w = round(H * 3 / 4); x = round(min(max(WIDE_CROP.get(k, WIDE_CROP.get(k.split('_')[0], .5)) * W - w / 2, 0), W - w))
                jpg(pre + k, cv2.resize(a[:, x:x + w], (SCENE_W, SCENE_W * 4 // 3), interpolation=cv2.INTER_AREA)); have.append(k)
            print('wide', pre + k)
    return sorted(made)


def scenes_only():
    """just the battle backdrops (backdrops/) and the scenes (scenes/: story pictures, the fishing
    backdrops), as main() makes them, and their lines of js/data/art.js (BACKDROPS, SCENES)"""
    out = os.path.join(ROOT, 'assets', 'scenes'); os.makedirs(out, exist_ok=True)
    backs, names = [], []
    for k, f in named_pics('backdrops'):
        k = '_'.join(k.split()); backs.append(k)
        a = load(f); sc = min(1.0, SCENE_W / a.shape[1]); im = shrink(a, sc) if sc < 1 else a
        cv2.imwrite(os.path.join(out, 'backdrop_' + k + '.jpg'), (im[..., :3] * (im[..., 3:4] / 255.0)).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
        print('backdrop', k)
    for f in pics('scenes'):
        a = load(f); im = shrink(a, SCENE_W / a.shape[1])
        name = '_'.join(os.path.splitext(os.path.basename(f))[0].strip().lower().split())
        cv2.imwrite(os.path.join(out, name + '.jpg'), (im[..., :3] * (im[..., 3:4] / 255.0)).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])
        names.append(name); print('scene', name)
    wide = build_wide(backs, names)
    path = os.path.join(ROOT, 'js', 'data', 'art.js')
    with open(path, encoding='utf-8', newline='') as fh: txt = fh.read()
    for k, v in (('SCENES', json.dumps(sorted(names))), ('BACKDROPS', json.dumps(sorted(backs))), ('WIDE_PICS', json.dumps(wide))):
        txt, n = re.subn(r'^const ' + k + r'=[^\r\n]*;(?=\r?$)', lambda m: 'const ' + k + '=' + v + ';', txt, flags=re.M)
        if n != 1: raise SystemExit('art.js has no line for ' + k)
    with open(path, 'w', encoding='utf-8', newline='') as fh: fh.write(txt)
    print('art.js: SCENES, BACKDROPS, WIDE_PICS')


def art_lines(lines):
    """rewrite just these lines (const NAME=...;) of js/data/art.js"""
    path = os.path.join(ROOT, 'js', 'data', 'art.js')
    with open(path, encoding='utf-8', newline='') as fh: txt = fh.read()
    for k, v in lines.items():
        txt, n = re.subn(r'^const ' + k + r'=[^\r\n]*;(?=\r?$)', lambda m: 'const ' + k + '=' + v + ';', txt, flags=re.M)
        if n != 1: raise SystemExit('art.js has no line for ' + k)
    with open(path, 'w', encoding='utf-8', newline='') as fh: fh.write(txt)
    print('art.js: ' + ', '.join(lines))


def enemies_only():
    """just the pests (build_enemies), and their lines of js/data/art.js"""
    emeta, eanim = build_enemies()
    art_lines({'ENEMY_ART': json.dumps(emeta, separators=(',', ':')), 'ENEMY_ANIM': json.dumps(eanim, separators=(',', ':'))})


def items_only():
    """just the crops' and shop items' pictures (build_items), and their lines of js/data/art.js"""
    meta, smeta = build_items()[:2]
    art_lines({'CROP_ART': json.dumps(meta, separators=(',', ':')), 'SHOP_ART': json.dumps(smeta, separators=(',', ':'))})


def party_only():
    """just the party members (build_party), and their lines of js/data/art.js"""
    pmeta, pfaces, psleep, _ = build_party()
    art_lines({'PARTY_ART': json.dumps(pmeta, separators=(',', ':')), 'PARTY_PORTRAITS': json.dumps(sorted(pfaces)), 'PARTY_SLEEPING': json.dumps(sorted(psleep))})


def creatures_only():
    """just the garden's creatures and effects (build_creatures), and their lines of js/data/art.js"""
    cmeta, kind = build_creatures()
    art_lines({'CREATURE_ART': json.dumps({n: v for n, v in cmeta.items() if kind[n] == 'creature'}, separators=(',', ':')),
               'FX_ART': json.dumps({n: v for n, v in cmeta.items() if kind[n] == 'fx'}, separators=(',', ':'))})


if __name__ == '__main__':
    (maps_only() if MAPS_ONLY else scenes_only() if SCENES_ONLY else enemies_only() if ENEMIES_ONLY
     else items_only() if ITEMS_ONLY else party_only() if PARTY_ONLY else creatures_only() if CREATURES_ONLY else main())
