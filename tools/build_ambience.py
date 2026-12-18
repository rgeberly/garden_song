#!/usr/bin/env python3
"""The ambience's own sounds (Dec 2026), added in the ambience editor or here:

    python tools/build_ambience.py [keys]                      build them again from the art folder
    python tools/build_ambience.py --add FILE NAME loop|once|music [seconds]
    python tools/build_ambience.py --remove KEY                take one out (its recording stays in the art folder)

Each recording is kept in the art folder (sfx/ambience/, music/ for music) and listed in tools/ambience_sounds.json. It's cleaned
and levelled as build_sfx.py does, and becomes assets/audio/ambience/<key>.m4a: a loop has its end crossfaded into its start (only
its first `max` seconds, as it's unpacked into memory while it plays) and is padded at both ends with its own loop going round
(PAD, as AMB_PAD in js/46-ambience.js), so there's no seam; one that plays now and then is trimmed. Music becomes
assets/audio/music_<key>.m4a, about as loud as the other tracks. The game fetches them when they're first needed."""
import os, sys, time, shutil, subprocess
import ambience_data as AD
from ambience_data import ART, ROOT

OUT = os.path.join(ROOT, 'assets', 'audio', 'ambience'); PAD, MAX, XF = 0.1, 60, 1.5


def load(src):
    """any sound file, in stereo at 48 kHz: (2, samples)"""
    import numpy as np, imageio_ffmpeg
    r = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-i', src, '-vn', '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], capture_output=True)
    if r.returncode or len(r.stdout) < 800: raise ValueError('that file could not be read as sound')
    return np.frombuffer(r.stdout[:len(r.stdout) // 8 * 8], np.float32).reshape(-1, 2).T.copy()


def build(key, S):
    import numpy as np, build_sfx as BS
    src = os.path.join(ART, *S['src'].split('/')); y = load(src)
    if not np.abs(y).max() > 1e-4: raise ValueError('"%s" is silent' % S['name'])
    if S['kind'] == 'music':
        S['file'] = 'assets/audio/music_%s.m4a' % key; dst = os.path.join(ROOT, *S['file'].split('/'))
        subprocess.run([BS.FFMPEG, '-y', '-loglevel', 'error', '-i', src, '-vn', '-af', 'loudnorm=I=-13.8:TP=-1:LRA=20', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', dst], check=True)
        S['dur'] = round(y.shape[1] / BS.SR, 2); S['v'] = int(time.time()); return S
    if S['kind'] == 'loop':
        n = y.shape[1] / BS.SR
        if n < 1: raise ValueError('"%s" is too short to loop (%.1f s): add it as one that plays now and then' % (S['name'], n))
        xf = min(XF, n / 4); BS.LOOP_MAX[key] = min(float(S.get('max') or MAX), n - xf); BS.LOOP_XFADE_OF[key] = xf
        y = BS.clean(y, True, key); p = int(PAD * BS.SR); S['loop'] = round(y.shape[1] / BS.SR, 5); S['dur'] = round(S['loop'], 2)
        y = np.concatenate([y[:, -p:], y, y[:, :p]], 1)
    else: y = BS.clean(y, False, key); S.pop('loop', None); S['dur'] = round(y.shape[1] / BS.SR, 2)
    os.makedirs(OUT, exist_ok=True); BS.encode(y, os.path.join(OUT, key + '.m4a')); S['v'] = int(time.time()); return S


def add(path, name, kind, mx=None):
    """a new one (or a new recording for one of the same name): kept in the art folder, built, listed. Its key"""
    name = ' '.join(name.split())[:60]; key = AD.key_for(name)
    if not key: raise ValueError('it needs a name')
    if kind not in ('loop', 'once', 'music'): raise ValueError('it should be a loop, once or music')
    D = AD.load_list(); taken = open(os.path.join(ROOT, 'js', 'data', 'sounds.js'), encoding='utf-8').read() + open(os.path.join(ROOT, 'js', 'assets.js'), encoding='utf-8').read()
    if key not in D and '"%s":' % key in taken: key += '_ambience' if kind != 'music' else '_music'          # (the game has another sound by that name)
    if key in D and (D[key]['kind'] == 'music') != (kind == 'music'): raise ValueError('there is already one called "%s"' % name)
    path = os.path.abspath(path); load(path)                     # (readable, before anything's copied)
    if not path.startswith(os.path.abspath(ART) + os.sep) or kind == 'music' and not os.path.dirname(path).endswith('music'):
        folder = os.path.join(ART, 'music' if kind == 'music' else os.path.join('sfx', 'ambience')); os.makedirs(folder, exist_ok=True)
        dst = os.path.join(folder, key.replace('_', ' ') + os.path.splitext(path)[1].lower())
        if os.path.exists(dst): shutil.move(dst, os.path.join(folder, '%s (before %s)%s' % (key.replace('_', ' '), time.strftime('%b %d %H.%M.%S'), os.path.splitext(dst)[1])))
        shutil.copyfile(path, dst); path = dst
    S = {'name': name, 'kind': kind, 'src': os.path.relpath(path, ART).replace(os.sep, '/')}
    if mx: S['max'] = float(mx)
    D[key] = build(key, S); AD.save_list(D); return key


def add_from(sound, name, kind):
    """one of the game's sound effects, by its key, as an ambience sound of its own (a loop made of it)"""
    import glob, build_sfx as BS
    L = [p for p in sorted(glob.glob(os.path.join(BS.ART, '*.wav')) + glob.glob(os.path.join(BS.ART, '*.mp3'))) if BS.key_of(os.path.splitext(os.path.basename(p))[0]) == sound]
    if not L: raise ValueError('no recording of "%s" in the art folder' % sound)
    return add(max(L, key=os.path.getsize), name, kind)


def remove(key):
    D = AD.load_list(); S = D.pop(key, None)
    if not S: raise ValueError('no ambience sound called "%s"' % key)
    f = os.path.join(ROOT, *S['file'].split('/')) if S['kind'] == 'music' else os.path.join(OUT, key + '.m4a')
    if os.path.exists(f): os.remove(f)
    AD.save_list(D)


def main():
    a = sys.argv[1:]
    if a[:1] == ['--add']: print('added', add(a[1], a[2], a[3], a[4] if len(a) > 4 else None)); return
    if a[:1] == ['--from']: print('added', add_from(a[1], a[2], a[3])); return
    if a[:1] == ['--remove']: remove(a[1]); print('removed', a[1]); return
    D = AD.load_list()
    for k in D:
        if not a or k in a: build(k, D[k]); print(k, D[k]['dur'], 's')
    AD.save_list(D)


if __name__ == '__main__': main()
