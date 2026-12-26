"""Backgrounds of two story scenes (Dec 25, 2026; painted in Gemini, the user's wish): python tools/build_story_backs.py [--check FILE]
From the art folder's `scenes story/`:
  crossing day.png, crossing night.png -> assets/scenes/crossing_day.jpg, crossing_night.jpg: the open sea, for Panama's boat
      (drawBoatScene, js/92-fermata.js); the horizon's height in them is CROSSING there
  lisas garden.png -> assets/scenes/lisa_back.jpg (all of it) and lisa_wall.webp (the wall and all before it, cut along the wall's own top
      line, so people can rise behind it), and lisa_soil.jpg, the earth on down from its foot (lisas soil.png): Dracula's memory (drawCatMemory, js/93-catacombs.js); LISA_BACK there has the heights
Prints the heights, as shares of the picture. About 5 s."""
import os, sys, cv2, numpy as np
ART, OUT, W = 'C:/kaitlyns-garden-song-art/scenes story/', 'assets/scenes/', 2016
def load(n):
    i = cv2.imread(ART + n + '.png'); return cv2.resize(i, (W, round(i.shape[0] * W / i.shape[1])), interpolation=cv2.INTER_AREA)
# px of a 1600 wide copy of lisas soil.png: stones taken out (x, y, half its width, half its height, and how far along to take earth from), and
# the bands it's laid in (from, to, turned?, slid how far of what's over, how many times bigger)
STONES = [(145, 361, 34, 16), (1362, 396, 46, 24), (145, 624, 34, 16), (1362, 660, 50, 26), (1398, 622, 22, 12), (568, 585, 22, 12), (1244, 673, 34, 14), (1506, 624, 16, 9)]
ASIDE = [95, -150, 100, -210, -110, 80, -90, -60]
BANDS = [(183, 285, 0, 0, 1), (285, 430, 1, 0.2, 1.1), (430, 540, 0, 0.6, 1.22), (540, 690, 0, 1, 1.38), (183, 285, 1, 0.3, 1.52), (430, 540, 1, 0.9, 1.65)]
def soil_under(g):
    """bare earth to go on below the garden (lisas soil.png, painted for it, whose first band is the garden's own last one, so it's joined at
    the matching row). The painter repeated the band: from there down it's laid in bands turned left to right or slid along, each a little
    bigger as the ground comes nearer, its light evened to the garden's own, and the stones that came again are taken out. Returns the two
    joined"""
    s = cv2.resize(cv2.imread(ART + 'lisas soil.png'), (W, 1134), interpolation=cv2.INTER_AREA); H = g.shape[0]; k = W / 1600
    m = np.zeros(s.shape[:2], np.uint8)
    for x, y, rx, ry in STONES: cv2.ellipse(m, (int(x * k), int(y * k)), (int(rx * k), int(ry * k)), 0, 0, 360, 255, -1)
    # a stone is covered with the earth beside it, from the same height, so the rake lines go on
    s = s.astype(np.float32)
    for x, y, rx, ry, dx in [(*q, d) for q, d in zip(STONES, ASIDE)]:
        x0, x1, y0, y1 = [int(v * k) for v in (x - rx - 12, x + rx + 12, y - ry - 8, y + ry + 8)]; x0 = max(x0, 0); x1 = min(x1, W); d = int(dx * k)
        q = np.zeros((y1 - y0, x1 - x0), np.float32); cv2.ellipse(q, (int(x * k) - x0, int(y * k) - y0), (int(rx * k), int(ry * k)), 0, 0, 360, 1, -1); q = cv2.GaussianBlur(q, (0, 0), 5)[..., None]
        s[y0:y1, x0:x1] = s[y0:y1, x0:x1] * (1 - q) + s[y0:y1, x0 + d:x1 + d] * q
    low = lambda i, a: cv2.GaussianBlur(i, (0, 0), a, borderType=cv2.BORDER_REFLECT)
    s = s - low(s, 46 * k)                                                          # its own light taken off
    tone = g[H - round(60 * k):H].astype(np.float32).reshape(-1, 3).mean(0)
    out = g.astype(np.float32); J = round(16 * k)
    for y0, y1, turn, slide, z in BANDS:
        a = s[round(y0 * k) - J:round(y1 * k)]; a = a[:, ::-1] if turn else a; h = a.shape[0]
        w2, h2 = round(W * z), round(h * z); a = cv2.resize(a, (w2, h2), interpolation=cv2.INTER_CUBIC); x = round((w2 - W) * slide); a = a[:, x:x + W] + tone
        n = round(J * z); r = np.linspace(0, 1, n)[:, None, None]; r = r * r * (3 - 2 * r)
        out[-n:] = out[-n:] * (1 - r) + a[:n] * r; out = np.vstack([out, a[n:]])
    return np.clip(out, 0, 255).astype(np.uint8)
def wall_top(i, y0, y1):
    """the wall's top line, x by x: the darkest path from side to side between y0 and y1"""
    g = cv2.GaussianBlur(cv2.cvtColor(i, cv2.COLOR_BGR2GRAY), (0, 0), 0.8).astype(float)[y0:y1]; n, w = g.shape
    c = g.copy(); back = np.zeros((n, w), int)
    for x in range(1, w):
        p = np.stack([np.r_[1e9, c[:-1, x-1]] + 6, c[:, x-1], np.r_[c[1:, x-1], 1e9] + 6]); k = p.argmin(0); back[:, x] = k - 1; c[:, x] += p.min(0)
    y = np.zeros(w, int); y[-1] = c[:, -1].argmin()
    for x in range(w - 1, 0, -1): y[x-1] = y[x] + back[y[x], x]
    return y + y0
if __name__ == '__main__':
    os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    for n in ('day', 'night'):
        i = load('crossing ' + n); cv2.imwrite(OUT + 'crossing_%s.jpg' % n, i, [cv2.IMWRITE_JPEG_QUALITY, 88])
    i = load('lisas garden'); H = i.shape[0]; y = wall_top(i, round(H * .488), round(H * .52)); yy = np.arange(H)[:, None]
    whole = soil_under(i); i, soil = whole[:H], whole[H:]
    a = np.clip((yy - (y[None] - 1.6)) / 1.2, 0, 1); cut = int(y.min()) - 4
    cv2.imwrite(OUT + 'lisa_back.jpg', i, [cv2.IMWRITE_JPEG_QUALITY, 88])
    cv2.imwrite(OUT + 'lisa_wall.webp', np.dstack([i, (a * 255).astype(np.uint8)])[cut:], [cv2.IMWRITE_WEBP_QUALITY, 90])
    cv2.imwrite(OUT + 'lisa_soil.jpg', soil, [cv2.IMWRITE_JPEG_QUALITY, 86]); print('soil', soil.shape)
    print('size', i.shape[1], H, '| wall top', y.min(), y.max(), round(y.mean() / H, 4), '| the wall picture starts at', cut, round(cut / H, 4))
    if '--check' in sys.argv:
        o = i.copy(); o[a > 0.5] = o[a > 0.5] // 2 + np.array((60, 0, 120), np.uint8); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([o[y0:y0+180, x:x+1008] for x, y0 in ((0, y.min()-60), (1008, y.min()-60))] + [cv2.resize(whole, (1008, round(whole.shape[0] / 2)), interpolation=cv2.INTER_AREA)[H // 3:]]))
