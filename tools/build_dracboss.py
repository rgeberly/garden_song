"""Dracula as the boss (Dec 24, 2026; the user's yes to his look): the art folder's enemies/dracula boss/<kind>.png (AutoSprite, facing left,
512 px cells, cut both ways by cut_two_ways.py with --fire --pale --no-grey), packed trimmed into assets/sprites/enemy_dracboss.webp and
js/data/dracboss.js (DRACBOSS_ART: k, a sheet px in a fight's size 1; each move's frames [x,y,w,h,dx,dy], its feet's middle ax, ay).
What the cut misses is put right here from the video's own grey copy (enemies/dracula (making)/<kind> cut.png and grey.png: mend): his
blade (convex, so its hull along its line), his cravat, the white arc of his sword and the red light of his eyes; and grey left in
his curls, coat tails and at his elbow is taken out.
PICK: which frames of each are kept, and HIT: the one a blow lands on (the game has it land at LAND of the way through, so he waits in
his stance before a quick one).

    python tools/build_dracboss.py [--check FILE]"""
import os, sys, json
import cv2, numpy as np
import slash_fire as SF
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = 'C:/kaitlyns-garden-song-art/enemies/dracula boss/'
PAD = 60                                          # (room round his Slash for its fire)
C, SCALE, TALL, LAND = 512, 0.82, 423.0, 0.55          # (TALL: how high he stands in a fight, on guard, at size 1)
R_ = lambda *a: list(range(*a))
PICK = {'stance': R_(0, 56, 2), 'attack': [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 14, 16, 18, 19, 20, 21, 22, 23, 24, 26, 28, 32, 38, 44], 'attack2': R_(0, 14) + R_(14, 38, 2), 'spell': R_(0, 10, 2) + R_(9, 17) + R_(18, 28, 2) + R_(28, 42, 3) + R_(42, 50, 2), 'bats': [0, 2, 4, 5, 6, 7, 8, 10, 13, 16, 19, 22, 23, 24, 25] + [26, 27, 28, 29, 30, 31, 33, 35, 37, 40, 43]}
HIT = {'attack': 13, 'attack2': 13, 'spell': 14, 'bats': 14}


M = 'C:/kaitlyns-garden-song-art/enemies/dracula (making)/'
def comps(m): n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); return n, lab, st
def dil(m, r): return cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))).astype(bool)


def mend(out, u, g, kind, mem):
    px = g[..., :3].astype(np.float32); edge = np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])[:, :3].astype(np.float32); bg = np.median(edge, axis=0)
    sm = cv2.GaussianBlur(px, (0, 0), 0.7); d = sm - bg; ad = np.abs(d).max(2); sat = np.ptp(px, axis=2); out = out.copy(); al = out[..., 3]
    dark = (px.max(2) < 95) | (px[..., 2] - px[..., 1] > 45) & (px[..., 0] < 110); n, lab, st = comps(dark); body = lab == 1 + int(np.argmax(st[1:, 4])); blue = dil((px[..., 0] - px[..., 2] > 34), 4)
    skin = (px[..., 2] - px[..., 0] > 13) & (px.min(2) > 118) & (px[..., 2] - px[..., 1] < 45) & ~blue; n, lab, st = comps(cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    good = [i for i in range(1, n) if 14 <= st[i, 4] and st[i, 3] < 50 and st[i, 1] < 260 and st[i, 0] + st[i, 2] / 2 > np.nonzero(body[max(0, st[i, 1] - 26):st[i, 1] + 4].any(0))[0][:1].sum() - 5 and body[max(0, st[i, 1] - 26):st[i, 1] + 4].any()]      # (not the red light before his eyes: that's left of all his hair)
    if good: mem['face'] = st[max(good, key=lambda i: st[i, 4]), :4]
    H, W = al.shape; zone = np.zeros((H, W), bool); fx, fy, fw, fh = mem['face']; zone[max(0, fy - 10):fy + fh + 6, max(0, fx - 8):fx + fw + 14] = True
    # (grey put back where the video has bare grey, by his curls and tails: out again. A long piece is his blade)
    back = (al > 60) & (u[..., 3] < 90) & (ad < 60) & (sat < 26) & ~zone & ~blue; n, lab, st = comps(back)
    for i in range(1, n):
        q = lab == i
        if np.hypot(st[i, 2], st[i, 3]) < 45 and dil(q, 4)[body].sum() > 0: al[q] = u[..., 3][q]
    # (a white gap ringed by his red coat: his elbow)
    pale = (px.min(2) > 200) & (sat < 22) & (al > 90) & ~zone; n, lab, st = comps(pale)
    for i in range(1, n):
        if not 6 <= st[i, 4] <= 320: continue
        q = lab == i; r = dil(q, 3) & ~dil(q, 1); cx, cy = st[i, 0] + st[i, 2] / 2, st[i, 1] + st[i, 3] / 2; red = (px[..., 2] - px[..., 1] > 25) & (px[..., 0] < 150)
        if (red & r).sum() / max(1, r.sum()) > 0.5 and cx > fx + 8 and fy + fh + 12 < cy < fy + fh + 95: al[dil(q, 1) & ~(px.max(2) < 120)] = 0
    # (his cravat: what's drawn just left of his coat under his chin, its lines closed up)
    cz = np.zeros((H, W), bool); cz[fy + fh - 2:fy + fh + 48, max(0, fx - 30):fx + fw + 12] = True; ln = (ad > 10) & ~dark & (sat < 40) & ~blue; ln &= cz
    if ln.sum() > 25:
        c = cv2.morphologyEx((ln | body & dil(cz, 6)).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))).astype(bool) & cz & ~body
        n, lab, st = comps(c); c = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 40 and dil(lab == i, 2)[body].any() and (ln & (lab == i)).sum() > 0.25 * st[i, 4]])
        if c.any(): a = cv2.GaussianBlur((c | body).astype(np.float32), (0, 0), 0.7); m = c & (al < a * 255); out[m, :3] = g[..., :3][m]; al[m] = (np.clip(a * 1.5 - 0.25, 0, 1) * 255)[m]
    # (his blade: long, thin, grey and away from him; it's convex, so its hull)
    blade = np.zeros((H, W), bool); far = cv2.distanceTransform(1 - body.astype(np.uint8), cv2.DIST_L2, 5); b = (d.mean(2) < -7) & (sat < 44) & (far > 4) & ~cz & ~zone
    lines = cv2.HoughLinesP(b.astype(np.uint8) * 255, 1, np.pi / 360, 28, minLineLength=42, maxLineGap=9)
    if DEBUG is not None: DEBUG.append((kind, None if lines is None else len(lines)))
    if lines is not None and blue.sum() < 30000:                                 # (the longest straight line; then what's within a blade's width of it, joined up along it)
        x0, y0, x1, y1 = max((np.ravel(q) for q in lines), key=lambda q: np.hypot(q[2] - q[0], q[3] - q[1])).astype(float); vx, vy = np.array([x1 - x0, y1 - y0]) / np.hypot(x1 - x0, y1 - y0)
        ys, xs = np.nonzero(b); P = np.stack([xs, ys], 1).astype(np.float32)
        for w in (6.5, 5.5):
            off = (P[:, 0] - x0) * vy - (P[:, 1] - y0) * vx; Q = P[np.abs(off) < w]; vx, vy, x0, y0 = [float(v) for v in cv2.fitLine(Q, cv2.DIST_HUBER, 0, 0.01, 0.01).ravel()]
        t = (Q[:, 0] - x0) * vx + (Q[:, 1] - y0) * vy; o = np.argsort(t); t, Q = t[o], Q[o]; cut = np.nonzero(np.diff(t) > 11)[0]; parts = np.split(np.arange(len(t)), cut + 1); keep = max(parts, key=len); Q = Q[keep]
        if len(Q) > 60 and far[Q[:, 1].astype(int), Q[:, 0].astype(int)].min() < 13:       # (it starts at his hand)
            big = np.zeros((H * 4, W * 4), np.uint8); cv2.fillConvexPoly(big, (cv2.convexHull(Q) * 4 + 2).round().astype(np.int32), 255); a = cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA); m = (a > 20) & (far > 3); up = m & (al < a); out[up, :3] = g[..., :3][up]; al[up] = a[up]
            mem['hilt'] = Q[np.argmin(far[Q[:, 1].astype(int), Q[:, 0].astype(int)])]; blade = dil(m, 1)
            by = dil(m, 5) & ~m & (sat < 24) & (ad < 26) & (far > 6) & ~blue; al[by] = 0                       # (the pale rim put back round it)
    # (a pale rim left along his coat tails and curls, open ground beside it: only as solid as it differs from the grey)
    hx, hy = mem.get('hilt', (-99, -99)); hand = np.hypot(np.arange(W)[None] - hx, np.arange(H)[:, None] - hy) < 34; rim = (px.min(2) > 168) & (sat < 24) & (al > 40) & ~zone & ~cz & ~blade & ~hand & ~blue; n, lab, st = comps(rim); open_ = dil(al < 40, 2)
    for i in range(1, n):
        q = lab == i
        if (q & open_).sum() > 0.1 * st[i, 4]: al[q] = np.minimum(al[q], (np.clip((bg[1] - px[..., 1][q] - 8) / 110, 0, 1) * 255))
    if kind in ('attack', 'spell'):                       # (the video's own bare grey left between his curls: gone)
        bare = (ad < 26) & (sat < 22) & ~zone & ~cz & ~blade & ~hand & ~blue & (al > 0); al[bare] = np.minimum(al[bare], (np.clip((ad[bare] - 12) / 14, 0, 1) * 255))
        # (his curls: AutoSprite's own cut, which is best on hair, and any edge of them still half grey made black)
        Y, X = np.arange(H)[:, None], np.arange(W)[None]; red = dil(px[..., 2] - px[..., 1] > 24, 5); curl = (Y > fy - 95) & (Y < fy + 150) & (X > fx + fw * 0.9) & ~red & ~blade & ~(hand & blade.any()) & ~blue
        al[curl] = np.minimum(al[curl], u[..., 3][curl]); pale = curl & (px.max(2) > 62) & (sat < 34); t = np.clip((bg.mean() - px.mean(2)) / (bg.mean() - 34), 0, 1); al[pale] = np.minimum(al[pale], t[pale] * 255); out[pale, :3] = (26, 26, 28)
        # (plain grey open to the outside, put back with his face or his cuffs: gone, and the paler rim it leaves)
        plain = (ad < 13) & (sat < 11) & ~blade & ~blue; n, lab, st, _ = cv2.connectedComponentsWithStats(plain.astype(np.uint8), connectivity=4); open_ = np.unique(lab[plain & (u[..., 3] < 40) & ((al < 40) | (ad < 7))]); grip = hand & blade.any(); gone = np.isin(lab, open_[open_ > 0]) & plain & ~grip
        shut = plain & ~zone & ~cz & ~grip; n, lab, st, _ = cv2.connectedComponentsWithStats(shut.astype(np.uint8), connectivity=4); gone |= np.isin(lab, [i for i in range(1, n) if st[i, 4] > 14]); al[gone] = 0       # (and grey shut in between his legs or by a tear in the coat)
        edge = dil(gone, 1) & ~gone & (sat < 24) & (px.max(2) > 90) & ~blade & ~(hand & blade.any()); al[edge] = np.minimum(al[edge], np.clip((ad[edge] - 6) / 120, 0, 1) * 255)
        sleeve = dil(gone, 3) & ~gone & dil(px[..., 2] - px[..., 1] > 60, 3) & (px.min(2) > 60) & ~blade & ~blue; sleeve[max(0, fy - 8):fy + fh + 3, fx - 6:fx + fw + 14] = False; al[sleeve] = np.minimum(al[sleeve], u[..., 3][sleeve])
        thin = (al > 0) & (px.min(2) > 130) & (sat < 60) & ~blade & ~blue; thin &= ~grip & ~dil(cv2.morphologyEx(thin.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0, 1); al[thin & dil(gone, 3)] = 0      # (a line a pixel or two wide between him and the grey)
        # (his sword's hilt, as pale as the grey: as solid as it differs from it; a white sliver the video left by his leg: as dark as his breeches)
        hold = (np.hypot(np.arange(W)[None] - hx, np.arange(H)[:, None] - hy) < 26) & blade.any() & (ad > 14); a = np.clip((ad - 12) / 34, 0, 1) * 255; more = hold & (a > al); out[more, :3] = px[more]; al[more] = a[more]
        if kind == 'spell': white = (px.min(2) > 150) & (sat < 26) & (Y > fy + fh + 64) & ~dil(blade, 2) & (np.hypot(X - hx, Y - hy) > 25) & (al > 0) & (X > fx - 40); out[white, :3] = (26, 26, 28)
    if kind == 'bats':                                    # (the white arc his sword leaves)
        w = d.min(2); arc = w > 9; n, lab, st = comps(cv2.morphologyEx(arc.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))); arc = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 260 and np.hypot(st[i, 2], st[i, 3]) > 60])
        if arc.any(): a = np.clip((w - 4) / (255 - bg.max() - 6), 0, 1) * 255 * cv2.GaussianBlur(dil(arc, 3).astype(np.float32), (0, 0), 2); m = (a > al) & ~dil(body, 1) & ~zone; out[m, :3] = 255; al[m] = a[m]
    if kind == 'attack2':                                 # (the red light of his eyes)
        r = d[..., 2] - d[..., 1]; ray = (r > 9) & ~body & (np.arange(W)[None] < fx + fw * 0.5) & (np.abs(np.arange(H)[:, None] - fy) < 70) & (far > 1.5); n, lab, st = comps(ray); ray = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 60 and dil(lab == i, 6)[body].any()])
        if ray.sum() > 150:
            near = ~body & (np.arange(W)[None] < fx) & (np.abs(np.arange(H)[:, None] - fy) < 80) & ~blade & ~cz; a = np.clip(-d[..., :2].min(2) / 150, 0, 1) * 255 * (r > 4); out[near, :3] = (40, 40, 255); al[near] = a[near]
    out[..., 3] = al; return out


def cells(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED); n = a.shape[1] // C; L = [a[i // n * C:i // n * C + C, i % n * C:i % n * C + C] for i in range(a.shape[0] // C * n)]
    while L and L[-1][..., 3].max() == 0: L.pop()
    return L


def small(f, by=1):
    k = f[..., 3:].astype(np.float32) / 255; q = np.dstack([f[..., :3] * k, k * 255]); s = int(round(f.shape[0] * SCALE * by)); q = cv2.resize(q, (s, s), interpolation=cv2.INTER_AREA)
    a = q[..., 3:]; return np.dstack([np.clip(q[..., :3] / np.maximum(a / 255, 1e-3), 0, 255) * (a > 0), a]).round().astype(np.uint8)


def feet(f):
    ys, xs = np.nonzero(f[..., 3] > 128); y1 = ys.max(); low = ys > y1 - 14; return (xs[low].min() + xs[low].max()) / 2, y1 + 1, y1 + 1 - ys.min()


MENDED = {}; DEBUG = [] if '--debug' in sys.argv else None


def work(k):
    """one move's frames put right, up to the last one kept (each needs what was found in the ones before)"""
    cv2.setNumThreads(2); L = cells(R + k + '.png'); mem = {'face': [196, 222, 14, 18] if k in ('spell', 'attack') else [205, 160, 20, 24]}; last = max(PICK[k] or [len(L) - 1])
    return k, [mend(f, a, b, k, mem) if i <= last else f for i, (f, a, b) in enumerate(zip(L, cells(M + k + ' cut.png'), cells(M + k + ' grey.png')))]


def one_sword(L, at=18):
    """his stance: his sword and hand hold quite still, but the cut found the blade's edge a little differently in every frame and left a white sliver
    under his glove in some, so it shimmered (the user, Dec 26): one clean frame's sword and hand in all of them"""
    x0, x1, y0, y1 = 90, 250, 200, 290; q = L[at][y0:y1, x0:x1].copy()
    for f in L: f[y0:y1, x0:x1] = q


def main():
    F = {}
    with ProcessPoolExecutor(3) as ex: done = dict(ex.map(work, [k for k in PICK if os.path.exists(R + k + '.png')]))      # (three at once: it was a minute and three quarters one after another)
    for k in PICK:
        p = R + k + '.png'
        if os.path.exists(p):
            L = cells(p); mem = {'face': [196, 222, 14, 18] if k in ('spell', 'attack') else [205, 160, 20, 24]}; by = feet(cells(R + 'stance.png')[0])[2] / feet(L[0])[2] if k in ('spell', 'attack') else 1;       # (made from a pose with more room round him: brought back to his size)
            L = MENDED[k] = done[k]
            if k == 'stance': one_sword(L)
            F[k] = [small(L[i] if k != 'attack' else SF.burn(L[i], PAD, {19: 18, 21: 20, 23: 22}.get(i, max(i, 18)), j - HIT[k] if j >= HIT[k] else None), by) for j, i in enumerate(PICK[k] or range(len(L)))]      # (his Slash: the fire along the way his sword's been)
    ax, ay, tall = feet(F['stance'][0]); W = 2048; x = y = line = 0; at = []; seen = {}; out = {'k': round(TALL / tall, 4), 'ax': round(ax, 1), 'ay': int(ay)}
    for k, L in F.items():
        m = out[k] = {'f': []}; dx, dy = (int(round(v)) for v in (feet(L[0])[0] - ax, feet(L[0])[1] - ay)) if k in ('spell', 'attack') else (0, 0)
        if HIT.get(k) is not None: m['hit'] = HIT[k]
        for f in L:
            ys, xs = np.nonzero(f[..., 3] > 6); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; q = f[y0:y1, x0:x1]; h, w = q.shape[:2]; key = q.tobytes()
            if key not in seen:
                if x + w > W: x, y, line = 0, y + line + 2, 0
                seen[key] = (x, y); at.append((q, x, y)); x += w + 2; line = max(line, h)
            m['f'].append([*seen[key], w, h, int(x0) - dx, int(y0) - dy])
    S = np.zeros((y + line, W, 4), np.uint8)
    for q, a, b in at: S[b:b + q.shape[0], a:a + q.shape[1]] = q
    cv2.imwrite(os.path.join(HERE, 'assets/sprites/enemy_dracboss.webp'), S, [cv2.IMWRITE_WEBP_QUALITY, 90])
    with open(os.path.join(HERE, 'js/data/dracboss.js'), 'w', encoding='utf8', newline='\n') as f: f.write('/* made by tools/build_dracboss.py: Dracula as the boss */\nconst DRACBOSS_ART=' + json.dumps(out, separators=(',', ':')) + ';\n')
    print('enemy_dracboss.webp', S.shape, round(S.size / 1e6, 1), 'MB unpacked', {k: len(v['f']) for k, v in out.items() if isinstance(v, dict)}, 'tall', tall, 'k', out['k'])


if __name__ == '__main__':
    main()
    if '--check' in sys.argv:
        on = lambda f: (f[..., :3] * (f[..., 3:] / 255.) + np.array([200, 120, 220]) * (1 - f[..., 3:] / 255.)).astype(np.uint8)
        for k, L in MENDED.items(): S = [cv2.resize(on(f), (440, 440), interpolation=cv2.INTER_AREA)[20:] for f in [L[i] for i in ({'attack': [0, 4, 6, 8, 14, 16, 18, 20, 24, 28, 38, 44], 'attack2': [5, 8, 11, 13, 16, 19, 22, 24, 27, 30], 'bats': [2, 5, 8, 13, 16, 22, 24, 26, 28, 30]}.get(k, [0, 5, 10, 14, 18, 23, 28, 34, 40, 50]))]]; cv2.imwrite(sys.argv[sys.argv.index('--check') + 1] + '_' + k + '.jpg', np.vstack([np.hstack(S[:5]), np.hstack(S[5:])]))
