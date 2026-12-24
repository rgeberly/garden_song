"""Where each of the townsfolk's feet are in their pictures: js/data/folkfeet.js (FOLK_FEET), for their shadows.

    python tools/build_feet.py            (build_people.py and build_folk_acts.py run it at their end)

Someone standing half turned has one foot nearer than the other, so a shadow laid from one level line touches only one of
them (the user, Dec 23: Panama's, as he whittles). Here, for every row of theirs they stand still in (all but the walks), the line
through where the two feet touch the ground: [m, b], y = m*x + b in sheet px from the point they stand on. folkShadow
(js/33-folk.js) hands it to spriteShadow (js/14-daytime.js)."""
import json, os, re, sys
import cv2, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WAY = {'northeast': 1, 'southwest': 1, 'southeast': -1, 'northwest': -1}
STEEP = 0.85          # (no steeper than this: beyond it, one 'foot' is something else)


def table(name, const):
    p = os.path.join(R, 'js', 'data', name); q = re.search(r'const %s=(\{.*?\});\s*$' % const, open(p, encoding='utf-8').read(), re.M)
    return json.loads(q.group(1))


def feet(q, ox, oy, way=0):
    """one picture's line: through the lowest thing in it (the nearer foot) and the next foot along (the lowest px of something
    else that comes down near it: a stretch of the bottom edge that's lower than what's either side of it, or well along from the first); way: half
    turned, the far foot is higher, on the left (1) or on the right (-1)"""
    a = q[..., 3] > 150; h, w = a.shape; low = np.where(a.any(0), h - 1 - a[::-1].argmax(0), -1); xs = np.arange(w); b = int(low.max())
    at = xs[low >= b - 1]; x0 = float(np.median(at)); best = None
    for x in range(w):
        y = int(low[x])
        if y < b - (36 if way else 26) or abs(x - x0) < 10 or way and (y > b - 5 or (x < x0) != (way > 0)): continue
        l, r = max(0, x - 5), min(w, x + 6)
        if low[l:r].max() > y: continue                                      # (not the bottom of anything)
        side = low[min(x, int(x0)):max(x, int(x0)) + 1]
        if side.min() > y - 2 and b - y > 3: continue                        # (the same foot's own edge, going up)
        if best is None or y > best[1]: best = [x, y]
    if best is None: return round(way * .5, 3), round(b + oy - way * .5 * (x0 + ox), 1)          # (half turned with the far foot lost behind the near one: about as the rest)
    on = xs[(np.abs(xs - best[0]) < 12) & (low >= best[1] - 1) & (low <= best[1])]; x1 = float(np.median(on)); m = (best[1] - b) / (x1 - x0)
    if abs(m) > STEEP: m = np.sign(m) * STEEP
    return round(float(m), 3), round(b + oy - m * (x0 + ox), 1)


def build():
    out = {}
    for const, name in (('FOLK_ART', 'folk.js'), ('FOLK_ACTS', 'folkacts.js')):
        for pid, v in table(name, const).items():
            sh = cv2.imread(os.path.join(R, v['img']), cv2.IMREAD_UNCHANGED); o = out.setdefault(pid, {})
            if sh is None: continue
            for key, row in v['rows'].items():
                if key.startswith(('walk', 'run', 'umbwalk')): continue
                L = [feet(sh[f[1]:f[1] + f[3], f[0]:f[0] + f[2]], f[4], f[5], WAY.get(key.split('_')[-1], 0)) for f in row[::max(1, len(row) // 6)]]; o[key] = list(sorted(L)[len(L) // 2])
    with open(os.path.join(R, 'js', 'data', 'folkfeet.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* where the townsfolk\'s feet touch the ground, for their shadows (python tools/build_feet.py): [m, b], y = m*x + b in sheet px */\nconst FOLK_FEET=' + json.dumps(out, separators=(',', ':')) + ';\n')
    print('feet: %d rows of %d people' % (sum(len(v) for v in out.values()), len(out)))
    return out


if __name__ == '__main__': build()
