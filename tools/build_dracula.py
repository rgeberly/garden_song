#!/usr/bin/env python3
"""Dracula's stand-in pictures (Dec 20, 2026), until his own are drawn: Kaitlyn's battle frames and a portrait with her parts
(the parts maps beside her sheets, build_style.py) recoloured: pale skin, red eyes, black hair and clothes. Makes
assets/sprites/dracula.webp, portrait_dracula.png and js/data/dracula.js (DRACULA_ART: laid out as PARTY_ART's members are, each
frame with a fifth number, 1: it's in a sheet of its own).
   python tools/build_dracula.py
Once there's art of his own in the art folder's party/Dracula/ (the list: tools/perchance-prompts.md), build_art.py can make him
like the others, and this file, the two pictures and dracula.js can go."""
import json, os, re
import cv2, numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(HERE, 'assets', 'sprites')
PARTS = ['skin', 'plaid', 'cuff', 'shirt', 'skirt', 'hair', 'eyes', 'boots', 'freckles', 'bikini', 'lips', 'glasses', 'blush', 'legs']
# part: its colour (hex) and how much of its own shading it keeps
LOOK = {'skin': ('#e4dce6', .9), 'plaid': ('#2b2633', .45), 'cuff': ('#6a1826', .7), 'shirt': ('#8a1a2c', .7), 'skirt': ('#24202c', .7),
        'hair': ('#342c40', .8), 'eyes': ('#e0202c', .8), 'boots': ('#201c26', .8), 'freckles': ('#e4dce6', .2), 'lips': ('#9a3040', .8),
        'blush': ('#dccfdc', .9), 'legs': ('#2a2634', .7)}


def lab_of(hexc):
    r, g, b = [int(hexc[i:i + 2], 16) for i in (1, 3, 5)]
    return cv2.cvtColor(np.uint8([[[b, g, r]]]), cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32)


def load(name):
    return cv2.imread(os.path.join(SPR, name), cv2.IMREAD_UNCHANGED)


def dress(im, parts):
    """im (BGRA) with each part in LOOK's colour, keeping its light and shade; near-black lines stay"""
    out = im.copy(); lab = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2LAB).astype(np.float32); n = parts[..., 2]
    for i, p in enumerate(PARTS):
        if p not in LOOK: continue
        m = (n == i + 1) & (im[..., 3] > 0) & (lab[..., 0] > 34)
        if m.sum() < 1: continue
        col, keep = LOOK[p]; t = lab_of(col); mean = np.median(lab[..., 0][m])
        lab[..., 0][m] = np.clip(t[0] + (lab[..., 0][m] - mean) * keep, 6, 255); lab[..., 1][m] = t[1]; lab[..., 2][m] = t[2]
    # (bright orange the parts maps leave out, the odd lock of hair: hair too)
    hsv = cv2.cvtColor(im[..., :3], cv2.COLOR_BGR2HSV); m = (n == 0) & (im[..., 3] > 0) & (hsv[..., 0] <= 13) & (hsv[..., 1] > 130) & (hsv[..., 2] > 90)
    if m.any():
        t = lab_of(LOOK['hair'][0]); lab[..., 0][m] = np.clip(t[0] + (lab[..., 0][m] - 130) * .7, 6, 255); lab[..., 1][m] = t[1]; lab[..., 2][m] = t[2]
    out[..., :3] = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR); out[im[..., 3] == 0] = 0
    return out


def js(path, name):
    s = open(os.path.join(HERE, path), encoding='utf8').read(); i = s.index('const ' + name + '=') + len(name) + 7
    return json.JSONDecoder().raw_decode(s[i:])[0]


def main():
    rows = {r['name']: r for r in js('js/assets.js', 'BATL_META')['rows']}
    batl = dress(load('battle.png'), load('battle_parts.png'))
    pack = dress(load('kaitlyn_party.webp'), load('kaitlyn_party_parts.png'))
    where = js('js/data/red.js', 'RED_PARTY'); K = js('js/data/art.js', 'PARTY_ART')['kaitlyn']
    sets = {}
    sets['ready'] = [(pack[y:y + r[3], x:x + r[2]], K['ax'], K['ay']) for r in K['ready'][::2] for x, y in [where['%d,%d' % (r[0], r[1])][:2]]]
    for kind, row, step in (('attack', 'kick', 1), ('spell', 'moon', 1), ('victory', 'victory', 1)):
        sets[kind] = [(batl[f[1]:f[1] + f[3], f[0]:f[0] + f[2]], -f[4], -f[5] - 3) for f in rows[row]['f'][::step]]
    cells, data, x, y, W, line = [], {}, 0, 0, 2048, 0
    for kind, L in sets.items():
        ax = max(a for _, a, _ in L); ay = max(b for _, _, b in L)
        w = ax + max(im.shape[1] - a for im, a, _ in L); h = ay + max(im.shape[0] - b for im, _, b in L); F = []
        for im, a, b in L:
            if x + w > W: x, y, line = 0, y + line + 2, 0
            cells.append((im, x + ax - a, y + ay - b)); F.append([x, y, w, h, 1]); x += w + 2; line = max(line, h)
        data[kind] = {'ax': ax, 'ay': ay, 'f': F}
    H = y + line; sheet = np.zeros((H, W, 4), np.uint8)
    for im, cx, cy in cells: sheet[cy:cy + im.shape[0], cx:cx + im.shape[1]] = im
    R = data.pop('ready'); st = sets['ready'][0][0]; xs = np.nonzero((st[..., 3] > 0).any(0))[0]
    art = {'ax': R['ax'], 'ay': R['ay'], 'stance': {'bw': int(xs[-1] - xs[0]), 'ax': R['ax'], 'ay': R['ay'], 'r': R['f'][0]}, **data, 'ready': R['f']}
    cv2.imwrite(os.path.join(SPR, 'dracula.webp'), sheet, [cv2.IMWRITE_WEBP_QUALITY, 88])
    for src, dst in (('kaitlyn-determined', 'dracula'), ('kaitlyn-grin', 'dracula-grin'), ('kaitlyn-amazed', 'dracula-amazed'), ('kaitlyn-sad', 'dracula-sad')):
        cv2.imwrite(os.path.join(SPR, 'portrait_' + dst + '.png'), dress(load('portrait_' + src + '.png'), load('portrait_' + src + '_parts.png')))
    with open(os.path.join(HERE, 'js', 'data', 'dracula.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('/* made by tools/build_dracula.py: his stand-in frames (Kaitlyn\'s, recoloured), till his own are drawn */\nconst DRACULA_ART=' + json.dumps(art, separators=(',', ':')) + ';\n')
    print('dracula.webp', sheet.shape, {k: len(v) for k, v in sets.items()})


if __name__ == '__main__':
    main()
