"""The party knocked out in a fight (Dec 21): one still picture each, shown where they fell until someone wakes them.

  python tools/build_ko.py [--check FILE]

From the art folder's party/<Name>/<name> - knocked out.png (on white, facing right). Each is cut out, made as big as its member is
in their battle stance (by how much of the picture they fill, so a flat cat is as big a cat as a standing one: AREA to nudge it) and
given the thin dark line everyone has (outline.py). Writes assets/sprites/ko.webp (the friends), ko_kaitlyn.png (her own, as her
clothes and hair are recoloured: build_style.py's set 'ko') and ko_kaitlyn_bikini.png (in her lime bikini, from its folder in outfits/:
the set 'kobikini'), and js/data/ko.js (KO_ART: where each is in its sheet, and where the
middle of its foot is, as PARTY_ART's frames have it). Drawn by js/64-knocked-out.js.
After a new picture of Kaitlyn: python tools/build_style.py ko kobikini --exact
"""
import json, os, re, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import outline

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = ROOT + '-art'
SPR = os.path.join(ROOT, 'assets', 'sprites')
WHO = {'kaitlyn': 'Kaitlyn/kaitlyn', 'bikini': 'Kaitlyn/outfits/lime bikini/kaitlyn', 'ivy': 'Ivy/ivy', 'tiny': 'Tiny One/tiny one', 'tituba': 'Tituba/tituba', 'tex': 'Tex/tex', 'dizzy': 'Dizzy/dizzy', 'dracula': 'Dracula/dracula'}
AREA = {'kaitlyn': 0.85, 'bikini': 0.72, 'ivy': 1.0, 'tex': 1.0, 'tiny': 1.0, 'tituba': 0.9, 'dizzy': 0.75, 'dracula': 0.6}      # (Dracula's stance is on guard, his coat and sword spread wide: less of it, so he lies about as long as he stands tall)
HER = {'kaitlyn': ('ko_kaitlyn.png', 4, 0.66), 'bikini': ('ko_kaitlyn_bikini.png', 5, 0.72)}      # (pictures of their own: file, sheet number, foot)
FOOT = 0.8                    # how far down the picture is the ground line they lie along


def read(p):
    return cv2.imdecode(np.fromfile(p, np.uint8), cv2.IMREAD_UNCHANGED)


def js(path, name):
    t = open(os.path.join(ROOT, path), encoding='utf-8').read()
    return json.loads(re.search(r'const %s=(.*?);\s*$' % name, t, re.M).group(1))


GAPS = {'kaitlyn': ((0, .4), (.84, 1, 0, 190, .7)), 'bikini': ((.78, 1, .45, 190),), 'tituba': ((0, .3),), 'dracula': ((0, .22, 0, 238),)}     # (Dracula's: pure white between his curls, Dec 22; his face is a pinker white)     # where (across them; how far down the picture from, how pale at least, how far down to: not her flute's end) a ringed white patch is a gap, not theirs


def cut(im, gaps=()):
    """the picture with its white gone, its edge soft; background ringed in by the thing itself goes too, if it's pure and big"""
    if im.shape[2] == 4:
        a = im[..., 3:] / 255.; im = (im[..., :3] * a + 255 * (1 - a)).astype(np.uint8)
    H, W = im.shape[:2]
    pale = (im.min(2) > 226).astype(np.uint8)
    n, lab = cv2.connectedComponents(pale, connectivity=4)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    bg = np.isin(lab, edge[edge > 0])
    for _ in range(3):        # (the light fringe just inside it)
        near = cv2.dilate(bg.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        bg |= near & (im.min(2) > 150)
    xs = np.where((~bg).any(0))[0]; x0, wd = xs.min(), np.ptp(xs)
    ys = np.where((~bg).any(1))[0]; y0, hd = ys.min(), np.ptp(ys)
    for u, v, top, pale, low in [tuple(g) + (0, 215, 1)[len(g) - 2:] for g in gaps]:
        n, lab, st, ce = cv2.connectedComponentsWithStats(((im.min(2) > pale) & ~bg).astype(np.uint8), connectivity=4)
        for i in range(1, n):
            if st[i, 4] > (25 if pale > 200 else 12) and u <= (ce[i][0] - x0) / wd <= v and y0 + top * hd <= ce[i][1] <= y0 + low * hd: bg |= cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    a = np.where(bg, 0, 255).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(a, connectivity=8)
    for i in range(1, n):
        if st[i, 4] < 60: a[lab == i] = 0
    return np.dstack([im, a])


def small(f, k):
    h, w = max(1, round(f.shape[0] * k)), max(1, round(f.shape[1] * k))
    a = f[..., 3:].astype(np.float32) / 255; pre = cv2.resize(f[..., :3] * a, (w, h), interpolation=cv2.INTER_AREA); al = cv2.resize(a[..., 0], (w, h), interpolation=cv2.INTER_AREA)
    return np.dstack([np.clip(pre / np.maximum(al, 1e-3)[..., None], 0, 255), al * 255]).round().astype(np.uint8)


def main():
    party = read(os.path.join(SPR, 'party.webp')); dz = read(os.path.join(SPR, 'dizzy.webp')); pose = read(os.path.join(SPR, 'pose.png'))
    PA = js('js/data/art.js', 'PARTY_ART'); DA = js('js/data/dizzy.js', 'DIZZY_ART')
    OWN = {'dizzy': (DA, dz), 'dracula': (js('js/data/dracula.js', 'DRACULA_ART'), read(os.path.join(SPR, 'dracula.webp')))}          # (in sheets of their own)
    out, frames = {}, {}
    for who, p in WHO.items():
        f = os.path.join(ART, 'party', p + ' - knocked out.png')
        if not os.path.exists(f): continue
        if who in HER: st = pose[:, :pose.shape[1] // 2]
        else:
            art, sh = OWN.get(who) or (PA[who], party); x, y, w, h = art['stance']['r'][:4]; st = sh[y:y + h, x:x + w]
        want = (st[..., 3] > 128).sum() * AREA[who]
        c = cut(read(f), GAPS.get(who, ())); ys, xs = np.where(c[..., 3] > 0); c = c[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        body = c[..., 3] > 128; n, lab, stt, _ = cv2.connectedComponentsWithStats(body.astype(np.uint8)); have = stt[1:, 4].max()      # (not the feather or the flute)
        s = small(c, (want / have) ** 0.5); s = cv2.copyMakeBorder(s, 3, 3, 3, 3, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0))
        s = outline.even_line(s, outline.BATTLE_T, own_dark=who not in HER); frames[who] = s
        print('%-8s %dx%d (stance %dx%d)' % (who, s.shape[1], s.shape[0], st.shape[1], st.shape[0]))
    own = [k for k in frames if k not in HER]; W = max(frames[k].shape[1] for k in own); y = 0; sheet = np.zeros((sum(frames[k].shape[0] + 2 for k in own), W, 4), np.uint8)
    for k in own:
        s = frames[k]; h, w = s.shape[:2]; sheet[y:y + h, :w] = s; out[k] = {'r': [0, y, w, h, 3], 'ax': w // 2, 'ay': round(h * FOOT)}; y += h + 2
    cv2.imwrite(os.path.join(SPR, 'ko.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 95])
    for k, (fn, no, foot) in HER.items():
        if k not in frames: continue
        s = frames[k]; h, w = s.shape[:2]; cv2.imwrite(os.path.join(SPR, fn), s); out[k] = {'r': [0, 0, w, h, no], 'ax': w // 2, 'ay': round(h * foot)}
    with open(os.path.join(ROOT, 'js', 'data', 'ko.js'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write('/* made by tools/build_ko.py: the party knocked out in a fight */\nconst KO_ART=%s;\n' % json.dumps(out, separators=(',', ':')))
    if '--check' in sys.argv:
        G = []
        for k, s in frames.items():
            a = s[..., 3:] / 255.; G.append(cv2.resize((s[..., :3] * a + np.array([200, 80, 255]) * (1 - a)).astype(np.uint8), None, fx=2, fy=2, interpolation=cv2.INTER_NEAREST))
        W = max(g.shape[1] for g in G); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.vstack([cv2.copyMakeBorder(g, 0, 4, 0, W - g.shape[1], cv2.BORDER_CONSTANT, value=(255, 80, 200)) for g in G]))


if __name__ == '__main__': main()
