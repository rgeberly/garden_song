"""Upscale paintings with Real-ESRGAN on the graphics card (the user's OK, Dec 20).

python tools/upscale.py <pictures...> [--scale 3] [--trim 22] [--model realesrgan-x4plus]

Each picture is made 4x by Real-ESRGAN (tools/realesrgan/, not in git: the
author's realesrgan-ncnn-vulkan-20220424-windows.zip from github.com/xinntao/Real-ESRGAN,
release v0.2.5.0), then shrunk to --scale (3, as the user's own upscales are)
and saved as PNG beside it; the original goes to the art folder's backup/ as
"<name> (before upscale, <date>)". The general model keeps the paintings'
watercolour grain; realesrgan-x4plus-anime is smoother and flatter.

A JPG comes out as a PNG. --trim N takes the pale fade Gemini (Nano Banana)
leaves round a painting off first: N px of the short side's edges, as much in
proportion of the long side's, so the shape and the finished size stay the same.
"""
import cv2, os, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
EXE = os.path.join(HERE, 'realesrgan', 'realesrgan-ncnn-vulkan.exe')
BACKUP = 'C:/kaitlyns-garden-song-art/backup/'

def upscale(path, scale=3, model='realesrgan-x4plus', trim=0):
    name, ext = os.path.splitext(os.path.basename(path))
    src = cv2.imread(path); h, w = src.shape[:2]
    tmp = os.path.join(os.environ.get('TEMP', '.'), 'kgs_up4x.png')
    use = path; W, H = w * scale, h * scale
    if trim:
        k = trim / min(w, h); tx, ty = round(w * k), round(h * k); src = src[ty:h - ty, tx:w - tx]; h, w = src.shape[:2]
        use = os.path.join(os.environ.get('TEMP', '.'), 'kgs_trim.png'); cv2.imwrite(use, src)
    subprocess.run([EXE, '-i', use, '-o', tmp, '-n', model], check=True, capture_output=True)
    big = cv2.imread(tmp); os.remove(tmp)
    assert big.shape[:2] == (h * 4, w * 4), big.shape
    if trim: os.remove(use)
    out = big if (w * 4, h * 4) == (W, H) else cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA)
    keep = BACKUP + f'{name} (before upscale, {time.strftime("%b %d").replace(" 0", " ")}){ext}'
    if os.path.exists(keep): sys.exit(f'already backed up: {keep}')
    shutil.copy2(path, keep)
    dest = os.path.join(os.path.dirname(path), name + '.png')
    part = dest[:-4] + '.part.png'
    cv2.imwrite(part, out, [cv2.IMWRITE_PNG_COMPRESSION, 6])
    if os.path.abspath(path) != os.path.abspath(dest): os.remove(path)
    os.replace(part, dest)
    print(name, (w, h), '->', out.shape[1::-1], flush=True)

if __name__ == '__main__':
    a = sys.argv[1:]; scale, model, trim = 3, 'realesrgan-x4plus', 0
    if '--trim' in a: i = a.index('--trim'); trim = int(a[i + 1]); del a[i:i + 2]
    if '--scale' in a: i = a.index('--scale'); scale = int(a[i + 1]); del a[i:i + 2]
    if '--model' in a: i = a.index('--model'); model = a[i + 1]; del a[i:i + 2]
    for p in a: upscale(p, scale, model, trim)
