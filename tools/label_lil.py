"""The words on Lil's labels in her evening's painting (Dec 27, 2026; the user: lettered by hand, not by the picture maker, each wording theirs to
approve). The painting comes with blank labels (the art folder's "scenes story/evening with lil (blank labels).png"); this prints the words on them,
each lying as its label does. The bench's and the pelican's are what Kaitlyn calls them in the scene (js/114-phil-lil.js, `tags`): the painting has the
first of each, and the others are small patches laid over it by the game (assets/scenes/evening_lil_labels.png, LIL_LABELS in js/data/lillabels.js).

python tools/label_lil.py [--check FILE]      (then python tools/build_evenings.py lil)
The words' own pictures (Bahnschrift, as a label maker's) are in tools/labels/.
"""
import cv2, json, sys
import numpy as np
S = 'C:/kaitlyns-garden-song-art/scenes story/'
# each label: its corners in the painting (2048 px), from the top left round, and how far in the words go from its left side (a thumb over one's)
AT = {'post': [(75, 613), (166, 605), (169, 664), (80, 673)], 'lamp': [(102, 1124), (187, 1114), (189, 1174), (106, 1186)], 'bench': [(294, 1307), (358, 1281), (361, 1339), (299, 1370)],
      'kait': [(1222, 575), (1279, 581), (1263, 626), (1207, 620)], 'pel': [(1802, 1041), (1883, 1042), (1885, 1093), (1800, 1091)], 'pile': [(1810, 1330), (1918, 1338), (1916, 1401), (1808, 1392)],
      'bella': [(945, 1510), (1012, 1479), (1035, 1516), (968, 1551)]}
SAY = {'post': [['POST']], 'lamp': [['HOT']], 'kait': [['KEEPER']], 'pile': [['PELICAN', 'GOES HERE']], 'bella': [['SECURITY']],
       'bench': [['ONE', 'NAIL'], ['RESERVED'], ['FREE']], 'pel': [['NOT FOR', 'SALE'], ['GENTLY', 'USED'], ['MANAGER']]}
INK = np.float32([22, 28, 44])


def word(w):
    i = 255 - cv2.imread('tools/labels/%s.png' % w, 0); y, x = np.nonzero(i > 40); return i[y.min():y.max() + 1, x.min():x.max() + 1]


def plate(lines, W, H, left):
    """the words as black on nothing, W x H, as big as they go"""
    P = np.zeros((H, W), np.float32); L = [word(w) for w in lines]; n = len(L); mw, mh = W * (0.86 - left), H * (0.44 if n == 1 else 0.64)
    h = min((mh - (n - 1) * H * 0.1) / n, min(mw / q.shape[1] * q.shape[0] for q in L)); y = (H - n * h - (n - 1) * H * 0.1) / 2
    for q in L:
        w = int(q.shape[1] * h / q.shape[0]); a = cv2.resize(q, (w, int(h)), interpolation=cv2.INTER_AREA) / 255.; x = int(W * left + (W * (1 - left) - w) / 2); P[int(y):int(y) + int(h), x:x + w] = a; y += h + H * 0.1
    return P


def ink(im, at, lines, left=0.):
    q = np.float32(at); W = int(np.linalg.norm(q[1] - q[0]) * 8); H = int(np.linalg.norm(q[3] - q[0]) * 8); P = plate(lines, W, H, left)
    x0, y0 = np.floor(q.min(0)).astype(int) - 2; x1, y1 = np.ceil(q.max(0)).astype(int) + 2; k = 4
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [W, 0], [W, H], [0, H]]), np.float32((q - [x0, y0]) * k)); a = cv2.warpPerspective(P, M, ((x1 - x0) * k, (y1 - y0) * k), flags=cv2.INTER_AREA)
    a = cv2.resize(a, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA)[..., None] * 0.92; R = im[y0:y1, x0:x1]; R[:] = R * (1 - a) + INK * a; return x0, y0, x1, y1


def main():
    base = cv2.imread(S + 'evening with lil (blank labels).png').astype(np.float32); im = base.copy()
    for k in AT: ink(im, AT[k], SAY[k][0], 0.16 if k == 'kait' else 0.)
    cv2.imwrite(S + 'evening with lil.png', np.clip(im, 0, 255).astype(np.uint8))
    G = 1600 / 2048; out = {}; strip = []; X = 0
    for k in ('bench', 'pel'):
        x, y = np.floor((np.float32(AT[k]).min(0) - 8) * G).astype(int); w, h = np.ceil((np.float32(AT[k]).max(0) + 8) * G).astype(int) - (x, y)
        for lines in SAY[k][1:]:
            t = base.copy(); ink(t, AT[k], lines); s = cv2.resize(np.clip(t, 0, 255).astype(np.uint8), (1600, 1600), interpolation=cv2.INTER_AREA)[y:y + h, x:x + w]; strip.append(s); out[' '.join(lines)] = [int(v) for v in (X, 0, w, h, x, y)]; X += w
    H = max(s.shape[0] for s in strip); cv2.imwrite('assets/scenes/evening_lil_labels.png', np.hstack([np.vstack([s, np.zeros((H - s.shape[0], s.shape[1], 3), np.uint8)]) for s in strip]))
    open('js/data/lillabels.js', 'w', encoding='utf-8', newline='\n').write('/* made by tools/label_lil.py: the other words for the bench and the pelican in Lil\'s evening: where in the strip, how big, where in the painting (1600 px) */\nconst LIL_LABELS=' + json.dumps(out, separators=(',', ':')) + ';\n')
    if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([cv2.resize(np.clip(im, 0, 255).astype(np.uint8)[y - 60:y + 80, max(0, x - 60):max(0, x - 60) + 200], (600, 420), interpolation=cv2.INTER_CUBIC) for x, y in [AT[k][0] for k in ('post', 'bench', 'kait')]]))


if __name__ == '__main__': main()
