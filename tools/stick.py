#!/usr/bin/env python3
"""A print that stays on her bikini as she moves (the user, Dec 21: its spots stood still while her hips swayed, then
wiggled when each piece was measured from its own middle). For tools/build_style.py.

Each animation (a row of a sheet: one direction's idle and walk together, a battle move) has a reference frame. Every
other frame's picture is matched to it by dense optical flow (DIS, on her whole picture three times bigger, her bikini
darkened so its edge is something to hold on to as her outline, hair and skin are). The bikini's pieces are the
reference frame's (its top, its bottom: PIECES), and each bikini pixel of a frame belongs to the one it's nearest, however
her arms cut it up there. Each piece in each frame gets a shift and a small turn (no change of size) fitted to the flow
over it and a little round it, so the fabric moves as a whole; where a frame can't be matched to the reference (an arm
across it, a kick's far swing) it's matched to the frame before and the two put together. Then each piece's shifts and
turns are looked over in order through the animation (round and round, for one that loops): one that's out of step with
those either side is put between them, and they're evened a little (settle). What's written for each bikini pixel is
where that bit of fabric is in the reference frame, from her feet there: the place the game reads to lay the print (the
parts map's green and blue, STYLE_ANCHOR), so every frame shows the reference frame's print, moved with her.

    places(frames, groups, ref_of, seqs, loop) -> [(U, V) or None]
frames: [(picture BGRA, bikini mask, ox, oy)], ox, oy where the picture's top left is from her feet; groups: which
animation each is in (sharing a reference); ref_of: {group: index of its reference frame} (else the one with the usual
amount of bikini showing); seqs: which run of frames each is in, in order (a row: the idle and the walk of a group are
two); loop: whether a run goes round. U, V: float maps, each pixel's place from her feet in the reference frame (only
the mask's matter)."""
import cv2, numpy as np

UP = 3                            # (the flow's worked out on pictures this many times bigger: the pieces are small)
PAD = 12
SMALL = 0.12                      # (a piece under this share of the biggest goes with the big one nearest: a tie, a strap's end)
_dis = None
LOG = None                        # (a list, to see each piece's fit: its size, middle, scale, turn, shift, share found)


def _grey(im, mask):
    a = im[..., 3:].astype(np.float32) / 255
    g = cv2.cvtColor(np.ascontiguousarray(im[..., :3]), cv2.COLOR_BGR2GRAY).astype(np.float32)
    g = np.where(mask, g * 0.45, g)
    return g * a[..., 0] + 128 * (1 - a[..., 0])


def _canvas(fr, box):
    im, mask, ox, oy = fr; x0, y0, x1, y1 = box
    c = np.full((y1 - y0, x1 - x0), 128, np.float32); c[oy - y0:oy - y0 + im.shape[0], ox - x0:ox - x0 + im.shape[1]] = _grey(im, mask)
    return cv2.resize(c, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC).clip(0, 255).astype(np.uint8)


TURN = 9.0                        # (a piece turns at most this many degrees)
JOIN = 9                          # (the reference's patches this near are one piece: the two cups)


def _flow(fr, ref):
    global _dis
    if _dis is None:
        _dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); _dis.setFinestScale(0)
    im, mask, ox, oy = fr; rim, rmask, rx, ry = ref
    box = (min(ox, rx) - PAD, min(oy, ry) - PAD, max(ox + im.shape[1], rx + rim.shape[1]) + PAD, max(oy + im.shape[0], ry + rim.shape[0]) + PAD)
    flow = _dis.calc(_canvas(fr, box), _canvas(ref, box), None) / UP
    h, w = mask.shape; ys, xs = np.mgrid[0:h, 0:w]
    cx = ((xs + ox - box[0]) * UP + UP // 2).clip(0, flow.shape[1] - 1); cy = ((ys + oy - box[1]) * UP + UP // 2).clip(0, flow.shape[0] - 1)
    return flow[cy, cx, 0], flow[cy, cx, 1], (xs + ox).astype(np.float32), (ys + oy).astype(np.float32)


def _rigid(src, dst, w):
    """a turn (at most TURN) and a shift, src -> dst, by weighted least squares, twice, the second time without the worst;
    as (degrees, the 2x3 matrix)"""
    def solve(s, d, w):
        ws = w / w.sum(); ms = (s * ws[:, None]).sum(0); md = (d * ws[:, None]).sum(0); a = s - ms; b = d - md
        th = np.arctan2((ws * (a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0])).sum(), (ws * (a * b).sum(1)).sum()) if len(s) >= 12 else 0.0
        th = float(np.clip(th * w.sum() / (w.sum() + 40), -np.radians(TURN), np.radians(TURN))); c, sn = np.cos(th), np.sin(th)       # (a small piece's turn counts for less: it's a guess)
        M = np.array([[c, -sn, 0], [sn, c, 0]], np.float64); M[:, 2] = md - M[:, :2] @ ms
        return M
    M = solve(src, dst, w)
    e = np.hypot(*((src @ M[:, :2].T + M[:, 2]) - dst).T); keep = e <= max(0.6, np.percentile(e, 75))
    return solve(src[keep], dst[keep], w[keep]) if keep.sum() >= 6 else M


class Pieces:
    """the bikini's pieces, as they are in a reference frame: its patches, those nearly touching joined (the two cups),
    a small one counted with the big one nearest"""
    def __init__(self, ref):
        im, mask, ox, oy = ref; self.ox, self.oy = ox, oy
        n, lb, st, ce = cv2.connectedComponentsWithStats(cv2.dilate(mask.astype(np.uint8), np.ones((JOIN, JOIN), np.uint8)), connectivity=8)
        lb = np.where(mask, lb, 0); area = np.array([(lb == i).sum() for i in range(n)])
        big = [i for i in range(1, n) if area[i] >= max(12, area[1:].max() * SMALL)] if n > 1 else []
        for i in range(1, n):
            if i in big or not area[i]: continue
            lb[lb == i] = min(big, key=lambda b: (ce[b][0] - ce[i][0]) ** 2 + (ce[b][1] - ce[i][1]) ** 2) if big else 0
        self.ids = big; self.lb = lb
        self.mid = {i: np.array([np.nonzero(lb == i)[1].mean() + ox, np.nonzero(lb == i)[0].mean() + oy]) for i in big}
        ys, xs = np.nonzero(lb > 0); self.pts = np.stack([xs + ox, ys + oy], 1).astype(np.float32) if len(ys) else np.zeros((0, 2), np.float32); self.of = lb[ys, xs]
        self.all = self.pts.mean(0) if len(ys) else np.zeros(2)

    def which(self, fr):
        """which piece each of a frame's bikini pixels is: the reference's nearest, the frame's bikini laid on the reference's by their middles"""
        im, mask, ox, oy = fr; out = np.zeros(mask.shape, np.int32); ys, xs = np.nonzero(mask)
        if not len(ys) or not len(self.pts): return out
        p = np.stack([xs + ox, ys + oy], 1).astype(np.float32)
        if len(self.ids) > 1:
            sh = self.all - p.mean(0); sh = sh * min(1.0, 14.0 / max(1e-6, np.hypot(*sh)))      # (her whole move, roughly; not far: a hidden piece moves the middle too)
            d = ((p[:, None, :] + sh - self.pts[None, ::3, :]) ** 2).sum(2); out[ys, xs] = self.of[::3][d.argmin(1)]
        else: out[ys, xs] = self.ids[0] if self.ids else 0
        return out


def _fit_to(fr, to, lab, ids):
    """each piece of a frame fitted onto another frame: {piece: (2x3 matrix, how much of it lands on that frame's bikini)}"""
    fx, fy, U, V = _flow(fr, to); im, mask = fr[0], fr[1]; her = im[..., 3] > 128; out = {}
    tm, tx, ty = to[1], to[2], to[3]; rm = cv2.dilate(tm.astype(np.uint8), np.ones((5, 5), np.uint8))
    for i in ids:
        m = lab == i
        if m.sum() < 8: continue
        ring = (cv2.dilate(m.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0) & her & ~mask     # (and her skin just round it, less)
        sel = m | ring; wt = np.where(m, 1.0, 0.35)[sel]
        src = np.stack([U[sel], V[sel]], 1).astype(np.float64); dst = src + np.stack([fx[sel], fy[sel]], 1)
        M = _rigid(src, dst, wt); p = np.stack([U[m], V[m]], 1) @ M[:, :2].T + M[:, 2]
        q = np.round(p - [tx, ty]).astype(int); ok = (q[:, 0] >= 0) & (q[:, 1] >= 0) & (q[:, 0] < rm.shape[1]) & (q[:, 1] < rm.shape[0])
        out[i] = (M, float((rm[q[ok, 1], q[ok, 0]] > 0).sum() / max(1, len(q))))
    return out


def _then(A, B):                  # (A, then B: two 2x3 matrices as one)
    M = np.zeros((2, 3)); M[:, :2] = B[:, :2] @ A[:, :2]; M[:, 2] = B[:, :2] @ A[:, 2] + B[:, 2]; return M


def settle(P, ok, loop, reach=2, far=1.6, far_turn=5.0):
    """a piece's (turn, shift x, shift y) through an animation's frames, looked over in order: gaps filled from either side,
    one out of step with its neighbours (their middle value) put there, and all evened a little"""
    n = len(P); P = np.array(P, float); ok = np.array(ok, bool)
    if not ok.any(): return None
    idx = np.arange(n); good = idx[ok]
    for c in range(3):
        if loop and len(good) > 1: P[~ok, c] = np.interp(idx[~ok], np.concatenate([good - n, good, good + n]), np.tile(P[ok, c], 3))
        else: P[~ok, c] = np.interp(idx[~ok], good, P[ok, c])
    if n >= 4:
        at = lambda k: (k % n) if loop else min(n - 1, max(0, k))
        for _ in range(2):
            Q = P.copy()
            for i in range(n):
                nb = np.array([P[at(i + k)] for k in range(-reach, reach + 1) if k and (loop or 0 <= i + k < n)])
                if len(nb) < 2: continue
                md = np.median(nb, 0)
                if np.hypot(P[i, 1] - md[1], P[i, 2] - md[2]) > far + 0.5 * np.ptp(nb[:, 1:], 0).max() or abs(P[i, 0] - md[0]) > far_turn + np.ptp(nb[:, 0]): Q[i] = md
            P = Q
        Q = P.copy()
        for i in range(n): Q[i] = 0.15 * P[at(i - 1)] + 0.7 * P[i] + 0.15 * P[at(i + 1)]
        P = Q
    return P


def places(frames, groups, ref_of=None, seqs=None, loop=False, least=0.6, say=None):
    out = [None] * len(frames); ref_of = dict(ref_of or {}); seqs = list(seqs) if seqs is not None else list(groups)
    for g in sorted(set(groups)):
        idx = [i for i, k in enumerate(groups) if k == g and frames[i][1].any()]
        if not idx: continue
        if g not in ref_of:       # (the frame with the usual amount of bikini showing: the first such)
            ar = np.array([int(frames[i][1].sum()) for i in idx]); md = np.median(ar); ref_of[g] = idx[int(np.argmax(np.abs(ar - md) <= 0.04 * md))]
        r = ref_of[g]; ref = frames[r]; PC = Pieces(ref); bad = 0
        labs = {i: PC.which(frames[i]) for i in idx}; par = {}; found = {}       # (par[frame][piece]: its 2x3 matrix onto the reference)
        for sq in sorted(set(seqs[i] for i in idx)):
            run = [i for i in idx if seqs[i] == sq]
            for n_, i in enumerate(run):
                par[i] = {}; found[i] = {}
                if i == r:
                    for k in PC.ids: par[i][k] = np.array([[1, 0, 0], [0, 1, 0]], float); found[i][k] = True
                    continue
                direct = _fit_to(frames[i], ref, labs[i], PC.ids); via = None
                for k in PC.ids:
                    if k not in direct: continue
                    M, good = direct[k]
                    if good < least and n_:               # (not found in the reference: by the frame before, and that one's way there)
                        j = run[n_ - 1]
                        if k in par[j]:
                            if via is None: via = _fit_to(frames[i], frames[j], labs[i], PC.ids)
                            if k in via and via[k][1] >= least: par[i][k] = _then(via[k][0], par[j][k]); found[i][k] = True; continue
                            par[i][k] = par[j][k]; found[i][k] = False; continue       # (nor there: as the frame before, till it's settled)
                    par[i][k] = M; found[i][k] = good >= least
                if LOG is not None: LOG.append((i, {k: (round(float(np.degrees(np.arctan2(par[i][k][1, 0], par[i][k][0, 0]))), 1),) + tuple(np.round(par[i][k] @ np.append(PC.mid[k], 1) - PC.mid[k], 1)) + (found[i][k],) for k in par[i]}))
            for k in PC.ids:      # (each piece's turn and shift, at the piece's middle, through the run: settled)
                have = [i for i in run if k in par[i]]
                if not have: continue
                a = PC.mid[k]; P = [(np.degrees(np.arctan2(par[i][k][1, 0], par[i][k][0, 0])),) + tuple(par[i][k] @ np.append(a, 1) - a) for i in have]
                ok = [bool(found[i][k]) for i in have]; bad += len(ok) - sum(ok); S = settle(P, ok, loop and len(have) == len(run))
                for n_, i in enumerate(have):
                    if S is None: del par[i][k]; continue
                    th = np.radians(S[n_, 0]); c, sn = np.cos(th), np.sin(th); M = np.array([[c, -sn, 0], [sn, c, 0]]); M[:, 2] = a + S[n_, 1:] - M[:, :2] @ a; par[i][k] = M
        for i in idx:
            im, mask, ox, oy = frames[i]; ys, xs = np.mgrid[0:mask.shape[0], 0:mask.shape[1]]
            U = (xs + ox).astype(np.float32); V = (ys + oy).astype(np.float32); U2, V2 = U.copy(), V.copy()
            for k, M in par[i].items():
                m = labs[i] == k; U2[m] = M[0, 0] * U[m] + M[0, 1] * V[m] + M[0, 2]; V2[m] = M[1, 0] * U[m] + M[1, 1] * V[m] + M[1, 2]
            out[i] = (U2, V2)
        if say: say(g, r, len(idx), bad)
    return out
