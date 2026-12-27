"""The paintings of the evenings at Bayside Park (js/112-park-evenings.js on), from the art folder's "scenes story/evening with <name>.png" into
assets/scenes/evening_<name>.jpg. Cap'n's and Doc's are build_park_lantern.py's (Cap'n's is the user's own), Bella's was made with them.

python tools/build_evenings.py [names]
"""
import cv2, sys
S = 'C:/kaitlyns-garden-song-art/scenes story/'
ALL = 'ginger gerald phil lil scooter ruby chason colette dracula panama'.split()
if __name__ == '__main__':
    for n in sys.argv[1:] or ALL:
        i = cv2.imread(S + 'evening with %s.png' % n); cv2.imwrite('assets/scenes/evening_%s.jpg' % n, cv2.resize(i, (1600, 1600), interpolation=cv2.INTER_AREA), [1, 88]); print(n, i.shape)
