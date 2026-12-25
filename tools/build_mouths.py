"""Where Dizzy's and Tituba's mouths are in every frame of their map sheets (Dec 24, 2026; the user: "the handle of the basket should look like it is in her mouth").
    python tools/build_mouths.py [--check FILE]
writes js/data/mouths.js: MOUTHS = {dizzy|tituba: {<row>: [[x, y] a frame, from her feet, the sheet's px]}}. AT is each way's mouth in the first standing and walking frames,
read off the built frames by eye; the other frames follow the muzzle's own patch about. Run it again after build_dizzy.py or build_tituba_walk.py (and look at AT if they changed)."""
import json, os, re, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AT = {'dizzy': {'up': ((9, -70), (9, -86)), 'northeast': ((39, -73), (42, -71)), 'east': ((43, -37), (47, -37)), 'southeast': ((33, -25), (35, -34)), 'down': ((0, -42), (-2, -29)), 'southwest': ((-35, -25), (-37, -35)), 'west': ((-43, -34), (-47, -37)), 'northwest': ((-39, -74), (-37, -72))},
      'tituba': {'up': ((9, -72), (9, -84)), 'northeast': ((35, -64), (31, -67)), 'east': ((38, -46), (40, -45)), 'southeast': ((32, -49), (32, -50)), 'down': ((2, -51), (0, -49)), 'southwest': ((-31, -48), (-32, -48)), 'west': ((-39, -45), (-40, -44)), 'northwest': ((-35, -65), (-31, -66))}}
SRC = {'dizzy': ('js/data/dizzy.js', 'DIZZY_MAP'), 'tituba': ('js/data/tituba.js', 'TITUBA_MAP')}
R, PAD = 13, 24


def main():
    out, tiles = {}, []
    bk = None
    for who, (f, n) in SRC.items():
        M = json.loads(re.search(r'const ' + n + r'=(\{.*?\});\n', open(os.path.join(HERE, f), encoding='utf8').read()).group(1)); im = cv2.imread(os.path.join(HERE, M['img']), -1); out[who] = {}
        def cell(r):
            x, y, w, h, ox, oy = r[:6]; c = np.zeros((190, 260, 4), np.float32); q = im[y:y + h, x:x + w].astype(np.float32); c[150 + oy:150 + oy + h, 130 + ox:130 + ox + w] = q; a = c[..., 3:] / 255; return (c[..., :3] * a + 128 * (1 - a)).astype(np.uint8)
        for d, (pi, pw) in AT[who].items():
            for kind in ('idle', 'walk', 'run'):
                rows = M['rows'].get(kind + '_' + d)
                if not rows: continue
                p = pi if kind == 'idle' else pw; first = cell(M['rows'][('idle_' if kind == 'idle' else 'walk_') + d][0]); X, Y = 130 + p[0], 150 + p[1]; cy = Y - 4; t = first[cy - R:cy + R, X - R:X + R]; L = []
                for r in rows:
                    c = cell(r); s = c[cy - R - 16:cy + R + 16, X - R - 16:X + R + 16]; m = cv2.minMaxLoc(cv2.matchTemplate(s, t, cv2.TM_CCOEFF_NORMED)); L.append([m[3][0] - 16, m[3][1] - 16])
                L = np.array(L, float); n_ = len(L); L = np.array([np.median(L[[(i - 1) % n_, i, (i + 1) % n_]], 0) for i in range(n_)]); out[who][kind + '_' + d] = [[int(round(p[0] + a)), int(round(p[1] + b))] for a, b in L]
                if '--check' in sys.argv and kind != 'run':
                    row = []
                    for i in np.linspace(0, len(rows) - 1, 6).astype(int): c = cell(rows[i]); q = out[who][kind + '_' + d][i]; cv2.circle(c, (130 + q[0], 150 + q[1]), 2, (0, 0, 255), -1); row.append(c[40:165, 60:200])
                    tiles.append(np.hstack(row))
    open(os.path.join(HERE, 'js', 'data', 'mouths.js'), 'w', encoding='utf8', newline='\n').write("/* made by tools/build_mouths.py: Dizzy's and Tituba's mouths, for what they carry */\nconst MOUTHS=" + json.dumps(out, separators=(',', ':')) + ';\n')
    for w in out: print(w, {k: (min(q[1] for q in v), max(q[1] for q in v)) for k, v in out[w].items() if not k.startswith('idle')})
    if tiles: h = len(tiles) // 2; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([np.vstack(tiles[:h]), np.vstack(tiles[h:])]))


if __name__ == '__main__': main()
