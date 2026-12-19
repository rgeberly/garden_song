#!/usr/bin/env python3
"""Falling water that moves (Dec 18, 2026): python tools/build_falls.py [town] [mountain] [cove] [--check DIR]

From the game's own copies of the paintings (assets/places/<area>_<season>.jpg) it bakes a seamless
loop of each cascade of Mount Smoky's creek and of the village's fountain, and writes
  assets/sprites/falls_<area>_<season>.webp   every frame, a cell each (see-through but for the water)
  assets/sprites/calm_mountain_<season>.webp, _mask.webp   the calm water between them and the pond, to drift (drawCalm)
  js/data/falls.js                            FALLS: where each piece goes (painting px), the frames, how fast
The game draws them over the painting (drawFalls, js/28-water.js). Run it again if a painting changes.

How: each cascade is a set of guides, lines down its painted strands from its lip to its foot (painting px,
y always growing). A pixel between two guides gets a place across (u) and the time its water took to fall
there (tau, speeding up as it falls), and a streaky noise that repeats every LOOP seconds is slid down
through tau: so the streaks follow the painted strands and the loop has no seam. Streaks only lighten
toward the painting's own white and darken toward its own blue-grey, so it keeps its look. At the foot the
foam boils and runs outward (same idea, by the distance from the foot), and drops jump. `hole`: rocks
showing through, left still. The fountain's streams are thin, so their gaps show what's behind them
(filled in); its basins have rings spreading from where the water lands. In winter it's frozen solid
(the user, Dec 18), so it has no loop then; the creek still runs, its icicles on the rocks left still."""
import os, sys, json
from multiprocessing import Pool
for v in ('OPENBLAS_NUM_THREADS', 'OMP_NUM_THREADS'): os.environ.setdefault(v, '1')      # (each helper on one thread: they ran the memory out)
import cv2, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEASONS = ['spring', 'summer', 'fall', 'winter']
LOOP, N = 2.0, 30                       # (seconds a loop, frames in it)
FULL = {'town': 3072, 'mountain': 3456, 'cove': 4032}   # (the paintings' own width: what the points below are in)

FALLS = {
 'A': dict(t=0.62, guides=[
    [(3040,1652),(3033,1672),(3026,1690),(3022,1710),(3020,1730),(3019,1748)],
    [(3062,1652),(3055,1665),(3050,1690),(3046,1720),(3045,1748)],
    [(3083,1652),(3078,1675),(3074,1700),(3072,1730),(3070,1755)],
    [(3099,1650),(3094,1670),(3091,1700),(3090,1725),(3093,1755)]],
    foam=[(3000,1742),(3020,1745),(3040,1742),(3060,1752),(3092,1752),(3112,1760),(3108,1775),(3090,1782),(3070,1780),(3062,1795),(3045,1800),(3020,1792),(2985,1780),(2960,1782),(2985,1768),(2998,1755)]),
 'B': dict(t=0.60, guides=[
    [(2882,1836),(2900,1848),(2912,1858),(2917,1868),(2919,1885),(2921,1898)],
    [(2925,1840),(2936,1852),(2940,1870),(2943,1885),(2945,1900)],
    [(2950,1832),(2947,1850),(2950,1868),(2952,1885),(2954,1900)],
    [(2985,1856),(2980,1870),(2976,1885),(2974,1900)],
    [(3005,1845),(3000,1860),(2999,1880),(2999,1900)],
    [(3040,1830),(3030,1843),(3021,1860),(3014,1878),(3012,1900)]],
    hole=[[(2954,1834),(2965,1826),(2985,1830),(2995,1842),(2985,1853),(2965,1857),(2954,1850)]],
    foam=[(2880,1898),(2920,1892),(2950,1898),(2975,1898),(3012,1898),(3030,1915),(3000,1920),(2960,1925),(2940,1935),(2900,1938),(2870,1935),(2870,1915)]),
 'C': dict(t=0.66, guides=[
    [(2948,2050),(2956,2068),(2963,2090),(2968,2112)],
    [(2962,2052),(2976,2074),(2990,2095),(2996,2112)],
    [(2976,2022),(2990,2035),(2996,2060),(2997,2080),(3000,2097)],
    [(2995,2022),(3001,2045),(3004,2065),(3006,2092)],
    [(3022,2022),(3038,2030),(3046,2055),(3052,2080),(3058,2099)],
    [(3048,2018),(3060,2032),(3068,2060),(3072,2092)],
    [(3074,2028),(3076,2045),(3083,2065),(3086,2092)],
    [(3100,2018),(3100,2045),(3100,2070),(3106,2094)]],
    hole=[[(2950,2035),(2983,2035),(2990,2060),(2985,2068),(2970,2052)],
          [(3005,2030),(3030,2030),(3040,2045),(3040,2060),(3028,2060),(3024,2070),(3026,2090),(3009,2090),(3007,2060)],
          [(3080,2021),(3097,2021),(3096,2053),(3091,2060),(3085,2048)]],
    foam=[(2945,2112),(2975,2105),(3005,2094),(3058,2098),(3106,2092),(3140,2096),(3165,2100),(3135,2112),(3110,2120),(3090,2138),(3050,2130),(3010,2128),(2980,2124),(2945,2125)]),
 'D': dict(t=0.70, guides=[
    [(3066,2262),(3082,2280),(3092,2300),(3098,2320),(3101,2340),(3103,2358)],
    [(3102,2292),(3108,2310),(3111,2335),(3112,2358)],
    [(3126,2292),(3122,2310),(3120,2335),(3120,2358)],
    [(3134,2292),(3137,2305),(3140,2330),(3141,2358)],
    [(3152,2284),(3150,2305),(3148,2330),(3148,2358)],
    [(3168,2296),(3168,2320),(3166,2358)],
    [(3188,2306),(3176,2320),(3174,2340),(3173,2358)],
    [(3194,2306),(3197,2320),(3199,2340),(3200,2358)],
    [(3208,2292),(3206,2320),(3205,2358)],
    [(3234,2290),(3228,2310),(3228,2335),(3232,2358)]],
    hole=[[(3127,2302),(3135,2302),(3138,2330),(3137,2353),(3128,2353),(3126,2330)],
          [(3180,2319),(3187,2313),(3195,2325),(3198,2345),(3194,2357),(3180,2357),(3176,2340)]],
    foam=[(3040,2362),(3070,2355),(3103,2356),(3160,2360),(3232,2356),(3262,2368),(3250,2380),(3215,2385),(3180,2400),(3120,2400),(3060,2400),(3030,2398),(3030,2370)]),
 'E': dict(t=0.80, guides=[
    [(2874,2580),(2864,2610),(2860,2640),(2858,2660)],
    [(2885,2560),(2893,2580),(2900,2605),(2902,2630),(2902,2656)],
    [(2912,2542),(2924,2560),(2926,2590),(2918,2620),(2912,2650),(2908,2680)],
    [(2915,2540),(2932,2560),(2940,2580),(2942,2600),(2938,2630),(2932,2680)],
    [(2975,2578),(2955,2596),(2945,2620),(2941,2650),(2940,2678)],
    [(3000,2578),(2990,2600),(2978,2630),(2966,2660),(2960,2682)],
    [(3012,2572),(3006,2600),(2998,2630),(2985,2660),(2980,2684)],
    [(3026,2572),(3018,2600),(3010,2630),(3000,2660),(2994,2686)],
    [(3039,2572),(3034,2600),(3029,2630),(3022,2660),(3018,2688)]],
    hole=[[(2898,2568),(2908,2575),(2916,2590),(2915,2615),(2905,2640),(2903,2610),(2898,2590)]],
    foam=[(2830,2668),(2860,2660),(2902,2656),(2912,2680),(2960,2682),(3018,2688),(3045,2695),(3052,2712),(3025,2715),(2990,2735),(2950,2745),(2900,2750),(2860,2735),(2820,2735),(2795,2725),(2790,2700),(2820,2692)]),
 'F': dict(t=0.95, guides=[
    [(2750,2930),(2760,2950),(2768,2975),(2768,3000),(2764,3040),(2762,3080),(2764,3130)],
    [(2754,2925),(2775,2950),(2788,2975),(2794,3000),(2796,3030),(2793,3060),(2787,3100),(2781,3135)],
    [(2868,2912),(2862,2935),(2840,2950),(2828,2975),(2818,3010),(2806,3040),(2796,3070),(2790,3100),(2786,3138)],
    [(2882,2962),(2860,2990),(2842,3020),(2828,3060),(2818,3100),(2814,3136)],
    [(2925,2948),(2885,2965),(2866,2990),(2868,3030),(2868,3060),(2860,3100),(2852,3134)],
    [(2950,2955),(2930,2985),(2912,3015),(2898,3045),(2886,3080),(2880,3110),(2876,3145)],
    [(2990,2950),(2955,2985),(2936,3015),(2925,3050),(2918,3090),(2914,3158)],
    [(3010,2958),(2975,2990),(2955,3020),(2946,3060),(2938,3100),(2934,3158)],
    [(3014,2965),(2990,2990),(2972,3010),(2964,3035),(2962,3060),(2960,3100),(2958,3158)],
    [(3015,2968),(2994,2992),(2974,3012),(2967,3035),(2970,3055),(2977,3080),(2978,3110),(2981,3150)]],
    hole=[[(2780,2925),(2815,2930),(2830,2940),(2826,2965),(2818,2990),(2811,3020),(2801,3035),(2799,3000),(2792,2965),(2777,2940)],
          [(2838,2958),(2865,2942),(2880,2955),(2850,2985),(2825,3020),(2815,3030),(2822,2995)]],
    foam=[(2690,3130),(2725,3112),(2760,3125),(2785,3138),(2850,3135),(2900,3150),(2960,3158),(2985,3150),(3000,3180),(3010,3205),(2970,3215),(2960,3235),(2900,3245),(2800,3248),(2730,3245),(2690,3225),(2670,3195),(2660,3165)]),
}

# the fountain: streams as (left edge, right edge); low: the big ones, from the big bowl to the basin
STREAMS = [
 dict(low=1, t=0.62, l=[(1408,1535),(1407,1600),(1406,1664)], r=[(1415,1535),(1418,1600),(1420,1664)]),
 dict(low=1, t=0.60, l=[(1454,1560),(1453,1610),(1450,1700)], r=[(1467,1560),(1463,1610),(1459,1700)]),
 dict(low=1, t=0.60, l=[(1608,1555),(1607,1610),(1606,1698)], r=[(1618,1555),(1615,1610),(1613,1698)]),
 dict(low=1, t=0.62, l=[(1645,1538),(1649,1600),(1653,1664)], r=[(1655,1538),(1658,1600),(1662,1664)]),
 dict(low=0, t=0.45, l=[(1462,1432),(1463,1465),(1470,1480),(1473,1515)], r=[(1474,1432),(1476,1465),(1479,1480),(1481,1515)]),
 dict(low=0, t=0.30, l=[(1482,1478),(1482,1525)], r=[(1490,1478),(1489,1525)]),
 dict(low=0, t=0.45, l=[(1591,1440),(1590,1480),(1587,1512)], r=[(1602,1440),(1600,1480),(1595,1510)]),
 dict(low=0, t=0.30, l=[(1582,1475),(1582,1520)], r=[(1589,1475),(1588,1520)]),
]
JET = dict(c=(1534,1370), rx=31, ry=52)                        # (the water bubbling out of its top)
POOLS = [  # ellipse (cx,cy,rx,ry), what stands in it, where the water lands [(x,y,strength)]
 dict(low=1, e=(1533,1675,224,101), not_=[[(1405,1525),(1425,1555),(1450,1572),(1480,1590),(1490,1598),(1497,1620),(1490,1640),(1475,1655),(1467,1670),(1467,1687),(1480,1702),(1505,1714),(1533,1716),(1560,1714),(1586,1702),(1598,1687),(1598,1665),(1590,1650),(1575,1635),(1570,1615),(1576,1598),(1600,1585),(1630,1565),(1655,1535),(1655,1400),(1405,1400)]],
      at=[(1412,1672,1.0),(1661,1672,1.0),(1452,1708,0.7),(1612,1706,0.7)]),
 dict(low=0, e=(1533,1513,99,41), not_=[[(1495,1465),(1515,1480),(1499,1500),(1496,1522),(1513,1537),(1535,1540),(1562,1534),(1570,1515),(1561,1495),(1546,1478),(1565,1465)]],
      at=[(1477,1517,0.9),(1590,1514,0.9)]),
 dict(low=0, e=(1535,1411,50,22), not_=[[(1508,1375),(1508,1420),(1524,1424),(1545,1424),(1555,1415),(1557,1375)]],
      at=[(1509,1410,0.6),(1560,1410,0.6)]),
]

# the calm water between the cascades and the pond at the creek's foot: traced round its rocks; ICE: what's frozen over in winter
CALM = [
 [(3075,1480),(3100,1472),(3150,1480),(3178,1500),(3172,1530),(3178,1553),(3150,1570),(3143,1595),(3155,1615),(3130,1628),(3105,1642),(3090,1655),(3045,1655),(3040,1630),(3050,1620),(3070,1608),(3085,1603),(3130,1592),(3137,1580),(3115,1568),(3120,1555),(3105,1540),(3092,1515),(3080,1500)],
 [(3000,1762),(2980,1775),(2950,1782),(2925,1792),(2912,1808),(2880,1822),(2880,1834),(2895,1845),(2925,1845),(2950,1838),(3010,1846),(3032,1828),(3055,1812),(3085,1800),(3108,1795),(3105,1778),(3112,1762)],
 [(2880,1895),(2868,1910),(2862,1935),(2868,1950),(2866,1962),(2872,1985),(2890,2000),(2902,2018),(2925,2028),(2950,2040),(2990,2030),(3098,2016),(3108,2002),(3122,1985),(3108,1978),(3070,1970),(3050,1965),(3010,1960),(2988,1951),(2990,1935),(3003,1925),(3036,1920),(3020,1912),(3012,1898)],
 [(2945,2115),(2952,2143),(2995,2148),(3018,2158),(3035,2174),(3050,2178),(3060,2168),(3085,2168),(3097,2183),(3092,2205),(3045,2212),(3036,2230),(3052,2246),(3072,2268),(3095,2295),(3140,2290),(3228,2295),(3238,2272),(3262,2245),(3250,2238),(3205,2238),(3207,2200),(3206,2180),(3200,2168),(3165,2150),(3158,2135),(3172,2112),(3150,2100)],
 [(3070,2362),(3030,2370),(3010,2387),(2980,2397),(2948,2410),(2967,2425),(2974,2440),(2962,2454),(2905,2458),(2870,2475),(2838,2488),(2858,2510),(2875,2535),(2882,2550),(2960,2565),(3000,2576),(3036,2570),(3055,2548),(3083,2527),(3103,2514),(3140,2506),(3165,2490),(3225,2489),(3240,2470),(3215,2452),(3211,2435),(3221,2412),(3248,2394),(3262,2383),(3255,2370)],
 [(2800,2695),(2762,2704),(2735,2708),(2742,2740),(2690,2748),(2652,2752),(2645,2770),(2645,2790),(2685,2805),(2705,2830),(2727,2845),(2720,2862),(2712,2868),(2725,2892),(2750,2918),(2762,2932),(2880,2965),(3000,2955),(3012,2938),(3048,2918),(3044,2880),(3030,2850),(3020,2838),(3042,2808),(3012,2778),(3020,2768),(3040,2748),(3080,2742),(3088,2725),(3070,2708),(3050,2700)],
 [(2612,3142),(2603,3162),(2530,3176),(2450,3176),(2400,3194),(2385,3225),(2400,3245),(2460,3290),(2518,3335),(2532,3400),(2475,3465),(2455,3500),(2490,3520),(2520,3600),(2485,3665),(2450,3720),(2440,3770),(2470,3794),(2530,3790),(2590,3802),(2658,3814),(2685,3842),(2716,3893),(2738,3930),(2790,3895),(2840,3865),(2950,3868),(2925,3945),(3440,3945),(3445,3735),(3400,3728),(3290,3718),(3200,3711),(3168,3700),(3185,3672),(3150,3652),(3060,3646),(3005,3626),(2990,3600),(3003,3580),(3036,3550),(3062,3505),(3078,3458),(3183,3450),(3185,3430),(3255,3400),(3315,3360),(3335,3345),(3322,3312),(3280,3306),(3220,3290),(3212,3270),(3238,3243),(3180,3226),(3128,3214),(3100,3194),(3090,3180),(3040,3170),(2980,3165)],
]
STONES = [
 [(3146,2215),(3158,2201),(3185,2195),(3206,2203),(3206,2234),(3158,2235)], [(3110,2145),(3135,2136),(3165,2146),(3212,2156),(3207,2170),(3150,2178),(3117,2167)],
 [(3109,2440),(3115,2423),(3138,2407),(3167,2407),(3193,2423),(3199,2438),(3187,2450),(3123,2450)],
 [(2713,2810),(2723,2798),(2745,2785),(2765,2781),(2792,2787),(2808,2803),(2826,2820),(2817,2835),(2760,2832),(2727,2825)], [(2926,2805),(2943,2787),(2975,2775),(3007,2775),(3031,2790),(3042,2808),(3027,2825),(2980,2831),(2937,2823)],
 [(2905,2905),(2923,2889),(2955,2884),(2982,2890),(3004,2908),(2987,2928),(2955,2937),(2923,2931)], [(2766,2900),(2848,2900),(2864,2925),(2830,2949),(2806,2937)],
 [(2988,3420),(3007,3392),(3048,3368),(3110,3358),(3153,3368),(3184,3397),(3194,3420),(3173,3442),(3090,3452),(3027,3446)], [(2877,3755),(2917,3727),(2953,3708),(2985,3704),(3023,3714),(3053,3731),(3075,3755),(3066,3780),(3000,3790),(2915,3780)],
]
ICE = [[(2200,3420),(2500,3417),(2600,3432),(2690,3447),(2775,3480),(2700,3503),(2715,3525),(2705,3545),(2640,3565),(2590,3580),(2640,3610),(2682,3635),(2655,3665),(2560,3700),(2400,3735),(2200,3760)],
       [(3456,3780),(3390,3800),(3270,3840),(3150,3865),(3078,3900),(3115,3925),(3050,3940),(2950,3955),(2900,4000),(3456,4000)], [(3070,3500),(3200,3470),(3456,3400),(3456,3660),(3180,3650)]]
MIDDLE = [(3130,1480),(3070,1640),(3060,1760),(2960,1840),(2950,1900),(3030,2020),(3040,2100),(3160,2280),(3160,2370),(2980,2560),(2950,2690),(2880,2940),(2850,3160),(2850,4000)]   # (which way it runs)

rng = np.random.default_rng(7)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lum = lambda a: a @ np.array([0.114, 0.587, 0.299])


# Bottlenose Cove's waterfall (Dec 18): its six painted strands, from the lip to the pool
COVE = {
 'fall': dict(t=1.05, guides=[
    [(2432,390),(2421,420),(2410,480),(2400,540),(2392,600),(2384,680),(2378,760),(2374,838)],
    [(2442,390),(2430,440),(2420,500),(2412,560),(2404,640),(2396,740),(2390,840)],
    [(2455,392),(2444,440),(2434,500),(2426,560),(2418,640),(2410,740),(2405,842)],
    [(2465,394),(2456,440),(2448,500),(2442,560),(2436,640),(2430,740),(2426,840)],
    [(2475,396),(2470,440),(2464,500),(2460,560),(2454,640),(2446,740),(2440,836)],
    [(2486,398),(2480,440),(2472,500),(2466,560),(2462,640),(2458,740),(2450,830)]],
    foam=[(2322,884),(2342,864),(2366,850),(2400,842),(2438,838),(2460,856),(2468,872),(2456,892),(2425,900),(2385,896),(2345,894)])}


def streaks(width):
    """noise by (u px, tau): long in time, fine across; repeats every LOOP"""
    T = 160; U = int(width) + 40; out = 0
    for su, st, w in [(0.75, 0.045, 0.8), (1.7, 0.085, 1.0), (4.0, 0.14, 0.6)]:
        n = gaussian_filter(rng.standard_normal((U, T)), (su, st * T / LOOP), mode='wrap'); out = out + w * n / n.std()
    return out / out.std()


def blobs(U, P):
    """foam: rounder noise by (s px along the foot, px out from it), repeating every P px out"""
    out = 0
    for s, w in [(1.3, 0.8), (2.8, 1.0), (6, 0.7)]:
        n = gaussian_filter(rng.standard_normal((U, P)), (s * 1.5, s), mode='wrap'); out = out + w * n / n.std()
    return out / out.std()


def look(tex, a, b):
    return map_coordinates(tex, [a, b], order=1, mode='grid-wrap')


def poly(shape, pts, k, o):
    m = np.zeros(shape, np.uint8)
    cv2.fillPoly(m, [np.round((np.array(pts, float) * k - o) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4)
    return m.astype(np.float32) / 255


def across(guides, k, o, shape, total):
    """each pixel's place across the guides (u px), the seconds it took to fall there, and whether it's among them"""
    H, W = shape; G = [np.array(g, float) * k - o for g in guides]; ys = np.arange(H); xs = np.arange(W)
    X = np.array([np.interp(ys, g[:, 1], g[:, 0]) for g in G])                  # (guide, row)
    X = np.maximum.accumulate(X + np.arange(len(G))[:, None] * 1e-3, 0)
    top = np.array([g[0, 1] for g in G]); bot = np.array([g[-1, 1] for g in G])
    mid = np.array([np.interp((g[0, 1] + g[-1, 1]) / 2, g[:, 1], g[:, 0]) for g in G])
    acc = np.concatenate([[0], np.cumsum(np.maximum(2, np.diff(mid)))])
    u = np.zeros((H, W)); idx = np.zeros((H, W))
    for y in range(H): idx[y] = np.interp(xs, X[:, y], np.arange(len(G))); u[y] = np.interp(xs, X[:, y], acc)
    yy = np.repeat(ys[:, None], W, 1); gi = np.arange(len(G))
    t0 = np.interp(idx, gi, top); t1 = np.interp(idx, gi, bot)
    d = (yy - t0) / np.maximum(t1 - t0, 1)
    ins = (xs[None] >= X[0][:, None] - 0.5) & (xs[None] <= X[-1][:, None] + 0.5) & (d >= 0) & (d <= 1.04)
    v0 = 0.45; g = 1 - v0                                                        # (it starts at v0 of its average speed and speeds up)
    dd = np.clip(d, 0, 1.1); tau = total * (np.sqrt(v0 * v0 + 4 * g * dd) - v0) / (np.sqrt(v0 * v0 + 4 * g) - v0)
    foot = np.array([[g[-1, 0], g[-1, 1]] for g in G])
    return u, tau, ins, dd, acc[-1], foot


def from_foot(foot, shape):
    """how far out each pixel is from the line of the foot (seen at a slant: up and down counts double), and where along it"""
    H, W = shape; yy, xx = np.mgrid[:H, :W].astype(float)
    c = np.polyfit(foot[:, 0], foot[:, 1], 2); fx = np.linspace(foot[0, 0], foot[-1, 0], 12)      # (smoothed, and never hollow below: a hollow would leave a seam in the foam)
    if c[0] > 0: c = np.concatenate([[0], np.polyfit(foot[:, 0], foot[:, 1], 1)])
    foot = np.stack([fx, np.polyval(c, fx)], 1); best = np.full(shape, 1e9); s = np.zeros(shape); run = 0
    for (x0, y0), (x1, y1) in zip(foot[:-1], foot[1:]):
        ax, ay, bx, by = x0, y0 * 2, x1, y1 * 2; L = max(1e-6, (bx - ax) ** 2 + (by - ay) ** 2)
        q = np.clip(((xx - ax) * (bx - ax) + (yy * 2 - ay) * (by - ay)) / L, 0, 1)
        dx, dy = xx - (ax + q * (bx - ax)), yy * 2 - (ay + q * (by - ay)); d = np.hypot(dx, dy)
        m = d < best; best[m] = d[m]; ang = np.arctan2(dx, dy + 1e-6); s[m] = (run + q * np.sqrt(L) + ang * 14)[m]; run += np.sqrt(L)
    return best, s


def drops(shape, foot, n, high, size=1.0):
    """n drops thrown up from the foot: each frame a picture of them"""
    out = np.zeros((N,) + shape, np.float32); yy, xx = np.mgrid[:shape[0], :shape[1]].astype(np.float32)
    for _ in range(n):
        q = rng.random() * (len(foot) - 1); i = int(q); p = foot[i] + (foot[i + 1] - foot[i]) * (q - i)
        life = rng.uniform(0.3, 0.55); start = rng.random() * LOOP; vx = rng.normal(0, high * 0.8); up = high * rng.uniform(0.5, 1.2); r = size * rng.uniform(0.55, 1.15)
        for f in range(N):
            a = ((f / N * LOOP - start) % LOOP) / life
            if a > 1: continue
            x, y = p[0] + vx * a, p[1] + 2 - up * 4 * a * (1 - a)
            i0, j0 = int(max(0, y - 5)), int(max(0, x - 5)); w = (slice(i0, i0 + 11), slice(j0, j0 + 11))
            out[f][w] = np.maximum(out[f][w], np.exp(-(((xx[w] - x) ** 2 + (yy[w] - y) ** 2) / (r * r)) ** 1.3) * min(1, 1.5 * (1 - a) + 0.2))
    return out


def cascade(a, F, k):
    """frames (N,H,W,4) and their corner, for one of the creek's falls"""
    pts = np.array([p for g in F['guides'] for p in g] + F['foam'], float) * k
    pad = 16; x0, y0 = np.maximum(0, np.floor(pts.min(0) - pad)).astype(int); x1, y1 = np.ceil(pts.max(0) + pad).astype(int)
    x1 = min(x1, a.shape[1]); y1 = min(y1, a.shape[0]); o = np.array([x0, y0]); P = a[y0:y1, x0:x1].astype(np.float32); sh = P.shape[:2]
    u, tau, ins, d, width, foot = across(F['guides'], k, o, sh, F['t'])
    hole = np.zeros(sh, np.float32)
    for h in F.get('hole', []): hole = np.maximum(hole, poly(sh, h, k, o))
    fall = ins.astype(np.float32) * (1 - hole); fall = np.minimum(fall, cv2.GaussianBlur(cv2.erode(fall, np.ones((2, 2), np.uint8)), (0, 0), 0.9) * 1.15)
    fall *= sm(0, 0.1, d)                                                         # (it gathers speed over the lip)
    foam = poly(sh, F['foam'], k, o); foam = np.clip(cv2.GaussianBlur(cv2.dilate(foam, np.ones((5, 5))), (0, 0), 4.5) * 1.25, 0, 1)
    foam *= 1 - fall * 0.8; L = lum(P); both = (fall > 0.5) | (foam > 0.6)
    # kept off the rocks and their dark outlines round the foot
    b, g, r = P[..., 0], P[..., 1], P[..., 2]; rock = cv2.GaussianBlur(((L < 62) | (r > b + 10)).astype(np.float32), (0, 0), 1.2); foam *= 1 - sm(0.25, 0.6, rock)
    lo_, hi_ = np.percentile(L[both], [12, 96]); Wt = np.clip((L - lo_) / (hi_ - lo_), 0, 1)
    white = P[both & (L >= np.percentile(L[both], 93))].mean(0)
    f5 = fall > 0.5; shade = P[f5 & (L < np.percentile(L[f5], 45)) & (L > np.percentile(L[f5], 12))].mean(0)
    f6 = foam > 0.5; deep = P[f6 & (L < np.percentile(L[f6], 35)) & (L > np.percentile(L[f6], 8))].mean(0)
    du = np.abs(np.gradient(u, axis=1)); fine = np.clip(1.5 / np.maximum(du, 1e-3), 0, 1) ** 2; fine = cv2.GaussianBlur((fine * ins).astype(np.float32), (0, 0), 1.5) / np.maximum(cv2.GaussianBlur(ins.astype(np.float32), (0, 0), 1.5), 0.2)
    Wf = cv2.GaussianBlur(Wt.astype(np.float32), (0, 0), 0.8)
    S = streaks(width); rho, s = from_foot(foot, sh); v = 15 * (width / 90) ** 0.5; per = max(12, int(round(v * LOOP))); US = int(s.max() - s.min()) + 60; B1, B = blobs(US, per), blobs(US, per * 2)      # (each slides a whole period a loop)
    near = np.exp(-rho / (26 + width * 0.12)); D = drops(sh, foot, int(10 + width / 3), 5 + width * 0.06, 0.8 + width / 260)
    out = np.zeros((N,) + sh + (4,), np.float32)
    lev = lambda w: sm(0.1, 0.9, w)[..., None]
    for f in range(N):
        t = f / N * LOOP
        n = look(S, u + 20, ((tau - t) / LOOP) * S.shape[1]); hi = (sm(0.0, 1.8, n) * fine)[..., None]; lo = (sm(0.0, 2.2, -n) * fine)[..., None]
        C = P + hi * (white - P) * (0.18 + 0.62 * Wt[..., None]) + lo * (shade - P) * (0.66 * Wt[..., None] ** 0.8)
        C = P + (C - P) * fall[..., None]
        m = look(B1, s - s.min() + 30, rho - t * per / LOOP); m2 = look(B, s - s.min() + 47, rho + 7 + per - t * per * 2 / LOOP)
        q = 0.75 * m + 0.45 * m2; amt = (0.12 + 0.34 * near)
        C = C + (lev(Wf + q * amt) - lev(Wf)) * (white - deep) * foam[..., None]
        e = (D[f] * np.clip(cv2.GaussianBlur(np.maximum(fall, foam), (0, 0), 2) * 1.6, 0, 1))[..., None]
        C = C + (white * 1.01 - C) * e * 0.9
        out[f, ..., :3] = C
    al = np.clip(np.maximum(fall, foam) * 3, 0, 1); al = np.maximum(al, np.clip(D.max(0), 0, 1)); out[..., 3] = al * 255
    return np.clip(out, 0, 255).astype(np.uint8), (int(x0), int(y0))


def fountain(a, k):
    o = np.floor(np.array([1300, 1300]) * k).astype(int); e = np.ceil(np.array([1768, 1786]) * k).astype(int)
    P = a[o[1]:e[1], o[0]:e[0]].astype(np.float32); sh = P.shape[:2]; yy, xx = np.mgrid[:sh[0], :sh[1]].astype(float); L = lum(P)
    live = STREAMS
    # what's behind the streams: the painting with them filled in
    hole = np.zeros(sh, np.float32)
    for s in live: hole = np.maximum(hole, poly(sh, s['l'] + s['r'][::-1], k, o))
    under = cv2.inpaint(P.astype(np.uint8), (cv2.dilate(hole, np.ones((3, 3))) > 0.2).astype(np.uint8) * 255, 4, cv2.INPAINT_TELEA).astype(np.float32)
    white = np.array([253, 253, 251], np.float32)
    frames = np.repeat(P[None], N, 0); al = np.zeros(sh, np.float32)
    # rings in the basins, from where the water lands
    for p in POOLS:
        cx, cy, rx, ry = np.array(p['e']) * k; cx -= o[0]; cy -= o[1]
        m = sm(1.0, 0.93, np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)).astype(np.float32)
        for q in p['not_']: m *= 1 - np.clip(cv2.dilate(poly(sh, q, k, o), np.ones((3, 3))), 0, 1)
        m = np.minimum(m, cv2.GaussianBlur(m, (0, 0), 1)); sq = ry / rx; al = np.maximum(al, np.clip(m * 4, 0, 1))
        big = rx > 100; lam = 15 * k / 0.703 if big else 8.0
        wob = gaussian_filter(rng.standard_normal(sh), 7); wob = wob / wob.std() * lam * 0.16
        for f in range(N):
            t = f / N; w = 0
            for (x, y, st) in p['at']:
                r = np.hypot(xx - (x * k - o[0]), (yy - (y * k - o[1])) / max(sq, 0.42)) + wob
                c = np.cos(2 * np.pi * (r / lam - t * 2)); w = w + st * np.sign(c) * np.abs(c) ** 1.6 * np.exp(-r / (lam * (3.2 if big else 2.2))) * sm(0, lam * 0.4, r)
            w = np.clip(w, -1, 1)[..., None] * m[..., None]; base = frames[f]
            frames[f] = base + np.maximum(w, 0) * (white - base) * 0.62 + np.minimum(w, 0) * (base - base * np.array([0.80, 0.74, 0.66])) * 0.85
        for (x, y, st) in p['at']:                                                   # (the splash where each lands: froth that boils)
            x, y = x * k - o[0], y * k - o[1]; R = (17 if big else 9) * k * (0.75 + 0.35 * st)
            g = np.exp(-(((xx - x) / R) ** 2 + ((yy - y) / (R * 0.5)) ** 2)) * np.clip(m * 2, 0, 1)
            per = 16; B = blobs(60, per); r = np.hypot(xx - x, (yy - y) * 2); ang = (np.arctan2((yy - y) * 2, xx - x) + np.pi) / (2 * np.pi) * 60
            for f in range(N):
                n = look(B, ang, r - f / N * per); e = np.clip(g * (0.55 + 0.6 * n), 0, 0.95)[..., None]; frames[f] = frames[f] + (white - frames[f]) * e
    # the streams
    for s in live:
        u, tau, ins, d, width, foot = across([s['l'], s['r']], k, o, sh, s['t']); S = streaks(max(12, width))
        G = [np.interp(np.arange(sh[0]), (np.array(g)[:, 1] * k - o[1]), np.array(g)[:, 0] * k - o[0])[:, None] for g in (s['l'], s['r'])]
        c = (xx - G[0] + 0.5) / (G[1] - G[0] + 1); prof = np.clip(np.sin(np.pi * np.clip(c, 0, 1)) ** 0.5, 0, 1) * ins
        prof = cv2.GaussianBlur(prof.astype(np.float32), (0, 0), 0.6); edge = sm(0, 0.05, d) * sm(1.04, 0.95, d); prof *= edge
        al = np.maximum(al, np.clip(prof * 3, 0, 1)); body = np.clip((L - lum(under)) / 60, 0, 1)
        for f in range(N):
            n = look(S, u + 20, ((tau - f / N * LOOP) / LOOP) * S.shape[1]); n2 = look(S, u * 0 + 5, ((tau - f / N * LOOP) / LOOP) * S.shape[1] + 31)
            q = np.clip(0.62 + 0.34 * n + 0.20 * n2, 0.05, 1)[..., None] * prof[..., None]      # (how thick the water is here now)
            b = frames[f]; b = b + (under - b) * (prof * 0.75)[..., None] if not s['low'] else b + (under - b) * (prof * 0.6)[..., None]
            frames[f] = b + (white - b) * q * 0.92
        D = drops(sh, foot, 7 if s['low'] else 4, 6 if s['low'] else 3, 0.75 if s['low'] else 0.55)
        al = np.maximum(al, D.max(0)); frames += (white - frames) * (D * 0.9)[..., None]
    # the jet at the top: water welling up and spilling over
    cx, cy = np.array(JET['c']) * k - o; rx, ry = JET['rx'] * k, JET['ry'] * k
    q = np.sqrt(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2); m = sm(1.02, 0.8, q) * (yy < cy + 0.5) * (lum(P) > 95); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.7)
    al = np.maximum(al, np.clip(m * 3, 0, 1)); S = streaks(40)
    down = np.clip((yy - (cy - ry)) / ry, 0, 1); half = rx * np.sqrt(np.clip(1 - (1 - down) ** 2, 0.02, 1)) + 1; u = np.clip((xx - cx) / half, -1.2, 1.2) * 9 + 12   # (from its tip down over its dome)
    tau = 0.5 * down ** 0.8
    foot = np.array([[cx - rx * 0.95, cy - 1], [cx - rx * 0.5, cy - ry * 0.8], [cx, cy - ry], [cx + rx * 0.5, cy - ry * 0.8], [cx + rx * 0.95, cy - 1]])
    D = drops(sh, foot, 16, 5, 0.6); al = np.maximum(al, D.max(0))
    blue = np.array([226, 208, 186], np.float32)
    for f in range(N):
        n = look(S, u + 10, ((tau - f / N * LOOP) / LOOP) * S.shape[1]); b = frames[f]
        b = b + (white - b) * (sm(-0.2, 1.6, n) * m * 0.85)[..., None] + (blue - b) * (sm(0, 2.0, -n) * m * 0.42)[..., None]
        frames[f] = b + (white - b) * (D[f] * 0.9)[..., None]
    out = np.concatenate([frames, np.repeat((al * 255)[None, ..., None], N, 0)], -1)
    return np.clip(out, 0, 255).astype(np.uint8), (int(o[0]), int(o[1]))


def glimmer():
    """two tiles that repeat every way (calm_light.webp, one over the other): thin strokes of light like the
    painted ones, and soft patches; slid at different speeds, the strokes show only through the patches"""
    r = np.random.default_rng(5); T = 256; y, x = np.mgrid[:T, :T].astype(float)
    n = gaussian_filter(r.standard_normal((T, T)), (1.0, 10), mode='wrap') / 1; w = gaussian_filter(r.standard_normal((T, T)), 16, mode='wrap'); w = w / w.std() * 5   # (bent a little, as a stroke is)
    n = map_coordinates(n, [y + w, x], order=1, mode='grid-wrap'); n /= n.std(); A = sm(1.05, 2.1, n)
    m = gaussian_filter(r.standard_normal((T, T)), (9, 16), mode='wrap'); m /= m.std(); B = sm(-0.2, 1.1, m)
    cv2.imwrite(os.path.join(ROOT, 'assets', 'sprites', 'calm_light.webp'), np.dstack([np.full((2 * T, T), v, np.uint8) for v in (252, 250, 240)] + [(np.vstack([A, B]) * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 90])


def calm(a, k, season, check):
    """the calm water: a picture of the water alone (the rocks in it and its banks filled in with water, so
    it can slide without dragging them along) and a mask of where it shows, over one of how near
    the middle of the stream it is"""
    H, W = a.shape[:2]; m = np.zeros((H, W), np.float32); z = np.zeros(2)
    for q in CALM: m = np.maximum(m, poly((H, W), q, k, z))
    for q in STONES + (ICE if season == 'winter' else []): m *= 1 - poly((H, W), q, k, z)
    ys, xs = np.where(m > 0); p = 12; x0, y0, x1, y1 = max(0, xs.min() - p), max(0, ys.min() - p), min(W, xs.max() + p), min(H, ys.max() + p)
    m = m[y0:y1, x0:x1]; P = a[y0:y1, x0:x1]
    core = cv2.erode((m > 0.5).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    wet = core.copy()                                                          # (the cascades are water too: what runs out of them)
    for F in FALLS.values():
        for q in [F['guides'][0] + F['guides'][-1][::-1], F['foam']]: cv2.fillPoly(wet, [np.round(np.array(q, float) * k - [x0, y0]).astype(np.int32)], 1)
    ring = cv2.dilate(wet, np.ones((37, 37), np.uint8)) & (1 - wet)
    tex = cv2.inpaint(P, ring * 255, 3, cv2.INPAINT_TELEA)
    al = cv2.GaussianBlur(cv2.erode(core, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 1.8); al = np.clip(al, 0, 1) * (cv2.GaussianBlur(m, (0, 0), 0.8))
    # how far each bit is from its banks (the stones and shores; not the cascades' lips and feet): the stream runs fastest
    # down its middle and hardly at all along them (the user, Dec 18), so the movement fades toward them
    dt = cv2.distanceTransform(wet | core, cv2.DIST_L2, 5); wide = cv2.GaussianBlur(cv2.dilate(dt, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))), (0, 0), 8)
    pond = sm(3140 * k - y0, 3175 * k - y0, np.arange(len(dt)))[:, None]
    mid = sm(0.12, 0.85, dt / np.maximum(wide, 6)) * (1 - pond) + sm(3, 55, dt) * pond; mid = cv2.GaussianBlur(mid.astype(np.float32), (0, 0), 2) * al
    al = al * (sm(0, 13, dt) * (1 - pond) + sm(0, 6, dt) * pond)
    key = 'mountain_' + season; S = os.path.join(ROOT, 'assets', 'sprites')
    cv2.imwrite(os.path.join(S, 'calm_%s.webp' % key), tex, [cv2.IMWRITE_WEBP_QUALITY, 84])
    cv2.imwrite(os.path.join(S, 'calm_%s_mask.webp' % key), np.dstack([np.full((2 * len(P), P.shape[1], 3), 255, np.uint8), (np.vstack([al, mid]) * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 60])
    r = np.random.default_rng(11); Y, X = np.where(mid > 0.7); pick = r.choice(len(X), 150, replace=False)      # (where it can glint)
    M = np.array(MIDDLE, float) * k; run = [[round(float(y), 1), round(float(np.clip(dx / max(dy, 1), -1.2, 1.2)), 2)] for (y, dx, dy) in [(q[1], q[0] - p[0], q[1] - p[1]) for p, q in zip(M[:-1], M[1:])]]
    if check:
        o = P.copy(); e = cv2.Canny((al * 255).astype(np.uint8), 100, 200); o[cv2.dilate(e, np.ones((2, 2))) > 0] = (255, 0, 255); cv2.imwrite(os.path.join(check, 'calm_%s.png' % season), np.hstack([o, tex, np.repeat((mid * 255).astype(np.uint8)[..., None], 3, 2)]))
    return {'x': int(x0), 'y': int(y0), 'w': int(x1 - x0), 'h': int(y1 - y0), 'run': run, 'pond': round(3160 * k, 1), 'glints': [[int(X[i] + x0), int(Y[i] + y0)] for i in pick]}


def build(area, season, check):
    global rng; rng = np.random.default_rng(7)
    key = area + '_' + season; a = cv2.imread(os.path.join(ROOT, 'assets', 'places', key + '.jpg')); k = a.shape[1] / FULL[area]
    pcs = [fountain(a, k)] if area == 'town' else [cascade(a, F, k) for F in (COVE if area == 'cove' else FALLS).values()]
    # a cell holds every piece once, on shelves; the sheet is a grid of cells
    order = sorted(range(len(pcs)), key=lambda i: -pcs[i][0].shape[1]); wmax = max(p[0].shape[2] for p in pcs) + 4; wmax = max(wmax, 320) if len(pcs) > 1 else wmax
    x = y = h = 0; at = {}
    for i in order:
        _, ph, pw, _ = pcs[i][0].shape
        if x + pw > wmax: x = 0; y += h + 2; h = 0
        at[i] = (x, y); x += pw + 2; h = max(h, ph)
    cw, ch = wmax, y + h + 2; cols = max(1, min(N, 4096 // cw)); cols = min(cols, int(np.ceil(np.sqrt(N * ch / cw)))); rows = -(-N // cols)
    sheet = np.zeros((ch * rows, cw * cols, 4), np.uint8); lst = []
    for i, (fr, (px, py)) in enumerate(pcs):
        sx, sy = at[i]; hh, ww = fr.shape[1:3]; lst.append([sx, sy, ww, hh, px, py])
        for f in range(N): sheet[(f // cols) * ch + sy:(f // cols) * ch + sy + hh, (f % cols) * cw + sx:(f % cols) * cw + sx + ww] = fr[f]
    p = os.path.join(ROOT, 'assets', 'sprites', 'falls_%s.webp' % key); cv2.imwrite(p, sheet, [cv2.IMWRITE_WEBP_QUALITY, 86])
    print(key, sheet.shape[1], 'x', sheet.shape[0], os.path.getsize(p) // 1024, 'KB')
    if check:
        for i, (fr, (px, py)) in enumerate(pcs):
            row = []
            for f in [0, 2, 4, 6]:
                q = a[py:py + fr.shape[1], px:px + fr.shape[2]].astype(np.float32); al = fr[f, ..., 3:] / 255.; q = q * (1 - al) + fr[f, ..., :3] * al; row.append(q)
            q = np.hstack([a[py:py + fr.shape[1], px:px + fr.shape[2]].astype(np.float32)] + row).astype(np.uint8)
            z = 2; cv2.imwrite(os.path.join(check, 'falls_%s_%d.png' % (key, i)), cv2.resize(q, None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC))
    d = {'w': a.shape[1], 'cell': [cw, ch], 'cols': cols, 'list': lst}
    if area == 'mountain': d['calm'] = calm(a, k, season, check)
    return d


def main():
    check = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    want = [x for x in sys.argv[1:] if x in FULL] or list(FULL); p = os.path.join(ROOT, 'js', 'data', 'falls.js')
    cur = json.loads(open(p, encoding='utf8').read().split('FALLS=', 1)[1].rstrip().rstrip(';')) if os.path.exists(p) else {}
    seas = [s for s in SEASONS if s in sys.argv[1:]] or SEASONS
    if 'mountain' in want: glimmer()
    jobs = [(a, s, check) for a in want for s in seas if (a, s) != ('town', 'winter')]      # (the fountain's frozen then)
    with Pool(min(3, len(jobs))) as pool:
        for (a, s, _), d in zip(jobs, pool.starmap(build, jobs)): cur[a + '_' + s] = d
    with open(p, 'w', encoding='utf8', newline='\n') as f:
        f.write('/* the moving cascades (tools/build_falls.py): each painting\'s width, the sheet\'s cells, and each piece\n   [its place in a cell x, y, its size w, h, its place in the painting x, y]; calm: the still water round them,\n   which way it runs by y, where the pond starts, where it glints; drawn by drawFalls and drawCalm in 28-water.js */\n')
        f.write('const FALLS_N=%d, FALLS_LOOP=%g;\nconst FALLS=%s;\n' % (N, LOOP, json.dumps(cur, separators=(',', ':'))))


if __name__ == '__main__': main()
