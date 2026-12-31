"""Puts "Sunshine Song" on the desktop: a shortcut to tools/play.pyw, with the game's own icon.  python tools/make_shortcut.py"""
import os, struct, subprocess, sys, cv2
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ICO = os.path.join(HERE, 'assets', 'icons', 'sunshine-song.ico')
im = cv2.imread(os.path.join(HERE, 'assets', 'icons', 'icon-512.png'), -1); P = [cv2.imencode('.png', cv2.resize(im, (s, s), interpolation=cv2.INTER_AREA))[1].tobytes() for s in (16, 24, 32, 48, 64, 128, 256)]
o = 6 + 16 * len(P); h = struct.pack('<HHH', 0, 1, len(P))
for s, p in zip((16, 24, 32, 48, 64, 128, 0), P): h += struct.pack('<BBBBHHII', s, s, 0, 0, 1, 32, len(p), o); o += len(p)
open(ICO, 'wb').write(h + b''.join(P)); exe = os.path.join(os.path.dirname(sys.executable), 'pythonw.exe'); q = lambda s: s.replace("'", "''")
subprocess.run(['powershell', '-NoProfile', '-Command', "$d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut(\"$d\\Sunshine Song.lnk\"); $s.TargetPath='%s'; $s.Arguments='\"%s\"'; $s.WorkingDirectory='%s'; $s.IconLocation='%s'; $s.Save(); \"$d\\Sunshine Song.lnk\"" % (q(exe), q(os.path.join(HERE, 'tools', 'play.pyw')), q(HERE), q(ICO))], check=True)
