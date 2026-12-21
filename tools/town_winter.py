"""The village's winter painting (Dec 20, 2026): the user's new one brought the Bistro, the President's cottage, Lil's stall and Gerald's
stand but lost the lights, the lit windows, the snow on the thatch and the fountain's ice of the one before, so the two are put together:
the old painting, with only the new buildings and their ground from the new one, and strings of lights (drawn here, like the fish shop's)
along the Bistro's eaves and Lil's stall, as the old cafe and stall had. The two line up to the pixel. Their glow after dark, and the
fish shop's (its bulbs in FISH), is assets/sprites/string_lights.webp, laid on as light (js/27-lights.js, STRING_LIGHTS there).

  python tools/town_winter.py [--check DIR]      (writes the art folder's maps/town/town_winter.png; both it's made from are in backup/)
"""
import math, os, sys
import cv2, numpy as np
from town_map import WIRE
ART = os.environ.get('KGS_ART', 'C:/kaitlyns-garden-song-art')
OLD = ART + "/backup/town_winter (before Big Bro's and Gerald's stand, Dec 20).png"
NEW = ART + '/backup/town_winter (without the lights, Dec 20).png'
OUT = ART + '/maps/town/town_winter.png'
# what's taken from the new painting: things by their traced outline, grown a little, and the ground round them
THINGS = ['cafe', 'blue cottage', 'grill', 'Bistro table 1', 'Bistro table 2', 'the blue cottage']
GROUND = [
    [(0, 1195), (100, 1205), (137, 1170), (880, 1120), (930, 1150), (975, 1155), (1000, 1140), (1035, 1148), (1060, 1172), (1118, 1210), (1132, 1262), (1195, 1268), (1100, 1299), (1000, 1340),
     (900, 1398), (800, 1478), (700, 1504), (600, 1494), (400, 1434), (200, 1344), (0, 1268)],                                                      # the Bistro's terrace
    [(0, 2000), (560, 1960), (556, 1900), (600, 1890), (622, 1882), (640, 1960), (642, 2045), (585, 2060), (655, 2125), (690, 2236), (790, 2246), (880, 2232), (1000, 2300), (1170, 2345), (1150, 2425),
     (1200, 2405), (1240, 2435), (1290, 2490), (1340, 2530), (1345, 2700), (1365, 2765), (1392, 2890), (1180, 3071), (0, 3071)],                    # the President's garden, the path and Gerald's stand
    [(2482, 1500), (2560, 1490), (2550, 1420), (2560, 1395), (2630, 1345), (2672, 1300), (2700, 1308), (2760, 1318), (3018, 1438), (3024, 1470), (3004, 1490), (3004, 1640), (3034, 1660), (3032, 1750),
     (2962, 1798), (2880, 1828), (2820, 1812), (2700, 1752), (2560, 1690), (2485, 1650)]]                                                            # Lil's stall
# strings of lights: hooks, how far they sag between, px between bulbs
STRINGS = [([(121, 716), (210, 655), (304, 572)], 12, 34), ([(304, 572), (362, 690), (431, 806)], 12, 34),
           ([(452, 832), (560, 794), (668, 757), (776, 722), (882, 688)], 20, 30),
           ([(2572, 1436), (2697, 1494), (2820, 1556)], 7, 30), ([(2840, 1530), (2914, 1494), (2990, 1460)], 4, 28)]
# the fish shop's painted bulbs
FISH = [(2215, 702), (2182, 723), (2160, 766), (2272, 790), (2130, 797), (2097, 828), (2306, 848), (2076, 862), (2686, 874), (2132, 885), (2669, 887), (2201, 890), (2647, 903), (2180, 901), (2610, 911), (2572, 938), (2554, 950), (2378, 971), (2473, 981), (2410, 1005)]
GLOW = (96, 540, 3024, 1620)          # the glow picture's part of the painting, drawn at half its size


def main():
    if not os.path.exists(NEW): cv2.imwrite(NEW, cv2.imread(OUT))
    o, n = cv2.imread(OLD), cv2.imread(NEW); H, W = o.shape[:2]; m = np.zeros((H, W), np.uint8)
    for k in THINGS:
        if k in WIRE:
            for p in WIRE[k][1]: cv2.fillPoly(m, [np.array([q[:2] for q in p], np.int32)], 255)
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    for p in GROUND: cv2.fillPoly(m, [np.array(p, np.int32)], 255)
    f = cv2.GaussianBlur(m, (0, 0), 3).astype(np.float32)[..., None] / 255
    a = o * (1 - f) + n * f
    bulbs = list(FISH); glow, wire, bulb = (np.zeros((H, W), np.float32) for _ in range(3))
    for hooks, sag, gap in STRINGS:
        pts = [hooks[0]]
        for (x0, y0), (x1, y1) in zip(hooks, hooks[1:]):
            for i in range(1, 25): t = i / 24; pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)))
        q = np.array(pts); cv2.polylines(wire, [np.round(q * 8).astype(np.int32)], False, 1, 2, cv2.LINE_AA, 3)
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
        for i in range(int(s[-1] / gap)):
            u = (i + .5) * s[-1] / int(s[-1] / gap); x, y = np.interp(u, s, q[:, 0]), np.interp(u, s, q[:, 1]) + 5
            bulbs.append((x, y)); cv2.circle(bulb, (round(x * 8), round(y * 8)), round((5.2 + 1.1 * math.sin(i * 2.4)) * 8), 1, -1, cv2.LINE_AA, 3); cv2.circle(glow, (round(x), round(y)), 11, 1, -1, cv2.LINE_AA)
    wire = cv2.GaussianBlur(wire, (0, 0), .8)[..., None] * .8; a = a * (1 - wire) + np.float32([38, 58, 74]) * wire
    g = cv2.GaussianBlur(glow, (0, 0), 9)[..., None]; a = a + (np.float32([90, 205, 250]) - a) * np.clip(g * 1.0, 0, .62)
    k = cv2.GaussianBlur(bulb, (0, 0), 1.3)[..., None]; a = a * (1 - k) + np.float32([176, 240, 254]) * k
    a = np.clip(np.round(a), 0, 255).astype(np.uint8)
    x0, y0, x1, y1 = GLOW; w, h = (x1 - x0) // 2, (y1 - y0) // 2; d = np.zeros((h, w), np.float32); e = d.copy()
    for x, y in bulbs: p = (round((x - x0) * 4), round((y - y0) * 4)); cv2.circle(d, p, 24, 1, -1, cv2.LINE_AA, 3); cv2.circle(e, p, 72, 1, -1, cv2.LINE_AA, 3)
    near = np.clip(cv2.GaussianBlur(d, (0, 0), 1.6) * 1.1, 0, 1); far = np.clip(cv2.GaussianBlur(e, (0, 0), 9) * .62, 0, .5); al = np.clip(near + far, 0, 1)
    k = np.clip(near / np.maximum(al, 1e-3), 0, 1)[..., None]; rgb = np.float32([70, 176, 255]) * (1 - k) + np.float32([190, 240, 255]) * k
    if '--check' not in sys.argv: cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sprites', 'string_lights.webp'), np.dstack([rgb, al * 255]).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
    if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check') + 1] + '/town_winter.png', a)
    else: cv2.imwrite(OUT, a); print('wrote', OUT)
if __name__ == '__main__': main()
