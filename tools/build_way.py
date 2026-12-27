"""The stills of the way to Sweetbay (js/111-way-to-sweetbay.js), from the art folder's cutscenes/the way to sweetbay/ into assets/scenes/way_<n>.jpg.
The paintings are 1024 px; they're made bigger with Real-ESRGAN first (tools/upscale.py's), the big ones kept beside them in big/.

python tools/build_way.py [names] [--again]      (--again: made bigger afresh)
"""
import cv2, os, shutil, subprocess, sys
W = 'C:/kaitlyns-garden-song-art/cutscenes/the way to sweetbay/'; EXE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'realesrgan', 'realesrgan-ncnn-vulkan.exe'); SIZE = 1440
ALL = {'coast': '1 the coast', 'window': '2 by the window', 'lap': '3 her lap', 'flute': '4 all fingers, no flute', 'conductor': '4b with the conductor', 'boat': '5 the mail boat', 'mailman': '5a the mailman', 'packet': '5b the packet', 'dock': '6 the dock'}
if __name__ == '__main__':
    os.makedirs(W + 'big', exist_ok=True)
    for n in [a for a in sys.argv[1:] if a in ALL] or ALL:
        f = W + ALL[n] + '.png'; g = W + 'big/' + ALL[n] + '.png'
        if '--again' in sys.argv or not os.path.exists(g):
            t = os.path.join(os.environ.get('TEMP', '.'), 'kgs_way.png'); shutil.copy(f, t); subprocess.run([EXE, '-i', t, '-o', t + '.big.png', '-n', 'realesrgan-x4plus'], check=True, capture_output=True); i = cv2.imread(t + '.big.png'); cv2.imwrite(g, cv2.resize(i, (2048, 2048), interpolation=cv2.INTER_AREA)); os.remove(t); os.remove(t + '.big.png')
        cv2.imwrite('assets/scenes/way_%s.jpg' % n, cv2.resize(cv2.imread(g), (SIZE, SIZE), interpolation=cv2.INTER_AREA), [1, 87]); print(n, os.path.getsize('assets/scenes/way_%s.jpg' % n) // 1024, 'KB')
