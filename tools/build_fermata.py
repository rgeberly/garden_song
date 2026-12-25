"""the Fermata's wheel, so it can turn by itself (js/92-fermata.js, drawWheel): from the quarterdeck's painting and its cut-out wheel
(the art folder's maps/ship/quarterdeck.png, quarterdeck_props.png), three pictures side by side in assets/sprites/ship_wheel.webp:
what's behind the wheel (its spokes and handles filled in), the wheel alone (the part hidden by its post made from the rest: it's the same
every eighth of a turn), and its post. python tools/build_fermata.py [--check FILE]. Run it again if the painting or its props change.
X0,Y0,W,H: the piece of the painting; C: the wheel's middle there; all in painting px (4032 across: 900 world px)."""
import sys,cv2,numpy as np
A='C:/kaitlyns-garden-song-art/maps/ship/'; X0,Y0,W,H=2250,385,520,595; K=4032/900
im=cv2.imread(A+'quarterdeck.png').astype(np.float32); pr=cv2.imread(A+'quarterdeck_props.png',-1)
im=im[Y0:Y0+H,X0:X0+W]; al=pr[Y0:Y0+H,X0:X0+W,3].astype(np.float32)/255
# the post, traced in px of a 1000 px picture of world (480,70)-(640,230): (x,y) there -> here
at=lambda q:[((480+x/6.25)*K-X0,(70+y/6.25)*K-Y0) for x,y in q]
hub=at([(468,482)])[0]; R=82/6.25*K
front=at([(410,470),(413,540),(405,620),(392,688),(362,728),(338,762),(331,806),(588,842),(594,792),(566,730),(545,660),(538,560),(562,500),(561,450),(545,415),(510,396),(468,398),(430,425)])
back=at([(536,545),(552,552),(566,590),(568,680),(590,735),(624,772),(600,790),(560,730),(540,660)]); base=at([(250,800),(300,728),(345,728),(345,800),(585,800),(585,765),(688,768),(690,800),(632,914),(240,860)])
S=np.zeros((H,W),np.uint8)
for p in (front,back,base): cv2.fillPoly(S,[np.array(p,np.float32).round().astype(np.int32)],255)
cv2.circle(S,(int(hub[0]),int(hub[1])),int(66/6.25*K),255,-1)
post=(S>0)
C=at([(494,455)])[0]; yy,xx=np.mgrid[0:H,0:W]; r=np.hypot(xx-C[0],yy-C[1]); wheel=(al>0.3)&~post&(r<350/6.25*K)&(yy<at([(0,730)])[0][1])
# pieces of the rail or deck the cut took with it aren't the wheel: only what's joined to the rim
n,lab,st,_=cv2.connectedComponentsWithStats(wheel.astype(np.uint8),connectivity=8)
wheel=np.isin(lab,[i for i in range(1,n) if st[i,4]>120])
rgba=np.dstack([im,al*255*wheel]).astype(np.float32); full=rgba.copy()
# what its post hides (and a little round it): from the same place an eighth of a turn on, or two, or three...
near=cv2.dilate(post.astype(np.uint8),np.ones((3,3)),iterations=2)>0; need=near&(r<350/6.25*K); have=~near
P=rgba.copy(); P[...,:3]*=P[...,3:]/255
F=P.copy(); done=~need
for right in (0,1):                                  # each side from its own side, the nearest part first, so the light on the rim stays even
    for k in ((1,2,3,7,6,5,4) if right else (7,6,5,1,2,3,4)):
        M=cv2.getRotationMatrix2D(C,-45*k,1); q=cv2.warpAffine(P,M,(W,H),flags=cv2.INTER_CUBIC); h=cv2.warpAffine(have.astype(np.float32),M,(W,H))>0.99
        t=~done&h&((xx>=C[0])==bool(right)); F[t]=q[t]; done|=t
# (and their joins softened)
w=cv2.GaussianBlur(cv2.dilate(need.astype(np.uint8),np.ones((3,3)),iterations=1).astype(np.float32),(0,0),1.2)[...,None]; B0=cv2.GaussianBlur(F,(0,0),0.8); e=cv2.morphologyEx(need.astype(np.uint8),cv2.MORPH_GRADIENT,np.ones((5,5)))[...,None]>0; F=np.where(e,B0,F)
F=np.clip(F,0,255); a=F[...,3:]; F[...,:3]=np.where(a>1,F[...,:3]*255/np.maximum(a,1),0); F=np.clip(F,0,255)
# behind it: spokes, rim and handles filled in
m=cv2.dilate((wheel|(post&(r<250/6.25*K)&(yy<at([(0,690)])[0][1]))).astype(np.uint8),np.ones((3,3)),iterations=3)
bg=cv2.inpaint(im.astype(np.uint8),m,7,cv2.INPAINT_TELEA); fa=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3)),iterations=2).astype(np.float32),(0,0),1.6)*255
sheet=np.zeros((H,W*3,4),np.uint8); sheet[:,:W,:3]=bg; sheet[:,:W,3]=np.clip(fa,0,255); sheet[:,W:2*W]=F.astype(np.uint8); sheet[:,2*W:,:3]=im; sheet[:,2*W:,3]=(np.maximum(al,cv2.erode(S,np.ones((5,5))).astype(np.float32)/255)*(cv2.dilate(S,np.ones((3,3)),iterations=2)>0)*255).astype(np.uint8)
cv2.imwrite('assets/sprites/ship_wheel.webp',sheet,[cv2.IMWRITE_WEBP_QUALITY,92])
print('SHIP_WHEEL',[X0,Y0,W,H],'middle',[round(C[0],1),round(C[1],1)])
if '--check' in sys.argv:
    out=[]
    for ang in (0,-14,14,24):
        o=im.copy(); 
        def lay(p): 
            global o
            o=o*(1-p[...,3:].astype(np.float32)/255)+p[...,:3].astype(np.float32)*(p[...,3:].astype(np.float32)/255)
        lay(sheet[:,:W]); f=sheet[:,W:2*W].astype(np.float32); f[...,:3]*=f[...,3:]/255; q=cv2.warpAffine(f,cv2.getRotationMatrix2D(C,ang,1),(W,H)); o=o*(1-q[...,3:]/255)+q[...,:3]; lay(sheet[:,2*W:]); out.append(o)
    cv2.imwrite(sys.argv[sys.argv.index('--check')+1],np.hstack([sheet[:,:W,:3].astype(np.float32)]+out)[:, :].astype(np.uint8))
# ---- the gun deck's three hammocks, so they can rock (js/92-fermata.js, drawHammocks): from the game's own painting (assets/places/gundeck.jpg), each what's behind it
# (filled in: only a sliver of it ever shows) over the hammock cut out, side by side in assets/sprites/ship_hammocks.webp. HM: where the piece starts, its outline (3 px a px from there)
HM=[((330,30),[(158,262),(172,258),(190,292),(225,312),(300,350),(372,384),(386,378),(404,392),(470,412),(540,426),(620,432),(700,426),(780,408),(850,380),(955,330),(1060,262),(1110,215),(1220,95),(1228,104),(1150,200),(1085,285),(1050,335),(1000,400),(950,460),(900,510),(872,522),(866,566),(850,528),(780,575),(720,594),(695,585),(600,572),(570,582),(540,560),(510,546),(508,592),(492,555),(440,528),(410,505),(330,440),(225,340),(160,292)]),
    ((1310,90),[(100,115),(118,118),(135,190),(150,222),(215,275),(285,338),(340,385),(400,425),(470,455),(540,470),(600,472),(700,462),(780,435),(815,418),(822,430),(800,458),(740,505),(680,552),(600,590),(520,618),(500,612),(478,650),(465,618),(420,608),(370,585),(328,558),(300,528),(275,550),(255,500),(215,410),(196,402),(198,380),(160,285),(145,240),(105,180),(95,130)]),
    ((1740,160),[(115,130),(128,130),(165,240),(205,342),(240,370),(330,460),(400,530),(485,600),(560,650),(640,680),(720,695),(835,698),(930,685),(1010,655),(1070,625),(1080,640),(1030,675),(950,720),(860,770),(780,812),(740,828),(690,855),(640,855),(610,845),(570,860),(555,835),(500,822),(440,808),(390,770),(340,728),(325,690),(293,685),(270,610),(240,530),(215,470),(195,370),(165,300),(145,250)])]
g=cv2.imread('assets/places/gundeck.jpg'); M=[]
for (ox,oy),p in HM:
    m=np.zeros(g.shape[:2],np.uint8); cv2.fillPoly(m,[np.array([(ox+x/3,oy+y/3) for x,y in p]).round().astype(np.int32)],255); m=cv2.dilate(m,np.ones((3,3),np.uint8)); ys,xs=np.nonzero(m); M.append((m,xs.min()-8,ys.min()-8,xs.max()+9,ys.max()+9))
hh=max(q[4]-q[2] for q in M); ww=sum(q[3]-q[1] for q in M); out=np.zeros((hh*2,ww,4),np.uint8); X=0; meta=[]
for m,x0,y0,x1,y1 in M:
    P=(slice(max(0,y0-30),y1+30),slice(max(0,x0-30),x1+30)); big=cv2.dilate(m,np.ones((5,5),np.uint8)); full=g.copy(); full[P]=cv2.inpaint(g[P],big[P],5,cv2.INPAINT_TELEA)
    w,h=x1-x0,y1-y0; s=(slice(y0,y1),slice(x0,x1)); out[:h,X:X+w,:3]=full[s]; out[:h,X:X+w,3]=cv2.GaussianBlur(big,(0,0),1.2)[s]; out[hh:hh+h,X:X+w,:3]=g[s]; out[hh:hh+h,X:X+w,3]=cv2.GaussianBlur(m,(0,0),0.8)[s]; meta.append([int(X),int(x0),int(y0),int(w),int(h)]); X+=w
cv2.imwrite('assets/sprites/ship_hammocks.webp',out,[cv2.IMWRITE_WEBP_QUALITY,90]); print('HAMMOCKS',hh,meta)
