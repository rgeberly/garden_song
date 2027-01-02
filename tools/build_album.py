"""The album's photographs (Lore > Memories, js/154-album.js): a small picture of each memory, one sheet.
   python tools/build_album.py [--check FILE]   -> assets/menus/album.webp, js/data/album.js (ALBUM_ART)
Each is cut 16:9 from a painting the game has (assets/scenes/<name>.jpg) or from a picture taken as its scene was replayed (the art
folder's menus/album/<name>.png). cx, cy: the middle of what's shown, w: how much of the picture's width (shares of it); a fifth number under 1 brightens
a dark one. An evening whose painting is a kiss has another, <id>_hug, for one that didn't end in it."""
import cv2, numpy as np, os, sys, json
A='C:/kaitlyns-garden-song-art/menus/album/'; W,H,N=336,189,6
P={  # memory: (picture, cx, cy, w)
 'way':('way_boat',.5,.5,1),'park':('park',.62,.33,.66),'open1':('open1',.6,.38,.62),'open2':('open2',.58,.33,.62),'diz1':('meet_st_fire',.5,.4,1),'diz2':('diz2',.45,.36,.62,.62),
 'ivy1':('meet_ivy_table',.5,.47,1),'ivy2':('meet_ivy_steps',.56,.36,.86),'tiny1':('meet_tiny_egg',.5,.4,1),'tiny2':('meet_tiny_hello',.5,.45,1),'tiny3':('meet_tiny_grown',.5,.4,1),
 'titu1':('meet_titu_hello',.5,.45,1),'titu2':('meet_titu_fish',.5,.35,1),'tex1':('meet_tex_ice',.5,.64,1),'hoa':('hoa',.42,.42,.5),'chest':('chest',.79,.25,.42),'well2':('well2',.5,.42,.7,.6),'well':('meet_st_doll',.5,.5,1),
 'capt':('meet_st_capt',.5,.4,1),'mary':('mary',.5,.5,1),'bf':('bf',.51,.33,.6),'drac1':('meet_st_drac_wide',.5,.5,1),'drac2':('drac2',.45,.42,.62),'neck':('meet_neck_thief',.5,.4,1),'end':('meet_st_light',.5,.4,1),'end2':('end2',.42,.27,.72),
 'park_capn':('evening_capn',.5,.4,1), 'park_doc':('evening_doc',.5,.4,1), 'park_bella':('evening_bella',.5,.4,1), 'park_ginger':('evening_ginger',.5,.4,1), 'park_gerald':('evening_gerald',.5,.4,1), 'park_phil':('evening_phil',.5,.4,1), 'park_lil':('evening_lil',.5,.4,1), 'park_scooter':('evening_scooter',.5,.4,1), 'park_ruby':('evening_ruby',.5,.4,1), 'park_chason':('evening_chason',.5,.4,1), 'park_sistercolette':('evening_colette',.5,.4,1), 'park_dracula':('evening_dracula',.5,.4,1), 'park_panama':('evening_panama',.5,.4,1),
 'park_capn_hug':('park_capn_hug',.5,.42,.6),'park_doc_hug':('stars_doc',.5,.66,.9),'park_bella_hug':('park_bella_hug',.57,.42,.58),'park_dracula_hug':('park_dracula_hug',.5,.42,.58,.7),'park_panama_hug':('park_panama_hug',.5,.42,.58),}
def cut(src,cx,cy,w,g=1):
    f='assets/scenes/'+src+'.jpg'; f=f if os.path.exists(f) else A+src+'.png'; a=cv2.imdecode(np.fromfile(f,np.uint8),1)
    if a is None: raise SystemExit('no picture for '+src)
    ih,iw=a.shape[:2]; cw=min(iw*w,ih*16/9); ch=cw*9/16; x=min(max(cx*iw-cw/2,0),iw-cw); y=min(max(cy*ih-ch/2,0),ih-ch)
    a=a[int(y):int(y+ch),int(x):int(x+cw)]; a=a if g==1 else (255*(a/255.)**g).astype(np.uint8); return cv2.resize(a,(W,H),interpolation=cv2.INTER_AREA if cw>=W else cv2.INTER_CUBIC)
ids=list(P); rows=-(-len(ids)//N); S=np.zeros((rows*H,N*W,3),np.uint8)
for i,k in enumerate(ids): S[i//N*H:(i//N+1)*H,i%N*W:(i%N+1)*W]=cut(*P[k])
if '--check' in sys.argv: cv2.imwrite(sys.argv[sys.argv.index('--check')+1],S)
else:
    cv2.imwrite('assets/menus/album.webp',S,[cv2.IMWRITE_WEBP_QUALITY,84])
    open('js/data/album.js','w',encoding='utf8',newline='\n').write('/* made by tools/build_album.py */\nconst ALBUM_ART='+json.dumps({'w':W,'h':H,'n':N,'ids':ids})+';\n')
print(len(ids),'photographs')
