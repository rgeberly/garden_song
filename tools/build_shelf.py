"""The shelf in Kaitlyn's house, close up (Dec 27, 2026, the user's: a painted one by the chest she can really reach): the wall with five shelves on it
(the art folder's menus/shelf/shelves, straight on.png), made into a strip of four that goes round without a seam, so the shelf screen can have as many
as she needs (SHELF, js/97-festivals.js). Each band starts D px above a plank's top edge and is ROW px tall.

The small one on the wall was set into maps/house/house interior.png and its (fires) from "the wall with the shelf (AutoSprite).png" (the paintings with
the pans are in backup/house (before the shelf, Dec 27)/).

python tools/build_shelf.py
"""
import cv2, os
import numpy as np
A = 'C:/kaitlyns-garden-song-art/menus/shelf/'
TOP, D, ROW, BLEND = [88, 480, 890, 1305, 1715], 14, 320, 60

if __name__ == '__main__':
    i = cv2.imread(A + 'shelves, straight on.png').astype(np.float32); i[TOP[4] - D - BLEND:TOP[4] - D] = [r * (1 - (k + 1) / BLEND) + i[TOP[0] - D - BLEND + k] * (k + 1) / BLEND for k, r in enumerate(i[TOP[4] - D - BLEND:TOP[4] - D])]
    B = [cv2.resize(i[a - D:b - D], (1600, ROW), interpolation=cv2.INTER_AREA) for a, b in zip(TOP, TOP[1:])]
    cv2.imwrite('assets/menus/shelf.webp', np.vstack(B).clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86]); print(os.path.getsize('assets/menus/shelf.webp'))
