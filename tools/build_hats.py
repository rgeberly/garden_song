"""The Santa hats of Christmas: one picture (the art folder's christmas/hat.png), put on everyone's head frame by frame.

  python tools/build_hats.py                         everything: assets/sprites/hats.webp, hats_big.webp and js/data/hats.js
  python tools/build_hats.py --check DIR clip ...    just look: a sheet of each clip (or every clip whose name starts so) with its hats on
  python tools/build_hats.py --ruler DIR clip ...    the same clips bare, with a ruler in the pose's own px, to read a hand-set place from

A clip is '<set>/<name>' ('anim/walk_east', 'batl/kick', 'tituba/zoom', 'folk_lil/idle_up': see clips()). Where a hat goes is
found by how that sheet is drawn (place()):
  Kaitlyn          a circle fitted to the top of her hair in every frame (crown, fit); in her winter coat her knit hat's lower
                   edge (capfit), as the Santa hat goes on in its place: what's above the brim is cut away as she's drawn (CUT)
  the friends      their head marked once on their stance (FRIEND) and followed through each clip as a patch of the picture,
                   turned and moved, from both ends (Track, follow)
  the townsfolk    a circle fitted to the top of their outline (FOLK)
and put right by hand where that fails (tools/hats_hand.py): SEED (the hat's place in one frame, followed from there over a few) and
HAND (places in frames picked, those between them in even steps; None: no hat). A place is (x, y, turn[, 'l' or 'r': which way they
face]): the middle of the hat's brim in the pose's own px (0,0 where its feet are put), degrees clockwise.
Everything's written at each sheet's own px, already turned, so a hat has the same grain and line as who wears it."""
import cv2,numpy as np,json,os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); G=os.path.dirname(HERE).replace('\\','/')+'/'; ART='C:/kaitlyns-garden-song-art/'
sys.path.insert(0,HERE)
from outline import even_line
# ------------------------------------------------------------------ the hat
EDGE=[(30,700),(45,745),(75,792),(110,800),(122,776),(180,740),(240,727),(300,715),(360,713),(420,707),(480,706),(540,716),(600,732),(660,752),(700,776),(735,806),(765,792),(790,745),(806,690)]   # the brim's near edge in the painting: what's below it is the hat's inside
def master():
    """the painting cut from its white, its inside gone, its colours a little softer, its brim's edge a gentle curve down; premultiplied"""
    im=cv2.imread(ART+'christmas/hat.png')[:,:,:3]; H,W=im.shape[:2]; g=im.min(2)
    n,lab,st,_=cv2.connectedComponentsWithStats((g>225).astype('uint8'),connectivity=4)
    out=cv2.dilate(((lab==lab[2,2])|(lab==lab[420,740])).astype('uint8'),np.ones((3,3)))>0
    a=np.where(out,0,255).astype('uint8')
    n,lab,st,_=cv2.connectedComponentsWithStats((a>0).astype('uint8')); a[lab!=1+st[1:,4].argmax()]=0
    xs=np.arange(W); E=np.interp(xs,[p[0] for p in EDGE],[p[1] for p in EDGE]); yy=np.arange(H)[:,None]
    a[(yy>E[None,:]+3)&(xs<808)[None,:]]=0
    rng=np.random.RandomState(4); P=[(x,int(np.interp(x,xs,E))+int(rng.randint(-2,3))) for x in list(range(34,124,7))+list(range(716,806,7))]
    im=im.copy()
    for k in range(len(P)-1):
        if P[k+1][0]-P[k][0]<20: cv2.line(im,P[k],P[k+1],(6,6,8),7,cv2.LINE_AA)
    f=cv2.bilateralFilter(cv2.medianBlur(im,9),13,40,9)
    keep=cv2.GaussianBlur((im.max(2)<80).astype('float32'),(0,0),1.5)[...,None]; f=(f*(1-keep)+im*keep)
    b,gc,r=[f[...,i] for i in range(3)]; red=np.clip((r-gc)/160,0,1); pale=1-red; lum=(b+gc+r)/3; cool=np.clip((250-lum)/120,0,1)*pale*(lum>90)
    f=np.stack([b+red*24+cool*9,gc+red*18+cool*2,r*(1-0.13*red)-cool*6],-1).clip(0,255)
    T=745-46*((xs-420)/380.)**2; sh=T-E; sh=np.where(xs<808,sh,np.interp(xs,[790,830],[sh[789],-20])); sh=cv2.GaussianBlur(sh[None].astype('float32'),(0,0),14)[0]
    Y=np.repeat(yy.astype('float32'),W,1); X=np.repeat(xs[None].astype('float32'),H,0)
    src=Y-sh[None]*np.clip((Y-300)/(np.minimum(E,800)[None]-300),0,1.0)
    return cv2.remap(np.dstack([f*(a[...,None]/255.),a]).astype('float32'),X,src.astype('float32'),cv2.INTER_LINEAR)
MW,MX,MY=770.,420.,742.     # the brim's width and its middle in the master
_M=[None]
def spr(w,ang=0,flip=False,t=1.25,pad=6):
    """the hat with a brim w px wide, turned; flip: its pompom to the left. BGRA, and where the brim's middle is in it"""
    if _M[0] is None: _M[0]=master()
    k=w/MW; m=_M[0]; ax=MX
    if flip: m=m[:,::-1]; ax=1023-ax
    m=cv2.copyMakeBorder(m,400,500,400,400,cv2.BORDER_CONSTANT); ax+=400; ay=MY+400
    up=4 if w<130 else 2; R=int(np.ceil(1150*k))+pad; n=2*R
    A=cv2.getRotationMatrix2D((ax,ay),-ang,k*up); A[0,2]+=R*up-ax; A[1,2]+=R*up-ay
    if k*up<0.5: m=cv2.GaussianBlur(m,(0,0),0.3/(k*up))
    b=cv2.resize(cv2.warpAffine(m,A,(n*up,n*up),flags=cv2.INTER_LINEAR),(n,n),interpolation=cv2.INTER_AREA)
    al=b[...,3:]; o=np.dstack([np.where(al>0,b[...,:3]/np.maximum(al,1e-3)*255,0),al]).clip(0,255).round().astype('uint8')
    if t and w<130: o=even_line(o,t)
    ys,xs=np.where(o[...,3]>5); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    return o[y0:y1,x0:x1],(R-x0,R-y0)
# ------------------------------------------------------------------ the sheets
_js={}
def js(f,n):
    if (f,n) not in _js:
        t=open(G+('js/data/%s.js'%f if '/' not in f else f),encoding='utf8').read(); i=t.index(n+'='); _js[f,n]=json.JSONDecoder().raw_decode(t[i+len(n)+1:].lstrip())[0]
    return _js[f,n]
_sheet=[None,None]
def sheet(p):              # one at a time: they're big unpacked
    if _sheet[0]!=p: _sheet[1]=None; _sheet[0]=p; _sheet[1]=cv2.imread(G+p,-1); assert _sheet[1] is not None,p
    return _sheet[1]
DIRS=["up","northeast","east","southeast","down","southwest","west","northwest"]
SH={0:('party','party.webp'),1:('dracula','dracula.webp'),3:('ko','ko.webp'),4:('kok','ko_kaitlyn.png'),6:('special','specials.webp'),7:('dcombo','dracula_combo.webp'),10:('dcombo2','dracula_combo2.webp'),9:('dposes','dracula_poses.webp')}
NOT_FOLK=('colette','panama','gerald')     # she never would; he and Gerald have hats of their own
def clips():
    """name -> {set, img, f: [(sx,sy,w,h, ox,oy)] with ox,oy the frame's top left in the pose's own px, loop, dir}"""
    C={}; SP='assets/sprites/'
    def grid(st,M,set=None):
        for ri,r in enumerate(M['rows']):
            d=r.get('dir'); a=r.get('anim') or r.get('k') or ('kick' if 'kick' in st else 'run'); dn=d if isinstance(d,str) else DIRS[d]
            C['%s/%s_%s'%(st,a,dn)]=dict(set=set or st,img=M['img'],loop=a in('idle','walk','run'),dir=DIRS.index(dn),f=[(i*M['cw'],ri*M['ch'],M['cw'],M['ch'],0,0) for i in range(r['n'])])
    grid('anim',js('kaitlyn','ANIM_META')); grid('run',js('kaitlyn','RUN_META')); D=js('dress_coat','DC_ART')
    for o in ('sunday','coat'):
        grid(o,D[o]['map']); grid(o+'run',D[o]['run']); F=D[o]['flute']
        C[o+'flute/flute']=dict(set=o+'flute',img=F['img'],loop=False,dir=6,f=[(i%F['per']*F['cw'],i//F['per']*F['ch'],F['cw'],F['ch'],0,0) for i in range(F['n'])])
    SD=js('sundress','SD_ART'); grid('sundress',SD['map']); grid('sundressrun',SD['run'])
    grid('nb',js('nightbloom','NB_META')); grid('nbrun',js('nightbloom','NB_RUN_META')); grid('moves',js('moves','KAIT_MOVES'))
    grid('mapkick',js('mapkick','MAPKICK')); CB=js('coat_battle','CB_ART'); grid('coatkick',CB['kick'],'mapkickcoat')          # (her kick on the maps, everyday and in her coat)
    for o,M in js('outfit_moves','OUTFIT_KICK').items():
        if o!='bikini': grid('mapkick'+o,M)          # (and in her other outfits; and kneeling by Dizzy in each)
    for o,M in js('outfit_moves','OUTFIT_KNEEL').items():
        if o!='bikini': grid('coatkneel' if o=='coat' else 'kneel'+o,{**M,'rows':[{**r,'k':'kneel'} for r in M['rows']]},'kneel'+o)
    for st,M,im in (('batl',js('js/assets.js','BATL_META'),'battle.png'),('batlnb',js('nightbloom','NB_BATL_META'),'battle_nb.png'),('batlsundress',SD['battle'],'battle_sundress.png'),('coatbatl',CB['battle'],'battle_coat.png')):
        for r in M['rows']: C['%s/%s'%(st,r['name'])]=dict(set='batlcoat' if st=='coatbatl' else st,img=SP+im,loop=r['name'] in('stance','focus'),dir=2,f=[tuple(f) for f in r['f']])
    C['pose/stance']=dict(set='pose',img=SP+'pose.png',loop=False,dir=2,f=[(0,0,130,196,0,0)])
    def anim(n,a,ax,ay,rs,loop):
        s,im=SH[rs[0][4] if len(rs[0])>4 else 0]
        C['%s/%s'%(n,a)]=dict(set=s,img=SP+im,loop=loop,dir=2,f=[(r[0],r[1],r[2],r[3],-ax+(r[5] if len(r)>5 else 0),-ay+(r[6] if len(r)>6 else 0)) for r in rs])
    P=js('art','PARTY_ART')
    for id in ('kaitlyn','ivy','tiny','tituba','tex'):
        for k,v in {**P[id],**js('specials','PARTY_SPECIAL').get(id,{})}.items():
            if k in('ax','ay','baby','hatch','hd') or (id=='kaitlyn' and k!='ready'): continue
            if k=='ready': anim(id,k,P[id]['ax'],P[id]['ay'],v,True)
            elif k=='stance': anim(id,k,v['ax'],v['ay'],[v['r']],False)
            else: anim(id,k,v['ax'],v['ay'],v['f'],k in('fumble','asleep'))
    D=js('dracula','DRACULA_ART')
    for k,v in D.items():
        if k=='ready': anim('dracula',k,D['ax'],D['ay'],v,True)
        elif k=='stance': anim('dracula',k,v['ax'],v['ay'],[v['r']],False)
        elif isinstance(v,dict) and 'f' in v: anim('dracula',k,v['ax'],v['ay'],v['f'],False)
    for k,v in js('ko','KO_ART').items():
        if k!='bikini': anim('ko',k,v['ax'],v['ay'],[v['r']],False)
    v=js('nightbloom','NB_KO'); C['ko/nb']=dict(set='konb',img=SP+'ko_kaitlyn_nb.png',loop=False,dir=2,f=[(v['r'][0],v['r'][1],v['r'][2],v['r'][3],-v['ax'],-v['ay'])])
    v=SD['ko']; C['ko/sundress']=dict(set='kosundress',img=SP+'ko_kaitlyn_sundress.png',loop=False,dir=2,f=[(v['r'][0],v['r'][1],v['r'][2],v['r'][3],-v['ax'],-v['ay'])])
    v=CB['ko']; C['ko/coat']=dict(set='kocoat',img=SP+'ko_kaitlyn_coat.png',loop=False,dir=2,f=[(v['r'][0],v['r'][1],v['r'][2],v['r'][3],-v['ax'],-v['ay'])])
    s=cv2.imread(G+SP+'tituba_sleeping.png',-1).shape; C['tituba/curl']=dict(set='curl',img=SP+'tituba_sleeping.png',loop=False,dir=2,f=[(0,0,s[1],s[0],-s[1]//2,-s[0])])
    D=js('dizzy','DIZZY_MAP')
    for k,v in D['rows'].items(): C['dizzy/'+k]=dict(set='dizzy',img=D['img'],loop=k!='tumble',dir=DIRS.index(k.split('_')[1]) if '_' in k else 2,f=[tuple(r[:6]) for r in v])
    for id,A in js('folk','FOLK_ART').items():
        if id in NOT_FOLK or id.endswith('w') and id[:-1] in NOT_FOLK: continue      # ('w': in their winter clothes)
        for k,v in A['rows'].items():
            if not k.startswith('umb'): C['folk_%s/%s'%(id,k)]=dict(set='folk_'+id,img=A['img'],loop=True,dir=DIRS.index(k.split('_')[1]),f=[tuple(r[:6]) for r in v])
    for id,A in js('folkacts','FOLK_ACTS').items():
        if id in NOT_FOLK or id.endswith('w') and id[:-1] in NOT_FOLK: continue      # ('w': in their winter clothes)
        for k,v in A['rows'].items(): C['folk_%s/act_%s'%(id,k)]=dict(set='acts_'+id,img=A['img'],loop=False,dir=DIRS.index(k.split('_')[1]),f=[tuple(r[:6]) for r in v])
    for k,v in js('art','ENEMY_ANIM')['woo'].items():
        if isinstance(v,dict) and 'f' in v: C['bella/'+k]=dict(set='woo',img=SP+'enemy_woo.webp',loop=k!='attack',dir=6,f=[(r[0],r[1],r[2],r[3],-v['ax'],-v['ay']) for r in v['f']])
    D=js('bella_winter','BELLA_WINTER')
    for k,v in D['rows'].items(): C['bella/mapw_'+k]=dict(set='bellamapw',img=D['img'],loop=True,dir=DIRS.index(k.split('_')[1]),f=[tuple(r[:6]) for r in v])
    D=js('bella','BELLA_MAP')          # (Bella on the map, eight ways: build_bella_walk.py)
    for k,v in D['rows'].items(): C['bella/map_'+k]=dict(set='bellamap',img=D['img'],loop=True,dir=DIRS.index(k.split('_')[1]),f=[tuple(r[:6]) for r in v])
    return C
def canvas(C,pad=30):
    """every frame of a clip on one common canvas: [BGRA], and where the pose's 0,0 is in it"""
    f=C['f']; x0=min(r[4] for r in f)-pad; y0=min(r[5] for r in f)-pad; x1=max(r[4]+r[2] for r in f)+pad; y1=max(r[5]+r[3] for r in f)+pad; s=sheet(C['img']); out=[]
    for r in f:
        c=np.zeros((int(y1-y0),int(x1-x0),4),'uint8'); x,y=int(r[4]-x0),int(r[5]-y0); p=s[r[1]:r[1]+r[3],r[0]:r[0]+r[2]]; c[y:y+p.shape[0],x:x+p.shape[1]]=p; out.append(c)
    return out,(-x0,-y0)
def on(im,bg=(150,190,150)):
    a=im[...,3:]/255.; return (im[...,:3]*a+np.array(bg)*(1-a)).astype('uint8')
# ------------------------------------------------------------------ Kaitlyn's head
def hsv(im): h=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV); return [h[...,i].astype(int) for i in range(3)]
def hairmask(im):
    H,S_,V=hsv(im); return cv2.morphologyEx(((im[...,3]>120)&((H<=14)|(H>=175))&(S_>140)&(V>70)).astype('uint8'),cv2.MORPH_CLOSE,np.ones((5,5)))>0
def skinmask(im): H,S_,V=hsv(im); return (im[...,3]>120)&(H>=4)&(H<=17)&(S_>45)&(S_<=135)&(V>170)
TH=np.radians(np.arange(-78,79,4))
def crown(m,alpha,r,near=None,reach=22):
    """the circle of radius r that best fits the top of the hair: (cx,cy,score)"""
    H,W=m.shape; p=int(r)+6; M=np.pad(m,p); A=np.pad(alpha>120,p); ys,xs=np.where(m)
    if len(ys)<40: return None
    if near is None: top=ys.min(); near=(xs[ys<top+6].mean(),top+r)
    X,Y=np.meshgrid(np.arange(int(near[0])-reach,int(near[0])+reach+1),np.arange(int(near[1])-reach,int(near[1])+reach+1)); X=X.ravel(); Y=Y.ravel()
    ok=(X>-2)&(X<W+2)&(Y>0)&(Y<H); X=X[ok]; Y=Y[ok]; sx,sy=np.sin(TH),-np.cos(TH); w=np.cos(TH*0.8); w/=w.sum()
    g=lambda K,rad: K[np.clip(np.round(Y[:,None]+sy*rad).astype(int)+p,0,H+2*p-1),np.clip(np.round(X[:,None]+sx*rad).astype(int)+p,0,W+2*p-1)]
    sc=((g(M,r-2)|g(M,r-3))*1.*w).sum(1)*0.5+((~g(A,r+2.5))*1.*w).sum(1)*0.5+((~g(M,r+2.5))*1.*w).sum(1)*0.25+(g(M,r*0.6)*1.*w).sum(1)*0.15
    sc=sc-np.hypot(X-near[0],Y-near[1])*0.004; b=sc>=sc.max()-0.012; return X[b].mean(),Y[b].mean(),sc.max()
def fit(C,r,how='hair',reach=16):
    """per frame (x, y in the pose's px, score, how far to one side the face is, how much of it there is). how: 'hair', 'bun' (Nightbloom's), 'line' (anyone's outline)"""
    fr,(ox,oy)=canvas(C); out=[]; prev=None; E=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(r*1.15)|1,)*2)
    for im in fr:
        al=im[...,3]
        if how=='line': m=cv2.morphologyEx((al>120).astype('uint8'),cv2.MORPH_OPEN,E)>0; al=np.where(m,255,0).astype('uint8')
        else: m=hairmask(im)
        if how=='bun':
            H,S_,V=hsv(im); g=skinmask(im)|((H>35)&(H<95)&(S_>60)&(im[...,3]>120)); m0=cv2.morphologyEx((m|g).astype('uint8'),cv2.MORPH_CLOSE,np.ones((5,5),'uint8')); m=cv2.morphologyEx(m0,cv2.MORPH_OPEN,E)>0
            if not m[:int(oy) if oy>20 else m.shape[0]].any() or m.sum()<r*r*1.6: m=cv2.morphologyEx(m0,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(r*0.6)|1,)*2))>0
            al=np.where(m,255,0).astype('uint8')
        c=crown(m,al,r,prev,reach if prev else 14)
        if c is not None and prev and c[2]<1.3:
            q=crown(m,al,r,None,18)
            if q is not None and q[2]>c[2]+0.08: c=q
        if c is None: out.append(None); continue
        if c[2]>1.1: prev=c[:2]
        yy,xx=np.where(skinmask(im)); q=(abs(xx-c[0])<r+3)&(yy>c[1]-r*0.5)&(yy<c[1]+r*1.3)
        out.append((float(c[0]-ox),float(c[1]-oy),float(c[2]),float((xx[q]-c[0]).mean()) if q.sum()>15 else 0.,int(q.sum())))
    return out
def capfit(C,near=False):
    """in her winter coat: her knit hat's lower edge: (x, y, slope in degrees)"""
    fr,(ox,oy)=canvas(C); out=[]; pv=None
    for im in fr:
        H,S_,V=hsv(im); m=cv2.morphologyEx(((im[...,3]>120)&(H>90)&(H<115)&(S_>20)&(S_<170)&(V>95)).astype('uint8'),cv2.MORPH_OPEN,np.ones((3,3),'uint8'))
        n,lab,st,cen=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),'uint8')),connectivity=4); big=[i for i in range(1,n) if st[i,4]>150]
        if not big: out.append(None); continue
        i=min(big,key=lambda i:st[i,1]) if pv is None or not near else min(big,key=lambda i:np.hypot(*(cen[i]-pv[0]))+90*abs(np.log(st[i,4]/pv[1]))); pv=(cen[i],st[i,4]) if pv is None or not near else (cen[i],0.5*pv[1]+0.5*st[i,4]); q=lab==i;          # (near: the one like the last frame's; a mitten may be higher)
        xs=np.where(q.any(0))[0]; bot=np.array([np.where(q[:,x])[0].max() for x in xs]); k=bot<st[i,1]+44; xs,bot=xs[k],bot[k]; x0,x1=np.percentile(xs,[2,98])
        for _ in range(4):
            a,b=np.polyfit(xs,bot,1); e=bot-(a*xs+b); k=abs(e)<max(2.0,np.std(e)*1.5)
            if k.sum()<8: break
            xs,bot=xs[k],bot[k]
        mx=(x0+x1)/2; out.append((float(mx-ox),float(a*mx+b-oy),float(np.degrees(np.arctan(a)))))
    return out
# ------------------------------------------------------------------ a head followed as a patch of the picture
BG=np.array((128,150,128),'float32')
def flat(im): a=im[...,3:].astype('float32')/255; return im[...,:3]*a+BG*(1-a)
def rot(t,m,ang):
    h,w=t.shape[:2]; n=int(np.ceil(np.hypot(h,w)))+2; A=cv2.getRotationMatrix2D((w/2,h/2),-ang,1); A[0,2]+=n/2-w/2; A[1,2]+=n/2-h/2
    return cv2.warpAffine(t,A,(n,n),borderValue=tuple(map(float,BG))),(cv2.warpAffine(m,A,(n,n))>0.5).astype('float32')
class Track:
    """each step the patch is looked for turned and moved, both as it was at the start and as it last was; far: how far off when it's lost"""
    def __init__(s,im,box,far=70):
        x0,y0,x1,y1=[int(round(v)) for v in box]; x0,y0=max(0,x0),max(0,y0); s.c=((x0+x1)/2,(y0+y1)/2); s.far=far
        s.t=flat(im)[y0:y1,x0:x1]; s.m=cv2.dilate((im[y0:y1,x0:x1,3]>100).astype('uint8'),np.ones((3,3),'uint8')).astype('float32'); s.k={}
    def look(s,t,m,f,cx,cy,R,pull=0.004):
        n=t.shape[0]; x0=int(round(cx-n/2-R)); y0=int(round(cy-n/2-R)); P=n+2*R; H,W=f.shape[:2]; a0,b0=max(0,x0),max(0,y0); a1,b1=min(W,x0+P),min(H,y0+P)
        if a1<=a0 or b1<=b0: return -1,cx,cy
        q=np.full((P,P,3),BG,'float32'); q[b0-y0:b1-y0,a0-x0:a1-x0]=f[b0:b1,a0:a1]
        M=cv2.merge([m,m,m]); e=cv2.matchTemplate(q,t,cv2.TM_SQDIFF,mask=M); sc=1-e/((((t-t[m>0].mean(0))**2)*M).sum()+m.sum()*400)
        yy,xx=np.mgrid[0:sc.shape[0],0:sc.shape[1]]; sc=sc-np.hypot(xx-R,yy-R)*pull; j=np.unravel_index(sc.argmax(),sc.shape); return float(sc[j]),x0+j[1]+n/2,y0+j[0]+n/2
    def turned(s,a):
        if a not in s.k: s.k[a]=rot(s.t,s.m,a)
        return s.k[a]
    def run(s,frames,start,R=12,dA=(-24,-16,-8,-4,0,4,8,16,24)):
        cx,cy,ang=start; out=[]; last=None; vx=vy=0
        for im in frames:
            f=flat(im); best=(-9,)
            for d in dA:
                a=max(-180,min(180,ang+d)); key=round(a/4)*4; v=s.look(*s.turned(key),f,cx+vx*0.6,cy+vy*0.6,R)
                if v[0]+0.12-abs(d)*0.002>best[0]: best=(v[0]+0.12-abs(d)*0.002,v[1],v[2],key,v[0])
                if last is not None:
                    v=s.look(*rot(last[0],last[1],d),f,cx+vx*0.6,cy+vy*0.6,R)
                    if v[0]-abs(d)*0.002>best[0]: best=(v[0]-abs(d)*0.002,v[1],v[2],a,v[0]*0.95)
            if s.far and best[4]<0.5:
                for a in range(int(round((ang-48)/8))*8,int(ang)+49,8):
                    a=max(-180,min(180,a)); v=s.look(*s.turned(a),f,cx,cy,s.far,0.0015)
                    if v[0]-0.02>best[0]: best=(v[0]-0.02,v[1],v[2],a,v[0])
                    if last is not None and abs(a-ang)<=24:
                        v=s.look(*rot(last[0],last[1],a-ang),f,cx,cy,s.far,0.0015)
                        if v[0]-0.02>best[0]: best=(v[0]-0.02,v[1],v[2],a,v[0]*0.95)
            _,x,y,a,sc=best; out.append((x,y,a,sc))
            if sc>0.15:
                vx,vy=x-cx,y-cy; cx,cy,ang=x,y,a; h=int(max(s.t.shape[:2])*0.5); X,Y=int(round(x)),int(round(y)); q=np.pad(im,((h,h),(h,h),(0,0)))[max(0,Y):Y+2*h,max(0,X):X+2*h]
                if q.shape[:2]==(2*h,2*h): yy,xx=np.mgrid[-h:h,-h:h]; last=(flat(q),((q[...,3]>100)&(np.hypot(xx,yy)<h*0.9)).astype('float32'))
            else: vx=vy=0
        return out
def follow(tk,frames,start,pinned):
    """from the start and, as a clip ends as it began, from the end too: near each end that end's answer"""
    A=tk.run(frames,start)
    if not pinned: return A
    B=tk.run(frames[::-1],start)[::-1]; out=[]; ca=np.cumsum([max(0.02,1-a[3]) for a in A]); cb=np.cumsum([max(0.02,1-b[3]) for b in B[::-1]])[::-1]
    for i,(a,b) in enumerate(zip(A,B)):
        if np.hypot(a[0]-b[0],a[1]-b[1])<5 and abs(a[2]-b[2])<20: w=cb[i]/(ca[i]+cb[i]); out.append(tuple(a[j]*w+b[j]*(1-w) for j in range(4)))
        else: out.append(a if ca[i]<=cb[i] else b)
    return out
def carried(F,c,at,o):
    """the hat's place in each frame, from where the patch went: c the patch's middle and at the hat's (x,y,turn), both as they started"""
    out=[]
    for x,y,a,sc in F:
        t=np.radians(a); dx,dy=at[0]-c[0],at[1]-c[1]; out.append((x+dx*np.cos(t)-dy*np.sin(t)-o[0],y+dx*np.sin(t)+dy*np.cos(t)-o[1],at[2]+a,sc))
    return out
# ------------------------------------------------------------------ who wears it, and how
SD_HD=1.3
# the friends: the hat on their stance (x,y,turn), the head's box there, the brim's width, how far off to look when lost
FRIEND={'ivy':((12,-35,16),(3,-40,22,-25),14,70),'tiny':((19,-63,-8),(8,-68,37,-45),20,70),'tituba':((33,-73,-6),(16,-84,49,-50),19,70),
        'tex':((61,-79,2),(48,-84,76,-64),24,0),'dracula':((-6,-234,-3),(-25,-245,13,-207),38,70)}
R_={'anim':17,'run':17,'sunday':17,'sundayrun':17,'sundayflute':17,'moves':17,'coat':17,'coatrun':17,'coatflute':17,'nb':16,'nbrun':16,'batl':19,'pose':19,'kaitlyn':19,'batlnb':22,'sundress':16,'sundressrun':16,'batlsundress':19*SD_HD,'mapkick':17,'coatkick':17,'coatbatl':17*SD_HD,'mapkicksundress':16,'mapkicknb':16,'kneelsundress':16,'kneelnb':16,'kneelsunday':17,'coatkneel':17}
WK,UP=2.2,0.3               # the brim's width and how high it sits over the head's middle, in head radiuses
FOLK={"cap'n":(12.5,1),'chason':(13,1),'doc':(15,0),'dracula':(15,0),'ginger':(15,0),'docw':(15,0),'gingerw':(15,0),'lil':(13.5,1),'phil':(12.5,0),'ruby':(14,0),'scooter':(14,0),'lilw':(13.5,1),'philw':(13.5,1),'rubyw':(14.5,1),'scooterw':(14,1),"cap'nw":(13,1),'chasonw':(15,1)}    # (their head's radius, a cap to take off)
# what's cut away above the brim's line as they're drawn (a hat or a bun of their own): [behind, before], in brim widths
CUT={'coat':(0.8,1.2,0.12,0.07),'coatrun':(0.8,1.2,0.12,0.03),'coatflute':(0.8,1.2,0.12),'coatkick':(0.8,1.2,0.12,0.07),'coatkneel':(0.8,1.2,0.12,0.07),'mapkicknb':(0.8,0.8),'kneelnb':(0.8,0.8),'coatbatl':(0.6,0.6,0.12),'nb':(0.8,0.8),'nbrun':(0.8,0.8),'batlnb':(0.8,0.4)}
LILS=('folk_lil','folk_lilw')          # (in winter her cap has a warm band under it, which stays: only the cap goes, billless)
WCUT={'folk_philw':(0.55,1.1,0.12)}
# (the winter caps, a beret, a flat cap and a beanie, go whole under it: how much further down it comes for that, by row)
WCAP={'folk_philw':{'down':0.5,'northeast':9,'northwest':9,'up':6,'all':4.5},'folk_rubyw':{'down':-0.5,'southeast':1.5,'southwest':1.5,'east':3,'west':3,'northeast':6.5,'northwest':8,'all':4.5},
    'folk_scooterw':{'down':-0.5,'southeast':2.5,'southwest':2.5,'east':3,'west':3,'northeast':7,'northwest':7,'all':5.5},'folk_lilw':{'down':1.5,'southeast':4,'southwest':4,'east':3.5,'west':3.5,'all':7,'walk_down':-2.5,'walk_southeast':0.5,'walk_southwest':0.5,'walk_east':1.5,'walk_west':1.5}}
# (Dec 30: and over the crown of a baseball cap, only its bill left showing: it perched on top of it. A row's own name, 'walk_down', comes before its way)
for _w,_u in (('folk_chason',0),("folk_cap'n",0),("folk_cap'nw",0)): WCAP[_w]={'down':1.5+_u,'southeast':4+_u,'southwest':4+_u,'east':4.5+_u,'west':4.5+_u,'northeast':8+_u,'northwest':8+_u,'up':8+_u,'all':4}
WCAP['folk_chason'].update({'northeast':10,'northwest':10}); WCAP['folk_philw'].update({'down':-1,'idle_down':-1.5})
CAP_CUT=(0.55,1.1)          # (Lil's comes off whole: capless)
# how much further down hers comes (px), over the cap to just above her eyes, by row; the middle's the rest's
CAP_DOWN={'idle_down':2.2,'act_crouch_down':2.2,'act_pet_down':3.5,'act_sort_down':4,'walk_down':7.5,'walk_east':6.5,'walk_west':6,'walk_southeast':7.5,'walk_southwest':7.5,'walk_northeast':7,'walk_northwest':7,'idle_east':4.5,'idle_west':4.5,'idle_northeast':7,'idle_northwest':7}
SIDE={1:1,2:1,3:1,5:-1,6:-1,7:-1}
SLANT={0:0,1:1,2:2,3:3,4:4,5:3,6:2,7:1}      # up, slanting away, sideways, slanting toward, down
COAT={0:(0,1),1:(0,0),2:(1,4),3:(0,3),4:(0,4)}      # in the coat, from her knit hat's edge: (forward, down) by SLANT
NB={0:(0,3),1:(1,3),2:(4,5),3:(4,5),4:(0,3)}
SEED={}; HAND={}; KAIT={}; COATS=('coat','coatrun')
# in her coat: how much further back the hat's tipped than in KAIT (degrees), and how much lower (px), to hide the knit hat's edge
TIP={'coat/'+k+'_'+d:v for k,V in {'idle':((0,2),(4,1),(8,-1.5),(8,-1.5),(0,1),(6,0),(8,-1),(4,1.5)),'walk':((0,2),(4,1),(9,0),(11,-1),(0,1),(8,-1),(9,0),(4,1))}.items() for d,v in zip(DIRS,V)}
TIP.update({'coatrun/run_'+d:v for d,v in zip(DIRS,((0,2.5),(6,1),(12,1),(12,1),(0,1.5),(14,1),(12,1),(6,1)))})
exec(open(os.path.join(HERE,'hats_hand.py'),encoding='utf8').read())
# ------------------------------------------------------------------ Kaitlyn walking about
def headpath(C,at,r):
    """how far her head's gone from the first frame, frame by frame (px, to a fraction): that frame's head, brow to chin with the hat's place in it, looked for in each; barely evened out, or it'd lag behind her"""
    fr,(ox,oy)=canvas(C); x,y=at[0]+ox,at[1]+oy; X0,X1,Y0,Y1=[int(round(v)) for v in (x-r*1.05,x+r*1.05,y-r*0.75,y+r*0.75)]
    t=flat(fr[0])[Y0:Y1,X0:X1]; m=np.dstack([cv2.dilate((fr[0][Y0:Y1,X0:X1,3]>100).astype('uint8'),np.ones((3,3),'uint8')).astype('float32')]*3); R=16; P=[]
    for im in fr:
        q=cv2.copyMakeBorder(flat(im),R,R,R,R,cv2.BORDER_CONSTANT,value=tuple(map(float,BG)))[Y0:Y1+2*R,X0:X1+2*R]; e=cv2.matchTemplate(q,t,cv2.TM_SQDIFF,mask=m); yy,xx=np.mgrid[-R:R+1,-R:R+1]
        e=e/e.max()+np.hypot(xx,yy)*0.002; j,i=np.unravel_index(e.argmin(),e.shape); v=[float(i-R),float(j-R)]
        for k,(a,b,c) in enumerate(((e[j,max(0,i-1)],e[j,i],e[j,min(2*R,i+1)]),(e[max(0,j-1),i],e[j,i],e[min(2*R,j+1),i]))):
            if a+c-2*b>1e-9: v[k]+=float(np.clip((a-c)/(2*(a+c-2*b)),-0.5,0.5))
        P.append(v)
    P=np.array(P); n=len(P)
    a,b=np.roll(P,1,0),np.roll(P,-1,0); P=np.where((abs(P-a)>3)&(abs(P-b)>3)&(abs(a-b)<3),(a+b)/2,P)          # (only a frame it lost: running, her head goes up and down in seven frames)
    return (np.roll(P,1,0)+6*P+np.roll(P,-1,0))/8
# ------------------------------------------------------------------ putting it all together
def steady(S,loop):
    """evens out a wobble, not a move: a value goes to its neighbours' mean only if it was near it"""
    n=len(S)
    for _ in range(2):
        T=list(S)
        for i in range(n):
            a,b=S[i-1] if i or loop else None,S[(i+1)%n] if i<n-1 or loop else None
            if S[i] is None or a is None or b is None or a[3]!=S[i][3] or b[3]!=S[i][3]: continue
            v=list(S[i])
            for j,lim in ((0,2.5),(1,2.5),(2,9)):
                m=(a[j]+b[j])/2
                if abs(m-v[j])<lim: v[j]=(v[j]+m)/2
            T[i]=tuple(v)
        S=T
    return S
def turn4(S):
    """the turn in steps of 4 degrees, changing only when it's really changed"""
    out=[]; p=None
    for s in S:
        if s is None: out.append(None); p=None; continue
        a=round(s[2]/4)*4
        if p is not None and abs(s[2]-p)<3.2: a=p
        p=a; out.append((s[0],s[1],a,s[3]))
    return out
def right(p): return p[3]=='r' if len(p)>3 else True
def place(name,C):
    """per frame None or (x, y, turn, flip), the brim's width, what's cut, and the frames it wasn't sure of"""
    c=C[name]; who=name.split('/')[0]; n=len(c['f']); low=[]; side=SIDE.get(c['dir'],0); sl=SLANT[c['dir']]; cut=CUT.get(who) or CUT.get(name); S=[None]*n
    if name in KAIT:          # (walking about: set by eye in the first frame, against her eyes, and gone along with her head)
        x,y,a=KAIT[name][:3]; w=WK*R_[who]; P=headpath(c,(x,y),R_[who]); fl=side>0 or c['dir']==4; N=np.zeros(n)
        if who in COATS and side:          # her head nods as she goes, and the knit hat's edge says how much; and the hat's tipped back about its front end till it hides that
            ex,dy=TIP[name]; N=np.array([f[2] if f else np.nan for f in capfit(c)]); N=np.where(np.isnan(N),np.nanmedian(N),N); N=np.array([np.median(N[[(i+d)%n for d in(-1,0,1)]]) for i in range(n)])
            N=(np.roll(N,1)+4*N+np.roll(N,-1))/6
            N=np.clip(N-N[0],-14,14)*('idle' not in name); h=0.46*w; t0,t1=np.radians(a),np.radians(a-side*ex); x+=side*h*(np.cos(t0)-np.cos(t1)); y+=side*h*(np.sin(t0)-np.sin(t1))+dy; a-=side*ex
        elif who in COATS:
            y+=TIP[name][1]
            if c['dir']==0:                # (from behind there's nothing but the knit hat's edge to go by)
                Q=[f and f[1] for f in capfit(c)]; m=np.median([q for q in Q if q is not None]); Q=np.array([m if q is None else q for q in Q])
                Q=(np.roll(Q,1)+4*Q+np.roll(Q,-1))/6
                P[:,1]=Q-Q[0]
        return turn4([(x+p[0],y+p[1],a+q,fl) for p,q in zip(P,N)]),w,cut,low
    if who in FRIEND or who in('dizzy','bella','ko'):
        if who in FRIEND:
            at,box,w,far=FRIEND[who]; fl=True
            if name not in SEED_ONLY:
                s0,o=canvas(C[who+'/stance']); tk=Track(s0[0],[box[0]+o[0],box[1]+o[1],box[2]+o[0],box[3]+o[1]],far); fr,o2=canvas(c); start=(tk.c[0]-o[0]+o2[0],tk.c[1]-o[1]+o2[1],0)
                F=follow(tk,fr,start,not c['loop']); S=[(x,y,a,fl,sc) for x,y,a,sc in carried(F,start[:2],(at[0]+o2[0],at[1]+o2[1],at[2]),o2)]
        elif who=='dizzy': w=DIZZY_W; fl=side>=0
        elif 'bella/map' in name: w=BELLA_MAP_W; fl=side>=0
        elif who=='bella': w=BELLA_W; fl=False
        else: w=KO_W[name.split('/')[1]]; fl=True
        if name=='tituba/curl': w=CURL_W
        sd=SEED.get(name,[])
        if who=='dizzy' and name[6:] in DIZ or 'bella/map' in name:
            d=DIZ[name[6:]] if who=='dizzy' else BEL[name.split('_',1)[1]]; fr,o=canvas(c); y=d[2] if len(d)>2 else int(np.where(fr[0][:,d[0]+o[0],3]>120)[0].min())-o[1]+5; sd=[(0,(d[0],y,d[1]),0,n-1)]
        if sd:
            fr,o=canvas(c)
            for i,at,a,b in sd:
                b=min(b,n-1); f2=fl if len(at)<4 else right(at); h=w*0.95; t=np.radians(at[2]); X,Y=at[0]+o[0]-np.sin(t)*h*0.35,at[1]+o[1]+np.cos(t)*h*0.35
                tk=Track(fr[i],[X-h*0.8,Y-h*0.62,X+h*0.8,Y+h*0.62],0); st0=(tk.c[0],tk.c[1],0)
                U=tk.run(fr[i:b+1],st0); D=tk.run(fr[a:i+1][::-1],st0)[::-1]; F=carried(D[:-1]+U,st0[:2],(at[0]+o[0],at[1]+o[1],at[2]),o)
                for k,(x,y,q,sc) in zip(range(a,b+1),F): S[k]=(x,y,q,f2,sc)
        low=[i for i,s in enumerate(S) if s and s[4]<0.3]; i=0
        while i<n:                          # a frame or three it lost, between ones it didn't: in even steps
            if S[i] and S[i][4]<0.3:
                j=i
                while j<n and S[j] and S[j][4]<0.3: j+=1
                if i and j<n and S[i-1] and S[j] and j-i<=3:
                    p,q=S[i-1],S[j]
                    for k in range(i,j): t=(k-i+1)/(j-i+1); S[k]=tuple(p[v]*(1-t)+q[v]*t for v in range(3))+(p[3],1)
                i=j
            else: i+=1
        S=[s and s[:4] for s in S]
    elif who.startswith('folk_'):
        r,cap=FOLK[who[5:]]; w=WK*r; F=fit(c,r,'line',8); cut=WCUT.get(who,CAP_CUT) if cap else None
        S=[f and (f[0]+side*(0 if cap else 1),f[1]-(0.1 if cap else 0.32)*r+(CAP_DOWN.get(name.split('/')[1],5.5)+LIL_DN.get(name.split('/')[1],0) if who in LILS else wcap(who,name)),-7*side if side else -4 if c['dir']==4 else 4,side>0 or c['dir']==4) for f in F]; low=[i for i,f in enumerate(F) if not f or f[2]<1.0]
        if who=='folk_lilw' and not name.endswith('_up'):          # (as low as her cap came in that frame, over her eyes as she walks)
            fr,(ox,oy)=canvas(c,60)
            for i,s in enumerate(S):
                if not s: continue
                cx=int(s[0]+ox); top=int(np.where(fr[i][:,max(0,cx-4):cx+5,3].max(1)>90)[0].min()); q=camo_of(fr[i],cx,top)
                if q: S[i]=(s[0],q[5]-oy-0.085*w+{0:3,1:4.2,7:4.2,3:3.6,5:3.6}.get(side and c['dir'],3.2),s[2],s[3])
    elif who.startswith('coat'):
        w=WK*R_[who]; F=capfit(c,who=='coatbatl'); fx,dy=(0,1) if who=='coatrun' and sl==2 else COAT[sl]; ang=np.median([f[2] for f in F if f])*(0.85 if who=='coatflute' else 0.62) if side else 4
        S=[f and (f[0]+side*fx,f[1]+dy,ang+((f[2]*0.62-ang)*0.5 if side and who!='coatflute' else 0),side>0) for f in F]; low=[i for i,f in enumerate(F) if not f]
    else:
        r=R_[who]; w=WK*r; F=fit(c,r,'bun' if who in('nb','nbrun','batlnb','mapkicknb','kneelnb') else 'hair'); cur=side
        turns=who in('batl','batlnb','batlsundress','pose','kaitlyn','moves') or who.endswith('flute'); off=NB[sl] if who in('nb','nbrun','mapkicknb','kneelnb') else (0,3) if who=='sundayflute' else (0,0)
        for i,f in enumerate(F):
            if not f: continue
            if turns and f[4]>60: cur=1 if f[3]>3 else -1 if f[3]<-3 else cur
            S[i]=(f[0]+cur*off[0],f[1]-UP*r+off[1],-8*cur if cur else 4,cur>0)
        low=[i for i,f in enumerate(F) if not f or f[2]<1.1]
    for K in HAND.get(name,[]):
        ks=sorted(K)
        for a,b in zip(ks,ks[1:]+[a+1 for a in ks[-1:]]):
            p=K[a]; q=K.get(b) or p
            for k in range(a,b):
                if p is None: S[k]=None
                else: t=(k-a)/(b-a); S[k]=tuple(p[j]*(1-t)+q[j]*t for j in range(3))+(right(p),)
    return turn4(steady([s and (s[0],s[1],s[2],bool(s[3])) for s in S],c['loop'])),w,cut,low
TAIL=[(243,14),(252,2),(285,2),(320,30),(372,86),(410,160),(428,180),(459,215),(459,262),(430,292),(385,292),(357,262),(357,222),(366,207),(328,151),(320,147),(303,144),(293,125),(270,76)]          # its end and bobble in hats_big, the px of it
def bobble_in(big,a=19,piv=(244,8)):
    """the big hat with its end swung in, so its bobble hangs over the brim: for her menu card, which is too narrow for the other"""
    H,W=big.shape[:2]; pre=big.astype('float32'); pre[...,:3]*=pre[...,3:]/255; m=np.zeros((H,W),'uint8'); cv2.fillPoly(m,[np.array(TAIL)*8],255,cv2.LINE_AA,3); m=m[...,None]/255.; b=cv2.copyMakeBorder(pre*(1-m),0,40,0,0,cv2.BORDER_CONSTANT)
    r=cv2.warpAffine(pre*m,cv2.getRotationMatrix2D(piv,-a,1),(W,H+40),flags=cv2.INTER_CUBIC).clip(0,255); o=b*(1-r[...,3:]/255)+r; o[...,:3]=o[...,:3]*255/np.maximum(o[...,3:],1); o=o.clip(0,255).astype('uint8')
    n,lab,st,_=cv2.connectedComponentsWithStats((o[...,3]>20).astype('uint8')); o[lab!=1+int(np.argmax(st[1:,4]))]=0; return o
def cutpoly(x,y,a,fl,w,cut):
    """what's taken off: a box over the brim's line, leaning with the hat; `before` is the way the face is, and there, past the brim's end, it comes down lower (cut's third, in brims: a lock of hair, a cap's edge); behind, past the brim's end, only what's well above it; the fourth: how far down under both the brim's ends when she faces us (her knit hat's corners)"""
    b,f=cut[:2]; lv=abs(a)<6; lo=(cut[2] if len(cut)>2 and not lv else 0)*w-1; e=cut[3]*w if len(cut)>3 and lv and fl else -1; s=1 if fl else -1; t=np.radians(a)
    return np.array([(x+u*np.cos(t)-v*np.sin(t),y+u*np.sin(t)+v*np.cos(t)) for u,v in [(-s*0.5*w,-1),(-s*0.5*w,e),(-s*0.38*w,e),(-s*0.38*w,-1),(s*0.38*w,-1),(s*0.38*w,e),(s*0.5*w,e),(s*0.5*w,-1),(s*min(0.58,f)*w,-1),(s*min(0.58,f)*w,lo),(s*f*w,lo),(s*f*w,-1.35*w),(-s*b*w,-1.35*w),(-s*b*w,-0.3*w),(-s*0.5*w,-0.3*w)]])
# Lil's cap comes off under it (the user, Dec 24: with its bill showing it looked off): how much further down the hat comes then (px), by row
LIL_DN={'walk_southeast':3.5,'walk_southwest':4,'walk_northeast':1.5,'walk_northwest':1.5,'walk_down':1,'walk_east':1,'walk_west':1.5,'idle_northeast':1,'idle_northwest':1,'act_sort_down':1.5}
def camo_of(im,cx,top):
    """Lil's winter cap in a frame: its pixels, and how low it comes over the middle of her head. cx, top: about her head's middle, and its top"""
    H,S,V=hsv(im); A=im[...,3]>60; h,w=A.shape; yy,xx=np.mgrid[:h,:w]; box=(abs(xx-cx)<32)&(yy>top-6)&(yy<top+30)
    hair=((H<=14)|(H>=175))&(S>125)&(V>70); skin=(H>=4)&(H<=17)&(S>62)&(S<=150)&(V>150); white=(V>212)&(S<40); blue=(H>95)&(H<125)&(S>110)
    c=(A&box&~hair&~skin&~white&~blue&(V>58)&(S<115)).astype('u1'); o=cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((3,3),'u1')); n,l,st,_=cv2.connectedComponentsWithStats(o,connectivity=8)
    if n<2: return None
    m=l==1+int(np.argmax(st[1:,4])); m=(cv2.dilate(m.astype('u1'),np.ones((3,3),'u1'))&c)>0
    low=[np.where(m[:,x])[0].max() for x in range(max(0,cx-7),min(w,cx+8)) if m[:,x].any()]
    return m,hair,skin,white,blue,(int(np.percentile(low,70)) if low else top+16)
def billless(im,cx,cy,face):
    """Lil's winter frame without her cap: it goes, bill and all, and the dark line round it; her hair, face and white band stay"""
    top=int(np.where(im[:,max(0,cx-4):cx+5,3].max(1)>90)[0].min()); q=camo_of(im,cx,top)
    if q is None: return im
    m,hair,skin,white,blue,low=q; V=hsv(im)[2]; h,w=m.shape; yy=np.arange(h)[:,None]; keep=hair|skin|white|blue
    out=im.copy(); line=(im[...,3]>0)&~keep&(V<110); g=m.copy()
    for _ in range(3): g=g|((cv2.dilate(g.astype('u1'),np.ones((3,3),'u1'))>0)&line&(yy<low+4))
    out[g]=0
    for x in range(max(0,cx-17),min(w,cx+18)):          # (her brow and her band carried up under the hat, where there's any of her just below)
        r=np.where(g[:,x])[0]
        if not len(r): continue
        y=r.max(); u=next((v for v in range(y+1,min(h,y+4)) if (skin|white)[v,x] and out[v,x,3]>90),None)
        if u is not None and u>low-5: out[max(0,low-6):u,x]=out[u,x]
    a=(out[...,3]>40).astype('u1'); n,l,st,_=cv2.connectedComponentsWithStats(a,connectivity=8); out[np.isin(l,[i for i in range(1,n) if st[i,4]<60])]=0
    return out
def capless(im,cx,cy,face):
    """Lil's frame without her cap: where it was over her head, her hair carried up; its bill past her brow gone. cx,cy: about her head's middle; face: -1 left, 1 right, 0 toward or away"""
    H,S,V=hsv(im); A=im[...,3]>90; h,w=A.shape; e=np.ones((3,3),'u1'); yy,xx=np.mgrid[:h,:w]; box=(abs(xx-cx)<30)&(yy>cy-26)&(yy<cy+15)
    hair=A&(((H<=14)|(H>=175))&(S>125)&(V>70)); skin=A&(H>=4)&(H<=17)&(S>45)&(S<=140)&(V>165)&~((S<75)&(V<215))
    c=(A&box&~hair&~skin&(S<125)).astype('u1'); core=cv2.morphologyEx(c,cv2.MORPH_OPEN,e); n,l,st,ce=cv2.connectedComponentsWithStats(core,connectivity=4)
    if n<2: return im
    keep=np.isin(l,[i for i in range(1,n) if st[i,4]>=12 and st[i,1]<cy+3 and ce[i][1]<cy+5])
    m=keep.astype('u1')
    for _ in range(2): m=cv2.dilate(m,e)&c
    m=(m>0)|((cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),'u1'))>0)&A&~hair)      # (its palest bits, taken for skin)
    if not m.any(): return im
    out=im.copy(); bot=np.array([np.where(m[:,x])[0].max() if m[:,x].any() else -1 for x in range(w)])
    # her brow: how far forward her face (or, from behind, her hair) comes just under the cap
    lim=None
    if face:
        near=abs(xx-cx)<17; T=(skin|hair)&~m&near; X=[]
        for y in range(cy,cy+14):
            r=np.where(T[y])[0]
            if len(r): X.append(r.max() if face>0 else r.min())
        if X: X=sorted(X,reverse=face<0); lim=X[int(len(X)*0.8)]+face
    line=A&(V<95)&~hair&~skin          # (the painted dark line round things)
    for x in range(max(0,cx-26),min(w,cx+27)):
        if lim is not None and (x-lim)*face>0:              # (the bill and its line, out past her brow)
            col=np.where((m[:,x]|((im[:,x,3]>0)&(yy[:,x]<=(bot[x]+1 if bot[x]>=0 else cy-4))))&(yy[:,x]>cy-27))[0]; out[col,x]=0; continue
        if bot[x]<0: continue
        y1=bot[x]
        while y1+1<h and y1<bot[x]+3 and line[y1+1,x]: y1+=1          # (the cap's own lower line)
        q=None
        for d in range(0,9):
            g=[(y2,x2) for x2 in ((x,) if d==0 else (x-d,x+d)) if 0<=x2<w for y2 in range(y1+1,min(h,y1+7)) if hair[y2,x2] and not m[y2,x2]]
            if g: q=im[g[0][0],g[0][1],:3].astype(float); break
        if q is None: continue
        for y in range(max(0,cy-26),y1+1):
            if A[y,x] and (m[y,x] or y>bot[x]-3): out[y,x,:3]=np.clip(q*(0.88 if y>y1-4 else 0.72),0,255); out[y,x,3]=im[y,x,3]
    if lim is not None:
        for y in range(cy-26,int(bot.max())+3):              # (a dark line down her brow again)
            if 0<=y<h and out[y,lim,3]>90: out[y,lim,:3]=(22,22,30)
    a=(out[...,3]>40).astype('u1'); n,l,st,_=cv2.connectedComponentsWithStats(a,connectivity=8); out[np.isin(l,[i for i in range(1,n) if st[i,4]<14])]=0
    return out
_S={}
LINE={'dcombo':1,'dcombo2':1,'dracula':1,'dposes':1,'party':1,'special':1,'curl':1}      # the outline's width, 1.25 for the rest
def wcap(who,name):
    Q=WCAP.get(who,{}); r=name.split('/')[1]; return Q.get(r,Q.get(r.split('_')[-1],Q.get('all',0)))
def spr1(w,a,fl,t):
    k=(round(w,1),a,fl,t)
    if k not in _S: _S[k]=spr(w,a,fl,t)
    return _S[k]
def put(im,s,x,y):
    h,w=s.shape[:2]; H,W=im.shape[:2]; x0,y0=max(0,x),max(0,y); x1,y1=min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0: return
    q=s[y0-y:y1-y,x0-x:x1-x]; a=q[...,3:]/255.; im[y0:y1,x0:x1]=(im[y0:y1,x0:x1]*(1-a)+q[...,:3]*a).astype('uint8')
def look(name,C,z,ruler=False,sel=None):
    c=C[name]; S,w,cut,low=place(name,C) if not ruler else ([None]*len(c['f']),0,None,[]); fr,(ox,oy)=canvas(c,60); out=[]
    P=[s for s in S if s]; x0,y0,x1,y1=0,0,fr[0].shape[1],fr[0].shape[0]
    if P: g=w*1.7; x0,x1=[int(np.clip(v,0,x1)) for v in (min(p[0] for p in P)+ox-g,max(p[0] for p in P)+ox+g)]; y0,y1=[int(np.clip(v,0,y1)) for v in (min(p[1] for p in P)+oy-g,max(p[1] for p in P)+oy+g*1.1)]
    for i in sel or range(len(fr)):
        im=fr[i]; s=S[i]
        if s and name.split('/')[0] in LILS: im=(billless if name.startswith('folk_lilw') else capless)(im,int(s[0]+ox),int(s[1]+oy)+4,SIDE.get(c['dir'],0))
        if s and cut and not name.startswith('folk_lilw'): im=im.copy(); cv2.fillPoly(im,[np.round(cutpoly(s[0]+ox,s[1]+oy,s[2],s[3],w,cut)).astype(int)],(0,0,0,0))
        im=on(im)
        if s: p,(ax,ay)=spr1(w,s[2],s[3],LINE.get(c['set'],1.25)); put(im,p,int(round(s[0]+ox-ax)),int(round(s[1]+oy-ay)))
        im=cv2.resize(im[y0:y1,x0:x1],None,fx=z,fy=z,interpolation=cv2.INTER_NEAREST)
        if ruler:
            for q in range(-400,500,10):
                X,Y=int((q+ox-x0)*z),int((q+oy-y0)*z); d=0.62 if q%50==0 else 0.85
                if 0<=X<im.shape[1]: im[:,X]=im[:,X]*d; q%20 or cv2.putText(im,str(q),(X+1,9),0,0.3,(0,0,120),1)
                if 0<=Y<im.shape[0]: im[Y]=im[Y]*d; q%20 or cv2.putText(im,str(q),(1,Y-1),0,0.3,(120,0,0),1)
        cv2.putText(im,'%s%d'%(name.split('/')[1]+' ' if i==0 or sel else '',i),(3,im.shape[0]-4),0,0.38,(0,0,255) if i in low else (0,0,0),1); im[-1]=0; im[:,-1]=0; out.append(im)
    cols=min(len(out),max(1,int(2000/out[0].shape[1])))
    while len(out)%cols: out.append(np.full_like(out[0],40))
    return np.vstack([np.hstack(out[i:i+cols]) for i in range(0,len(out),cols)])
if __name__=='__main__':
    A=sys.argv[1:]; C=clips()
    if A and A[0] in('--check','--ruler'):
        # a clip may carry frames, name:from:to:step ; z=2 sets the scale ; out=name.png the file
        d=A[1]; z=2; L=[]; fn='hats.png'; os.makedirs(d,exist_ok=True)
        for a in A[2:]:
            if a.startswith('z='): z=float(a[2:]); continue
            if a.startswith('out='): fn=a[4:]; continue
            p=a.split(':'); N=[n for n in C if n==p[0]] or [n for n in C if n.startswith(p[0])]
            for n in N:
                sel=list(range(int(p[1] or 0),min(int(p[2] or 999),len(C[n]['f'])),int(p[3]) if len(p)>3 else 1)) if len(p)>2 else None
                L.append(look(n,C,z,A[0]=='--ruler',sel)); print(n,L[-1].shape[:2],flush=True)
        W=max(l.shape[1] for l in L); cv2.imwrite(d+'/'+fn,np.vstack([cv2.copyMakeBorder(l,0,3,0,W-l.shape[1],cv2.BORDER_CONSTANT) for l in L])); sys.exit()
    # everything: each hat needed, once (its size, line, turn and way), packed; and for every frame which one and where, from the frame's own top left
    SETS={}; SP=[]; ID={}; bad=0; FOLK_NAME={"cap'n":"Cap'n",'chason':'Chason','doc':'Doc','docw':'Doc','ginger':'Ginger','gingerw':'Ginger','lil':'Lil','phil':'Phil','ruby':'Ruby','scooter':'Scooter','lilw':'Lil','philw':'Phil','rubyw':'Ruby','scooterw':'Scooter',"cap'nw":"Cap'n",'chasonw':'Chason','dracula':'dracula'}
    for name in sorted(C,key=lambda n:C[n]['img']):
        c=C[name]; S,w,cut,low=place(name,C); t=LINE.get(c['set'],1.25); who=name.split('/')[0]; own={'ko':name.split('/')[1],'folk_dracula':'dracula'}.get(who) or (who if who in FRIEND or who in('dizzy','bella') else FOLK_NAME[who[5:]] if who.startswith('folk_') else 'kaitlyn'); own='kaitlyn' if own in('nb','sundress','coat') else own
        Q=SETS.setdefault(c['set']+('' if c['set'] not in('party','special','ko') else ':'+own),{'img':c['img'].split('/')[-1],'who':own,'w':round(w,1),'f':{}})
        if cut: Q['cut']=[round(v*w,1) for v in (*cut[:2],0.58)]+[round((cut[2] if len(cut)>2 else 0)*w-1,1)]+[round(v*w,1) for v in cut[3:]]
        if who in LILS:              # (each frame a patch of its own: her head without her cap, the hat on it: 87-hats.js draws it in place of what's there)
            Q.pop('cut',None); fr,(ox,oy)=canvas(c,60)
            for r,s,im in zip(c['f'],S,fr):
                if not s or (r[0],r[1]) in Q['f']: continue
                X,Y=int(s[0]+ox),int(s[1]+oy); o=(billless if who=='folk_lilw' else capless)(im,X,Y+4,SIDE.get(c['dir'],0)); chg=(o!=im).any(2); who=='folk_lilw' or cv2.fillPoly(o,[np.round(cutpoly(s[0]+ox,s[1]+oy,s[2],s[3],w,cut)).astype(int)],(0,0,0,0)); chg|=(o!=im).any(2)
                p,(ax,ay)=spr1(w,s[2],s[3],t); hx,hy=int(round(s[0]+ox-ax)),int(round(s[1]+oy-ay)); ph,pw=p.shape[:2]; z=o[hy:hy+ph,hx:hx+pw].astype('float32'); a=p[...,3:]/255.; b=z[...,3:]/255.; al=a+b*(1-a)
                o[hy:hy+ph,hx:hx+pw]=np.dstack([(p[...,:3]*a+z[...,:3]*b*(1-a))/np.maximum(al,1e-4),al*255]).round().clip(0,255).astype('uint8')
                ys,xs=np.where(chg); hs=np.where(p[...,3]>0); x0,x1,y0,y1=min(xs.min(),hx+hs[1].min())-2,max(xs.max(),hx+hs[1].max())+3,min(ys.min(),hy+hs[0].min())-2,max(ys.max(),hy+hs[0].max())+3
                Q['f'][r[0],r[1]]=(len(SP),int(x0-ox-r[4]),int(y0-oy-r[5])); SP.append((o[y0:y1,x0:x1].copy(),0,0,0,0,1))
            print(name,len(c['f']),'patched',flush=True); continue
        for r,s in zip(c['f'],S):
            if not s: continue
            k=(round(w,1),t,s[2],s[3])
            if k not in ID: ID[k]=len(SP); im,(ax,ay)=spr(w,s[2],s[3],t); SP.append((im,ax,ay,s[2],int(s[3])))
            _,ax,ay=SP[ID[k]][:3]; v=(ID[k],int(round(s[0]-ax-r[4])),int(round(s[1]-ay-r[5]))); o=Q['f'].get((r[0],r[1]))
            if o is None: Q['f'][r[0],r[1]]=v
            elif abs(o[1]-v[1])+abs(o[2]-v[2])>6: bad+=1
        print(name,len(c['f']),'unsure %s'%low if low else '',flush=True)
    W=1024; x=y=h=0; R=[]
    for i in sorted(range(len(SP)),key=lambda i:-SP[i][0].shape[0]):
        a=SP[i][0]
        if x+a.shape[1]+1>W: x=0; y+=h+1; h=0
        R.append((i,x,y)); x+=a.shape[1]+1; h=max(h,a.shape[0])
    A=np.zeros((y+h,W,4),'uint8'); T=[None]*len(SP)
    for i,x,y in R: a,ax,ay,q,fl,*pt=SP[i]; A[y:y+a.shape[0],x:x+a.shape[1]]=a; T[i]=[x,y,a.shape[1],a.shape[0],ax,ay,q,fl]+pt
    print(len(SP),A.shape); cv2.imwrite(G+'assets/sprites/hats.webp',A,[cv2.IMWRITE_WEBP_QUALITY,101])
    big,(bx,by)=spr(360,0,False,0); near=bobble_in(big); bh=len(big); cv2.imwrite(G+'assets/sprites/hats_big.webp',np.vstack([big,near]),[cv2.IMWRITE_WEBP_QUALITY,94])
    out={'img':'assets/sprites/hats.webp','big':['assets/sprites/hats_big.webp',360,bx,by,big.shape[1],bh,len(near)],'spr':T,'sets':{k:dict([(a,b) for a,b in v.items() if a!='f']+[('f',[z for (sx,sy),q in v['f'].items() for z in (sx,sy)+q])]) for k,v in SETS.items()},'port':PORT}
    open(G+'js/data/hats.js','w',encoding='utf8',newline='\n').write('/* made by tools/build_hats.py: the Santa hats (87-hats.js). spr: [x,y,w,h, the brim\'s middle in it, turn, flipped(, 1: a patch, drawn in place of what\'s there)]; sets: by sheet, f: a frame\'s x,y in its sheet, which hat, where from the frame\'s top left; port: the portraits */\nconst HATS='+json.dumps(out,separators=(',',':'),ensure_ascii=False,default=lambda v:v.item())+';\n')
    print(len(SP),'hats',A.shape,sum(len(v['f']) for v in SETS.values()),'frames; shared frames that differ:',bad)
