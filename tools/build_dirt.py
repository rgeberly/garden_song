"""Where the ground is bare earth in the two forests and Bigfoot's Den (Dec 27, 2026; the user: his prints only on the dirt, not on the river's rocks), for
bfTrail and bfPrints (js/104-bigfoot.js): a cell of CELL world px is dirt if most of it is the path's brown in spring's painting and not one of the grey
stones, inside the outlines below where a place has roots or rock as brown as its path.

python tools/build_dirt.py [--check FILE]      writes js/data/dirt.js (BARE_EARTH: by place, a row a string of hex, a bit a cell, 1 dirt)
"""
import cv2, json, sys
import numpy as np
CELL = 4
P = {'deepwoods': ('deepwoods_spring', (640, 640), 1000 / 640, [
        [(285, 1000), (565, 1000), (552, 900), (592, 835), (540, 780), (500, 752), (470, 690), (420, 684), (362, 700), (345, 735), (420, 780), (470, 815), (482, 860), (430, 900), (370, 935), (300, 965)],
        [(478, 596), (530, 600), (600, 585), (648, 548), (660, 512), (612, 474), (566, 474), (590, 520), (556, 560), (500, 575)],
        [(612, 612), (650, 612), (760, 650), (752, 676), (690, 672), (620, 640)], [(462, 384), (530, 390), (592, 345), (614, 300), (604, 272), (552, 268), (536, 300), (552, 330), (498, 348), (458, 370)]]),
     'forest': ('forest_spring', (640, 640), 1000 / 640, None), 'den': ('den', (720, 960), None, None)}


def main():
    out, look = {}, []
    for k, (f, (W, H), q, polys) in P.items():
        i = cv2.resize(cv2.imread('assets/places/%s.jpg' % f), (W * 2, H * 2), interpolation=cv2.INTER_AREA); lab = cv2.cvtColor(cv2.GaussianBlur(i, (0, 0), 1.6), cv2.COLOR_BGR2LAB).astype(int); a, b, L = lab[..., 1] - 128, lab[..., 2] - 128, lab[..., 0]
        m = ((a > -3) & (b > 12) & (L > 30) if k == 'deepwoods' else (a > 1) & (b > 9) & (L > 38)).astype(np.float32)
        if k == 'deepwoods': m = ((b - (L * .2 - 4) + 1.5 * a > -4) & (L > 24) & (b > 5)).astype(np.float32); m = cv2.erode(m, np.ones((3, 3), np.uint8))      # (the flat stones in the path are greyer than the earth at any lightness: b by L)
        if polys:
            z = np.zeros(m.shape, np.uint8); [cv2.fillPoly(z, [np.int32(np.float32(p) / q * 2)], 1) for p in polys]; m *= z
        c = cv2.resize(m, (W // CELL, H // CELL), interpolation=cv2.INTER_AREA) > (0.7 if k == 'deepwoods' else 0.6); c = cv2.morphologyEx(c.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)); out[k] = ['%0*x' % (len(r) // 4, int(''.join(map(str, r)), 2)) for r in c]
        v = i.copy(); s = cv2.resize(c, (W * 2, H * 2), interpolation=cv2.INTER_NEAREST) > 0; v[s] = v[s] // 2 + np.uint8([110, 0, 110]); look.append(cv2.resize(v, (int(1000 * W / H), 1000)))
    open('js/data/dirt.js', 'w', encoding='utf-8', newline='\n').write('/* made by tools/build_dirt.py: where the ground is bare earth, %d world px a cell (Bigfoot\'s prints: js/104-bigfoot.js) */\nconst BARE_EARTH=%s;\n' % (CELL, json.dumps({'cell': CELL, **out}, separators=(',', ':'))))
    if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack(look))


if __name__ == '__main__': main()
