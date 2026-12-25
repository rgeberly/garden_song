"""The sea cave's two places (Dec 24, 2026; the user's plan: from Bottlenose Cove's cave mouth, round behind a waterfall, to Panama's boat): walls and
props traced in each painting's px (cave.png, grotto.png, 4032 x 2268), as den_map.py is for Bigfoot's Den: cut by livewire.py and built by
scene_maps.py's `wired`. (x, y, 1): straight on to the next point. The game's side: js/98-sea-cave.js (the falling water is drawn there, over her)."""
import numpy as np
import dungeon_places as DP


def ring(x, y, rx=25, ry=9): return {'e': (x, y, rx, ry)}


def smooth(p, n=8):
    P = np.array(p, float); o = []
    for i in range(len(P)):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(tuple(int(round(v)) for v in 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return o


def rock(x, y, rx, ry): return [(int(x + rx * a), int(y + ry * b)) for a, b in ((-1, .5), (-.8, -.5), (-.2, -1), (.5, -.8), (1, 0), (.8, .6))]


class SeaCave(DP.Map):
    """the big cave: in from the cove at the left; round behind the falls by the ledge, whose start a boulder hides, to the doorway behind the water"""
    OPEN = [smooth([(-60, 1330), (350, 1330), (700, 1240), (1050, 1120), (1330, 1060), (1480, 1100), (1440, 1300), (1560, 1440), (1900, 1520), (2300, 1520), (2640, 1430), (2860, 1290), (3200, 1200), (3560, 1180), (3780, 1260), (3820, 1420), (3640, 1540), (3300, 1620), (3080, 1760), (3000, 1960), (2700, 2110), (2200, 2160), (1500, 2170), (900, 2130), (500, 1980), (250, 1820), (-60, 1790)]),
            [(1300, 960), (1440, 920), (2440, 920), (2540, 960), (2520, 1075), (1540, 1085), (1500, 1180), (1320, 1180)], [(2150, 870), (2360, 870), (2360, 960), (2150, 960)]]
    BASE = {'pool at the front': ring(1130, 1830, 300, 120), 'pool by the rock': ring(2560, 1840, 250, 95), 'pool at the back': ring(3150, 1400, 170, 60), 'plunge pool': ring(2060, 1290, 560, 160),
            'boulder by the ledge': ring(1235, 1105, 95, 26), 'boulder by the chest': ring(3560, 1360, 115, 28), 'boulder by the wall': ring(640, 1360, 95, 26), 'boulder by the pool': ring(2900, 1665, 95, 24)}
    WIRE = {'boulder by the ledge': (1108, [smooth(rock(1255, 1075, 120, 95), 4)], []), 'boulder by the chest': (1362, [smooth(rock(3560, 1330, 130, 90), 4)], []),
            'boulder by the wall': (1362, [smooth(rock(640, 1330, 110, 80), 4)], []), 'boulder by the pool': (1668, [smooth(rock(2900, 1640, 110, 70), 4)], [])}
    EXITS = {'cove': [(0, 1290), (190, 1290), (190, 1830), (0, 1830)], 'grotto': [(2150, 860), (2360, 860), (2360, 950), (2150, 950)]}


class Grotto(DP.Map):
    """behind the falls: dark sand past a skull and what's left of a treasure, and out along the jetty to Panama's boat"""
    OPEN = [smooth([(-60, 1130), (300, 1140), (620, 1080), (900, 960), (1250, 900), (1700, 880), (2060, 930), (2200, 1060), (2240, 1200), (2420, 1290), (2720, 1330), (2760, 1450), (2560, 1540), (2420, 1660), (2200, 1850), (1800, 2020), (1300, 2060), (900, 1960), (620, 1760), (380, 1560), (-60, 1480)]),
            [(2600, 1330), (3440, 1330), (3440, 1465), (2600, 1465)]]
    BASE = {'the chest': [(1470, 900), (1770, 900), (1770, 985), (1470, 985)], 'the skull': ring(1362, 1572, 70, 26), 'old boat': [(1950, 1800), (2120, 1720), (2330, 1660), (2340, 1700), (2200, 1795), (2040, 1875)],
            'lantern': ring(980, 1000, 22, 10), 'lantern by the jetty': ring(2560, 1290, 22, 10)}
    WIRE = {'the skull': (1580, [smooth([(1290, 1560), (1300, 1500), (1360, 1475), (1420, 1500), (1430, 1550), (1395, 1590), (1330, 1590)], 4)], []),
            'old boat': ([(1960, 1830), (2150, 1760), (2340, 1690)], [smooth([(1960, 1800), (2120, 1700), (2320, 1640), (2340, 1690), (2200, 1790), (2040, 1870)], 4)], [])}
    EXITS = {'seacave': [(0, 1090), (180, 1090), (180, 1510), (0, 1510)]}


MAPS = {'seacave': SeaCave, 'grotto': Grotto}
