"""Room between her and things (the user, Dec 23, 2026, tapping pictures good or bad): in front of a
thing her boots stand below the lowest point of the whole of it (a table's pedestal, a chair's front
legs, a wall's foot in the grass), as wide as it is at its widest, or her body goes through the
tabletop; and beside it she keeps far enough off that her arms, swinging as she walks or runs, don't
go through it. "The trick is that this object has a small footprint but is wider at a higher
elevation--the widest point of it determines how close she can stand to it."

  python tools/clearance.py <places> [--check DIR] [--write]

It goes by the props (each group's pixels, what's below its foot, and its foot), and only ever closes
ground: walls files keep all they had (but for the rows between the church's pews: PEWS). Only what's lower than LOW of her height counts, so she still
walks under trees' crowns, awnings and washing. Ways in and out, and the ground just before them, are
left alone, and anything that would be cut off is reported and nothing written. It refuses the user's
own maps. scene_maps.py --write runs it last.
"""
import os, sys, json
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import map_edit as ME

ROOMS = {'cafe', 'bar', 'music', 'fishshop', 'church', 'clinic'}
MINE = {'garden', 'house', 'boutique', 'beach'}        # (the user's own)
LOW = 0.72       # how much of a thing counts, up from its lowest point, in her heights
BOOT = 0.09      # half her stance
SIDE = 0.15      # her arm out from her middle as she walks, beyond a thing's side
GAP = 0.03       # clear ground between a thing's lowest point and her boots
OUT = 0.055      # the same out of doors
PEW_SIDE = 0.2   # her arm out from her middle beside a pew's end, which stands deep: its whole end panel is walled off that far
WIDE = 1.45      # up to this wide (her heights) a thing's lowest point holds for all its width; a wall's is taken as it goes along


def her(key, scale):
    """her height in the painting's px, by how far down it"""
    import map_check as MC, scene_maps as SM
    if key in MC.SIZE: return MC.SIZE[key]
    if key == 'trail': return lambda y: 88
    if SM.S[key].get('room'): import room_maps as RM; v = RM.CHURCH_HK if key == 'church' else RM.SHOP_HK * (1.31 if key == 'music' else 1); return lambda y: v
    h = SM.S[key]['hk']; return h if callable(h) else (lambda y: h)


def pieces(key, s, W, H):
    """[(number, its mask with what's below its foot, its foot)]"""
    g, feet = ME.load_groups(key, s, W, H)
    if g is None: return []
    p = ME.files(key, s)['props']; a = cv2.imread(p, -1)[..., 3] > 60 if p else g > 0
    sk = p and p[:-4] + '_skirts.png'; k = cv2.imread(sk, -1) if sk and os.path.exists(sk) else None
    k = (k[..., 3] if k.ndim == 3 else k) > 60 if k is not None else np.zeros((H, W), bool)
    out = []
    for n in np.unique(g):
        if not n: continue
        m = (g == n) & a; ys, xs = np.nonzero(m)
        if len(ys) < 40: continue
        x0, x1 = xs.min(), xs.max() + 1; y0, y1 = ys.min(), ys.max() + 1
        c = m[y0:, x0:x1].copy()
        # what's below its foot, straight on down from its own lowest pixel in each column
        for x in range(x1 - x0):
            col = np.nonzero(c[:, x])[0]
            if not len(col): continue
            y = col[-1] + 1
            t = k[y0:, x0 + x]
            while y < len(t) and (t[y] or t[y:y + 3].any()): c[y, x] = True; y += 1
        r = np.nonzero(c.any(1))[0]; c = c[:r[-1] + 1]
        f = feet.get(int(n)); out.append((int(n), x0, y0, c, float(f) if isinstance(f, (int, float)) else None))
    return out


# The church's pews (the user, Dec 23): group: (the far foot of its end panel, the near one), painting px, read off the painting. She's in
# front of a pew below its near foot, behind it above its far one, and between them nobody stands beside it within an arm's swing, or her
# legs are before it and her hand behind. The rows between are the floor from one pew's near foot to the next one's far one.
PEWS = {1: (503, 531), 2: (503, 531), 3: (560, 590), 4: (560, 590), 5: (622, 655), 6: (622, 655), 7: (693, 728), 9: (774, 814)}


# A thing much wider than it's deep, with room behind it she's seen through (the user, Dec 23: her boots by the rod rack's reels): {a pixel of it:
# the far foot of its base}, painting px. The floor's hers down to there, not to an oval as deep as its width says.
FAR = {'fishshop': {(262, 760): 785}}


# Ground opened by hand, in the painting's px, where her boots can be (the walls' own point): the lane between the Chumgrinder's rod rack and its big
# tank (the user, Dec 24: "there should be enough room there"), her arm just clear of the tank's side and pump.
# And (Dec 31, the user) the ways round behind the counters of the Bistro, the Toad and the Chumgrinder, with the floor at the foot of their stairs.
LANE = {'cafe': [[(290, 510), (344, 510), (340, 486), (337, 440), (343, 398), (352, 394), (455, 394), (470, 412), (745, 412), (745, 378), (470, 372), (455, 363), (335, 361), (331, 368), (318, 402), (306, 446), (298, 482)]],
        'bar': [[(252, 462), (300, 462), (326, 458), (334, 440), (352, 400), (356, 362), (420, 360), (745, 366), (745, 396), (424, 396), (398, 398), (392, 446), (400, 470), (340, 520), (285, 532), (262, 505), (251, 488)]],
        'fishshop': [[(385, 392), (700, 384), (700, 418), (424, 420), (402, 424), (385, 424)], [(762, 531), (800, 531), (822, 590), (836, 640), (836, 690), (720, 690), (720, 560), (755, 556)], [(231, 536), (240, 516), (252, 508), (262, 508), (256, 530), (246, 548), (243, 600), (243, 655), (216, 655), (220, 605), (226, 565)]]}


def pews(op, feet, h, W, H):
    """the walls round the pews made anew: (what's opened, what's closed)"""
    g, _ = ME.load_groups('church', None, W, H); up, no = np.zeros((H, W), bool), np.zeros((H, W), bool); X = np.arange(W)
    L = sorted(PEWS)
    for n in L:
        far, near = PEWS[n]; xs = np.nonzero((g == n).any(0))[0]; a, b = xs.min(), xs.max(); left = (a + b) / 2 < W / 2
        side = (X >= a) & (X <= b + PEW_SIDE * h) if left else (X >= a - PEW_SIDE * h) & (X <= b)
        no[far - 4 - feet:near + int(GAP * h) - feet, side] = True          # (as the walls' own point)
        # the row behind it: the floor down to its far foot, as wide as it was
        prev = [m for m in L if m < n and (PEWS[m][1] < far) and abs(xs.mean() - np.nonzero((g == m).any(0))[0].mean()) < 0.6 * h]
        y0 = PEWS[prev[-1]][1] + int(GAP * h) - feet if prev else far - 30 - feet
        row = op[y0:far - 4 - feet].any(0) & (X >= a) & (X <= b)
        up[y0:far - 4 - feet, row] = True
    return up, no


def closed(key, s, W, H, hk, feet, op, up):
    """the ground nobody's boots should be on, as the walls' own point (feet: how far below it her boots are drawn)"""
    no = np.zeros((H, W), np.uint8)
    for n, x0, y0, c, f in pieces(key, s, W, H):
        bot = y0 + c.shape[0]; h = hk(bot); w = c.shape[1]
        if c.sum() < 0.01 * h * h or key == 'church' and n in PEWS: continue        # (the church's pews: pews())
        fr = next((y for (px, py), y in FAR.get(key, {}).items() if x0 <= px < x0 + w and 0 <= py - y0 < c.shape[0] and c[py - y0, px - x0]), None)
        e, side, gap = int(BOOT * h), int(SIDE * h), int(round(GAP * h))
        cols = np.array([(np.nonzero(c[:, x])[0].max() if c[:, x].any() else -1) for x in range(w)])
        if w <= WIDE * h and key in ROOMS:
            low = np.nonzero(c[max(0, c.shape[0] - int(LOW * h)):].any(0))[0]
            if not len(low): continue
            # (its ground: about as deep, drawn, as 0.6 of its width, a table's top's; its middle a little up from its lowest point)
            a, b = x0 + low.min(), x0 + low.max() + 1
            if fr:
                y1 = fr - 4 - feet; no[y1:bot + gap - feet, max(0, a - side):b + side] = 1; row = np.zeros(W, bool); row[max(0, a - e):b + e] = True
                up[y1 - 60:y1, row] |= np.cumsum(op[y1 - 60:y1, row], 0) > 0; continue
            wl = b - a; ft = bot - min(0.25 * wl, 0.3 * h); ry = min(max(0.3 * wl, 0.1 * h), 0.35 * h)
            no[max(0, int(ft) - feet):bot + gap - feet, max(0, a - e):b + e] = 1
            cv2.ellipse(no, (int((a + b) / 2), int(ft) - feet), (int((b - a) / 2) + side, int(ry)), 0, 0, 360, 1, -1)
        elif key in ROOMS:
            for x in range(-e, w + e):
                v = cols[max(0, x - e):x + e + 1]
                if not len(v) or v.max() < 0 or not 0 <= x0 + x < W: continue
                y = y0 + v.max(); y_ = y0 + (v[v >= 0].min()); top = max(y_ - int(0.12 * h), int(f) if f and f <= y else 0)
                if bot - y > LOW * h and not c[c.shape[0] - int(LOW * h):, max(0, x - e):x + e + 1].any() and y - y0 < 0.5 * h: continue
                no[max(0, min(top, y) - feet):y + gap - feet, x0 + x] = 1
        else:       # (OUT: a small step of clear ground: walls out there slope, and grass grows up them)
            gap = int(round(OUT * h))
            # (out of doors, only in front, and only where it stands on the ground: where there's wall just above its lowest point; not a branch's or a sign's)
            up = int(0.25 * h)
            for x in range(-e, w + e):
                X = x0 + x
                if not 0 <= X < W: continue
                v = cols[max(0, x - side):x + side + 1]; v = v[v >= 0]
                if not len(v): continue
                y = y0 + int(cols[min(max(x, 0), w - 1)]) if cols[min(max(x, 0), w - 1)] >= 0 else y0 + int(np.median(v))
                y = min(y0 + int(v.max()), y + int(0.12 * h)); z = y + gap - feet
                r = op[max(0, z - up):z, X]
                if len(r) and not r.all():
                    k = np.nonzero(~r)[0].max(); no[max(0, z - up) + k:z, X] = 1       # (from the wall it has down to clear of it)
    return no > 0


def run(key, chk=None, write=False):
    if key in MINE: print(key, 'is the user\'s own: left alone'); return True
    A = ME.AREAS[key]; S = A['seasons'] or (None,); done = {}; ok = True
    for s in S:
        F = ME.files(key, s); w = cv2.imread(F['walls'], 0); paint = cv2.imread(F['paint']); H, W = paint.shape[:2]
        w0 = cv2.resize(w, (W, H), interpolation=cv2.INTER_NEAREST) if w.shape != (H, W) else w
        d = done.setdefault(F['walls'], dict(open=w0 > 128, no=np.zeros((H, W), bool), paint=paint, shape=w.shape, s=s, F=F))
        ft = int(round(3 * W / A['game']['w'])); up = np.zeros((H, W), bool); d['no'] |= closed(key, s, W, H, her(key, 1), ft, d['open'], up)
        if key == 'church': up, no = pews(d['open'], ft, her(key, 1)(0), W, H); d['no'] |= no
        d['up'] = d.get('up', False) | up & ~d['no']
    for path, d in done.items():
        op, no = d['open'] | d.get('up', False), d['no'].copy(); H, W = op.shape; h = her(key, 1)(H / 2)
        ways = ME.ways_index(key, d['s']) if d['F']['ways'] else None
        if ways is not None:
            ways = np.asarray(ways); ways = cv2.resize(ways.astype(np.uint8), (W, H), interpolation=cv2.INTER_NEAREST) if ways.shape != (H, W) else ways
            r = int(0.22 * h); no &= ~(cv2.dilate((ways > 0).astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)) > 0)
        for q in LANE.get(key, []): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array(q, np.int32)], 1); op = op | (m > 0); no &= ~(m > 0)
        new = op & ~no
        new = cv2.morphologyEx(new.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * int(0.05 * h) + 1, 2 * int(0.02 * h) + 1))) > 0 if True else new
        if ways is not None: new |= op & (cv2.dilate((ways > 0).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
        # what joined up before still does, but for little pockets
        n0, l0 = cv2.connectedComponents(op.astype(np.uint8)); n1, l1, st, _ = cv2.connectedComponentsWithStats(new.astype(np.uint8), connectivity=4)
        big = [i for i in range(1, n1) if st[i, 4] > 0.35 * h * h]; keep = np.isin(l1, big); W_ = {}
        if ways is not None:
            for v in np.unique(ways):
                if v:
                    q = set(np.unique(l1[(ways == v) & new])) - {0}; q0 = set(np.unique(l0[(ways == v) & op])) - {0}
                    W_[int(v)] = (q, q0); keep |= np.isin(l1, list(q))
        main = 1 + np.argmax(st[1:, 4]); cut_ = [(i, st[i, 4], [int(x) for x in st[i, :4]]) for i in big if i != main]
        was = 1 + np.argmax(np.bincount(l0[op])[1:]); cut_ = [c for c in cut_ if (l0[l1 == c[0]] == was).any()]
        off = [v for v, (q, q0) in W_.items() if was in q0 and main not in q]
        final = new & keep; lost = op & ~final
        print('%-10s %-7s open %.1f%% -> %.1f%%  parts cut off: %s  ways cut off: %s' % (key, d['s'] or '', 100 * op.mean(), 100 * final.mean(), [(int(a), b) for _, a, b in cut_], off)); ok &= not off and not cut_
        if chk:
            o = d['paint'].copy(); o[~op] = (o[~op] * 0.45).astype(np.uint8); o[lost] = (o[lost] * 0.4 + np.array([40, 40, 255]) * 0.6).astype(np.uint8)
            for _, a, b in cut_: cv2.rectangle(o, (b[0], b[1]), (b[0] + b[2], b[1] + b[3]), (255, 0, 255), 4)
            cv2.imwrite(os.path.join(chk, 'clear_%s%s.jpg' % (key, '_' + d['s'] if d['s'] and len(done) > 1 else '')), o)
        d['final'] = final
        if chk and d['s'] in (None, 'spring'): np.save(os.path.join(chk, 'w_%s.npy' % key), op.astype(np.uint8) + final.astype(np.uint8))
    if write and not ok: print('   something would be cut off: not written'); return False
    if write:
        import time, shutil
        for path, d in done.items():
            shutil.copy(path, os.path.join(ME.TP.ART, 'backup', os.path.splitext(os.path.basename(path))[0] + ' (before clearance, %s).png' % time.strftime('%Y-%m-%d %H%M%S')))
            im = np.where(d['final'], 255, 0).astype(np.uint8)
            if im.shape != d['shape']: im = cv2.resize(im, d['shape'][::-1], interpolation=cv2.INTER_NEAREST)
            cv2.imwrite(path, im)
            for s in S:
                if ME.files(key, s)['walls'] == path: ME.game_walls(key, s, im)
    return ok


if __name__ == '__main__':
    av = sys.argv[1:]; chk = av[av.index('--check') + 1] if '--check' in av else None
    if chk: os.makedirs(chk, exist_ok=True)
    for k in [x for i, x in enumerate(av) if not x.startswith('--') and (i == 0 or av[i - 1] != '--check')]: run(k, chk, '--write' in av)
