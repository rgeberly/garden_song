#!/usr/bin/env python3
"""The other places' moving water, and the Bistro's oven (Dec 18, 2026): python tools/build_waters.py [keys] [--check DIR]

Mount Smoky's and the village's are tools/build_falls.py's; this makes the quieter ones, from the game's own
copies of the paintings (assets/places/<key>.jpg), for drawCalm in js/28-water.js:
  assets/sprites/calm_<key>.webp, _mask.webp   the water alone (what stands in it and its banks filled in), and where it
                                               shows, over how near the middle it is, over where she'd
                                               be reflected (not on the lily pads)
  js/data/waters.js                            STILLS: each one's place in its painting, and where it glints
  assets/sprites/fire_<key>.webp               the Bistro oven's and the Tipsy Toad hearth's flames (FIRES)
  assets/sprites/refl_town.webp                the fountain's basin, for her reflection (BASIN)
All points are px of those copies. `water`: traced round; `not_`: what stands in it (`traced`: the same, along its painted outline; `blades`: where reeds stand in it, picked out leaf by leaf); `clean`: where the painting's
own rings and drops are taken out, as the game draws moving ones there. `flow`: a stream (it ripples and runs, as
`run` says: [down to y, across, down]); the rest is still, or nearly. Run it again if a painting changes."""
import os, sys, json
from multiprocessing import Pool
import build_falls as BF, livewire as LW
import cv2, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from build_falls import poly, sm, lum, ROOT
S = os.path.join(ROOT, 'assets', 'sprites')
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]

W = {
 'deepwoods_spring': dict(flow=1, run=[[590, 0.35, 0.94], [5000, 0.94, 0.34]], water=[
    [(262,476),(285,470),(302,480),(335,478),(352,486),(345,500),(337,505),(337,528),(345,548),(356,561),(385,565),(402,574),(422,577),(426,590),(450,596),(468,598),(492,604),(503,615),(480,622),(466,634),(466,645),(440,640),(425,655),(400,645),(380,648),(355,655),(330,648),(314,640),(312,620),(300,602),(290,596),(298,575),(300,550),(292,528),(275,512),(258,506),(250,490)],
    [(512,674),(522,656),(548,657),(566,648),(570,658),(590,664),(622,667),(645,664),(682,676),(715,682),(742,690),(752,702),(790,708),(803,712),(815,722),(838,726),(855,732),(848,748),(856,768),(880,775),(922,780),(960,795),(1000,806),(1005,830),(940,830),(880,826),(848,828),(836,808),(826,794),(800,788),(775,790),(760,786),(754,765),(744,737),(726,722),(690,728),(650,738),(622,748),(606,736),(585,730),(560,726),(530,712),(508,706),(504,690)]],
    not_=[[(310,490),(325,483),(340,490),(333,499),(317,499)], [(400,612),(417,601),(441,602),(454,612),(446,624),(411,623)],
          [(596,718),(611,704),(632,699),(653,706),(662,718),(641,730),(611,729)], [(666,696),(681,683),(697,686),(702,698),(684,704)],
          [(792,758),(805,746),(822,745),(836,756),(837,770),(799,770)], [(820,748),(832,738),(849,741),(852,752),(832,756)], [(758,765),(772,756),(784,764),(779,774),(763,774)], [(528,674),(543,670),(548,679),(532,683)]]),
 'den': dict(water=[
    [(160,1560),(250,1560),(330,1566),(390,1565),(395,1600),(430,1617),(490,1614),(540,1604),(553,1624),(600,1649),(690,1654),(741,1652),(741,1682),(772,1704),(846,1739),(860,1768),(888,1800),(866,1818),(830,1848),(812,1862),(750,1856),(676,1876),(645,1908),(634,1955),(600,1964),(530,1973),(500,1990),(412,1965),(392,1945),(396,1905),(367,1858),(310,1842),(253,1857),(222,1893),(212,1860),(192,1822),(166,1836),(157,1845),(152,1800),(148,1740),(129,1700),(134,1660),(148,1600)],
    box(308,1541,329,1570)],
    not_=[[(512,1908),(533,1882),(570,1867),(622,1887),(635,1905),(602,1922),(558,1924)], [(598,1850),(618,1834),(656,1832),(678,1848),(652,1865),(613,1864)], [(214,1520),(246,1520),(244,1612),(234,1622),(225,1612)]],
    clean=[[(322 + 260 * np.cos(q), 1728 + 88 * np.sin(q)) for q in np.linspace(0, 6.28, 40)], box(300,1541,336,1740), box(222,1622,256,1740)]),
 'swamp': dict(water=[
    [(650,505),(664,484),(712,478),(718,440),(708,400),(645,330),(608,300),(612,252),(640,238),(778,244),(782,292),(856,300),(842,326),(850,340),(985,342),(990,355),(1075,358),(1078,478),(1084,502),(1078,536),(1050,522),(1018,498),(1012,443),(965,430),(917,460),(911,510),(921,532),(907,545),(922,582),(960,604),(1080,624),(1082,634),(1052,638),(1046,660),(1010,664),(900,641),(866,636),(845,626),(700,627),(660,628),(640,621),(492,616),(440,600),(436,592),(520,540),(600,536),(640,520)],
    # (below the boardwalk: round its real banks, the log and all; what grows in it is told apart by `blades`)
    [(122,793),(140,788),(160,782),(180,778),(205,771),(224,767),(232,757),(240,748),(262,740),(290,737),(298,724),(310,720),(337,713),(368,720),(395,729),(430,733),(480,737),(560,748),(800,748),(880,763),(960,788),(1080,818),(1130,844),(1200,854),(1290,892),(1340,906),(1380,930),(1440,968),(1456,982),(1492,1010),(1520,1036),(1553,1070),
     (1545,1072),(1520,1084),(1500,1088),(1480,1095),(1470,1105),(1456,1119),(1450,1136),(1430,1141),(1415,1148),(1400,1149),(1375,1156),(1355,1156),(1335,1160),(1315,1170),(1298,1185),(1275,1198),(1250,1206),(1225,1214),
     (655,1214),(625,1203),(590,1207),(540,1204),(470,1200),(432,1197),(470,1182),(500,1172),(540,1160),(570,1148),(600,1134),(650,1120),(700,1104),(712,1098),(705,1092),(708,1083),(714,1075),(705,1070),(700,1062),(696,1054),(685,1050),(683,1042),(665,1051),(640,1060),(614,1068),(622,1055),(635,1030),(633,1028),(620,1036),(610,1050),(600,1058),(592,1072),(575,1081),(550,1090),(520,1101),(500,1102),(475,1100),(455,1090),(430,1081),(426,1070),
     (420,1062),(440,1058),(450,1050),(475,1043),(492,1035),(499,1026),(495,1015),(485,1005),(470,999),(430,995),(425,985),(422,974),(410,962),(395,954),(380,952),(355,948),(335,947),(325,938),(312,932),(290,936),(270,945),(225,950),(200,930),(160,890),(122,878)],
    [(1292,722),(1312,692),(1334,664),(1368,652),(1440,652),(1472,616),(1540,610),(1547,574),(1602,564),(1622,544),(1692,524),(1707,508),(1747,492),(1749,402),(1764,384),(1840,404),(1860,409),(1940,404),(1942,466),(1868,468),(1838,500),(1796,558),(1758,600),(1746,628),(1728,648),(1692,664),(1716,692),(1798,709),(1808,734),(1850,744),(1894,748),(1866,773),(1790,800),(1850,814),(1980,799),(2080,809),(2150,814),(2152,846),(2004,846),(1986,876),(1940,892),(1902,866),(1848,896),(1836,956),(1802,980),(1799,956),(1776,946),(1752,960),(1742,980),(1694,936),(1644,888),(1634,836),(1605,831),(1592,856),(1540,816),(1463,786),(1452,751),(1430,751),(1417,776),(1330,746)]],
    not_=[box(367,670,396,778), box(569,686,603,802), box(762,686,793,802), box(908,726,941,834), box(1102,776,1135,893), box(1296,836,1328,952), box(1456,928,1490,1053), box(1552,1016,1588,1103),
          [(711,502),(720,460),(728,450),(738,460),(748,502)], [(746,486),(757,420),(766,408),(778,425),(798,470),(796,486)], 
          box(1438,556,1474,655), box(1509,556,1538,614), [(1676,664),(1686,612),(1696,602),(1704,620),(1708,664)], [(1700,656),(1708,600),(1720,570),(1732,590),(1742,652)], [(1780,806),(1840,770),(1925,728),(1925,745),(1850,800)]],
    traced=[[(540,927),(549,935),(553,960),(557,966),(557,985),(563,1000),(567,1022),(560,1030),(545,1032),(530,1030),(524,1022),(527,1000),(533,980),(537,955),(538,935)], [(578,984),(585,992),(587,1005),(592,1018),(585,1022),(575,1020),(573,1008),(574,990)],
            [(1334,1011),(1341,1022),(1344,1045),(1352,1070),(1357,1088),(1350,1097),(1333,1100),(1316,1096),(1311,1089),(1318,1070),(1324,1048),(1327,1022)], [(1377,1057),(1383,1066),(1386,1090),(1391,1110),(1388,1118),(1375,1121),(1361,1117),(1357,1110),(1367,1090),(1371,1066)]],
    blades=[[(120,700),(200,735),(262,790),(205,900),(225,965),(120,965)], [(190,760),(290,760),(340,805),(335,960),(190,960)], [(330,860),(425,860),(425,960),(330,960)], [(398,858),(412,815),(470,798),(500,798),(545,850),(540,1010),(398,1010)], [(1395,1060),(1480,1060),(1480,1150),(1395,1156)]],
    clear=[box(330,812,405,862)]),
 'trail': dict(water=[
    [(0,274),(60,282),(120,282),(160,276),(205,272),(248,278),(252,291),(223,294),(210,318),(223,347),(262,352),(300,364),(370,366),(415,368),(470,365),(515,376),(512,387),(470,393),(450,399),(436,425),(438,455),(445,477),(433,484),(375,514),(315,549),(302,558),(293,535),(255,523),(236,496),(180,494),(152,497),(170,470),(155,440),(133,426),(125,396),(62,374),(20,390),(0,405)],
    # (the pond below the boardwalk, right up to its underside, through the reeds and behind the pines: Dec 18)
    [(352,672),(418,634),(471,607),(532,577),(588,548),(636,526),(650,560),(690,600),(726,604),(760,628),(812,640),(864,655),(864,716),(826,716),(788,727),(723,740),(690,752),(641,752),(594,764),(529,764),(488,740),(447,712),(420,692),(390,684)]],
    not_=[box(466,560,482,632), box(524,530,540,598), box(410,600,424,668), box(580,520,594,570)],
    blades=[[(590,470),(745,470),(745,625),(590,625)], [(340,640),(590,690),(600,770),(380,770)], [(560,735),(660,715),(660,775),(560,775)], [(620,690),(750,690),(750,775),(620,775)], [(690,480),(864,480),(864,775),(740,775),(690,640)]],
    foliage=1),
 'fishshop': dict(water=[
    [(291,534),(300,527),(318,518),(331,516),(339,529),(352,535),(367,531),(373,514),(375,514),(361,581),(284,581),(271,581),(273,573),(283,550),(290,552)],
    [(271,604),(290,603),(365,603),(366,626),(350,627),(337,639),(337,649),(277,649)],
    [(395,487),(445,485),(448,491),(441,538),(388,538)], [(387,553),(442,553),(440,595),(387,595)]],
    not_=[box(309,583,319,621)],
    clean=[[(308 + 24 * np.cos(q), 530 + 11 * np.sin(q)) for q in np.linspace(0, 6.28, 30)], [(294 + 24 * np.cos(q), 562 + 12 * np.sin(q)) for q in np.linspace(0, 6.28, 30)]]),
 'church': dict(water=[[(350.5 + 20.5 * np.cos(q), 744.5 + 11 * np.sin(q)) for q in np.linspace(0, 6.28, 40)]], clean=[[(350.5 + 17 * np.cos(q), 745 + 9 * np.sin(q)) for q in np.linspace(0, 6.28, 40)]]),
}
# the fires: the mouth, where its flames are (`lit`), where its logs are, and the flames' foot and height by x
# Bottlenose Cove's (Dec 18), in px of its full painting (4032 wide), the same in all four of its tinted seasons: the stream above the
# falls and the pool below them (they run: `pond`, where the running stops), and the two tide pools on the sand (nearly still)
_c = lambda q: [(x * 2160 / 4032, y * 2160 / 4032) for x, y in q]
for _s in ('spring', 'summer', 'fall', 'winter'):
    W['cove_' + _s] = dict(run=[[212, -1.2], [610, -0.9], [9999, 0.5]], pond=690, water=[_c(q) for q in [
        [(2760,222),(2700,240),(2640,244),(2590,262),(2580,298),(2520,318),(2460,340),(2466,362),(2440,388),(2486,398),(2530,358),(2545,335),(2600,312),(2625,300),(2660,268),(2700,258),(2740,245)],
        [(2285,870),(2330,866),(2340,885),(2460,895),(2440,925),(2380,938),(2330,960),(2318,985),(2280,985),(2230,1020),(2195,1055),(2160,1075),(2130,1080),(2090,1068),(2060,1058),(2030,1076),(1970,1075),(1930,1055),(1920,1030),(1960,1010),(2020,998),(2040,1000),(2080,1000),(2130,990),(2140,965),(2190,955),(2210,935),(2200,905),(2260,880)],
        [(1850,1085),(1910,1050),(1935,1065),(1980,1082),(1960,1100),(1900,1118),(1860,1110)],
        [(795,2030),(860,2022),(890,1998),(940,1985),(1000,2000),(1060,2004),(980,2026),(995,2045),(972,2072),(1000,2085),(985,2098),(950,2112),(905,2112),(880,2100),(858,2090),(842,2075),(850,2050),(820,2052)],
        [(2475,1432),(2540,1405),(2620,1400),(2640,1408),(2690,1425),(2725,1432),(2705,1465),(2702,1485),(2640,1496),(2580,1492),(2540,1475),(2495,1458)]]],
        not_=[_c([(2066,1015),(2090,993),(2120,991),(2158,1018),(2140,1034),(2090,1034)])])
FIRES = {
 'cafe': dict(box=(706, 246, 772, 310), mouth=[(713,286),(714,272),(722,257),(735,252),(747,255),(758,266),(763,281),(764,303),(740,295)], logs=(721, 271, 766, 299),
    base=([716, 724, 740, 752, 764], [291, 290, 289, 291, 293]), tall=([716, 722, 730, 739, 747, 754, 760, 764], [4, 11, 17, 22, 30, 27, 19, 9])),
 'bar': dict(box=(204, 446, 246, 560), mouth=[(222,452),(226,454),(228,470),(230,490),(232,505),(236,509),(241,513),(240,522),(237,532),(231,548),(221,555),(215,551),(212,534),(211,515),(210,495),(213,472)], lit=[(204,446),(232,446),(232,512),(222,534),(204,536)], logs=(211, 506, 242, 554),
    wood=[[(220,519),(236,511),(240,513),(240,518),(224,527),(220,524)], [(225,510),(227,505),(231,504),(234,507),(234,512),(229,516),(226,515)], [(221,529),(233,524),(238,528),(237,533),(230,536),(222,533)], [(218,531),(223,533),(231,546),(228,552),(221,549),(216,537)], [(212,533),(217,532),(221,546),(221,554),(216,554),(212,540)]],
    base=([209, 215, 222, 230, 234], [529, 533, 528, 520, 514]), tall=([208, 212, 216, 220, 225, 229, 233], [20, 34, 43, 45, 34, 19, 5])),
}


def blades(a, zones, shape, foliage=None):
    """reeds and cattails standing in the water (only within `zones`), blade by blade: yellow-green leaves, brown heads and stalks, and
    the dark lines painted along them; what shows between them is water"""
    z1 = np.zeros(shape, np.float32)
    for q in zones: z1 = np.maximum(z1, poly(shape, q, 1, np.zeros(2)))
    lab = cv2.cvtColor(a.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); L, A, B = cv2.split(lab); far = cv2.medianBlur(a, 41); lf = cv2.cvtColor(far.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    near = cv2.medianBlur(a, 15); ln = cv2.cvtColor(near.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)[..., 0]
    dark = ((L < lf[..., 0] - 8) | (L < ln - 7)).astype(np.uint8)                         # (darker than what's round it: an outline)
    by = lambda d: cv2.dilate(dark, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (d, d))) > 0
    leaf = ((B > 12) & (A < 4) & by(9)) | (A > 7)                                          # (leaves, by an outline: sunlight painted on the water has none; heads)
    if foliage: leaf = ((B > 14) & ((A < -7) | (L > lf[..., 0] + 12) | by(5))) | (A > 8) | (L < 17)      # (grass and pines painted soft, with no outline: the dune trail's)
    leaf = cv2.morphologyEx(leaf.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats(leaf); leaf = np.isin(lb, [i for i in range(1, n) if st[i, 4] >= 25]).astype(np.uint8)
    n, lb, st, _ = cv2.connectedComponentsWithStats(dark * (z1 > 0.5).astype(np.uint8), connectivity=8)      # (outlines, out to the tips: whatever dark line touches a leaf)
    line = np.isin(lb, [i for i in np.unique(lb[leaf > 0]) if i]).astype(np.uint8)
    return np.maximum(leaf, line).astype(np.float32) * (z1 > 0.5)


def still(key, check):
    D = W[key]; a = cv2.imread(os.path.join(ROOT, 'assets', 'places', key + '.jpg')); z = np.zeros(2); small = key in ('fishshop', 'church'); u = 3 if small else 1
    if small:                                                              # (a small painting, seen close: made three times finer, so the rings and bubbles are)
        a = cv2.resize(a, None, fx=u, fy=u, interpolation=cv2.INTER_CUBIC); D = {k: [[(x * u, y * u) for x, y in q] for q in v] if k in ('water', 'not_', 'clean') else v for k, v in D.items()}
    H, Wd = a.shape[:2]
    m = np.zeros((H, Wd), np.float32)
    for q in D['water']: m = np.maximum(m, poly((H, Wd), q, 1, z))
    for q in D.get('not_', []): m *= 1 - poly((H, Wd), q, 1, z)
    for q in D.get('traced', []):                                            # (things standing in it, cut along their painted outlines)
        z1 = np.zeros((H, Wd), np.uint8); cv2.fillPoly(z1, [np.array(LW.trace(a, q, reach=4), np.int32)], 1); m *= 1 - cv2.dilate(z1, np.ones((3, 3), np.uint8)).astype(np.float32)
    if D.get('blades'): m *= 1 - blades(a, D['blades'], (H, Wd), D.get('foliage'))
    ys, xs = np.where(m > 0); p = 10; x0, y0, x1, y1 = max(0, xs.min() - p), max(0, ys.min() - p), min(Wd, xs.max() + p), min(H, ys.max() + p)
    P = a[y0:y1, x0:x1].copy(); m = m[y0:y1, x0:x1]; o = np.array([x0, y0])
    # the painting's own rings and drops out: lines lighter than what's round them
    if D.get('clean'):
        c = np.zeros(m.shape, np.float32)
        for q in D['clean']: c = np.maximum(c, poly(m.shape, q, 1, o))
        L = cv2.cvtColor(P, cv2.COLOR_BGR2GRAY); r = 25; top = L.astype(int) - cv2.morphologyEx(L, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))).astype(int)
        line = ((top > (12 if small else 9)) & (c > 0.5)).astype(np.uint8); line = cv2.dilate(line, np.ones((7, 7) if small else (5, 5), np.uint8)); P = cv2.inpaint(P, line * 255, 4, cv2.INPAINT_TELEA)
        if small:
            s = cv2.GaussianBlur(P, (0, 0), 5); f = cv2.GaussianBlur(c, (0, 0), 6)[..., None] * (m[..., None] > 0); P = (P * (1 - f) + s * f).astype(np.uint8)
    core = cv2.erode((m > 0.5).astype(np.uint8), np.ones((5, 5) if small else (3, 3), np.uint8)); dt = cv2.distanceTransform(core, cv2.DIST_L2, 5)
    ring = cv2.dilate(core, np.ones((25, 25), np.uint8)) & (1 - core); tex = cv2.inpaint(P, ring * 255, 3, cv2.INPAINT_TELEA)
    if key.startswith('cove'): far = cv2.dilate(core, np.ones((41, 41), np.uint8)) == 0; tex[far] = tex[core > 0].mean(0)          # (just its water: it's spread across half the map)
    al = cv2.GaussianBlur(core.astype(np.float32), (0, 0), 1.3) * np.minimum(m, 1); al = al * sm(0, 4 if small else 9 if D.get('flow') else 5, dt)
    if key == 'den': al = np.maximum(al, poly(m.shape, box(309, 1543, 328, 1600), 1, o))          # (the drop falls past the pond's edge)
    wide = cv2.GaussianBlur(cv2.dilate(dt, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))), (0, 0), 8)
    mid = (sm(0.12, 0.8, dt / np.maximum(wide, 5)) if D.get('flow') else sm(4, 40, dt)); mid = cv2.GaussianBlur(mid.astype(np.float32), (0, 0), 2) * al
    # lily pads and flowers: leaf green (not the sun's gold or the trees' green lying on the water, which were taken for pads until
    # Dec 18 and left gaps in her reflection), and the white flowers among them. No rings or glints near them, and her reflection's under them
    top = np.zeros(m.shape, np.uint8)
    if key in ('swamp', 'trail'):
        lb = cv2.cvtColor(P.astype(np.float32) / 255, cv2.COLOR_BGR2LAB); leaf = cv2.morphologyEx(((lb[..., 1] < (-9 if key == 'swamp' else -13)) & (lb[..., 2] > (14 if key == 'swamp' else 20))).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        for q in D.get('clear', []): leaf[poly(m.shape, q, 1, o) > 0.5] = 0                       # (sunlight painted on the water, as green as a pad)
        white = ((P.min(2) > 185) & (cv2.dilate(leaf, np.ones((45, 45), np.uint8)) > 0)).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats(white)
        top = leaf | np.isin(lb, [i for i in range(1, n) if max(st[i, 2], st[i, 3]) <= 34]).astype(np.uint8)            # (flowers are small: a wide pale patch is the sky on the water)
    pads = cv2.dilate(top, np.ones((23, 23) if key == 'swamp' else (13, 13), np.uint8)); top = cv2.GaussianBlur(cv2.dilate(top, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.8)
    cv2.imwrite(os.path.join(S, 'calm_%s.webp' % key), tex, [cv2.IMWRITE_WEBP_QUALITY, 86])
    cv2.imwrite(os.path.join(S, 'calm_%s_mask.webp' % key), np.dstack([np.full((3 * len(P), P.shape[1], 3), 255, np.uint8), (np.clip(np.vstack([al, mid, (cv2.GaussianBlur(m, (0, 0), 0.7) if key in ('swamp', 'trail') else al) * (1 - top)]), 0, 1) * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 60])
    r = np.random.default_rng(11); Y, X = np.where((mid > 0.6) & (pads == 0)) if not small else np.where(al > 0.9); pick = r.choice(len(X), min(len(X), 12 if key == 'fishshop' else 5 if small else 90), replace=False)
    if check:
        q = a[y0:y1, x0:x1].copy(); e = cv2.Canny((al * 255).astype(np.uint8), 60, 160); q[e > 0] = (255, 0, 255); v = np.hstack([q, tex]); f = min(1.6, 1500 / v.shape[1]); cv2.imwrite(os.path.join(check, 'still_%s.png' % key), cv2.resize(v, None, fx=f, fy=f, interpolation=cv2.INTER_CUBIC if f > 1 else cv2.INTER_AREA))
    print(key, P.shape[1], 'x', P.shape[0])
    return key, {'w': Wd, 'calm': {'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0), 'flow': D.get('flow', 0), 'refl': 1, 'run': D.get('run', [[9999, 0.96, 0.12]]), 'pond': D.get('pond') or (int(y1 + 4000) if D.get('flow') else int(y0 - 4000)), 'glints': [[int(X[i] + x0), int(Y[i] + y0)] for i in pick]}}


def fire(key, check):
    """a fire's mouth, 3 px a painting px: the fire taken out of the painting, then flames of its own colours rising
    from behind and among its logs; a seamless loop like the cascades"""
    D = FIRES[key]; a = cv2.imread(os.path.join(ROOT, 'assets', 'places', key + '.jpg')); x0, y0, x1, y1 = D['box']; z = 3; o = np.array([x0, y0]) * z
    P = cv2.resize(a[y0:y1, x0:x1], None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC).astype(np.float32); sh = P.shape[:2]; yy, xx = np.mgrid[:sh[0], :sh[1]].astype(float); X, Yp = xx / z + x0, yy / z + y0
    mouth = poly(sh, D['mouth'], z, o); mouth = cv2.GaussianBlur(mouth, (0, 0), 2)
    L = lum(P); hsv = cv2.cvtColor(P.astype(np.uint8), cv2.COLOR_BGR2HSV); fire = ((hsv[..., 2] > 205) & (mouth > 0.5) & (poly(sh, D['lit'], z, o) > 0.5 if 'lit' in D else True)).astype(np.uint8); lx0, ly0, lx1, ly1 = D['logs']
    logs = ((L < 108) & (Yp > ly0) & (Yp < ly1) & (X > lx0) & (X < lx1)).astype(np.float32); logs = cv2.GaussianBlur(cv2.morphologyEx(logs, cv2.MORPH_OPEN, np.ones((3, 3))), (0, 0), 1)
    if 'wood' in D: logs = cv2.GaussianBlur(np.max([poly(sh, q, z, o) for q in D['wood']], 0), (0, 0), 1)
    back = cv2.inpaint(P.astype(np.uint8), cv2.dilate(fire, np.ones((9, 9), np.uint8)) * 255, 5, cv2.INPAINT_TELEA).astype(np.float32); g = cv2.GaussianBlur(cv2.dilate(fire, np.ones((15, 15), np.uint8)).astype(np.float32), (0, 0), 6)[..., None]; back = back * (1 - g) + cv2.GaussianBlur(back, (0, 0), 5) * np.array([0.72, 0.74, 0.84]) * g; back = back * (1 - logs[..., None]) + P * logs[..., None]
    rng = np.random.default_rng(3); N, LOOP = 30, 1.6; T = 240; U = sh[1] + 60; n1 = 0                                      # (noise by x, and height: rising, T px a loop)
    for sx, sy, w in [(5, 10, 1.0), (2.6, 5, 0.6), (10, 18, 0.6)]:
        q = gaussian_filter(rng.standard_normal((T, U)), (sy, sx), mode='wrap'); n1 = n1 + w * q / q.std()
    n1 /= n1.std(); sway = gaussian_filter(rng.standard_normal((T, 1)), (14, 0), mode='wrap'); sway /= sway.std()
    base = np.interp(X, *D['base']); tall = np.interp(X, *D['tall'])
    ramp = np.array([[30, 60, 200], [40, 120, 240], [70, 185, 252], [165, 235, 255]], np.float32); fr = []
    for f in range(N):
        t = f / N; h = np.clip((base - Yp) / tall, -0.3, 2); sw = map_coordinates(sway, [(yy + t * T) % T, np.zeros_like(yy)], order=1, mode='grid-wrap') * 3.5 * np.clip(h, 0, 1.4)
        n = map_coordinates(n1, [yy + t * T, xx + 30 + sw], order=1, mode='grid-wrap'); m = map_coordinates(n1, [yy * 0.8 + t * 2 * T + 60, xx + 12 + sw], order=1, mode='grid-wrap')
        heat = 1.05 - h * 1.02 + (0.34 * n + 0.16 * m) * (0.35 + 0.9 * np.clip(h, 0, 1)); heat *= sm(-0.28, -0.02, h) * sm(1.5, 1.05, h); al = sm(0.16, 0.42, heat) * mouth * (1 - 0.8 * logs)
        c = np.stack([np.interp(heat, [0.15, 0.42, 0.72, 1.05], ramp[:, i]) for i in range(3)], -1); pulse = 1 + 0.035 * np.sin(2 * np.pi * t * 2) + 0.025 * np.sin(2 * np.pi * t * 5 + 1)
        C = back * pulse + (c - back * pulse) * (al * 0.94)[..., None]; e = np.clip(heat, 0, 1) * logs * 0.22; C = C + np.array([10, 50, 120]) * e[..., None]; fr.append(np.clip(C, 0, 255))
    cols = 6; sheet = np.zeros((sh[0] * 5, sh[1] * cols, 4), np.uint8); A = (mouth * 255).astype(np.uint8)
    for i, c in enumerate(fr): sheet[(i // cols) * sh[0]:(i // cols + 1) * sh[0], (i % cols) * sh[1]:(i % cols + 1) * sh[1]] = np.dstack([c.astype(np.uint8), A])
    cv2.imwrite(os.path.join(S, 'fire_%s.webp' % key), sheet, [cv2.IMWRITE_WEBP_QUALITY, 88]); d = [np.abs(fr[i] - fr[(i + 1) % N]).mean() for i in range(N)]; print('fire', key, sheet.shape, 'steps %.1f-%.1f, last to first %.1f' % (min(d[:-1]), max(d[:-1]), d[-1]))
    if check: cv2.imwrite(os.path.join(check, 'fire_%s.png' % key), np.hstack([P] + [P * (1 - mouth[..., None]) + fr[i] * mouth[..., None] for i in (0, 3, 6, 9, 12)]).astype(np.uint8))
    return {'w': a.shape[1], 'x': x0, 'y': y0, 'cw': x1 - x0, 'ch': y1 - y0, 'z': z, 'cols': cols, 'n': N, 'loop': LOOP}


def basin():
    k = 2160 / 3072; q = BF.POOLS[0]; cx, cy, rx, ry = np.array(q['e']) * k; x0, y0, x1, y1 = int(cx - rx - 3), int(cy - ry - 3), int(cx + rx + 4), int(cy + ry + 4); o = np.array([x0, y0]); sh = (y1 - y0, x1 - x0)
    m = np.zeros(sh, np.uint8); cv2.ellipse(m, ((cx - x0, cy - y0), (rx * 1.94, ry * 1.94), 0), 255, -1, cv2.LINE_AA); m = m.astype(np.float32) / 255
    for p in q['not_']: m *= 1 - poly(sh, p, k, o)
    cv2.imwrite(os.path.join(S, 'refl_town.webp'), np.dstack([np.full(sh + (3,), 255, np.uint8), (cv2.GaussianBlur(m, (0, 0), 0.8) * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 70]); return {'paint': 2160, 'x': x0, 'y': y0, 'w': x1 - x0, 'h': y1 - y0}


def main():
    check = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None; want = [k for k in W if k in sys.argv[1:]] or list(W); p = os.path.join(ROOT, 'js', 'data', 'waters.js')
    cur = json.loads(open(p, encoding='utf8').read().split('STILLS=', 1)[1].split(';\n')[0]) if os.path.exists(p) else {}
    with Pool(min(3, len(want))) as pool: cur.update(dict(pool.starmap(still, [(k, check) for k in want])))
    with open(p, 'w', encoding='utf8', newline='\n') as f:
        f.write("/* the quieter waters and the Bistro's and the Tipsy Toad's fires (tools/build_waters.py): each water's place in its painting, which way it\n   runs, where it glints (drawCalm in 28-water.js); the fires' sheets (drawRoomFire in 34-hearth.js); the\n   fountain's basin (28-water.js) */\n")
        f.write('const STILLS=%s;\nconst FIRES=%s;\nconst BASIN=%s;\n' % tuple(json.dumps(v, separators=(',', ':')) for v in ({k: cur[k] for k in W if k in cur}, {k: fire(k, check) for k in FIRES}, basin())))
    import season_tint; season_tint.refresh([k for k in want if k in season_tint.SIZE], ['calm_'])


if __name__ == '__main__': main()
