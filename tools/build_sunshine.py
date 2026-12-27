"""Those made of light in the ending (Dec 27, 2026), all eight ways: Sunshine as an old woman, standing, and as a little girl of six, standing and running; Din and
Crystal, standing and walking. AutoSprite's packs on the characters "Sunshine", "Sunshine (at six)", "Din (ending)" and "Crystal (ending)", in the art folder's
people/Sunshine/old iso idle/, six iso idle/, six iso run/, people/Din/ and people/Crystal/iso idle/, iso walk/ (one <way>.png each, 256 px cells); the reference
views, free to set again, in each one's references/:
    python tools/build_sunshine.py [--check FILE]
writes assets/sprites/sunshine_light.webp and js/data/sunshine.js: SUNSHINE_ART, {img, old, six, din, crystal: {h, rows}}, a frame [x,y,w,h, its top left from her feet]
(endGhost, 51-ending.js). A walking or running row is one stride (two steps)."""
import json, os, sys
import cv2, numpy as np
CHECK = os.path.abspath(sys.argv[sys.argv.index('--check') + 1]) if '--check' in sys.argv else None
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_people as BP, build_dizzy as BD
ART = 'C:/kaitlyns-garden-song-art/people/'; HERE = BP.ROOT; N = 256
WHO = {'old': ('Sunshine/old ', ('idle',)), 'six': ('Sunshine/six ', ('idle', 'run')), 'din': ('Din/', ('idle', 'walk')), 'crystal': ('Crystal/', ('idle', 'walk'))}
TALL = {'old': 165, 'six': 165, 'din': 150, 'crystal': 150}         # how tall each stands on her sheet, px (Kaitlyn's 165): the girl's drawn smaller, so she's sharp close up
IDLE_EVERY = 2
CHILDREN = {'idle': ('up', 'southwest', 'left', 'northwest'), 'walk': ('up', 'left', 'northwest')}        # the ways the two of them face in the ending (their packs have all eight: name more here if a scene needs them), or the sheet's too tall for a phone


def whole(f):
    """just her: loose scraps of a wisp of hair, left hanging beside her by the cut, taken out"""
    n, l, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > 40).astype(np.uint8), connectivity=8)
    if n > 2: f[..., 3] = np.where(np.isin(l, [i for i in range(1, n) if st[i, 4] >= 150]), f[..., 3], 0)
    return f


def frames(kind, d):
    a = cv2.imread(ART + kind + '/' + d + '.png', cv2.IMREAD_UNCHANGED); c = a.shape[1] // N; F = [a[i // c * N:i // c * N + N, i % c * N:i % c * N + N].copy() for i in range(c * (a.shape[0] // N))]
    return [whole(f) for f in F if (f[..., 3] > 60).sum() > 200]


def main():
    P, out = [], {}
    for who, (at0, kinds) in WHO.items():
        rows = {}; m = BP.measure(frames(at0 + 'iso idle', 'down')[:1]); k = TALL[who] / (m['bot'] - m['top'])
        for kind in kinds:
            for i, d in enumerate(BP.FILE_DIR):
                if who in ('din', 'crystal') and d not in CHILDREN[kind]: continue
                F = frames(at0 + 'iso ' + kind, d); F = F[::IDLE_EVERY * (2 if who in ('din', 'crystal') else 1)] if kind == 'idle' else F[::2] if kind == 'walk' else BP.one_stride(F); M = BP.measure(F); rows[kind + '_' + BP.DIRS[i]] = L = []        # (the children's walks: 28 frames, one stride, and go round)
                for f in F: p, ox, oy = BD.cut(f, k, M['mid'], M['bot'] if kind == 'idle' else M['botmax']); L.append((len(P), ox, oy)); P.append(p)
                if kind != 'idle': print(who, d, len(F), 'frames a stride')
        out[who] = (TALL[who], rows)
    sheet, at = BD.pack(P, 1536); cv2.imwrite(os.path.join(HERE, 'assets', 'sprites', 'sunshine_light.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 86])
    J = {'img': 'assets/sprites/sunshine_light.webp', **{w: {'h': h, 'rows': {q: [[*at[j], P[j].shape[1], P[j].shape[0], ox, oy] for j, ox, oy in L] for q, L in R.items()}} for w, (h, R) in out.items()}}
    with open(os.path.join(HERE, 'js', 'data', 'sunshine.js'), 'w', encoding='utf8', newline='\n') as f: f.write('/* made by tools/build_sunshine.py: Sunshine in the ending, old and at six, and Din and Crystal */\nconst SUNSHINE_ART=' + json.dumps(J, separators=(',', ':')) + ';\n')
    print(sheet.shape, os.path.getsize(os.path.join(HERE, 'assets', 'sprites', 'sunshine_light.webp')) // 1024, 'KB')
    if CHECK:
        R = []
        for w in WHO:
            for q, L in J[w]['rows'].items():
                r = np.full((190, 130 * 10, 3), (120, 90, 70), np.float32)
                for n, (x, y, W, H, ox, oy) in enumerate(L[::max(1, len(L) // 10)][:10]):
                    X, Y = 65 + 130 * n + ox, 180 + oy; f = sheet[y:y + H, x:x + W].astype(np.float32); x0, y0 = max(0, X), max(0, Y); f = f[y0 - Y:, x0 - X:][:190 - y0, :130 * 10 - x0]; a = f[..., 3:] / 255; r[y0:y0 + f.shape[0], x0:x0 + f.shape[1]] = r[y0:y0 + f.shape[0], x0:x0 + f.shape[1]] * (1 - a) + f[..., :3] * a
                R.append(r)
        cv2.imwrite(CHECK, np.vstack(R).astype(np.uint8))


if __name__ == '__main__': main()
