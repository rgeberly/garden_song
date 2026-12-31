"""The paintings of how Kaitlyn meets each friend (js/126-meetings.js) and the other story scenes told over one (js/128-story-scenes.js), from the art folder's
cutscenes/meeting <friend>/ and cutscenes/story scenes/ into assets/scenes/meet_<name>.jpg. Out of doors there's one a season (<name>_summer, _fall, _winter: the
painting's own file name with the season after it), and her freckles are laid on (FACES in tools/freckles.py: a new painting of her needs a line there).
They're 1024 px; made bigger with Real-ESRGAN first (as tools/build_way.py does), the big ones kept beside them in big/.

python tools/build_meet.py [names] [--again]      (--again: made bigger afresh)
"""
import cv2, os, shutil, subprocess, sys, time          # (small tiles, one thread and a rest between, since Dec 28: the computer went down while this ran full tilt beside the game)
import freckles
from build_way import EXE, SIZE
C = 'C:/kaitlyns-garden-song-art/cutscenes/'
ALL = {'ivy_hurt': 'ivy/shot 1 (first try)', 'ivy_table': 'ivy/shot 2 (gold ring)', 'ivy_hiss': 'ivy/shot 3 (slimmer, whole tongue)', 'ivy_better': 'ivy/shot 3b (one body)', 'ivy_free': 'ivy/shot 4 (yellow belly)', 'ivy_back': 'ivy/shot 4b (she came back)', 'ivy_steps': 'ivy/shot 5 (D, small Ivy)',
       'tiny_egg': 'tiny one/1 the egg (green)', 'tiny_egg_fall': 'tiny one/1 the egg (fall)', 'tiny_egg_winter': 'tiny one/1 the egg (winter)', 'tiny_nest': 'tiny one/2 the nest', 'tiny_hello': 'tiny one/3 hello', 'tiny_grown': 'tiny one/4 all grown up', 'tiny_talks': 'tiny one/5 whatcha doin',
       'titu_hello': 'tituba/1 hello kitty', 'titu_hmph': 'tituba/2 hmph', 'titu_fish': 'tituba/3 the catfish', 'titu_walk': 'tituba/4 walking home', 'titu_cat': 'tituba/5 just a cat',
       'tex_ice': 'tex/1 on the ice', 'tex_hup': 'tex/2 hup', 'tex_cold': "tex/2b you're freezing", 'tex_fire': 'tex/3 by the fire', 'tex_obliged': 'tex/4 much obliged'}
ALL = {k: 'meeting ' + v for k, v in ALL.items()}
for k, f, ss in [('ivy_hurt', 'ivy/shot 1', 'summer fall winter'), ('ivy_free', 'ivy/shot 4', 'summer fall winter'), ('ivy_back', 'ivy/shot 4b', 'summer fall winter'), ('ivy_steps', 'ivy/shot 5', 'summer fall winter')] + [(k, ALL[k][8:], 'fall winter') for k in ALL if k.startswith('titu_')]:
    for s in ss.split(): ALL[k + '_' + s] = 'meeting %s (%s)' % (f, s)
ALL.update({'st_capt': 'story scenes/the captain at dawn', 'st_doll': 'story scenes/mending the doll', 'st_drac': 'story scenes/the long table', 'st_fire': 'story scenes/by the fire', 'st_greg': 'story scenes/the excalipaw', 'st_gregflor': 'story scenes/the excalipaw (florida man too)', 'st_light': 'story scenes/into the light'})
ALL.update({'neck_thief': 'the stolen necklace/1 our shiny', 'neck_wakes': 'the stolen necklace/2 she wakes', 'neck_back': 'the stolen necklace/3 given back'})      # (js/131-stolen-necklace.js)
# a painting with a wide one of its own, for a wide screen (js/126-meetings.js: MEET_WIDE): as high as the square one, which is a piece of it
ALL['st_drac_wide'] = ALL['st_drac'] + ' (wide)'
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a in ALL] or ALL:
        f = C + ALL[n] + '.png'; d, b = os.path.split(f); os.makedirs(d + '/big', exist_ok=True); g = d + '/big/' + b
        if '--again' in sys.argv or not os.path.exists(g):
            t = os.path.join(os.environ.get('TEMP', '.'), 'kgs_meet.png'); shutil.copy(f, t); subprocess.run([EXE, '-i', t, '-o', t + '.big.png', '-n', 'realesrgan-x4plus', '-t', '128', '-j', '1:1:1'], check=True, capture_output=True); time.sleep(4); i = cv2.imread(t + '.big.png'); cv2.imwrite(g, cv2.resize(i, (round(2048 * i.shape[1] / i.shape[0]), 2048), interpolation=cv2.INTER_AREA)); os.remove(t); os.remove(t + '.big.png')
        im = cv2.imread(g); im = cv2.resize(im, (round(SIZE * im.shape[1] / im.shape[0]), SIZE), interpolation=cv2.INTER_AREA); P = freckles.face(n)
        if P: im = freckles.paint(im, [(x * SIZE, y * SIZE) for x, y in P], how=freckles.HOW.get(n, 1))
        cv2.imwrite('assets/scenes/meet_%s.jpg' % n, im, [1, 87]); print(n, os.path.getsize('assets/scenes/meet_%s.jpg' % n) // 1024, 'KB', flush=True)
