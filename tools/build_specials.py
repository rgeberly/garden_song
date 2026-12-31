"""The friends' special moves, and all of Dracula (Dec 21, 2026): AutoSprite sheets of 25 frames, 512 px cells five across, made from each one's own
battle picture (the user's way: their stance pinned as the first and last frame).

    python tools/build_specials.py [--check FILE]

  party/<Friend>/special/<pose>.png -> assets/sprites/specials.webp and js/data/specials.js (PARTY_SPECIAL: each pose laid out as PARTY_ART's
      attack is, each frame with a fifth number, 6: OWN_SHEET, 12-battle.js). A skill plays one with pose:'<pose>' (SPECIAL_POSE, js/68-specials.js).
  party/Dracula/Dracula-<stance|ready|attack|spell|bats|victory>-spritesheet.png -> assets/sprites/dracula.webp and js/data/dracula.js
      (DRACULA_ART, fifth number 1; attack3 and attack4, only his combos',
      in dracula_combo.webp, fifth number 7).
      Knocked out: tools/build_ko.py. His faces, and walking about town: tools/build_people.py dracula (people/Dracula/).
Each is sized by its first frame against their stance in a fight (Dracula by TALL), its feet and middle on the stance's."""
import glob, json, os, re, sys
import cv2, numpy as np
ARGV = list(sys.argv)               # (build_people empties sys.argv)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_people as BP, outline
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SPR = os.path.join(HERE, 'assets', 'sprites'); SRC = 'C:/kaitlyns-garden-song-art/party/'
FRIENDS = {'ivy': 'Ivy', 'tiny': 'Tiny One', 'tituba': 'Tituba', 'tex': 'Tex'}
TALL, HD = 208, 1.173      # (HD: his sheets' px for each of the others', so his videos' own px are kept, not shrunk: he looked coarse beside the pests; Dec 22, the user's. DRACULA_ART.hd)
# TALL:                       # how tall Dracula stands on guard in a fight, sheet px (Kaitlyn's 197; his first look stood straight, 214: on guard, feet apart, he's a little lower)
CELL, A0 = 512, 40
# Dracula's slashes; the two only his combos play (Dec 22: an uppercut; down onto one knee, held, and up again), and the frame each of those lands on
# (theirs isn't the frame with the most fire). They're cut both ways (tools/cut_two_ways.py), so key_grey leaves them be.
# Four more hits for the Crissaegrim with the Genji Gloves (Dec 24): attack5 a thrust, attack6 a low sweep, attack7 and attack8 the two turns of one
# spin (its first frame, him on guard, is only there to size and place it: CHAIN_CUT leaves it out). Theirs is a sheet of their own.
COMBO2 = {'attack5': 3, 'attack6': 4, 'attack7': 4, 'attack8': 4}
COMBO = {'attack3': 8, 'attack4': 8, **COMBO2}; SLASHES = ('attack', 'attack2') + tuple(COMBO)
EDGE = {'attack7': 84, 'attack8': 84}                         # (fire that runs off the cell's right side dies away over this many px, not 16)


def js(path, name):
    s = open(os.path.join(HERE, path), encoding='utf8').read(); i = s.index('const ' + name + '=') + len(name) + 7
    return json.JSONDecoder().raw_decode(s[i:])[0]


def bbox(f): ys, xs = np.nonzero(f[..., 3] > A0); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def key_grey(f):
    """a frame left on AutoSprite's plain grey (the user's own cuts of Dracula's slashes, Dec 22: its own background removal lost his
    sword): what differs from the grey is him, holes his outline rings (the blade's pale middle, nearly the grey) filled in, his edge
    softened; the sword's blue fire and its glow keyed out softly, each pixel unmixed from the grey"""
    e = np.concatenate([f[0], f[-1], f[:, 0], f[:, -1]])
    if (e[:, 3] > 200).mean() < 0.9: return f
    bg = np.median(e[:, :3].astype(np.float32), axis=0)
    if np.abs(e[:, :3].astype(np.float32) - bg).max(axis=1).mean() > 8: return f
    px = f[..., :3].astype(np.float32); d = px - bg; diff = np.abs(d).max(axis=2)
    fg = (diff > 5).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - fg, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    solid = fg.astype(bool).copy()
    for i in range(1, n):
        if i not in border and (st[i, 4] < 600 or diff[lab == i].mean() > 2.2): solid[lab == i] = True    # (the blade's middle, his cravat: not the flat grey of a gap under his arm)
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid.astype(np.uint8), connectivity=8)
    for i in range(1, n):
        if st[i, 4] < 30: solid[lab == i] = False                                  # (specks)
    up = np.where(d > 0, d / np.maximum(255 - bg, 1), -d / np.maximum(bg, 1)).max(axis=2)       # (how far from the grey, as alpha)
    glow = ((px[..., 0] - px[..., 2] > 34) & (diff > 6)).astype(np.uint8)                 # (the fire's blue: his bluish-white cravat isn't it)
    glow = cv2.morphologyEx(glow, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    zone = cv2.dilate(glow, np.ones((31, 31), np.uint8)).astype(bool)
    bright = ((px.mean(axis=2) > bg.mean() + 4) & (px[..., 0] >= px[..., 2] - 4)).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(bright, connectivity=8)
    near = np.unique(lab[cv2.dilate(zone.astype(np.uint8), np.ones((41, 41), np.uint8)).astype(bool)])
    flash = np.isin(lab, [i for i in near if i and st[i, 4] > 1500])                      # (a whole patch of white beside the fire)
    flash = cv2.dilate(flash.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & (diff > 3)
    zone |= flash; glow = glow.astype(bool) | flash                                     # (the white flash round the fire: soft too)
    hard = solid & ~zone | solid & zone & ~glow & (diff > 40)                          # (him, even where the fire passes over him)
    n, lab, st, _ = cv2.connectedComponentsWithStats(hard.astype(np.uint8), connectivity=8)
    if n > 2:                                                                          # (pale scraps of the fading flash, apart from him)
        body = 1 + np.argmax(st[1:, 4]); lum = px.mean(axis=2)
        for i in range(1, n):
            if i != body and lum[lab == i].mean() > bg.mean() - 4: hard[lab == i] = False
    a = np.where(hard, 1.0, 0.0)
    inner = cv2.erode(hard.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
    rim = hard & ~inner
    a[rim] = np.clip(diff[rim] / 40, 0.35, 1)
    # (where his dark edge meets the grey: the colour just inside, its share of the pixel by how dark it is, so no pale fringe)
    lum = px.mean(axis=2); dk = np.where(inner, lum, 255).astype(np.float32); dark_in = cv2.erode(dk, np.ones((5, 5), np.uint8))
    fr = rim & (lum < bg.mean() - 6) & (dark_in < lum - 10)
    if fr.any():
        src = np.where(inner[..., None], px, 0).astype(np.float32); cnt = cv2.blur(inner.astype(np.float32), (5, 5)); near_col = cv2.blur(src, (5, 5)) / np.maximum(cnt[..., None], 1e-3)
        a[fr] = np.clip((bg.mean() - lum[fr]) / np.maximum(bg.mean() - dark_in[fr], 1), 0.15, 1)
        px = px.copy(); px[fr] = near_col[fr]; d = px - bg
    soft = zone & ~hard; a[soft] = np.clip((up[soft] - 0.04) / 0.96, 0, 1)
    fl = soft & flash; a[fl] = np.clip((up[fl] - 0.22) / 0.78, 0, 1)                      # (its faint outer haze is the video's blocks: let go of it)
    sm = cv2.GaussianBlur(np.where(soft, a, 0).astype(np.float32), (0, 0), 5); a[soft] = np.minimum(a[soft], sm[soft] * 1.15)   # (the video's square blocks at the flash's edge smoothed away)
    col = np.where(a[..., None] > 0, bg + d / np.maximum(a[..., None], 1e-3), 0)
    col = np.where(hard[..., None] & ~rim[..., None] | (fr if fr.any() else np.zeros_like(rim))[..., None], px, col)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 0.4).astype(np.uint8), connectivity=8)       # (joined only by solid pixels, not a faint haze)
    body = 1 + np.argmax(st[1:, 4]) if n > 1 else 0; bl = (px[..., 0] - px[..., 2]).astype(np.float32)
    a[np.isin(lab, [i for i in range(1, n) if i != body and (st[i, 4] < 40 or st[i, 4] < 3000 and np.ptp(px[lab == i], axis=1).mean() < 26 and px[lab == i].mean() > 120 and bl[lab == i].mean() < 20)])] = 0      # (stray dots, and grey or pale scraps of the flash and the blade's blur apart from him; not the fire)
    return np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)


def cells(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED); c = a.shape[1] // CELL; L = [key_grey(a[i // c * CELL:i // c * CELL + CELL, i % c * CELL:i % c * CELL + CELL].copy()) for i in range(a.shape[0] // CELL * c)]
    wide = next((v for q, v in EDGE.items() if '-%s-' % q in os.path.basename(p)), 0)
    for f in L:                                                  # (a blade or a bat that runs off the cell fades out at its edge, not cut straight)
        r = np.clip(np.minimum(np.arange(CELL), np.arange(CELL)[::-1]) / 16, 0, 1); r = r * (np.clip(np.arange(CELL)[::-1] / wide, 0, 1) if wide else 1); f[..., 3] = (f[..., 3] * r[None, :] * np.clip(np.arange(CELL) / 16, 0, 1)[:, None]).astype(np.uint8)
    L = [f for f in L if (f[..., 3] > A0).any()]
    while len(L) > 14 and np.abs(L[-1].astype(int) - L[0].astype(int)).mean() < 1.2 and np.abs(L[-2].astype(int) - L[0].astype(int)).mean() < 1.2: L.pop()       # (the stance held at the end: once is enough)
    return L


def blue(s): return int(((s[..., 0] > 190) & (s[..., 2] < 150) & (s[..., 3] > 90)).sum()) > 60       # (fire on the blade: no line round that)


def small(f, k):
    p = f.astype(np.float32); a = p[..., 3:] / 255; p = cv2.resize(np.dstack([p[..., :3] * a, p[..., 3]]), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a = np.maximum(p[..., 3:], 1) / 255
    return np.dstack([np.clip(p[..., :3] / a, 0, 255), p[..., 3]]).astype(np.uint8)


def alone(f):
    """just them: whatever's drawn apart from them (Tex's puffs of dust, which run off the cell; the game draws its own) taken away"""
    n, lab, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > A0).astype(np.uint8), connectivity=8); f[lab != 1 + np.argmax(st[1:, 4])] = 0
    c = f[..., :3].astype(int); dust = ((np.ptp(c, axis=2) < 46) & (c.mean(2) > 142) & (f[..., 3] > 0)).astype(np.uint8); dust = cv2.morphologyEx(dust, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8)); f[cv2.dilate(dust, np.ones((9, 9), np.uint8)) > 0] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats((f[..., 3] > A0).astype(np.uint8), connectivity=8); f[lab != 1 + np.argmax(st[1:, 4])] = 0; return f


def blaze(f):
    """how much of a frame is the sword's white flash (px): a frame that's mostly flash is left out, as the game draws its own cut"""
    c = f[..., :3].astype(int); smear = (c.min(2) > 176) & (np.ptp(c, axis=2) < 26) & (f[..., 3] > 90); smear[:330] = 0        # (and a pale smear drawn at his boots)
    return int(((f[..., 0] > 225) & (f[..., 1] > 215) & (f[..., 2] > 150) & (f[..., 3] > 120)).sum()) + int(smear.sum()) * 5


def slash_at(L):
    """the frame a slash lands on: the most blue fire"""
    return int(np.argmax([int(((f[..., 0].astype(int) - f[..., 2] > 40) & (f[..., 3] > 90)).sum()) for f in L]))


def lined_round_fire(s):
    """a frame with fire on it: his outline drawn round him, not round the fire, which is laid back over it (Dec 22: his coat's grey
    trim showed as a pale fringe with no line)"""
    c = s[..., :3].astype(int); fire = (c[..., 0] - c[..., 2] > 34) | (c.min(2) > 200) | (s[..., 3] < 200)
    body = s.copy(); body[fire] = 0; out = outline.even_line(body, outline.BATTLE_T, own_dark=True)
    a = s[..., 3:] / 255.; keep = fire[..., None] & (s[..., 3:] > 0)
    over = (s[..., :3] * a + out[..., :3] * (1 - a)); oa = np.maximum(out[..., 3:], s[..., 3:])
    return np.where(keep, np.dstack([over, oa]), out).astype(np.uint8)


def pose(L, k, mid, foot, own, glow=False, t=1):
    """the frames of one pose, and where their feet are in the first"""
    P = []
    for f in L:
        x0, y0, x1, y1 = bbox(f); s = cv2.copyMakeBorder(small(f[y0:y1, x0:x1], k), 2, 2, 2, 2, cv2.BORDER_CONSTANT); P.append(((lined_round_fire(s) if glow and blue(s) else outline.even_line(s, outline.BATTLE_T * t, own_dark=True)), round((x0 - mid) * k) - 2, round((y0 - foot) * k) - 2))
    x0, y0 = P[0][1], P[0][2]                                   # (each frame trimmed; its top left from the first's: partyFrame's sixth and seventh numbers)
    return {'ax': -x0, 'ay': -y0}, [(p, ox - x0, oy - y0) for p, ox, oy in P]


def pack(D, own, W=2048, same=False):
    x = y = line = 0; at = []; seen = {}                       # (same: a frame shown twice, his glass coming and going, is packed once)
    for k, (m, F) in D.items():
        m['f'] = []
        for f, dx, dy in F:
            h, w = f.shape[:2]; key = (h, w, f.tobytes()) if same else None
            if key in seen: m['f'].append(seen[key] + [own] + ([dx, dy] if dx or dy else [])); continue
            if x + w > W: x, y, line = 0, y + line + 2, 0
            at.append((f, x, y)); m['f'].append([x, y, w, h, own] + ([dx, dy] if dx or dy else [])); x += w + 2; line = max(line, h)
            if same: seen[key] = [at[-1][1], at[-1][2], w, h]
    S = np.zeros((y + line, W, 4), np.uint8)
    for f, x, y in at: S[y:y + f.shape[0], x:x + f.shape[1]] = f
    return S, {k: m for k, (m, _) in D.items()}


def friends():
    PA = js('js/data/art.js', 'PARTY_ART'); sheet = cv2.imread(os.path.join(SPR, 'party.webp'), cv2.IMREAD_UNCHANGED); D = {}
    for who, folder in FRIENDS.items():
        s = PA[who].get('stance') or {'r': PA[who]['ready'][0], 'ax': PA[who]['ax'], 'ay': PA[who]['ay']}; x, y, w, h = s['r'][:4]; b = bbox(sheet[y:y + h, x:x + w])
        for p in sorted(glob.glob(SRC + folder + '/special/*.png')):
            L = cells(p); L = [alone(f) for f in L] if who == 'tex' else L; f = bbox(L[0]); k = (b[2] - b[0]) / (f[2] - f[0]); mid = (f[0] + f[2]) / 2 - ((b[0] + b[2]) / 2 - s['ax']) / k; foot = f[3] - (b[3] - s['ay']) / k
            D[who + '/' + os.path.splitext(os.path.basename(p))[0]] = pose(L, k, mid, foot, 6)
    S, M = pack(D, 6); cv2.imwrite(os.path.join(SPR, 'specials.webp'), S, [cv2.IMWRITE_WEBP_QUALITY, 88]); out = {}
    for k, m in M.items(): a, b = k.split('/'); out.setdefault(a, {})[b] = m
    with open(os.path.join(HERE, 'js/data/specials.js'), 'w', encoding='utf8', newline='\n') as f: f.write('/* made by tools/build_specials.py: the friends\' special moves */\nconst PARTY_SPECIAL=' + json.dumps(out, separators=(',', ':')) + ';\n')
    print('specials.webp', S.shape, {k: len(m['f']) for k, m in M.items()}); return S


def dracula():
    R = SRC + 'Dracula/'; D = {}; K = {k: cells(R + 'Dracula-%s-spritesheet.png' % k) for k in ('stance', 'ready', 'attack', 'attack2', 'spell', 'bats', 'focus', 'item', 'nod', 'victory') + tuple(q for q in COMBO if os.path.exists(R + 'Dracula-%s-spritesheet.png' % q))}; f = bbox(K['stance'][0]); k = TALL * HD / (f[3] - f[1])
    # (his two slashes are the user's own cuts, Dec 22: every frame kept, one played at random, both in turn with the Crissaegrim or the Genji Gloves)
    ys, xs = np.nonzero(K['stance'][0][..., 3] > A0); low = xs[ys > f[3] - 0.05 * (f[3] - f[1])]; off = (low.min() + low.max()) / 2 - (f[0] + f[2]) / 2     # (his middle is between his boots, not the middle of him and his sword held out: Dec 22)
    vic = K.pop('victory'); K['victory'] = K['ready'] + vic; hold = len(K['ready']) + 14           # (a win: his sword raised, then his bow, held: the user, Dec 22)
    for q, L in K.items():
        if q == 'ready': continue
        g = bbox(L[0]); z = (f[3] - f[1]) / (g[3] - g[1]) if q == 'attack5' else 1               # (the thrust was made with him smaller, to leave it room)
        D[q] = pose(L[:1] if q == 'stance' else L, k * z, g[2] - (f[2] - (f[0] + f[2]) / 2 - off) / z, g[3], 1, q in SLASHES, HD)
    D['ready'] = pose(K['stance'], k, (f[0] + f[2]) / 2 + off, f[3], 1, t=HD)                 # (just breathing on guard: the user, Dec 22; his salute is his victory's)
    C2 = {q: D.pop(q) for q in COMBO2 if q in D}               # (the four only the Genji Gloves bring: fifth number 10)
    C = {q: D.pop(q) for q in COMBO if q in D}                 # (the combo's two in a sheet of their own, fifth number 7, fetched only when he could play them: 14 MB unpacked)
    P = {q: D.pop(q) for q in ('focus', 'item', 'nod') if q in D}      # (gathering himself, and holding up an item: fifth number 9, fetched as a fight with him starts: js/85-battle-poses.js. In dracula.webp they'd make it too tall for a phone)
    S, M = pack(D, 1); cv2.imwrite(os.path.join(SPR, 'dracula.webp'), S, [cv2.IMWRITE_WEBP_QUALITY, 90]); s = M.pop('stance'); r = M.pop('ready')
    if C: S2, M2 = pack(C, 7); cv2.imwrite(os.path.join(SPR, 'dracula_combo.webp'), S2, [cv2.IMWRITE_WEBP_QUALITY, 90]); M.update(M2); print('dracula_combo.webp', S2.shape); S = np.vstack([S, S2])
    if C2: S4, M4 = pack(C2, 10, same=True); cv2.imwrite(os.path.join(SPR, 'dracula_combo2.webp'), S4, [cv2.IMWRITE_WEBP_QUALITY, 90]); M.update(M4); print('dracula_combo2.webp', S4.shape); S = np.vstack([S, S4])
    if P: S3, M3 = pack(P, 9, same=True); cv2.imwrite(os.path.join(SPR, 'dracula_poses.webp'), S3, [cv2.IMWRITE_WEBP_QUALITY, 90]); M.update(M3); print('dracula_poses.webp', S3.shape); S = np.vstack([S, S3])
    art = {'hd': HD, 'ax': r['ax'], 'ay': r['ay'], 'stance': {'bw': round((f[2] - f[0]) * k), 'ax': s['ax'], 'ay': s['ay'], 'r': s['f'][0]}, **M, 'ready': r['f'], 'vhold': hold,
           'slash': {q: round(COMBO.get(q, slash_at(K[q])) / len(K[q]), 3) for q in SLASHES if q in K}}
    art['nod']['into'] = 11                    # (asleep upright: how many of its frames are him dropping off: js/135-asleep.js)
    with open(os.path.join(HERE, 'js/data/dracula.js'), 'w', encoding='utf8', newline='\n') as fh: fh.write('/* made by tools/build_specials.py: Dracula in a fight */\nconst DRACULA_ART=' + json.dumps(art, separators=(',', ':')) + ';\n')
    print('dracula.webp', S.shape, {k: len(m['f']) for k, m in M.items()}, 'ready', len(r['f'])); return S


if __name__ == '__main__':
    A, B = (friends() if '--dracula' not in ARGV else None), dracula()
    if '--check' in ARGV:
        S = B if A is None else np.vstack([A, B]); a = S[..., 3:] / 255.; cv2.imwrite(ARGV[ARGV.index('--check') + 1], cv2.resize((S[..., :3] * a + np.array([120, 150, 130]) * (1 - a)).astype(np.uint8), None, fx=.6, fy=.6, interpolation=cv2.INTER_AREA))
