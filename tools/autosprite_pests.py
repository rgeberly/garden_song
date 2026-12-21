"""Puts pests made in AutoSprite (Dec 20, 2026) into the art folder: overnight/anim/<Name>/<kind>.png (256 px cells, 5 across, 25 frames) ->
enemies/<name>/<name>-<stance|walk|attack>-spritesheet.png, all facing left, and the still picture enemies/<name>.png from overnight/mon/<Name>.png.
Where a tail or snout ran off its cell's side the cut end is rounded, and a thin feeler the background remover left speckled is one colour again."""
import cv2,numpy as np,os,sys,json
ART='C:/kaitlyns-garden-song-art/enemies/'; IN='overnight/'
# folder name: AutoSprite name, faces right?, thin parts' colour (BGR)
P={'bingbong':('Bingbong',0,None),'green iguana':('Green Iguana',0,None),'frigatebird':('Magnificent Frigatebird',0,None),'moray eel':('Moray Eel',0,None),
 'reef octopus':('Reef Octopus',0,None),'palmetto bug':('Palmetto Bug',0,(26,52,110)),'alligator':('Alligator',0,None),'cottonmouth':('Cottonmouth',1,None),
 'mosquito swarm':('Mosquito Swarm',1,None),'armadillo':('Armadillo',1,None),'nutria':('Nutria',1,None),'possum':('Possum',1,None),'bat swarm':('Bat Swarm',1,None),
 'cave cricket':('Cave Cricket',0,(86,128,176)),'mourner':('The Mourner',0,None),'blind crayfish':('Blind Crayfish',0,None),'mudpuppy':('Mudpuppy',0,None),
 'jack in the box':('Jack-in-the-Box',0,None),'bilge rat':('Bilge Rat',0,None),'barnacle back':('Barnacle Back',0,None),'drowned deckhand':('Drowned Deckhand',0,None),
 'dead gull':('Dead Gull',0,None),'candle wisp':('Candle Wisp',0,None),'bookworm':('Bookworm',0,None),'loose cannon':('Loose Cannon',0,None),'hardtack weevils':('Hardtack Weevils',0,None),
 'root hand':('Root Hand',0,None),'glow moth':('Glow Moth',0,None),'mole cricket':('Mole Cricket',0,None),'blight grub':('Blight Grub',0,None),'bramble knot':('Bramble Knot',0,None),
 'pill bug':('Giant Pill Bug',0,None),'bramble hound':('Bramble Hound',0,None),'echo':('The Echo',0,None),'cicada':('Seventeen-Year Cicada',0,None),'tin drummer':('Tin Drummer',0,None),
 'hornworm':('Hornworm',0,None),'clay children':('Clay Children',0,None),
 'gnome':('Zombie Gnome',0,None),'mole':('Grave Mole',0,None),'scarecrow':('Possessed Scarecrow',0,None),'pumpkin':('Prize Pumpkin',0,None),
 'doll':('The Doll',0,None),'doll left':('The Doll',0,None),'doll right':('The Doll',0,None),'captain':('The Ghost Captain',0,None),
 'florida man':('Florida Man',0,None),'kathmandu':('Kathmandu',0,None)}
TWO={'pumpkin','doll','captain','florida man','kathmandu'}          # (two attacks: attack and attack2)
WHITE={'gnome','doll','pumpkin'}     # (nothing on them is pure white: what's there is background, or a swipe drawn solid)
KIND={'stance':['battle stance'],'walk':['walk'],'attack':['attack 2','attack']}; EXTRA={'possum':{'dead':'play dead'},'pumpkin':{'attack2':'attack 2'},'doll':{'attack2':'attack 2'},'captain':{'attack2':'attack 2','kneel':'kneel'},'florida man':{'attack2':'attack 2'},'kathmandu':{'attack2':'attack 2'}}
HALF={'doll left':'left half','doll right':'right half'}          # (animations of the doll's own, under these names)
def unwhite(c,least=4,v=226):
    m=((c[...,:3].min(2)>v)&(c[...,3]>40)).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=8); k=np.isin(l,[i for i in range(1,n) if s[i,4]>=least])
    if k.any():
        near=cv2.dilate(k.astype(np.uint8),np.ones((13,13),np.uint8))>0; p=c[...,:3].astype(int); c[cv2.dilate(k.astype(np.uint8),np.ones((3,3),np.uint8))*(p.min(2)>150)>0]=0
        c[near&(p.min(2)>125)&(np.ptp(p,axis=2)<46)]=0                    # (its pale rim)
        n,l,s,_=cv2.connectedComponentsWithStats((c[...,3]>40).astype(np.uint8),connectivity=8); c[np.isin(l,[i for i in range(1,n) if s[i,4]<40 and near[l==i].any()])]=0
    return c
GAPS={'florida man'}          # (background showing through his lawn chair, left white: big flat patches of it)
def gaps(c):
    m=((c[...,:3].min(2)>240)&(c[...,3]>200)).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=4); k=np.isin(l,[i for i in range(1,n) if s[i,4]>=26])
    c[(cv2.dilate(k.astype(np.uint8),np.ones((3,3),np.uint8))>0)&(c[...,:3].min(2)>190)]=0; return c
def cells(p):
    a=cv2.imread(p,-1); j=json.load(open(p[:-4]+'.json')); F=j['frames']; F=[F[str(i)] if isinstance(F,dict) else F[i] for i in range(len(F))]; F=[q.get('frame',q) for q in F]
    return [a[q['y']:q['y']+q['h'],q['x']:q['x']+q['w']].copy() for q in F]
def round_cut(c,N=12):
    N=N*c.shape[0]//256
    for side in 'LR':
        d=c[:,::-1] if side=='R' else c; col=d[:,0,3]>60
        if col.sum()<=2: continue
        n,l,s,ce=cv2.connectedComponentsWithStats(col.astype(np.uint8).reshape(-1,1),8)
        for i in range(1,n):
            y0,h=s[i,1],s[i,3]
            if h<3: continue
            m=min(N,max(4,h//2)); cy=y0+h/2
            for x in range(m):
                r=(h/2+1.5)*np.sqrt(max(0,1-((m-x)/m)**2)); y=np.arange(max(0,y0-12),min(c.shape[0],y0+h+12)); d[y[np.abs(y-cy)>r],x,3]=0
    return c
def thin(c,col):
    m=(c[...,3]>40).astype(np.uint8); o=cv2.morphologyEx(m,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4*c.shape[0]//256,)*2)); t=(m>0)&(cv2.dilate(o,np.ones((3,3)))==0)
    sat=c[...,:3].astype(int); odd=t.copy(); g=np.array(col); c[odd,:3]=np.clip(g*0.9+(sat[odd].mean(1,keepdims=True)-120)*0.15,0,255).astype(np.uint8); c[odd,3]=np.maximum(c[odd,3],200); return c
def sheet(L):
    H=int(np.ceil(len(L)/5)); C=L[0].shape[0]; S=np.zeros((H*C,C*5,4),np.uint8)
    for i,c in enumerate(L): S[(i//5)*C:(i//5)*C+C,(i%5)*C:(i%5)*C+C]=c
    return S
if __name__=='__main__':
    for name in sys.argv[1:] or P:
        src,right,col=P[name]; got=[]
        for k,opts in ({'stance':[HALF[name]+' stance'],'attack':[HALF[name]+' attack']} if name in HALF else {**KIND,**({'attack':['attack']} if name in TWO else {}),**{a:[b] for a,b in EXTRA.get(name,{}).items()}}).items():
            p=next((IN+f'{d}/{src}/{o}.png' for d in ('hi','anim') for o in opts if os.path.exists(IN+f'{d}/{src}/{o}.png')),None)          # (hi: cut again at 512 px)
            if not p: continue
            L=cells(p); L=[gaps(c) for c in L] if name in GAPS and k!='stance' else L; L=[unwhite(c) for c in L] if name in WHITE else [unwhite(c,30,249) for c in L] if name in HALF else L; L=[thin(c,col) if col else c for c in L]; L=[round_cut(c) for c in L]; L=[c[:,::-1] for c in L] if right else L
            os.makedirs(ART+name,exist_ok=True); cv2.imwrite(ART+f'{name}/{name}-{k}-spritesheet.png',sheet(L)); got.append(k)
        if not got: print(name,'nothing yet'); continue
        if not os.path.exists(ART+name+'.png'): cv2.imwrite(ART+name+'.png',cv2.imread(IN+f'mon/{name.title() if name in HALF else src}.png',-1))
        print(name,got)
