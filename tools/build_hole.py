"""The hole between the Heartwood's roots (Dec 26, 2026): python tools/build_hole.py [--check FILE]
The art folder's maps/roots/extras/hole under the heartwood.png (AutoSprite, on white, its rope ladder at the back), cut from its white,
lower as the garden's seen (TILT), and made for each season (its grass turned, snow in winter), without the ladder and with it (until
Gerald's tied it, what's behind it is filled in from the earth beside it).
  assets/sprites/root_hole.webp: a row a season (SEASONS), two across: no ladder, ladder; js/data/roothole.js: ROOT_HOLE {w, h, cx, cy, rx}
  (a cell's size, the hole's middle in it, and how wide the dark is each side: drawHole in js/94-roots.js)."""
import json, sys
import cv2
import numpy as np
SRC = 'C:/kaitlyns-garden-song-art/maps/roots/extras/hole under the heartwood.png'
SEASONS = ('spring', 'summer', 'fall', 'winter'); W, TILT = 440, 0.62
LADDER = [(655, 60), (700, 60), (845, 110), (838, 170), (775, 250), (735, 400), (700, 560), (672, 700), (650, 775), (588, 775), (600, 640), (612, 480), (625, 320), (632, 190), (645, 110)]       # (px of the 1024 picture)
HOLE = (512, 480, 335)                              # (the dark's middle and half its width)


def main():
    a = cv2.imread(SRC); H = a.shape[0]; assert H == 1024, a.shape
    # off its white: flood from the edge, soft where a grain's half white; and the white between blades of grass
    mn = a.min(2).astype(np.float32); al = np.clip((250 - mn) / 34, 0, 1); near = cv2.dilate((mn > 243).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; al = np.where(near, al, 1.0)
    n, lab, st, _ = cv2.connectedComponentsWithStats((al > .5).astype(np.uint8), connectivity=8); keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 60]); al *= cv2.dilate(keep.astype(np.uint8), np.ones((3, 3), np.uint8))
    px = a.astype(np.float32); k = np.maximum(al, .05)[..., None]; px = np.clip((px - 255 * (1 - k)) / k, 0, 255)
    # without the ladder: each row of it from the earth to its left, shaded over to what's at its right
    m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.array(LADDER, np.int32)], 1); m = cv2.dilate(m, np.ones((9, 9), np.uint8)); bare = px.copy(); ab = al.copy()
    for y in range(H):
        xs = np.nonzero(m[y])[0]
        if not len(xs): continue
        x0, x1 = xs[0], xs[-1]; w = x1 - x0 + 1; L = px[y, x0 - w:x0][::-1]; R = px[y, x1 + 1:x1 + 1 + w][::-1]; t = np.linspace(0, 1, w)[:, None]; t = t * t * (3 - 2 * t); bare[y, x0:x1 + 1] = L * (1 - t) + R * t if len(R) == w and y > 150 else L; ab[y, x0:x1 + 1] = al[y, x0 - w:x0][::-1] if y < 150 else 1
    s = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 3)[..., None]; bare = bare * s + px * (1 - s)
    rows = []; ch = int(round(H * W / 1024 * TILT))
    for sea in SEASONS:
        row = []
        for p, q in ((bare, ab), (px, al)):
            hsv = cv2.cvtColor(p.astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32); grass = np.clip((hsv[..., 0] - 28) / 6, 0, 1) * np.clip((88 - hsv[..., 0]) / 8, 0, 1) * np.clip((hsv[..., 1] - 50) / 40, 0, 1) * np.clip((hsv[..., 2] - 52) / 30, 0, 1)
            o = p.copy(); g3 = cv2.GaussianBlur(grass, (0, 0), 1)[..., None]
            if sea == 'summer': o = o * (1 - g3) + o * np.array([.86, .95, .92]) * g3
            if sea == 'fall': lum = o.mean(2, keepdims=True); o = o * (1 - g3) + np.clip(lum * np.array([.5, 1.0, 1.18]), 0, 255) * g3
            if sea == 'winter':
                lum = p.mean(2, keepdims=True); snow = np.clip(lum * .75 + 118, 0, 255) * np.array([1.0, .97, .93]); yy, xx = np.mgrid[0:H, 0:H].astype(np.float32); rim = np.clip((np.hypot((xx - HOLE[0]) / 1.02, yy - HOLE[1]) - HOLE[2] + 10) / 46, 0, 1)[..., None]
                lit = np.clip((lum - 46) / 70, 0, 1); o = o * (1 - np.maximum(g3, rim * lit * .85)) + snow * np.maximum(g3, rim * lit * .85)
            pm = np.dstack([o * q[..., None], q * 255]).astype(np.float32); pm = cv2.resize(pm, (W, ch), interpolation=cv2.INTER_AREA); z = pm[..., 3:] / 255; row.append(np.dstack([np.where(z > .01, pm[..., :3] / np.maximum(z, .01), 0), pm[..., 3]]).clip(0, 255).round().astype(np.uint8))
        rows.append(np.hstack(row))
    S = np.vstack(rows); cv2.imwrite('assets/sprites/root_hole.webp', S, [cv2.IMWRITE_WEBP_QUALITY, 90]); f = W / 1024
    open('js/data/roothole.js', 'w', encoding='utf8', newline='\n').write('/* made by tools/build_hole.py: the hole between the Heartwood\'s roots */\nconst ROOT_HOLE=' + json.dumps(dict(w=W, h=ch, cx=round(HOLE[0] * f, 1), cy=round(HOLE[1] * f * TILT, 1), rx=round(HOLE[2] * f, 1)), separators=(',', ':')) + ';\n'); print('root_hole.webp', S.shape)
    if '--check' in sys.argv: z = S[..., 3:] / 255.; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], (S[..., :3] * z + (1 - z) * np.array([90, 140, 110])).astype(np.uint8))


main()
