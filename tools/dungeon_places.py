"""The four story dungeons' places (Dec 24, 2026; the plan: drafts/dungeons-draft.md), one line each, read by build_art.py, map_edit.py,
new_places.py, map_check.py and scene_maps.py, so a place is described to all of them once. The game's side of it is DUNGEON_PLACES in
js/89-dungeons.js: keep the two in step (its size and hers).

  key: (name, folder of maps/, its painting there, (w, h) world px, (her size at the top, at the bottom: 1 is 69 px tall), its colour in
       others' transitions pictures)
Its walls, ways out, props and front layer are maps/<folder>/<key>_collision, _transitions, _props, _front; what's traced is <dungeon>_map.py's
(well_map.py, ship_map.py, catacombs_map.py, roots_map.py, cave_map.py: the sea cave, the way to the ship), one class of tables a place, as den_map.py's are for Bigfoot's Den."""

PLACES = {
    'wellbottom': ('Down the Well', 'well', 'bottom', (480, 480), (1.10, 1.45), (30, 60, 200)),
    'crawl': ('The Crawl', 'well', 'crawl2', (900, 506), (1.40, 1.85), (200, 30, 60)),
    'playroom': ('The Playroom', 'well', 'playroom', (900, 506), (1.40, 1.85), (60, 200, 30)),
    'shipdeck': ('The Fermata', 'ship', 'deck', (900, 506), (1.10, 1.38), (0, 90, 160)),
    'gundeck': ('The Gun Deck', 'ship', 'gun deck', (900, 506), (1.10, 1.38), (160, 0, 90)),
    'galley': ('The Galley', 'ship', 'galley', (420, 420), (1.30, 1.65), (90, 160, 0)),
    'hold': ('The Hold', 'ship', 'hold', (900, 506), (1.10, 1.38), (0, 220, 220)),
    'quarterdeck': ('The Quarterdeck', 'ship', 'quarterdeck', (900, 506), (1.08, 1.38), (220, 0, 220)),
    'catstair': ('The Catacombs', 'catacombs', 'stair', (540, 720), (0.75, 1.42), (120, 0, 60)),
    'gallery': ('The Long Gallery', 'catacombs', 'gallery', (960, 540), (1.05, 1.40), (0, 60, 120)),
    'chapel': ('The Lost Chapel', 'catacombs', 'chapel', (660, 660), (0.68, 1.46), (60, 120, 0)),
    'library': ('The Sunken Library', 'catacombs', 'library', (960, 540), (1.12, 1.52), (255, 90, 0)),
    'heartsdoor': ('The Five-Hearts Door', 'catacombs', 'hearts door', (620, 620), (0.75, 1.40), (0, 255, 90)),
    'banquet': ('The Banquet Hall', 'catacombs', 'banquet', (960, 540), (1.05, 1.40), (90, 0, 180)),
    'rootfall': ('Under the Heartwood', 'roots', 'fall', (600, 800), (1.00, 1.40), (255, 0, 130)),
    'mossgarden': ('The Moss Garden', 'roots', 'moss garden', (600, 600), (1.10, 1.45), (130, 255, 0)),
    'knots': ('The Knots', 'roots', 'knots', (960, 540), (1.00, 1.30), (0, 130, 255)),
    'handshall': ('The Hall of Hands', 'roots', 'hands', (960, 540), (1.05, 1.40), (180, 180, 0)),
    'otherside': ('The Other Side', 'roots', 'other side', (500, 500), (1.20, 1.55), (0, 180, 100)),
    'nest': ('The Nest', 'roots', 'nest', (960, 540), (1.05, 1.40), (180, 0, 180)),
    'seacave': ('The Sea Cave', 'sea cave', 'cave', (960, 540), (0.80, 1.35), (120, 255, 120)),
    'grotto': ('Behind the Falls', 'sea cave', 'grotto', (960, 540), (0.85, 1.35), (255, 120, 255)),
    'emptyhouse': ('The Empty House', 'empty house', 'house', (600, 600), (0.90, 1.62), (200, 110, 190)),
}
KEYS = tuple(PLACES)
name = lambda k: PLACES[k][0]
size = lambda k: PLACES[k][3]
COLS = {k: v[5] for k, v in PLACES.items()}


class Map:
    """what scene_maps.py's `wired` reads of a place, all in its painting's px (see den_map.py, backlane_map.py and town_map.py for how each is
    written): WIRE each thing's foot and outline (props), BASE its whole footprint, OPEN the ground, EXITS {place: patch}, BACK what's behind her
    wherever she stands (only checked against), GROW how far a cut may grow past its line"""
    WIRE, BASE, OPEN, EXITS, BACK, GROW, LEAF, PLANTS, INK, SEASON, BASE_SEASON, BARE, BARE_OFF = {}, {}, [], {}, {}, {}, {}, {}, {}, {}, {}, (), {}
