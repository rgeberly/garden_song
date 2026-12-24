#!/usr/bin/env python3
"""The falls in the fishing pictures, moving (Dec 22, 2026): python tools/build_fish_falls.py [seasons] [--check DIR]

Mount Smoky's pond is fished under a creek coming down five little falls (scenes wide/fishing_<season>; the gulf's
picture has none). From the game's own tall copy of each (assets/scenes/fishing_<season>.jpg, 1080 x 1440, a piece of
the wide painting at 1.332 times the wide copy's size, so the wide screen draws the same loop smaller) it bakes a
seamless loop of each fall, build_falls.py's way (its `cascade`: guides down the painted strands, holes for rocks,
foam), and writes
  assets/sprites/falls_fish_<season>.webp   every frame, a cell each
  js/data/fishfalls.js                      FISH_FALLS: the sheet's cells, each piece's place, and how the tall
                                            picture's px lie in the wide one's (WIDE)
drawFishFalls (js/18-fishing.js) lays them over the picture. The four seasons line up to the pixel, so they're traced
once (on spring's, from 5-7x crops with a 10 px grid); in winter the creek still runs in the painting, so it moves too.
Run it again if a painting changes (after build_art.py --scenes)."""
import os, sys, json
for v in ('OPENBLAS_NUM_THREADS', 'OMP_NUM_THREADS'): os.environ.setdefault(v, '1')
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_falls as bf

ROOT = bf.ROOT; N = bf.N
# where a px of the tall picture is in the wide one (1920 wide): (x + WIDE[1]) * WIDE[0], y * WIDE[0]; measured by
# matching the built pictures, checked by --check
WIDE = (1081 / 1440, 1046.0)

# px of fishing_<season>.jpg; from the top fall down to the one into the pond
FALLS = {
 '1': dict(t=0.45, guides=[
    [(552,507),(546,525),(541,540)], [(560,506),(556,540)], [(570,506),(568,540)], [(584,506),(582,540)],
    [(596,506),(597,525),(599,540)], [(601,507),(604,525),(606,540)]],
    hole=[[(574,512),(583,511),(583,540),(572,540)]],
    foam=[(530,545),(545,540),(606,540),(622,546),(610,554),(570,556),(540,553)]),
 '2': dict(t=0.40, guides=[
    [(506,574),(506,592)], [(519,572),(521,593)], [(531,576),(533,594)], [(542,580),(544,595)], [(553,578),(556,596)],
    [(566,573),(566,597)], [(580,574),(576,597)], [(597,573),(588,597)]],
    foam=[(500,592),(590,596),(600,601),(570,606),(520,606),(495,600)]),
 '3': dict(t=0.50, guides=[
    [(520,642),(524,668)], [(535,636),(540,670)], [(552,633),(562,671)], [(575,632),(582,672)], [(598,632),(605,672)],
    [(620,632),(628,672)], [(636,632),(642,670)], [(648,633),(653,666)]],
    foam=[(515,668),(653,666),(672,675),(650,684),(580,686),(525,682),(505,676)]),
 '4a': dict(t=0.52, guides=[
    [(500,742),(496,760),(492,776)], [(504,740),(506,776)], [(508,742),(514,760),(519,776)],
    [(522,732),(530,750),(532,776)], [(528,730),(540,750),(546,776)], [(535,733),(550,750),(558,772)]],
    hole=[[(512,745),(520,742),(530,755),(531,774),(521,774),(517,760)]],
    foam=[(485,774),(560,774),(566,790),(520,798),(482,792)]),
 '4b': dict(t=0.55, guides=[
    [(578,733),(566,750),(560,768)], [(604,734),(585,750),(572,776)], [(612,742),(596,760),(592,780)],
    [(625,742),(615,760),(610,780)], [(640,742),(632,760),(628,780)], [(655,745),(648,760),(645,780)],
    [(668,748),(662,765),(660,780)], [(680,745),(676,765),(675,780)], [(697,742),(696,760),(696,780)]],
    foam=[(560,778),(700,778),(712,788),(680,797),(600,800),(566,795)]),
 '5a': dict(t=0.70, guides=[
    [(398,862),(397,900),(393,950)], [(408,858),(410,900),(410,950)], [(418,858),(424,900),(428,950)],
    [(427,862),(441,900),(450,950)]],
    foam=[(378,948),(455,950),(460,985),(380,985)]),
 '5b': dict(t=0.72, guides=[
    [(503,860),(485,878),(474,910),(466,950)], [(520,872),(498,900),(484,930),(478,955)], [(535,878),(515,910),(505,955)],
    [(545,880),(535,915),(530,955)], [(552,884),(548,915),(548,955)], [(575,878),(566,915),(563,955)],
    [(595,876),(585,915),(580,955)], [(615,876),(603,915),(598,958)], [(635,876),(622,915),(617,958)],
    [(655,880),(645,915),(640,958)], [(672,884),(664,915),(660,958)], [(684,890),(682,920),(686,955)]],
    hole=[[(540,884),(552,880),(562,890),(566,920),(562,952),(550,952),(546,920),(538,900)],
          [(488,885),(505,872),(515,878),(500,900),(486,925),(480,920)]],
    foam=[(458,952),(690,955),(708,968),(700,990),(600,1000),(470,998)]),
}


def build(season, check):
    bf.rng = np.random.default_rng(7)
    a = cv2.imread(os.path.join(ROOT, 'assets', 'scenes', 'fishing_%s.jpg' % season))
    pcs = [bf.cascade(a, F, 1) for F in FALLS.values()]
    order = sorted(range(len(pcs)), key=lambda i: -pcs[i][0].shape[1]); wmax = max(max(p[0].shape[2] for p in pcs) + 4, 320)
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
    p = os.path.join(ROOT, 'assets', 'sprites', 'falls_fish_%s.webp' % season); cv2.imwrite(p, sheet, [cv2.IMWRITE_WEBP_QUALITY, 86])
    print(season, sheet.shape[1], 'x', sheet.shape[0], os.path.getsize(p) // 1024, 'KB')
    if check:
        def laid(base, f, k=1, ox=0):
            q = base.astype(np.float32)
            for fr, (px, py) in pcs:
                c = fr[f].astype(np.float32)
                if k != 1:
                    M = np.float32([[k, 0, (px + ox) * k], [0, k, py * k]]); c = cv2.warpAffine(c, M, (q.shape[1], q.shape[0]), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_LINEAR)
                    al = c[..., 3:] / 255.; q = q * (1 - al) + c[..., :3] * al
                else:
                    al = c[..., 3:] / 255.; s = (slice(py, py + c.shape[0]), slice(px, px + c.shape[1])); q[s] = q[s] * (1 - al) + c[..., :3] * al
            return q.astype(np.uint8)
        box = (slice(480, 1010), slice(360, 730)); z = 2
        cv2.imwrite(os.path.join(check, 'fish_%s.png' % season), cv2.resize(np.hstack([a[box]] + [laid(a, f)[box] for f in (0, 7, 15)]), None, fx=z, fy=z, interpolation=cv2.INTER_CUBIC))
        # the seam: the last frame against the first, and against the one after the first (they should differ alike)
        d = lambda i, j: float(np.abs(laid(a, i)[box].astype(float) - laid(a, j)[box]).mean())
        print('  frame to frame: 0-1 %.2f  14-15 %.2f  last-first %.2f' % (d(0, 1), d(14, 15), d(N - 1, 0)))
        w = cv2.imread(os.path.join(ROOT, 'assets', 'scenes', 'fishing_%s_wide.jpg' % season)); k = WIDE[0]
        wb = (slice(int(480 * k), int(1010 * k)), slice(int((360 + WIDE[1]) * k), int((730 + WIDE[1]) * k)))
        cv2.imwrite(os.path.join(check, 'fish_%s_wide.png' % season), cv2.resize(np.hstack([w[wb], laid(w, 0, k, WIDE[1])[wb], laid(w, 15, k, WIDE[1])[wb]]), None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC))
        for f in range(N): cv2.imwrite(os.path.join(check, 'fishloop_%s_%02d.png' % (season, f)), laid(a, f)[box]) if season == 'spring' else None
    return {'w': a.shape[1], 'cell': [cw, ch], 'cols': cols, 'list': lst}


def main():
    check = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None
    seas = [s for s in bf.SEASONS if s in sys.argv[1:]] or bf.SEASONS; p = os.path.join(ROOT, 'js', 'data', 'fishfalls.js')
    cur = json.loads(open(p, encoding='utf8').read().split('FISH_FALLS=', 1)[1].split(';\n')[0]) if os.path.exists(p) else {}
    for s in seas: cur['fishing_' + s] = build(s, check)
    with open(p, 'w', encoding='utf8', newline='\n') as f:
        f.write('/* the falls in the fishing pictures, moving (tools/build_fish_falls.py): by picture, the tall copy\'s width, the\n   sheet\'s cells, and each piece [its place in a cell x, y, its size w, h, its place in the tall picture x, y];\n   FISH_FALLS_WIDE: a tall px in the wide picture, [k, dx]: (x+dx)*k, y*k. Frames and pace are FALLS_N and FALLS_LOOP.\n   Drawn by drawFishFalls in 18-fishing.js */\n')
        f.write('const FISH_FALLS_WIDE=%s;\nconst FISH_FALLS=%s;\n' % (json.dumps([round(WIDE[0], 5), WIDE[1]]), json.dumps(cur, separators=(',', ':'))))


if __name__ == '__main__': main()
