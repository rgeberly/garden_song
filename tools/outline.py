"""Kaitlyn's outline (the user, Dec 16: very thin but defined, black, the same in every picture of her).

Her art came with all sorts: standing and walking a line over two px wide that filled the gaps by her
arms, running a thinner one, her battle moves next to none. even_line(frame, t) takes whatever dark line a
frame has off its edge and draws the same one round her everywhere: black (LINE), `t` sheet px wide, soft
at its outer edge. Nothing inside her changes, and nothing moves, so a sheet keeps its layout (her parts
maps, and the legs touch-ups, are by its pixels). A frame done already comes out the same again.

Called by what builds her sheets, just before they're written: build_kaitlyn.py, build_outfits.py,
build_duffel.py, build_battle.py, build_battle_bikini.py, build_style.py (her party frames) and
build_art.py (pose.png). build_style.py leaves the line out of her parts (on_line), so hair dye, skin and
clothes never colour it.
"""
import cv2
import numpy as np

LINE = (18, 13, 15)           # its colour (BGR)
MAP_T, BATTLE_T = 1.25, 1.0    # how wide, in sheet px: walking about (drawn at about 0.8), and in battle (drawn at 2)
EDGE_V, BLACK_V = 84, 52      # what counts as the old line: this dark by her edge, or this dark further in
BY = 0.45                     # (and no lighter than this share of what's beside it)
EDGE_D = 2.6                  # (how far in "by her edge" reaches)
UP = 4                        # how finely her edge is worked out
SPECK = 4                     # lighter specks in the old line, up to this many px, go with it
FLASH = 2000                  # (a kick's flash is at least this big)
HAIR, HAIR_LONG = 2.2, 4       # (own_dark: features thinner than this and at least this long, whiskers, get no line)
TIP = 14                      # (with a loose bit this small at its end)
GAP, GAP_W = 14, 4             # a gap painted in solid black (inside her elbow): at least this many px, this wide,
GAP_V, GAP_C = 36, 14         # this dark and this grey; it's opened
APART = 0.02                  # a loose thing bigger than this share of her gets a line too (a towel, her skirt on the grass); in battle none does (the flute's notes)


def _area(m):
    """a mask at UP times the size, as how much of each pixel it covers"""
    h, w = m.shape
    return m.reshape(h // UP, UP, w // UP, UP).astype(np.float32).mean((1, 3))


def even_line(f, t, glow=False, apart=APART, own_dark=False):
    """one BGRA frame with her line made even. glow: a flash is drawn in it (Karate Kick's): no line round that.
    own_dark: for the friends, townsfolk and pests (Dec 16): the line's just added round them, nothing taken off and no
    gap opened (taking a dark rim for an old line, as Kaitlyn's is, notched Tituba's dark ears by her pale head)"""
    H, W = f.shape[:2]; a = f[..., 3]
    n, body, st, _ = cv2.connectedComponentsWithStats((a > 40).astype(np.uint8), connectivity=8)
    if n < 2: return f
    size = st[:, cv2.CC_STAT_AREA].copy(); size[0] = 0; main = int(size.argmax())
    if size[main] < 200: return f
    her = np.isin(body, [i for i in range(1, n) if size[i] >= apart * size[main]])
    her |= (body == 0) & (cv2.dilate(her.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0)      # (and her soft edge)
    streak, flash = np.zeros_like(her), np.zeros_like(her)
    wisp = None
    if glow:
        E = lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
        so = (a > 40).astype(np.uint8); hsv = cv2.cvtColor(f[..., :3], cv2.COLOR_BGR2HSV); sat, val = hsv[..., 1], hsv[..., 2]
        # the flash where her kick lands: pale, all in one big piece, with its rays
        n2, l2, s2, _ = cv2.connectedComponentsWithStats(((so > 0) & (sat < 85) & (val >= 130)).astype(np.uint8), connectivity=8)
        flash = np.isin(l2, [i for i in range(1, n2) if s2[i, cv2.CC_STAT_AREA] >= FLASH])
        if flash.any(): flash = cv2.dilate(flash.astype(np.uint8), E(9)) > 0
        # thin streaks off it
        thin = (so > 0) & (cv2.morphologyEx(so, cv2.MORPH_OPEN, E(7)) == 0) & (sat < 130) & (val < 228)
        n2, l2, s2, _ = cv2.connectedComponentsWithStats(thin.astype(np.uint8), connectivity=8)
        streak = np.isin(l2, [i for i in range(1, n2) if s2[i, cv2.CC_STAT_AREA] >= 8]); her &= ~streak
    al = np.where(her, a, 0).astype(np.float32) / 255
    # her over black, enlarged: her edge is where it passes from dark to her own colours, whether what's
    # outside is her old line or nothing at all
    big = lambda m: np.pad(cv2.resize(m, (W * UP, H * UP), interpolation=cv2.INTER_LINEAR), UP)
    v = big(f[..., :3].max(2).astype(np.float32) * al); solid = big(al) > 0.5
    d = cv2.distanceTransform(np.pad(solid, 1).astype(np.uint8), cv2.DIST_L2, 5)[1:-1, 1:-1] / UP
    # (next to something dark itself, her boots, the line has to be darker still)
    by = big(cv2.dilate(f[..., :3].max(2).astype(np.float32) * al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))) * BY
    dark = ~solid | (v <= np.minimum(BLACK_V, by)) | ((v <= np.minimum(EDGE_V, by)) & (d <= EDGE_D))
    if own_dark:
        big_px = max(1, t / 1.6)                                                      # (a still drawn at full size: its line is wider)
        e = lambda px: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(px * UP) + 1,) * 2)
        # whiskers and the like, thinner than HAIR px, get no line (it would clump them): drawn over at the end, as they were
        wisp = solid & (cv2.morphologyEx(solid.astype(np.uint8), cv2.MORPH_OPEN, e(HAIR * big_px / 2)) == 0)
        nw, lw, sw, _ = cv2.connectedComponentsWithStats(wisp.astype(np.uint8), connectivity=8)
        wisp = np.isin(lw, [i for i in range(1, nw) if max(sw[i, cv2.CC_STAT_WIDTH], sw[i, cv2.CC_STAT_HEIGHT]) >= HAIR_LONG * UP])
        rest = solid & ~wisp                     # (and the bit at a whisker's tip)
        nr, lr, sr, _ = cv2.connectedComponentsWithStats(rest.astype(np.uint8), connectivity=8)
        tip = np.unique(lr[cv2.dilate(wisp.astype(np.uint8), e(0.5)) > 0])
        wisp |= np.isin(lr, [i for i in tip if i and sr[i, cv2.CC_STAT_AREA] < TIP * UP * UP])
        dark = ~solid | wisp
    n, lab, st, _ = cv2.connectedComponentsWithStats(dark.astype(np.uint8), connectivity=4)
    # the line is the dark reached from outside, round a gap she's seen through (inside her elbow, between
    # her legs), or a gap painted in solid black; other dark parts inside her are her own
    open_ = np.bincount(lab[~solid], minlength=n) >= UP * UP
    black = (dark & solid & (v <= GAP_V) & (big(f[..., :3].max(2).astype(np.float32) - f[..., :3].min(2)) <= GAP_C)).astype(np.uint8)
    black = cv2.morphologyEx(black, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (GAP_W * UP + 1, GAP_W * UP + 1)))
    if not own_dark: open_ |= np.bincount(lab[black > 0], minlength=n) >= GAP * UP * UP
    open_[0] = False; open_[lab[0, 0]] = True
    inside = ~open_[lab]
    n, lab, st, _ = cv2.connectedComponentsWithStats(inside.astype(np.uint8), connectivity=8)
    few = st[:, cv2.CC_STAT_AREA] < (1 if own_dark else SPECK) * UP * UP; few[0] = True                # (lighter specks in the old line)
    inside = ~few[lab]
    if not inside.any(): return f
    line = cv2.distanceTransform((~inside).astype(np.uint8), cv2.DIST_L2, 5) <= t * UP
    if own_dark:                                                                  # (hairline gaps, where a leg meets a shell: closed)
        nh, lh, sh, _ = cv2.connectedComponentsWithStats((~solid).astype(np.uint8), connectivity=4)
        wide = np.unique(lh[cv2.morphologyEx((~solid).astype(np.uint8), cv2.MORPH_OPEN, e(1.4)) > 0])
        line |= np.isin(lh, [i for i in range(1, nh) if i not in wide and i != lh[0, 0]]) & ~solid
    cut = lambda m: _area(m)[1:-1, 1:-1]
    ci, cl = cut(inside), cut(line)
    ci = np.minimum(ci, np.where(al > 0, 1, 0))
    own = f[..., :3].astype(np.float32)
    k = np.where(cl > 0, np.clip(ci * np.where(ci > 0.98, al, 1) / np.maximum(cl, 1e-6), 0, 1), 0)[..., None]
    out = np.zeros_like(f)
    out[..., :3] = np.round(own * k + np.array(LINE, np.float32) * (1 - k)); out[..., 3] = np.round(cl * 255)
    out[out[..., 3] < 6] = 0
    loose = (body > 0) & ~her & (size[body] >= 12)                                # (things away from her: as they were)
    loose |= streak & (out[..., 3] < 128)
    out[loose] = f[loose]
    out[flash] = f[flash]
    if wisp is not None and wisp.any():
        w = (cut(wisp) > 0.3) & (out[..., 3] < 200) & (a > 0)
        out[w] = f[w]
    return out


def clear_grey(s, dark=155, least=20):
    """AutoSprite's flat grey left in a gap it didn't cut out (under her arm, running): taken out, but not her undershirt's shading"""
    lab = cv2.cvtColor(s[:, :, :3], cv2.COLOR_BGR2LAB).astype(np.float32); L, C = lab[..., 0], np.hypot(lab[..., 1] - 128, lab[..., 2] - 128); a = s[:, :, 3] > 200
    n, lb, st, _ = cv2.connectedComponentsWithStats((a & (C <= 5) & (L >= dark) & (L <= 176)).astype(np.uint8), connectivity=4)
    for i in range(1, n):
        q = lb == i
        if st[i, 4] < least or L[q].std() > 6: continue
        ring = (cv2.dilate(q.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0) & ~q & a
        if ((L[ring] > 195) & (C[ring] < 10)).mean() > 0.08: continue
        soft = (cv2.dilate(q.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (C <= 9) & (L >= 90)      # (and its edge, half grey)
        s[q | soft, 3] = 0; print('  (grey in a gap taken out: %d px)' % int((q | soft).sum()))
    return s


def even_sheet(sheet, rects, t, glow=(), apart=APART, own_dark=False):
    """a sheet with every frame's line made even, in place; rects: [(x, y, w, h)], glow: which frames have a flash"""
    for i, (x, y, w, h) in enumerate(rects):
        sheet[y:y + h, x:x + w] = even_line(sheet[y:y + h, x:x + w].copy(), t, i in glow, apart, own_dark)
    return sheet


def cells(sheet, cw, ch):
    """a sheet of even cells, as even_sheet's rects"""
    return [(x, y, cw, ch) for y in range(0, sheet.shape[0] - ch + 1, ch) for x in range(0, sheet.shape[1] - cw + 1, cw)]


def on_line(f):
    """which pixels of a frame are its line (build_style.py: no part of her)"""
    solid = (f[..., 3] > 127).astype(np.uint8)
    if not solid.any(): return solid > 0
    d = cv2.distanceTransform(cv2.copyMakeBorder(solid, 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.DIST_L2, 5)[1:-1, 1:-1]
    return (f[..., 3] > 0) & (f[..., :3].max(2) <= BLACK_V - 12) & (d <= 2.3)


if __name__ == '__main__':
    # her battle stance and fallen pose (assets/sprites/pose.png), which nothing rebuilds: python tools/outline.py pose
    import os, sys
    p = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'sprites', 'pose.png')
    if sys.argv[1:] != ['pose']: raise SystemExit('python tools/outline.py pose')
    im = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    cv2.imwrite(p, even_sheet(im, cells(im, 130, im.shape[0]), BATTLE_T), [cv2.IMWRITE_PNG_COMPRESSION, 9])
