"""A new AutoSprite animation cut out both ways, frame by frame (the user's rule, Dec 22): AutoSprite's own background removal is best on
hair, fur and soft edges but now and then drops a blade, a claw or a thin flash; ours (build_specials.py's key_grey, from a copy of the
same video with its plain background left in) keeps those but is rougher on fur.

    python tools/cut_two_ways.py <cut by AutoSprite.png> <background left in.png> <out.png> [--frames 0,5,7-30] [--check FILE] [--fire] [--align] [--no-back] [--pale] [--no-grey] [--holes]

Both sheets come free from the same video (regenerate_single_spritesheet, compression none; removeBg ultra and none), 512 px cells.
Each frame starts from AutoSprite's cut; anything solid that key_grey finds joined to the body that AutoSprite dropped is put back from
the grey copy; anything AutoSprite kept apart from the body that's pale or grey (scraps of a flash, smears) goes; with --fire, blue
fire and its glow are keyed softly from the grey copy as key_grey does. --no-back puts nothing back (fur and whiskers: the
pale gaps between whiskers and a paw read as solid to key_grey; look at what it would put back first). --frames picks which frames to keep, in order (the out sheet
is five across). --pale (Dracula, with --fire): his pale face, cravat and
blade, lost against a pale grey, put back (pale_back), in place of the general put-back, which left grey scraps by his curls. --no-grey: the
plain background AutoSprite left in a small gap (between an elbow and a jacket) is taken out (bare_grey; not for anyone as grey as it: Tex). --holes: colour AutoSprite
lost inside somebody (her skin and bikini behind her folded arms) put back from the grey copy (lost_colour). Make both sheets with every frame (maxFrames 0), so they hold the same frames. It prints what it put back and took out in each frame: look at those frames on dark and on light."""
import sys, os
import cv2, numpy as np
ARGV = list(sys.argv)               # (build_people, which build_specials brings in, empties sys.argv)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_specials as BS
C = 512


def frames(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED); n = a.shape[1] // C
    if a.shape[2] == 3: a = np.dstack([a, np.full(a.shape[:2], 255, np.uint8)])
    return [a[i // n * C:i // n * C + C, i % n * C:i % n * C + C].copy() for i in range(a.shape[0] // C * n)]


def comps(m): n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=8); return n, lab, st


def merge(u, g, fire, back=True):
    k = BS.key_grey(g.copy()); out = u.copy(); note = []
    if k is g or (k[..., 3] > 250).mean() > 0.98: return out, ['(grey copy not keyed)']
    if fire:                                              # (the fire and its glow, softly, from the grey copy)
        px = g[..., :3].astype(int); bg = np.median(np.concatenate([g[0], g[-1]])[:, :3], axis=0); blue = ((px[..., 0] - px[..., 2] > 34) & (np.abs(px - bg).max(2) > 6)).astype(np.uint8)
        blue = cv2.morphologyEx(blue, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); zone = cv2.dilate(blue, np.ones((61, 61), np.uint8)).astype(bool) if blue.sum() > 40 else blue.astype(bool)      # (wide enough for the white flash beside it)
        kc = k[..., :3].astype(int); close = cv2.dilate(blue, np.ones((27, 27), np.uint8)).astype(bool)
        zone &= close | (kc[..., 0] - kc[..., 2] > 30)                # (further out only fire and flash: key_grey leaves a grey rim where the glow's haze ends)
        uc = u[..., :3].astype(int); zone &= ~((u[..., 3] > 200) & (uc[..., 0] - uc[..., 2] < 30))                      # (where AutoSprite has him solid, he stays its)
        fs = fire_soft(g, u)
        if fs is not None:
            # (his arm in the fire's glow: too dark, or too red, to be fire: solid, as it is in the video)
            q = g[..., :3].astype(int); arm = (q.max(2) < 105) | (q[..., 2] > q[..., 0] + 12) & (q.min(2) < 120); arm = cv2.morphologyEx(arm.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); arm = cv2.morphologyEx(arm, cv2.MORPH_CLOSE, np.ones((9, 5), np.uint8))
            n, lab, st = comps(arm); arm = lab == 1 + int(np.argmax(st[1:, 4])); arm &= (out[..., 3] < 250) & cv2.dilate((fs[..., 3] > 8).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
            out[arm] = np.dstack([g[..., :3], np.full(arm.shape, 255, np.uint8)])[arm]; fs[arm] = 0
            put = ((fs[..., 3] > out[..., 3]) | (uc[..., 0] - uc[..., 2] >= 30)) & ~((u[..., 3] > 150) & (uc[..., 0] - uc[..., 2] < 30)); out[put] = fs[put]; note.append('fire %d px' % int((fs[..., 3] > 40).sum()))
    n, lab, st = comps(out[..., 3] > 40)
    if n < 2: return out, note
    body = 1 + int(np.argmax(st[1:, 4])); c = out[..., :3].astype(int)
    for i in range(1, n):                                 # (kept by AutoSprite, apart from the body, pale or grey: gone)
        if i == body: continue
        m = lab == i; grey = np.ptp(c[m], axis=1).mean() < 34
        if (grey and (k[..., 3][m] > 200).mean() < 0.5) or st[i, 4] < 12: out[m] = 0; note.append('-%d' % st[i, 4])
    bm = lab == body
    if not back: return out, note
    miss = (k[..., 3] > 200) & (out[..., 3] < 100); miss = cv2.morphologyEx(miss.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)
    gpx = g[..., :3].astype(int); e = np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])[:, :3]; real = np.abs(gpx - np.median(e, axis=0)).max(2) > 12      # (really not the background: key_grey also fills gaps a body rings, Ivy's coils)
    no, lo, so = comps(out[..., 3] <= 40); edge = set(np.unique(np.concatenate([lo[0], lo[-1], lo[:, 0], lo[:, -1]]))) - {0}; outside = np.isin(lo, list(edge))      # (open ground round AutoSprite's cut: a gap it left inside the body is a gap)
    n, lab, st = comps(miss); near = cv2.dilate(bm.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
    for i in sorted(range(1, n), key=lambda i: -st[i, 4]):                     # (dropped by AutoSprite, solid, joined to the body: back in)
        m = lab == i
        if st[i, 4] >= 20 and (m & near).any() and real[m].mean() > 0.6 and outside[m].mean() > 0.5 and gpx[m].mean(1).std() > 8:      # (and not flat: a gap's shadow is)
            m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (k[..., 3] > out[..., 3]); out[m] = k[m]; note.append('+%d' % st[i, 4])
            near |= cv2.dilate(m.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
    return out, note


def bare_grey(out, g, least=14, tol=24, tint=15):
    """the video's own plain background still in the cut, in a small gap AutoSprite missed: flat patches of just that grey, gone"""
    px = g[..., :3].astype(np.float32); bg = np.median(np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])[:, :3].astype(np.float32), axis=0)
    m = (np.abs(px - bg).max(2) < tol) & (np.ptp(px, axis=2) < tint) & (out[..., 3] > 100)
    n, lab, st = comps(m); hit = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= least and st[i, 4] > 0.2 * st[i, 2] * st[i, 3]]); k = int(hit.sum())
    if k: a = 1 - cv2.GaussianBlur(cv2.dilate(hit.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), 0.7); out = out.copy(); out[..., 3] = (out[..., 3] * a).round().astype(np.uint8)
    return out, k


def pale_scraps(out, u, g):
    """after pale_back: flat bits of the grey it put back with him (by his cheek, wrist and hilt) gone again, and small warm holes in
    his face (an ear) filled"""
    px = g[..., :3].astype(np.float32); bg = np.median(np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])[:, :3].astype(np.float32), axis=0); d = np.abs(px - bg).max(2)
    low = np.zeros(d.shape, bool); low[np.nonzero((out[..., 3] > 200).any(1))[0][0] + 78:] = True              # (his cravat's shaded folds are as grey: up there only what AutoSprite hadn't kept)
    far = np.zeros(d.shape, bool); far[:, np.nonzero((out[..., 3] > 200).any(0))[0][0] + 145:] = True              # (past the hilt: his blade)
    m = ~far & (d < np.where(low, 20, 13)) & (np.ptp(px, axis=2) < 9) & (out[..., 3] > 60) & (low | (u[..., 3] < 200)); core = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); n, lab, st = comps(core)
    bad = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 9 and max(st[i, 2], st[i, 3]) < 34 and st[i, 4] > 0.3 * st[i, 2] * st[i, 3]]); bad = cv2.dilate(bad.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (d < 26) & (np.ptp(px, axis=2) < 11); out = out.copy(); out[bad, 3] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((out[..., 3] < 170).astype(np.uint8), connectivity=4); k = 0
    for i in range(1, n):
        q = lab == i
        if st[i, 4] < 60 and (px[q][:, 2] - px[q][:, 0]).mean() > 7: out[q, :3] = g[..., :3][q]; out[q, 3] = 255; k += st[i, 4]
    return out, int(bad.sum()), k


def lost_colour(out, g):
    """patches of real colour (skin, cloth) that AutoSprite took out of the middle of somebody: put back from the grey copy. Not a rim: it's
    thicker than an edge's softness"""
    px = g[..., :3].astype(np.float32); bg = np.median(np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])[:, :3].astype(np.float32), axis=0)
    m = (np.ptp(px, axis=2) > 34) & (np.abs(px - bg).max(2) > 22) & (out[..., 3] < 200); n, lab, st = comps(cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)))
    deep = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 3); m = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 12 and deep[lab == i].max() >= 1.9]); k = int(m.sum())
    if k: m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & (np.abs(px - bg).max(2) > 14); out = out.copy(); out[m, :3] = g[..., :3][m]; out[m, 3] = 255
    return out, k


def fire_soft(g, u):
    """the blue fire, its glow and its white flash over a plain grey, softly: each pixel the least fire that could have turned the grey into
    it, and that fire's own colour; smoothed first (the video's blocks came out as speckle) and dying away with distance from the fire's
    heart, so no edge shows. (BGRA, 0 where he is solid in u)"""
    px = g[..., :3].astype(np.float32); bg = np.median(np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])[:, :3].astype(np.float32), axis=0)
    p = cv2.GaussianBlur(px, (0, 0), 0.9); d = p - bg; heart = (d[..., 0] - d[..., 2] > 45).astype(np.uint8); heart = cv2.morphologyEx(heart, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    if heart.sum() < 40: return None
    white = (p.min(2) > bg.min() + 26).astype(np.uint8); n, lab, st = comps(white | heart); core = np.isin(lab, [i for i in np.unique(lab[heart > 0]) if i]).astype(np.uint8)
    far = cv2.distanceTransform(1 - core, cv2.DIST_L2, 5); near = np.clip(1 - far / 46, 0, 1); near = near * near * (3 - 2 * near)
    up = np.where(d > 0, d / np.maximum(255 - bg, 1), -d / np.maximum(bg, 1)).max(2); a = np.clip((up - 0.045) / 0.9, 0, 1) * near
    col = np.clip(bg + d / np.maximum(up, 0.05)[..., None], 0, 255); uc = u[..., :3].astype(int); him = (u[..., 3] > 150) & (uc[..., 0] - uc[..., 2] < 30)
    dull = (d[..., 0] - d[..., 2] < 6) & (d.max(2) < 4); a[dull | him] = 0                  # (darker than the grey and not blue: him, or his shadow)
    return np.dstack([col, a * 255]).round().astype(np.uint8)


def halo(al):
    """the ring three pixels wide just outside what's solid, open ground beyond it"""
    s = (al > 200).astype(np.uint8); s = cv2.morphologyEx(s, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); d = cv2.distanceTransform(1 - s, cv2.DIST_L2, 5); return (d > 0) & (d <= 4)


def pale_back(out, g):
    """what's pale on him and lost against a pale grey (Dracula's face, cravat and blade, on 208 grey): put back from the grey copy. The
    grey's own drift is taken off first; then anything a little lighter, warmer or darker than it and joined to him is his, with the
    pale middles its drawn lines ring. Blue is fire, left to merge's soft key"""
    px = g[..., :3].astype(np.float32); solid = out[..., 3] > 200
    flat = np.median(np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])[:, :3].astype(np.float32), axis=0); d0 = np.abs(px - flat).max(2); free = (d0 < 7) & ~cv2.dilate(solid.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    w = cv2.blur(free.astype(np.float32), (61, 61)); bg = cv2.blur(np.where(free[..., None], px, 0), (61, 61)) / np.maximum(w[..., None], 1e-3); bg = np.where(w[..., None] > 0.02, bg, flat)
    d = px - bg; blue = (d[..., 0] - d[..., 2] > 9) | (px[..., 0] - px[..., 2] > 16); fire = cv2.morphologyEx(blue.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); fire = cv2.dilate(fire, np.ones((11, 11), np.uint8)).astype(bool)
    warm = d[..., 2] - d[..., 0] > 5.5; his = ((np.abs(d).max(2) > 9) & (np.abs(px - flat).max(2) > 8) | warm & (px[..., 2] - px[..., 0] > 7)) & ~fire; body = solid & ~blue
    n, lab, st = comps(body); 
    if n < 2: return out, 0
    body = lab == 1 + int(np.argmax(st[1:, 4])); m = cv2.morphologyEx((his | body).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)).astype(bool)
    n, lab, st = comps(m); m = np.isin(lab, [i for i in np.unique(lab[body]) if i])
    n, lh, sh, _ = cv2.connectedComponentsWithStats((~m).astype(np.uint8), connectivity=4); edge = set(np.unique(np.concatenate([lh[0], lh[-1], lh[:, 0], lh[:, -1]])))
    holes = np.zeros_like(m)
    for i in range(1, n):                                 # (a pale middle ringed by him, not the flat ground through a gap)
        if i in edge or sh[i, 4] > 900: continue
        r = cv2.dilate((lh == i).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & m; q = px[r]
        # (ringed by his coat, or by the soft grey line his cravat and blade are drawn in: his. By black hair alone: a gap in his curls)
        if ((q[:, 2] - q[:, 1] > 40) | (q.max(1) > 95) & (q.max(1) < 200)).mean() > 0.45: m[lh == i] = True; holes[lh == i] = True
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8)).astype(bool) | body
    # (the video has a faint bright halo three pixels wide along his dark edges: a piece of him is wider than that, or is what
    # AutoSprite left half see-through, wider than its own soft edge: his blade)
    al = out[..., 3]; op = lambda x, r: cv2.morphologyEx(x.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (r, r))).astype(bool)
    miss = m & (al < 235) & ~fire; part = (al > 24) & (al < 236) & ~fire
    # where: his face (its warm skin finds it), what's just round it, and the cravat below; and his blade, long and thin
    sk = (px[..., 2] - px[..., 0] > 13) & (px.min(2) > 118) & (px[..., 2] - px[..., 1] < 45) & ~fire; sk = op(sk, 3); n, lab, st = comps(sk); top = np.nonzero(body.any(1))[0][0]; tall = np.nonzero(body.any(1))[0][-1] - top
    face = np.zeros_like(m); good = [i for i in range(1, n) if st[i, 4] >= 14 and st[i, 3] < 50 and body[max(0, st[i, 1] - 30):st[i, 1] + 1, max(0, st[i, 0] - 6):st[i, 0] + st[i, 2] + 6].any()]
    if good:                                              # (his face is the biggest patch of skin, and what's right by it: not a tint by his coat)
        x, y, w_, h_ = st[max(good, key=lambda i: st[i, 4]), :4]; tone = (px[..., 2] - px[..., 0] > 4.5) | (px.max(2) < 190)
        face[max(0, y - 8):y + h_ + 6, max(0, x - 5):x + w_ + 15] = True; face &= tone; face[y + h_ + 2:y + h_ + 58, max(0, x - 3):x + w_ + 26] = True
    core = op((miss | holes) & face & (al < 200), 5); new = (miss | part | holes) & face & cv2.dilate(core.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    n, lab, st = comps(op(part, 3)); by = cv2.dilate((al > 200).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool); off = cv2.distanceTransform(1 - op(al > 200, 9).astype(np.uint8), cv2.DIST_L2, 5)
    blade = np.isin(lab, [i for i in range(1, n) if np.hypot(st[i, 2], st[i, 3]) > 40 and st[i, 4] < 8 * np.hypot(st[i, 2], st[i, 3]) and (off[lab == i] > 9).mean() > 0.6 and (by & (lab == i)).any()])       # (not the see-through edge of his coat or curls: well away from him)
    new |= part & cv2.dilate(blade.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    # (and where nothing's left of it at all: a line of something not the grey, long, thin and well away from him, that starts at his hand)
    gd = cv2.GaussianBlur(px, (0, 0), 0.6) - flat; thin = (gd.min(2) < -7) & (gd.max(2) < 4) & ~fire & (off > 1.5) & (al < 200); thin = cv2.morphologyEx(thin.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 9), np.uint8)); n, lab, st = comps(thin)
    for i in range(1, n):
        q = lab == i; long_ = np.hypot(st[i, 2], st[i, 3])
        if long_ > 40 and st[i, 4] < 7 * long_ and (off[q] > 9).mean() > 0.6 and (q & by).any() and (d[..., 0] - d[..., 2])[q].mean() < 3: new |= q & (al < 235)
    # (bare grey ringed by his arm and coat is no cravat: a cravat has its folds drawn on it)
    gy = px.mean(2); sd = np.sqrt(np.maximum(cv2.blur(gy * gy, (7, 7)) - cv2.blur(gy, (7, 7)) ** 2, 0)); n, lab, st = comps(new & face)
    for i in range(1, n):
        q = lab == i; k = cv2.erode(q.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        if k.sum() > 12 and np.median(sd[k]) < 3.5: new &= ~q
    m = body | new; n, lab, st = comps(new); new = np.isin(lab, [i for i in range(1, n) if st[i, 4] >= 10])
    if not new.any(): return out, 0
    a = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 0.8); a = np.clip((a - 0.25) / 0.5, 0, 1) * 255; res = out.copy(); near = cv2.dilate(new.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & ~fire; up = near & (a > res[..., 3])
    res[up, :3] = g[..., :3][up]; res[up, 3] = a[up].round().astype(np.uint8); return res, int(new.sum())


if __name__ == '__main__':
    A = ARGV; U, G = frames(A[1]), frames(A[2]); pick = list(range(len(U)))
    if '--frames' in A:
        pick = []
        for q in A[A.index('--frames') + 1].split(','):
            a, _, b = q.partition('-'); pick += list(range(int(a), int(b or a) + 1))
    F = []
    for i in pick:
        # (the two sheets must hold the same frames of the video: made with different frame counts they don't. The nearest grey frame that fits is used, and said)
        um = U[i][..., 3] > 128; fit = {}
        for j in range(max(0, i - 2), min(len(G), i + 3)):
            px = G[j][..., :3].astype(int); e = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]]); gm = np.abs(px - np.median(e, axis=0)).max(2) > 14; fit[j] = (um & gm).sum() / max(1, (um | gm).sum())
        j = max(fit, key=fit.get) if '--align' in A else i               # (--align: only for sheets with no fire or flash, which throw the fit off)
        f, note = merge(U[i], G[j], '--fire' in A, '--no-back' not in A and '--pale' not in A)
        if '--pale' in A: f, q = pale_back(f, G[j]); note.append('pale +%d' % q)
        if '--holes' in A:
            f, q = lost_colour(f, G[j])
            if q: note.append('colour +%d' % q)
        if '--no-grey' in A:
            if '--pale' in A: f, q, p = pale_scraps(f, U[i], G[j]); note.append('filled +%d' % p)          # (his blade's nearly the grey: only flat bits)
            else: f, q = bare_grey(f, G[j])
            if q: note.append('grey -%d' % q)
        n, lab, st = comps(f[..., 3] > 12); c = f[..., :3].astype(int)          # (grey hairlines and crumbs left apart from him: the fire's haze ending)
        if n > 2:
            for q in range(1, n):
                m = lab == q
                if q != 1 + int(np.argmax(st[1:, 4])) and st[q, 4] < 220 and np.ptp(c[m], axis=1).mean() < 26: f[m] = 0
        F.append(f)
        if j != i or fit[j] < 0.8 and '--fire' not in A: note = ['(grey frame %d, fit %.2f)' % (j, fit[j])] + note
        if note: print(i, ' '.join(note))
    rows = -(-len(F) // 5); S = np.zeros((rows * C, 5 * C, 4), np.uint8)
    for j, f in enumerate(F): S[j // 5 * C:j // 5 * C + C, j % 5 * C:j % 5 * C + C] = f
    cv2.imwrite(A[3], S); print(A[3], len(F), 'frames')
    if '--check' in A:                                    # (on dark and on light, side by side)
        a = S[..., 3:] / 255.; V = np.hstack([(S[..., :3] * a + np.array(bg) * (1 - a)).astype(np.uint8) for bg in ((30, 30, 34), (235, 240, 235))])
        for j in range(len(F)):
            for dx in (0, 5 * C): cv2.putText(V, str(pick[j]), (dx + j % 5 * C + 8, j // 5 * C + 36), 0, 1, (0, 0, 255), 2)
        cv2.imwrite(A[A.index('--check') + 1], cv2.resize(V, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
