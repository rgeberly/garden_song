"""The glass in the rooms' front walls (Dec 20, 2026, the user's): whoever stands behind a pane shows through it, with the glass still
over them. PANES: each front layer's panes, in its own px, for the ones someone can get behind (the doors, and the windows beside them);
the game's copy of it is made part see-through there (`see`; build_art.py and map_edit.py call it as they write it). The art folder's
front layers stay solid: a new front wall needs its panes traced here."""
import cv2, numpy as np
SOLID = 0.42            # how much of the glass itself is left over them
box = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
PANES = {
    'cafe': [[(498, 846), (522, 846), (528, 851), (529, 858), (529, 874), (526, 878), (494, 878), (491, 874), (491, 858), (492, 851)],
             [(220, 852), (371, 852), (378, 909), (226, 909)], [(650, 852), (802, 852), (795, 909), (645, 909)]],
    'music': [box(x0, y0, x1, y1) for x0, x1 in ((467, 491), (498, 525), (532, 555)) for y0, y1 in ((812, 835), (842, 862), (869, 890))],
    'boutique': [box(454, 767, 566, 786), box(471, 817, 549, 901), [(116, 901), (264, 899), (266, 928), (240, 930), (210, 932), (180, 930), (150, 930), (122, 935)],
                 [(760, 899), (908, 901), (905, 935), (880, 930), (850, 932), (820, 928), (790, 932), (762, 930)]],
    'house': [box(266, 986, 281, 1003), box(287, 986, 303, 1003), box(268, 1009, 283, 1026), box(289, 1009, 306, 1026),
              box(560, 986, 576, 1003), box(581, 987, 597, 1003), box(559, 1009, 574, 1026), box(581, 1009, 595, 1026)],
}


def see(key, im):
    """a front layer with its panes part see-through"""
    if key not in PANES: return im
    m = np.zeros(im.shape[:2], np.uint8)
    for p in PANES[key]: cv2.fillPoly(m, [np.array(p, np.int32)], 255, cv2.LINE_AA)
    im = im.copy(); im[..., 3] = np.round(im[..., 3] * (1 - (1 - SOLID) * (m / 255.0))).astype(np.uint8); return im
