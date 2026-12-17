"""The menus' paintings: the art folder's menus/ -> assets/menus/*.webp.

  menus/skill tree.png          -> assets/menus/skill_tree.webp          (a friend's Skill Tree page)
  menus/heartwood.png           -> assets/menus/heartwood.webp           (the Heartwood page, wide screens)
  menus/heartwood portrait.png  -> assets/menus/heartwood_portrait.webp  (the Heartwood page, tall ones)

Each is scaled down to at most SIZE[key] px on its longer side (the most a page ever shows it at, at 3 screen
px a page px), and a tiny copy beside it (`<key>_blur.webp`, BLUR px) is what fills the page round it when the
page is wider than the painting (`treeArt` in js/44-trees.js). Where the nodes sit on each tree is in
js/44-trees.js (`TREE_ART`), in fractions of the painting, so a new painting needs those traced again.
"""
import os, sys, cv2

ART = r'C:\kaitlyns-garden-song-art\menus'
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'menus')
PICS = {'skill_tree': ('skill tree.png', 1536), 'heartwood': ('heartwood.png', 2048), 'heartwood_portrait': ('heartwood portrait.png', 1536)}
BLUR = 96
QUALITY = 88


def main(keys):
    os.makedirs(OUT, exist_ok=True)
    for key, (name, size) in PICS.items():
        if keys and key not in keys:
            continue
        im = cv2.imread(os.path.join(ART, name), cv2.IMREAD_COLOR)
        if im is None:
            print('missing', name); continue
        h, w = im.shape[:2]
        s = min(1.0, size / max(h, w))
        big = cv2.resize(im, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(OUT, key + '.webp'), big, [cv2.IMWRITE_WEBP_QUALITY, QUALITY])
        b = BLUR / max(h, w)
        small = cv2.resize(im, (round(w * b), round(h * b)), interpolation=cv2.INTER_AREA)
        small = cv2.GaussianBlur(small, (0, 0), 1.2)
        cv2.imwrite(os.path.join(OUT, key + '_blur.webp'), small, [cv2.IMWRITE_WEBP_QUALITY, 90])
        print(key, big.shape[1], 'x', big.shape[0], os.path.getsize(os.path.join(OUT, key + '.webp')) // 1024, 'KB')


if __name__ == '__main__':
    main(sys.argv[1:])
