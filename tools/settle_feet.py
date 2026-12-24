#!/usr/bin/env python3
"""Each prop's foot at the middle of where it touches the ground (Dec 23, 2026): python tools/settle_feet.py <place> [place ...] [--write] [--look]

THE RULE (the user's): if her feet are at or above the middle of a thing's base, she's behind all of it, its overhang too; below that she's in
front. The base is only where its legs, stand, posts, trunk or wall meet the ground. A lower edge in the air isn't the ground: a table's top, a
chair's seat, clothes on a rack, an awning, leaves, a deck on stilts (think of a two-storey building with nothing on the first floor: she goes
behind it, or under it, by its posts' bases). A long slanted thing (a wall, a fence, a raised deck) is cut into lengths, each with its own foot.

tools/contacts.py lists the props whose foot had to be put there, each read by eye; this puts those feet into the props' JSON `groups` (the
pictures aren't touched), and scene_maps.py runs it on what it writes. Every other foot is as its place's data file has it: `foot` there.
--look only looks: it lists the props whose foot is more than 3 world px from the middle of their traced footprint, for someone to judge on the
painting. It never moves a foot by itself, as the first version did, by the lowest edge at her column: that put her in front of tables' and
racks' overhangs while she stood behind them.
The garden, house, boutique and beach are the user's own: refused (the church's pews may be changed: the user, Dec 23)."""
import glob, json, os, sys
import cv2
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import map_edit as ME
from contacts import CONTACT

OWN = ('garden', 'house', 'boutique', 'beach')


def read(key, season):
    p = os.path.splitext(ME.files(key, season)['props'])[0]; g = cv2.imread(p + '_groups.png', cv2.IMREAD_UNCHANGED) if os.path.exists(p + '_groups.png') else None
    return p + '.json', g, json.load(open(p + '.json', encoding='utf-8')) if os.path.exists(p + '.json') else {}


def settle(key, season=None, write=False):
    """the feet in contacts.py put into this place's props"""
    if key in OWN: print(key, "is the user's own: its feet aren't changed here"); return {}
    js, g, J = read(key, season); G = J.get('groups') or {}; out = {}
    if g is None: return out
    for (x, y), foot, what in CONTACT.get(key, ()):
        i = str(int(g[y, x]))
        if i not in G: print('  !', key, season or '', what, 'has no piece at', (x, y), ': look again'); continue
        if G[i] != foot: out[i] = (G[i], foot, what); G[i] = foot
    if out: print(key, season or '', '; '.join('%s %.0f -> %.0f' % (w, a, b) for a, b, w in out.values()))
    if write and out:
        with open(js, 'w', encoding='utf-8') as fh: json.dump(J, fh)
    return out


def look(key, season=None):
    """feet away from the middle of the traced footprint in the piece's own columns, to judge by eye"""
    import room_maps as RM, scene_maps as SM, trail_map as TM
    js, g, J = read(key, season); D = SM.S.get(key, {}); H, W = g.shape; k = W / ME.AREAS[key]['game']['w']
    if key == 'trail': F = TM.FOOT
    elif D.get('room'): F = RM.R[key]['foot']
    elif D.get('wired'): F = list(SM.footprints(D, season).values())
    else: F = list(D.get('foot', [])) + [[l, f, r, (l[0] + r[0] - f[0], l[1] + r[1] - f[1])] for l, f, r in D.get('stones', [])]
    F = [RM.shapes(H, W, [f], 0) for f in F]
    for i, foot in J['groups'].items():
        c = np.nonzero((g == int(i)).any(0))[0]; best = None
        if not len(c): continue
        for f in F:
            q = f[:, c]; n = np.nonzero(q.any(0))[0]
            if len(n) < .3 * min(len(c), max(1, f.any(0).sum())): continue
            mid = float(((np.argmax(q[:, n], 0) + H - 1 - np.argmax(q[::-1, n], 0)) / 2).mean())
            if best is None or abs(mid - foot) < abs(best - foot): best = mid
        if best is not None and abs(best - foot) > 3 * k: print('  %s %s piece %s at x %d-%d: foot %.0f, footprint middle %.0f' % (key, season or '', i, c.min(), c.max(), foot, best))


if __name__ == '__main__':
    for key in [a for a in sys.argv[1:] if a in ME.AREAS]:
        for s in ME.AREAS[key]['seasons'] or [None]: look(key, s) if '--look' in sys.argv and key not in OWN else settle(key, s, '--write' in sys.argv)
