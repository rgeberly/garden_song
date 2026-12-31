"""The Chumgrinder's crank, lifted out of the shop's painting so it can be turned (js/147-chumgrinder.js).

python tools/build_grinder.py [--check FILE] [--paint]
  reads the art folder's parts/chumgrinder with its crank.png (the painting as it was, 1024 square), cuts out the crank's three pieces (its boss on the axle, the arm,
  the grip) and writes assets/sprites/grinder.webp and js/data/grinder.js (GRINDER: where each sits in the painting, px of it).
  --paint: also paints it out of the art folder's maps/fishshop/fishshop.png (then room_cuts.py's 'counter' without it, scene_maps.py, build_place.py)."""
import sys, json, cv2, numpy as np
ART = 'C:/kaitlyns-garden-song-art/'
SRC = ART + 'parts/chumgrinder with its crank.png'
V = lambda L: [(355 + x / 6, 300 + y / 6) for x, y in L]                  # (traced on a view six times the size)
PARTS = {'arm': V([(320, 340), (355, 340), (346, 400), (341, 450), (337, 520), (335, 562), (302, 552), (303, 500), (308, 440), (316, 380)]),
         'grip': V([(302, 530), (336, 530), (337, 562), (330, 584), (318, 593), (304, 589), (290, 584), (255, 595), (215, 600), (180, 598), (147, 587), (137, 566), (147, 547), (170, 534), (210, 533), (250, 542), (290, 549), (300, 542)]),
         'boss': V([(312, 315), (317, 297), (335, 288), (356, 291), (368, 306), (369, 330), (362, 346), (350, 353), (335, 353), (319, 341)])}
AXLE, ELBOW = V([(340, 320)])[0], V([(318, 564)])[0]                      # (what it turns about, and where the grip is fixed)
def cover(poly, shape, S=8):
    m = np.zeros((shape[0] * S, shape[1] * S), 'uint8'); cv2.fillPoly(m, [np.round(np.array(poly) * S).astype(int)], 255); return cv2.resize(m, (shape[1], shape[0]), interpolation=cv2.INTER_AREA)
def main():
    p = cv2.imread(SRC)[:, :, :3]; sheet = np.zeros((40, 64, 4), 'uint8'); info = {'w': p.shape[0], 'axle': [round(q, 1) for q in AXLE], 'elbow': [round(q, 1) for q in ELBOW]}; x = 0; every = np.zeros(p.shape[:2], 'uint8')
    for n, poly in PARTS.items():
        a = cover(poly, p.shape[:2]); every = cv2.max(every, a); X, Y, w, h = cv2.boundingRect((a > 0).astype('uint8')); sheet[:h, x:x + w, :3] = p[Y:Y + h, X:X + w]; sheet[:h, x:x + w, 3] = a[Y:Y + h, X:X + w]; info[n] = [x, 0, w, h, X, Y]; x += w + 2
    cv2.imwrite('assets/sprites/grinder.webp', sheet[:, :x], [cv2.IMWRITE_WEBP_QUALITY, 101])
    open('js/data/grinder.js', 'w', encoding='utf8').write('/* made by tools/build_grinder.py: the crank\'s pieces in grinder.webp (x, y, w, h, and where each was in the painting) */\nconst GRINDER=' + json.dumps(info) + ';\n')
    hole = cv2.dilate((every > 0).astype('uint8'), np.ones((3, 3), 'uint8')); hole[:, int(417.0):] = 0; out = cv2.inpaint(p, hole, 5, cv2.INPAINT_TELEA)
    # (what was behind it: the floor's gap between two boards, the wall's foot, and the axle's own rounded end)
    def line(L, c, wd):
        m = np.zeros((p.shape[0] * 8, p.shape[1] * 8), 'uint8'); cv2.polylines(m, [np.round(np.array(L) * 8).astype(int)], False, 255, int(wd * 8), cv2.LINE_AA); a = (cv2.resize(m, (p.shape[1], p.shape[0]), interpolation=cv2.INTER_AREA) / 255.)[:, :, None]; return (out * (1 - a) + np.array(c) * a).astype('uint8')
    out = line([(399.2, 401), (403, 384), (406.5, 366)], (38, 52, 66), 0.7); out = line([(402, 353.2), (413, 353.6)], (34, 46, 58), 0.7); out = line([(402, 363.8), (414.5, 364.4)], (22, 28, 36), 1.1)
    out = line([(419.6, 346.4), (417.3, 348.8), (416.5, 353), (417.3, 357.6), (418.8, 360.4)], (16, 20, 28), 1.3)
    if '--paint' in sys.argv: cv2.imwrite(ART + 'maps/fishshop/fishshop.png', out)
    if '--check' in sys.argv:
        z = lambda i: cv2.resize(i[340:410, 365:435], None, fx=9, fy=9, interpolation=cv2.INTER_CUBIC); cv2.imwrite(sys.argv[sys.argv.index('--check') + 1], np.hstack([z(p), z(out)])); print(info)
if __name__ == '__main__': main()
