#!/usr/bin/env python3
"""Run the game locally:  python3 serve.py   then open http://localhost:8000
Pass --no-browser to skip opening a browser window.
The song editor is at http://localhost:8000/tools/song-editor.html
the prop editor at http://localhost:8000/tools/prop-editor.html
the fashion editor at http://localhost:8000/tools/fashion-editor.html
and the ambience editor at http://localhost:8000/tools/ambience-editor.html"""
import http.server, os, sys, json, re, subprocess, webbrowser, urllib.parse, threading, contextlib
os.chdir(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0,'tools'); import songs_data
PORT=int(os.environ.get('PORT') or 8000)      # (a second one beside the first: PORT=8001 python serve.py)
LOCAL=('127.0.0.1','::1','::ffff:127.0.0.1')
# the fish jump sheets being tried out, in the art folder (tools/fish-jump-test.html)
JUMPS=os.path.abspath(os.path.join('..','kaitlyns-garden-song-art','fishing','jumps'))
# a copy of each saved game, as the browser's own storage can go in a crash (js/04-state.js's diskCopy): the newest as <key>.txt, older ones in
# <key>/ by date and time: one every five minutes of play, and the one before whenever a much shorter one (a new game) takes its place
SAVES=os.path.abspath(os.path.join('..','kaitlyns-garden-song-art','saves' if PORT in (8000,8010) else 'saves %d'%PORT)); SAVE_LOCK=threading.Lock()      # (8010: the desktop player's own server, tools/play.pyw)
def save_copy(k,v,win=None,first=False):
    import time, shutil
    if not re.fullmatch(r'kgs7(_[2-6]|_last|_safe[1-6])?',str(k)) or not isinstance(v,str) or len(v)>5000000 or not re.fullmatch(r'[A-Za-z0-9+/=]+',v): raise ValueError('not a save')
    with SAVE_LOCK:
        os.makedirs(SAVES,exist_ok=True)
        if k!='kgs7_last':
            w=os.path.join(SAVES,k+'.win'); was=open(w).read() if os.path.exists(w) else ''      # (the window this game's being played in, whichever server that's on)
            if not first and was and was!=str(win): return False
            if was!=str(win): open(w,'w').write(str(win)[:40])
        f=os.path.join(SAVES,k+'.txt'); d=os.path.join(SAVES,k)
        if k!='kgs7_last' and '_safe' not in k and os.path.exists(f):          # (_safe: the hidden copy kept while Autosave is off, js/143-saving.js)
            os.makedirs(d,exist_ok=True); L=sorted(os.listdir(d)); last=os.path.getmtime(os.path.join(d,L[-1])) if L else 0; t=os.path.getmtime(f)
            if t-last>300 or len(v)<os.path.getsize(f)*.8:
                shutil.copy2(f,os.path.join(d,time.strftime('%Y-%m-%d %H.%M.%S',time.localtime(t))+'.txt'))
                for q in L[:-150]: os.remove(os.path.join(d,q))
        with open(f+'.new','w') as h: h.write(v); h.flush(); os.fsync(h.fileno())
        for i in range(20):          # (Windows won't put it in place while something, a virus check or a backup, has the old one open for a moment)
            try: os.replace(f+'.new',f); break
            except PermissionError:
                if i==19: raise
                time.sleep(.05)
        return True
# the prop editor (tools/prop-editor.html): every place's painting, walls, front layer and props
# in the art folder (tools/map_edit.py knows where)
def map_edit():
    import map_edit as ME; return ME
# the fashion editor's pictures come as data:image/png;base64,...
def png_of(d):
    import base64
    b=base64.b64decode(str(d or '').split(',',1)[-1])
    if not b.startswith(b'\x89PNG') or len(b)>40000000: raise ValueError('that is not a PNG')
    return b
# how far its save or fill has got, for its progress bar (/api/fashion-progress); one at a time
PROGRESS={'job':None,'i':0,'n':0}; BUSY=threading.Lock()
@contextlib.contextmanager
def working(job,n):
    if not BUSY.acquire(blocking=False): raise ValueError('still busy with the last save or fill: try again in a moment')
    PROGRESS.update(job=job,i=0,n=n)
    try: yield lambda i,n: PROGRESS.update(i=i,n=n)
    finally: PROGRESS.update(job=None); BUSY.release()
class H(http.server.SimpleHTTPRequestHandler):
    timeout=15   # a connection that goes quiet can't hold a thread forever
    def end_headers(self):
        self.send_header('Cache-Control','no-store'); super().end_headers()
    # Only log failed requests; a log line per file can fill a tool's output pipe and stall the server
    def log_request(self,code='-',size='-'):
        if isinstance(code,int) and code>=400: super().log_request(code,size)
    # Byte ranges, like GitHub Pages: audio can only start partway (the title theme at
    # 0:16) when the server will send part of the file
    def send_head(self):
        rng=self.headers.get('Range'); path=self.translate_path(self.path)
        if not rng or not rng.startswith('bytes=') or not os.path.isfile(path): return super().send_head()
        size=os.path.getsize(path); a,_,z=rng[6:].split(',')[0].partition('-')
        start=int(a) if a else max(0,size-int(z)); end=min(size-1,int(z)) if a and z else size-1
        if start>=size: self.send_error(416); return None
        f=open(path,'rb'); f.seek(start); self._left=end-start+1
        self.send_response(206)
        self.send_header('Content-Type',self.guess_type(path))
        self.send_header('Content-Range','bytes %d-%d/%d'%(start,end,size))
        self.send_header('Content-Length',str(self._left)); self.send_header('Accept-Ranges','bytes')
        self.end_headers(); return f
    def copyfile(self,src,dst):
        left=getattr(self,'_left',None)
        if left is None: return super().copyfile(src,dst)
        while left>0:
            buf=src.read(min(65536,left))
            if not buf: break
            dst.write(buf); left-=len(buf)
        self._left=None
    # the fish jump tester's list of sheets and the sheets themselves (only from this computer)
    def do_GET(self):
        p=urllib.parse.unquote(self.path.split('?')[0])
        if p=='/api/save-copy':
            if self.client_address[0] not in LOCAL: self.send_error(403); return
            k=urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get('k',[''])[0]; f=os.path.join(SAVES,k+'.txt')
            b=open(f,'rb').read() if re.fullmatch(r'kgs7(_[2-6]|_last|_safe[1-6])?',k) and os.path.exists(f) else b''
            self.send_response(200); self.send_header('Content-Type','text/plain'); self.send_header('X-Saved',str(int(os.path.getmtime(f)*1000)) if b else '0'); self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b); return
        if p=='/api/jumps' or p.startswith('/art/jumps/'):
            if self.client_address[0] not in LOCAL: self.send_error(403); return
            if p=='/api/jumps':
                fs=sorted(f for f in os.listdir(JUMPS) if f.lower().endswith(('.png','.webp'))) if os.path.isdir(JUMPS) else []
                self.reply(200,{'dir':JUMPS,'files':fs}); return
            f=os.path.join(JUMPS,os.path.basename(p[len('/art/jumps/'):]))
            if not os.path.isfile(f): self.send_error(404); return
            b=open(f,'rb').read()
            self.send_response(200); self.send_header('Content-Type',self.guess_type(f))
            self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b); return
        # the fashion editor (tools/fashion-editor.html): her pictures, frame by frame, and how far a save or fill has got
        if p=='/api/fashion':
            if self.client_address[0] not in LOCAL: self.send_error(403); return
            import fashion; self.reply(200,{'sets':fashion.sets()}); return
        if p=='/api/fashion-progress': self.reply(200,dict(PROGRESS)); return
        if p=='/api/props' or p.startswith('/art/props/'):
            if self.client_address[0] not in LOCAL: self.send_error(403); return
            ME=map_edit()
            if p=='/api/props': self.reply(200,{'areas':ME.info()}); return
            key,_,kind=p[len('/art/props/'):].partition('/')
            season=(urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query).get('season') or [''])[0] or None
            if key not in ME.AREAS or kind not in ('paint','props','walls','front','splits','regions','groups','ways'): self.send_error(404); return
            import base64
            if kind=='groups':           # (props grouped by hand: each pixel its group, 0 none; and the feet set by hand)
                W,H=ME.size(key,season); g,feet=ME.load_groups(key,season,W,H)
                self.reply(200,{'groups':None if g is None else 'data:image/png;base64,'+base64.b64encode(ME.index_png(g)).decode(),'feet':feet}); return
            if kind=='ways':             # (the ways in and out: each pixel the place it leads to, 1 up in ZONE_DESTS)
                if not ME.files(key,season)['ways']: self.send_error(404); return
                W,H=ME.size(key,season)
                self.reply(200,{'ways':'data:image/png;base64,'+base64.b64encode(ME.index_png(ME.ways_index(key,season,(W,H)))).decode()}); return
            if kind=='splits': self.reply(200,{'splits':ME.load_splits(key,season)}); return
            if kind=='regions':          # (a room's traced outlines, for the editor to split its props as the build does)
                b,bases=ME.regions_png(key,season)
                if b is None: self.reply(200,{'regions':None}); return
                import base64
                self.reply(200,{'regions':'data:image/png;base64,'+base64.b64encode(b).decode(),'bases':bases}); return
            f=ME.files(key,season)[kind]
            if not f or not os.path.isfile(f): self.send_error(404); return
            # (the walls as the game's build reads them, the editor's size; the rest as they are)
            if kind=='walls': W,H=ME.size(key,season); b=ME.walls_mask(f,W,H); ctype='image/png'
            else: b=open(f,'rb').read(); ctype=self.guess_type(f)
            self.send_response(200); self.send_header('Content-Type',ctype)
            self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b); return
        super().do_GET()
    # The song editor (tools/song-editor.html) saves through here: only from this computer
    def do_POST(self):
        if self.client_address[0] not in LOCAL: self.send_error(403); return
        # and only from this server's own pages (a page from elsewhere open in a browser here can't write)
        origin=self.headers.get('Origin')
        if origin and not re.match(r'^https?://(localhost|127\.0\.0\.1|\[::1\])(:%d)?$'%PORT,origin): self.send_error(403); return
        try:
            body=json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}')
            # the effect tester (?fxtest) saves which effect each move plays
            if self.path=='/api/save-copy': ok=save_copy(body.get('k'),body.get('v'),body.get('win'),bool(body.get('first'))); self.reply(200 if ok else 409,{'ok':ok}); return
            if self.path=='/api/fx-save':
                text=str(body.get('text',''))
                if not text.startswith('/* made by the effect tester') or 'const FX_USE={' not in text or len(text)>200000:
                    raise ValueError('that is not the effect list')
                with open(os.path.join('js','data','fxuse.js'),'w',encoding='utf-8',newline='\n') as f: f.write(text)
                self.reply(200,{'ok':True}); return
            # the sound editor (tools/sfx-editor.html) saves what each sound moment plays (js/data/sfxmap.js)
            if self.path=='/api/sfx-save':
                M=body.get('map')
                if not isinstance(M,dict) or len(M)>1000: raise ValueError('that is not the sound map')
                out={}
                for k,L in M.items():
                    if not re.match(r'^[a-z0-9_]{1,40}$',str(k)) or not isinstance(L,list) or len(L)>8: raise ValueError('a moment that is not right: %s'%k)
                    out[k]=[]
                    for s in L:
                        key=str(s.get('key','')); vol=float(s.get('vol',1)); delay=int(s.get('delay',0))
                        if not re.match(r"^[a-z0-9_()+.,'&!]{1,80}$",key) or not 0<=vol<=4 or not 0<=delay<=20000: raise ValueError('a sound that is not right in %s: "%s", loudness %s, wait %s'%(k,key,vol,delay))      # (a recording's name can have brackets, "gheegheeghee (head 1)": Dec 27)
                        out[k].append({'key':key,'vol':round(vol,2),'delay':delay})
                with open(os.path.join('js','data','sfxmap.js'),'w',encoding='utf-8',newline='\n') as f:
                    f.write("/* made by the sound editor (tools/sfx-editor.html): what each sound moment plays, where it's been changed (js/57-sfx-moments.js) */\n")
                    f.write('const SFX_MAP='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
                self.reply(200,{'ok':True,'n':len(out)}); return
            # ...and adds a new recording: into the art folder's sfx/, then every sound built again (tools/build_sfx.py, under a minute)
            if self.path=='/api/sfx-add':
                import base64
                name=re.sub(r'\s+',' ',str(body.get('name',''))).strip(); ext=os.path.splitext(str(body.get('file','')))[1].lower()
                if not re.match(r'^[A-Za-z0-9][A-Za-z0-9 \-()+.]{0,60}$',name): raise ValueError('a name of letters, numbers, spaces and brackets, please')
                if ext not in ('.wav','.mp3'): raise ValueError('a .wav or .mp3, please')
                sys.path.insert(0,'tools'); import build_sfx as BS
                key=BS.key_of(name); have=json.loads(open(os.path.join('js','data','sounds.js'),encoding='utf-8').read().split('const SOUNDS=',1)[1].rsplit(';',1)[0])
                dest=os.path.join(BS.ART,name+ext)
                if os.path.exists(dest) or (key in have and not re.search(r'\d+$',name)): raise ValueError('there is already a sound called "%s" (to add another take of it, end the name with a number)'%name)
                data=base64.b64decode(str(body.get('data','')).split(',',1)[-1])
                if not 100<len(data)<100000000: raise ValueError('that file is empty or too big')
                with open(dest,'wb') as f: f.write(data)
                r=subprocess.run([sys.executable,os.path.join('tools','build_sfx.py')],capture_output=True,text=True,timeout=600)
                if r.returncode: raise ValueError('the build failed: '+(r.stderr or r.stdout)[-300:])
                self.reply(200,{'ok':True,'key':key}); return
            # the prop editor's Chests layer saves every chest (js/data/chests.js)
            if self.path=='/api/pots-save':
                import pot_data as PD; self.reply(200,{'ok':True,'pots':PD.save(body.get('pots'),body.get('was'))}); return
            if self.path=='/api/chests-save':
                import chest_data as CD; self.reply(200,{'ok':True,'chests':CD.save(body.get('chests'),body.get('was'))}); return
            # and its Highlights layer every gold outline (js/data/highlights.js)
            if self.path=='/api/highlights-save':
                import highlight_data as HD; self.reply(200,{'ok':True,'highlights':HD.save(body.get('highlights'),body.get('was'))}); return
            # the ambience editor (tools/ambience-editor.html) saves what plays where
            if self.path=='/api/ambience-save':
                import ambience_data as AD; AD.save_places(body.get('places')); self.reply(200,{'ok':True}); return
            # and adds a sound (a file dropped on it, as base64, or one of the game's own by its key), or takes one out
            if self.path in ('/api/ambience-add','/api/ambience-remove'):
                import base64, tempfile, ambience_data as AD
                args=[sys.executable,os.path.join('tools','build_ambience.py')]; tmp=None
                try:
                    if self.path=='/api/ambience-remove':
                        key=str(body.get('key',''))
                        if not AD.KEY.match(key): raise ValueError('no sound called "%s"'%key)
                        args+=['--remove',key]
                    else:
                        name,kind=str(body.get('name','')).strip(),str(body.get('kind',''))
                        if not AD.key_for(name) or name.startswith('-'): raise ValueError('it needs a name')
                        if kind not in ('loop','once','music'): raise ValueError('is it a loop, now and then, or music?')
                        if body.get('from'):
                            if not AD.KEY.match(str(body['from'])): raise ValueError('no sound called that')
                            args+=['--from',str(body['from']),name,kind]
                        else:
                            ext=os.path.splitext(str(body.get('file','')))[1].lower()
                            if ext not in ('.wav','.mp3','.m4a','.aac','.ogg','.opus','.flac','.aif','.aiff'): raise ValueError('that is not a sound file the editor knows (wav, mp3, m4a, ogg, flac, aiff)')
                            data=base64.b64decode(str(body.get('data','')).split(',',1)[-1])
                            if not 100<len(data)<200000000: raise ValueError('that file is empty or too big')
                            fd,tmp=tempfile.mkstemp(suffix=ext)
                            with os.fdopen(fd,'wb') as f: f.write(data)
                            args+=['--add',tmp,name,kind]
                    with working('ambience',1): r=subprocess.run(args,capture_output=True,text=True)
                finally:
                    if tmp: os.remove(tmp)
                if r.returncode: raise ValueError(((r.stderr or r.stdout).strip().splitlines() or ['it could not be built'])[-1].replace('ValueError: ',''))
                S,M=AD.game_lists(AD.load_list()); self.reply(200,{'ok':True,'key':(r.stdout.strip().split() or [''])[-1],'sounds':S,'music':M}); return
            # the loop tester (tools/loop-test.html) saves where each track loops
            if self.path=='/api/loops-save':
                loops=body.get('loops')
                if not isinstance(loops,dict) or len(loops)>60: raise ValueError('that is not the loop list')
                for k,v in loops.items():
                    if not re.match(r'^[a-z0-9_]+$',k) or not isinstance(v,dict): raise ValueError('bad loop for "%s"'%k)
                text=('/* made by tools/find_loops.py (and the loop tester, tools/loop-test.html): where each track loops\n'
                      '   back to (start) from (end), in seconds, so its intro plays only once (03-audio.js) */\n'
                      'const MUSIC_LOOPS='+json.dumps(loops,separators=(',',':'))+';\n')
                with open(os.path.join('js','data','loops.js'),'w',encoding='utf-8',newline='\n') as f: f.write(text)
                self.reply(200,{'ok':True}); return
            # the fashion editor saves a set's painted parts and leg touch-ups (red: leg, blue: not; where socks end) and rebuilds its parts map
            if self.path=='/api/fashion-save':
                import fashion, build_style
                key=str(body.get('key','')); S=next((x for x in fashion.sets() if x['key']==key),None)
                if not S: raise ValueError('no pictures called "%s"'%key)
                frames=lambda L: sorted({str(k) for k in L if re.match(r'^\d+,\d+$',str(k))})
                P=body.get('parts'); parts=png_of(P.get('png')) if isinstance(P,dict) else None
                G=body.get('legs') if S['legs'] else None; legs=png_of(G.get('png')) if isinstance(G,dict) else None
                f=os.path.join(fashion.EDITS,fashion.fname(key))
                if parts and (fashion.any_in(parts) or P.get('hand') or os.path.exists(f+'.png')):       # (nothing kept for a set never painted)
                    os.makedirs(fashion.EDITS,exist_ok=True)
                    build_style.write_whole(f+'.png',parts); build_style.write_whole(f+'.json',json.dumps({'hand':frames(P.get('hand') or [])}))
                f=os.path.join(build_style.LEGS_EDITS,key)
                if legs and (fashion.any_in(legs) or G.get('lines') or G.get('hand') or os.path.exists(f+'.png')):
                    os.makedirs(build_style.LEGS_EDITS,exist_ok=True)
                    lines=G.get('lines') or {}                     # (where socks end, set by hand: {"x,y": {length: [[x1,y1,x2,y2]]}})
                    clean={k:{n:[[round(float(c),1) for c in q[:7]] for q in v if isinstance(q,list) and len(q)>=4] for n,v in d.items() if n in build_style.LEG_ENDS}
                           for k,d in lines.items() if isinstance(d,dict) and re.match(r'^\d+,\d+$',k)}
                    clean={k:{n:v for n,v in d.items() if v} for k,d in clean.items()}; clean={k:d for k,d in clean.items() if d}
                    build_style.write_whole(f+'.png',legs); build_style.write_whole(f+'.json',json.dumps({'lines':clean,'hand':frames(G.get('hand') or [])}))
                cmd=['build_doll.py','--only',key[5:]] if key.startswith('doll:') else ['build_style.py',key,'--exact','--progress']
                with working('save',len(S['frames'])) as tick:
                    r=subprocess.Popen([sys.executable,'-u',os.path.join('tools',cmd[0])]+cmd[1:],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True); log=[]
                    for line in r.stdout:
                        m=re.match(r'@@ (\d+) (\d+)',line)
                        if m: tick(int(m[1]),int(m[2]))
                        else: log.append(line)
                    if r.wait(): raise ValueError((''.join(log).strip().splitlines() or ['the rebuild failed'])[-1])
                self.reply(200,{'ok':True,'log':''.join(log)}); return
            # the fashion editor's Fill in between: what's on the frames edited by hand, followed to those between
            if self.path=='/api/fashion-fill':
                import base64, build_style, fashion
                key=str(body.get('key','')); hand=[str(k) for k in (body.get('hand') or [])]; png=png_of(body.get('png'))
                with working('fill',max(1,len(hand))) as tick:
                    if body.get('what')=='legs':
                        if key not in build_style.LEG_SETS: raise ValueError('no legs in "%s"'%key)
                        out,lines,done=build_style.fill_between(key,png,body.get('lines') or {},hand,tick)
                    else: (out,done),lines=fashion.fill(key,png,hand,tick),None
                self.reply(200,{'ok':True,'png':'data:image/png;base64,'+base64.b64encode(out).decode(),'lines':lines,'frames':done}); return
            # the prop editor saves a place's props (what she can be behind), front layer or walls: the mask as a PNG
            if self.path=='/api/props-save':
                import base64, tempfile
                key=str(body.get('key','')); kind=str(body.get('kind','props')); season=str(body.get('season') or '-'); ME=map_edit()
                if key not in ME.AREAS: raise ValueError('no place called "%s"'%key)
                if kind not in ('props','walls','front','groups','ways'): raise ValueError('no layer called "%s"'%kind)
                if season!='-' and season not in (ME.AREAS[key]['seasons'] or ()): raise ValueError('no season called "%s"'%season)
                png=base64.b64decode(str(body.get('mask','')).split(',',1)[-1])
                if not png.startswith(b'\x89PNG') or len(png)>20000000: raise ValueError('that is not a PNG')
                fd,tmp=tempfile.mkstemp(suffix='.png'); os.write(fd,png); os.close(fd)
                args=[sys.executable,os.path.join('tools','map_edit.py'),'--set-layer',key,season,kind,tmp]; tmps=[tmp]
                if kind=='props' and isinstance(body.get('splits'),list):       # (the Split tool's lines)
                    fd,tj=tempfile.mkstemp(suffix='.json'); os.write(fd,json.dumps(body['splits']).encode()); os.close(fd); args.append(tj); tmps.append(tj)
                if kind=='groups' and isinstance(body.get('feet'),dict):         # (the groups' feet set by hand)
                    fd,tj=tempfile.mkstemp(suffix='.json'); os.write(fd,json.dumps(body['feet']).encode()); os.close(fd); args.append(tj); tmps.append(tj)
                try: r=subprocess.run(args,capture_output=True,text=True)
                finally:
                    for t in tmps: os.remove(t)
                if r.returncode: raise ValueError(((r.stderr or r.stdout).strip().splitlines() or ['the save failed'])[-1])
                self.reply(200,{'ok':True,'log':r.stdout}); return
            name=str(body.get('song',''))
            data=songs_data.load_data()
            if name not in data: raise ValueError('no song called "%s"'%name)
            if self.path=='/api/song-save':
                if name in songs_data.PARTS: raise ValueError('%s is made of other songs: edit those'%name)
                notes=songs_data.clean_notes(body['n'],data[name]['len'])
                edits=songs_data.load_edits(); edits[name]=notes; songs_data.save_edits(edits)
                songs_data.set_notes(data,name,notes); songs_data.save_data(data)
            elif self.path=='/api/song-reset':
                # forget the hand edits and read the recording again (takes a little while)
                edits=songs_data.load_edits(); edits.pop(name,None); songs_data.save_edits(edits)
                r=subprocess.run([sys.executable,os.path.join('tools','build_songs.py'),name],capture_output=True,text=True)
                if r.returncode: raise ValueError((r.stderr or r.stdout).strip().splitlines()[-1])
                data=songs_data.load_data()
            else: self.send_error(404); return
            self.reply(200,{'ok':True,'song':data[name],'data':data})
        except Exception as e:
            self.reply(400,{'ok':False,'error':str(e)})
    def reply(self,code,obj):
        b=json.dumps(obj).encode()
        self.send_response(code); self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(b))); self.end_headers(); self.wfile.write(b)
print('Serving on http://localhost:%d  (Ctrl+C to stop)'%PORT)
if '--no-browser' not in sys.argv: webbrowser.open('http://localhost:%d'%PORT)
# Threaded so one idle browser connection can't block every other request, with
# room for a browser asking for dozens of files at once (the default queue is 5)
class Server(http.server.ThreadingHTTPServer):
    request_queue_size=128
    daemon_threads=True
Server(('',PORT),H).serve_forever()
