"""The rooms' new doors and front walls (the user's paintings, Dec 20, 2026): python tools/room_fronts.py [--check DIR] [--write] [rooms]

Each new painting is the room as it was but for its near wall and door. So the painting in maps/<room>/ keeps all it had and
takes just that from the new one (new paintings/<room>.png), and its front layer (what she walks behind) gets the new wall
from its top edge down and the new door frame, along its painted outline (DOOR: traced round it, the cut found by
livewire.py), in place of the old arch; whatever else was in the front layer stays. The walls, the way out and the props
aren't touched. The house's lit painting gets the same wall, so its fires (build_art.py's FIRE_LAYER: where the two differ)
are still only its fires. The old files go to backup/ as "(before the new fronts, Dec 20)"; then build_art.py --maps."""
import os, shutil, sys
import cv2, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import livewire as LW
ART = 'C:/kaitlyns-garden-song-art/'
# the door frame above the wall's top edge; `wall`: about where that edge is; `was`: the old arch (box)
SHOP = (411, 745, 612, 830)
DOOR = {
    'cafe': dict(wall=805, was=SHOP, frame=[(429, 788), (594, 788), (597, 806), (596, 820), (594, 836, 1), (430, 836, 1), (427, 820), (426, 806)]),
    'music': dict(wall=822, was=SHOP, frame=[(417, 760), (606, 760), (610, 780), (607, 796), (604, 799), (603, 836, 1), (419, 836, 1), (418, 799), (415, 796), (413, 779)]),
    'fishshop': dict(wall=823, was=SHOP, frame=[(424, 778), (586, 777), (588, 795), (587, 811), (582, 814), (581, 836, 1), (427, 836, 1), (425, 813), (422, 811), (420, 796)]),
    'bar': dict(wall=823, was=SHOP, frame=[(421, 826), (424, 808), (430, 795), (441, 782), (462, 769), (490, 760), (512, 757), (532, 760), (560, 769), (583, 786), (595, 804), (602, 826), (602, 838, 1), (421, 838, 1)]),
    'clinic': dict(wall=824, was=SHOP, frame=[(435, 789), (590, 789), (594, 807), (593, 824), (593, 838, 1), (430, 838, 1), (430, 824), (429, 807)]),
    'boutique': dict(wall=824, was=SHOP, frame=[(428, 724), (595, 724), (599, 742), (595, 822), (595, 838, 1), (428, 838, 1), (428, 822), (424, 742)]),
    'house': dict(wall=928, was=(306, 845, 552, 935), frame=[(326, 858), (539, 858), (543, 877), (541, 899), (537, 902), (535, 942, 1), (330, 942, 1), (328, 902), (323, 900), (321, 877)]),
}
PIC = {'house': 'house interior'}


def build(k):
    D = DOOR[k]; n = PIC.get(k, k); d = f'{ART}maps/{k}/'
    new = cv2.imread(next(p for p in (f'{ART}new paintings/{n}.png', f'{ART}new paintings/used/{n}.png') if os.path.exists(p)))[..., :3]; old = cv2.imread(f'{d}{n}.png')[..., :3]; H, W = new.shape[:2]
    front = cv2.imread(f'{d}{k}_front.png', cv2.IMREAD_UNCHANGED); assert old.shape == new.shape and front.shape[:2] == (H, W)
    V = LW.grey(new); x0, y0, x1, y1 = D['was']
    # the wall's top edge: where the floor turns to its dark line, clear of the door
    xs = np.r_[130:x0 - 10, x1 + 10:W - 130]; yw = max(range(D['wall'] - 6, D['wall'] + 7), key=lambda y: np.median(V[y - 2, xs] - V[y, xs]))
    # (no lower than the front layer had it, so it's one line all the way across)
    frame = LW.wire(new, [D['frame']], reach=5, dark=38, grow=2).full((H, W)); frame[yw + 6:] = False
    was = front[..., 3] > 128; yw = min(yw, int(np.nonzero(was.all(1))[0][0])); m = was.copy(); m[y0:y1, x0:x1] = False
    mine = frame.copy(); mine[yw:] = True; m |= mine
    swap = cv2.dilate((mine | was & (np.arange(H)[:, None] >= y0)).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    pic = np.where(swap[..., None], new, old)
    out = front.copy(); out[mine, :3] = pic[mine]; out[..., 3] = np.where(m, 255, 0); out[~m] = 0
    res = {f'{d}{n}.png': pic, f'{d}{k}_front.png': out}
    if k == 'house':
        lit = cv2.imread(f'{d}{n} (fires).png')[..., :3]; assert lit.shape == pic.shape
        res[f'{d}{n} (fires).png'] = np.where(swap[..., None], new, lit)
    return res, m, yw


if __name__ == '__main__':
    a = sys.argv[1:]; chk = a[a.index('--check') + 1] if '--check' in a else None
    for k in [x for x in a if x in DOOR] or list(DOOR):
        res, m, yw = build(k); print(k, 'wall', yw)
        if chk:
            pic = next(iter(res.values())); o = pic.copy(); H, W = m.shape
            o[m] = (o[m] * .55 + np.array([255, 0, 255]) * .45).astype(np.uint8)
            x0, y0, x1, y1 = DOOR[k]['was']; s = np.s_[y0 - 40:y1 + 20, x0 - 40:x1 + 40]
            cv2.imwrite(f'{chk}/{k}_front.png', cv2.resize(np.hstack([pic[s], o[s]]), None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC))
        if '--write' in a:
            for p, im in res.items():
                b = os.path.splitext(os.path.basename(p)); keep = f'{ART}backup/{b[0]} (before the new fronts, Dec 20){b[1]}'
                if not os.path.exists(keep): shutil.copy2(p, keep)
                cv2.imwrite(p, im); print('  ', os.path.basename(p))
