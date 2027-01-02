"""Two small pictures: Scooter's tip jar and the calendar's birthday cupcake (the art folder's `small things/`, on white)
-> assets/sprites/tip_jar.webp, birthday.webp (js/152-tips-birthdays.js): python tools/build_small.py [--check FILE]"""
import cv2,numpy as np,sys
A='C:/kaitlyns-garden-song-art/small things/'; OUT='assets/sprites/'; S=[('tip jar','tip_jar',120),('birthday cupcake','birthday',96)]; T=[]
for name,out,h in S:
    a=cv2.imread(A+name+'.png',-1); print(name,a.shape)
    if a.shape[2]==4 and a[...,3].min()<250: al=a[...,3]
    else:
        bgr=a[...,:3]; pale=(bgr.min(2)>238).astype('uint8'); m=np.zeros((a.shape[0]+2,a.shape[1]+2),'uint8'); q=cv2.copyMakeBorder(pale,1,1,1,1,cv2.BORDER_CONSTANT,value=1)
        n,l=cv2.connectedComponents(q,connectivity=4); al=np.where(l[1:-1,1:-1]==l[0,0],0,255).astype('uint8')
    for _ in range(6):          # (half-white specks left just outside the dark outline)
        near=cv2.dilate((al<40).astype('uint8'),np.ones((3,3),'uint8'))>0; lo,hi=a[...,:3].min(2).astype(int),a[...,:3].max(2).astype(int); al=np.where(near&(lo>120)&(hi-lo<40),0,al).astype('uint8')
    ys,xs=np.where(al>40); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; c=np.dstack([a[y0:y1,x0:x1,:3].astype('float32'),al[y0:y1,x0:x1].astype('float32')]); c[...,:3]*=c[...,3:]/255
    w=round(h*c.shape[1]/c.shape[0]); r=cv2.resize(c,(w,h),interpolation=cv2.INTER_AREA); k=np.maximum(r[...,3:],1)/255; r[...,:3]=np.clip(r[...,:3]/k,0,255); r=r.astype('uint8')
    cv2.imwrite(OUT+out+'.webp',r,[cv2.IMWRITE_WEBP_QUALITY,101]); print(out,r.shape)
    for bg in ((255,120,255),(20,20,20)):
        f=r[...,3:]/255.; z=np.full((140,140,3),bg,'float32'); z[10:10+h,10:10+w]=r[...,:3]*f+z[10:10+h,10:10+w]*(1-f); T.append(cv2.resize(z.astype('uint8'),None,fx=3,fy=3,interpolation=cv2.INTER_NEAREST))
if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check')+1],np.hstack(T))
