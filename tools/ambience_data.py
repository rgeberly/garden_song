"""What the ambience editor (tools/ambience-editor.html) saves, checked and written as the game reads it:
js/data/ambience.js (AMBIENCE, mixed by js/46-ambience.js) and js/data/ambience_sounds.js (AMB_SOUNDS, AMB_MUSIC: the
recordings tools/build_ambience.py made, listed with where each came from in tools/ambience_sounds.json)."""
import os, re, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART = os.path.join(os.path.dirname(ROOT), 'kaitlyns-garden-song-art')
PLACES_JS = os.path.join(ROOT, 'js', 'data', 'ambience.js'); SOUNDS_JS = os.path.join(ROOT, 'js', 'data', 'ambience_sounds.js'); LIST = os.path.join(ROOT, 'tools', 'ambience_sounds.json')
SEASONS = ['spring', 'summer', 'fall', 'winter']; WEATHER = ['sunny', 'cloudy', 'rain', 'storm', 'snow', 'fog']
KEY = re.compile(r'^[a-z0-9_]{1,60}$')


def num(v, lo, hi, nd=4):
    v = float(v)
    if v != v: raise ValueError('that is not a number')
    v = round(min(hi, max(lo, v)), nd); return int(v) if v == int(v) else v


def layer(L):
    if not isinstance(L, dict) or not KEY.match(str(L.get('sound', ''))): raise ValueError('a sound without a name')
    o = {'sound': L['sound'], 'vol': num(L.get('vol', 0), 0, 4), 'pan': num(L.get('pan', 0), -1, 1, 3), 'when': L.get('when') if L.get('when') in ('day', 'night', 'always', 'hours') else 'always'}
    if o['when'] == 'hours': o.update({'from': num(L.get('from', 6), 6, 26, 2), 'to': num(L.get('to', 26), 6, 26, 2), 'fade': num(L.get('fade', 0.5), 0, 6, 2)})
    if isinstance(L.get('seasons'), list):
        s = [x for x in SEASONS if x in L['seasons']]
        if len(s) < 4: o['seasons'] = s
    if isinstance(L.get('weather'), dict):
        w = {k: num(L['weather'][k], 0, 4, 2) for k in WEATHER if k in L['weather'] and num(L['weather'][k], 0, 4, 2) != 1}
        if w: o['weather'] = w
    if L.get('muffle'): o['muffle'] = num(L['muffle'], 0, 1, 2)
    S = L.get('spot')
    if isinstance(S, dict) and S.get('pts'):
        near = num(S.get('near', 30), 0, 3000, 1); o['spot'] = {'pts': [[num(x, -500, 5000, 1), num(y, -500, 5000, 1)] for x, y in S['pts'][:60]], 'near': near, 'far': max(near + 1, num(S.get('far', 200), 1, 5000, 1)), 'pan': num(S.get('pan', 0.8), 0, 1, 2)}
    if isinstance(L.get('every'), list) and len(L['every']) == 2:
        a, z = num(L['every'][0], 0.5, 600, 1), num(L['every'][1], 0.5, 600, 1); o['every'] = [min(a, z), max(a, z)]
    if L.get('wander'): o['wander'] = num(L['wander'], 0, 1, 2)
    if L.get('off'): o['off'] = 1
    return o


def save_places(P):
    if not isinstance(P, dict) or not 5 <= len(P) <= 80: raise ValueError('that is not the list of places')
    d = lambda v: json.dumps(v, separators=(',', ':')); out = []
    for k, p in P.items():
        if not KEY.match(k): raise ValueError('bad place "%s"' % k)
        M = {s: (p.get('music') or {}).get(s) for s in SEASONS}
        for s, v in M.items():
            if v is not None and not KEY.match(str(v)): raise ValueError('bad music for %s' % k)
        L = [layer(x) for x in p.get('layers', [])[:40]]
        out.append(' %s:{"music":%s,"mvol":%s,"mnight":%s,"layers":[%s]}' % (d(k), d(M), d(num(p.get('mvol', 1), 0, 3, 3)), d(bool(p.get('mnight'))), ''.join(('\n  ' if i == 0 else ',\n  ') + d(x) for i, x in enumerate(L))))
    write(PLACES_JS, '/* what each place sounds like, hour by hour: made by the ambience editor (tools/ambience-editor.html); how it reads: js/46-ambience.js */\nconst AMBIENCE={"v":1,"places":{\n' + ',\n'.join(out) + '\n}};\n')


def write(path, text):
    t = path + '.tmp'
    with open(t, 'w', encoding='utf-8', newline='\n') as f: f.write(text)
    os.replace(t, path)


def load_list(): return json.load(open(LIST, encoding='utf-8')) if os.path.exists(LIST) else {}


def game_lists(D):
    S = {k: {x: v[x] for x in ('name', 'dur', 'loop', 'v') if x in v} for k, v in D.items() if v['kind'] != 'music'}
    M = {k: {'name': v['name'], 'file': v['file'], 'dur': v['dur']} for k, v in D.items() if v['kind'] == 'music'}
    return S, M


def save_list(D):
    write(LIST, json.dumps(D, indent=1, ensure_ascii=False) + '\n'); S, M = game_lists(D); d = lambda v: json.dumps(v, separators=(',', ':'), ensure_ascii=False)
    write(SOUNDS_JS, "/* the ambience's own recordings and any music added in the ambience editor: made by tools/build_ambience.py */\nconst AMB_SOUNDS=%s;\nconst AMB_MUSIC=%s;\n" % (d(S), d(M)))


def key_for(name): return re.sub(r'_+', '_', re.sub(r'[^a-z0-9]+', '_', name.strip().lower())).strip('_')[:50]
