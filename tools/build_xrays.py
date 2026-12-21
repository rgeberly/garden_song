"""Doc's films for the light box (js/53-chests.js, filmPic): the art folder's people/Doc McSleepy/props/xray <name>.png, each a plate on white,
cut from the white and made assets/sprites/xray_<name, underscores>.webp, 560 px tall.
    python tools/build_xrays.py [names]      (no names: every one that has no picture in the game yet)"""
import cv2,glob,os,sys,numpy as np
ART='C:/kaitlyns-garden-song-art/people/Doc McSleepy/props/'; OUT='assets/sprites/'; H=560
def cut(p):
    a=cv2.imread(p,cv2.IMREAD_UNCHANGED); 
    if a.shape[2]==4: x=a[...,3:]/255.; a=(a[...,:3]*x+255*(1-x)).astype('uint8')
    h,w=a.shape[:2]; m=np.zeros((h+2,w+2),np.uint8); g=a.copy()
    for x in range(0,w,16):
        for y in (0,h-1):
            if m[y+1,x+1]==0 and a[y,x].min()>235: cv2.floodFill(g,m,(x,y),0,(7,)*3,(7,)*3,8|cv2.FLOODFILL_MASK_ONLY|cv2.FLOODFILL_FIXED_RANGE|(255<<8))
    fg=(m[1:-1,1:-1]==0).astype(np.uint8)
    fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(fg,8); fg=np.isin(l,[i for i in range(1,n) if s[i,4]>h*w*0.004]).astype(np.uint8)
    fg=cv2.erode(fg,np.ones((3,3),np.uint8)); al=cv2.GaussianBlur(fg.astype(np.float32),(0,0),0.8)
    ys,xs=np.where(fg); y0,y1,x0,x1=max(0,ys.min()-2),ys.max()+3,max(0,xs.min()-2),xs.max()+3
    return np.dstack([a,(al*255).astype(np.uint8)])[y0:y1,x0:x1]
names=[n.replace('_',' ') for n in sys.argv[1:]] or [os.path.basename(p)[5:-4] for p in glob.glob(ART+'xray *.png') if not os.path.exists(OUT+'xray_'+os.path.basename(p)[5:-4].replace(' ','_')+'.webp') and 'piercings' not in p]
for n in names:
    a=cut(ART+'xray '+n+'.png'); k=min(1,H/a.shape[0]); r=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); f=OUT+'xray_'+n.replace(' ','_')+'.webp'
    cv2.imwrite(f,r,[cv2.IMWRITE_WEBP_QUALITY,84]); print(f,r.shape[1],'x',r.shape[0],os.path.getsize(f)//1024,'KB')
