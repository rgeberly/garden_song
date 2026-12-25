"""The hum under the Heartwood and the notes the brambles want back (js/94-roots.js, Dec 24, 2026).

    python tools/build_root_notes.py [--check DIR]

Nothing's recorded for it: it's cut from the user's own Sunshine's Song. The hum is one voice, taken out of
music_sunshine_hum.m4a by following its tune (the rhythm game's own notes, an octave down: that recording keeps their
time, OFF s earlier) and keeping only that voice's harmonics, then put in a cave (REV). The flute's notes are cut one by
one from the rhythm game's sunshine_flute.m4a.
  assets/audio/root_hum.m4a     the song's first part hummed, once round with a rest after it (HUM_LOOP s), to loop
  assets/audio/root_notes.m4a   the six phrases hummed, the very last note by itself, then the 27 flute notes, each in
                                a slot of its own with quiet round it
  js/data/rootnotes.js          ROOT_NOTES: where each is
"""
import subprocess, sys, os, json
import numpy as np, imageio_ffmpeg
from scipy.signal import stft, istft, fftconvolve
ff=imageio_ffmpeg.get_ffmpeg_exe(); SR=44100
OFF=14.58                       # the rhythm game's times less this are the hum recording's
FIRST=[1.10,1.62,1.78]          # (its first three notes, by ear: sung ahead of the rest)
PH=[3,4,4,5,5,6]                # how many notes each bramble asks for: the first part of the song, 27 in all
GAP=0.28                        # quiet between slots
SLOW=1.38                       # the phrases are hummed this much slower than the song goes, to be caught by ear (the pitch stays)
REST=4.2                        # the rest after the hum's once round

LIKE={5:(10,0),21:(25,1)}          # (two of the recorded flute's notes slide up to a semitone off, which shows when they're heard alone: another one's used, moved that many semitones)

def load(p,ss=0,t=None):
    c=[ff,'-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).astype(np.float64)
def notes():
    t=open('js/data/songs.js',encoding='utf-8').read(); i=t.index('"sunshine":{'); j=t.index('[',i)
    return json.loads(t[j:t.index(']',j)+1])[:sum(PH)]

def sung(x,N):
    """when each note is really sung in it (its start, its end): the tune walked through, note by note, as the voice fits best, near the rhythm game's times"""
    n=4096; hop=441; f,t,Z=stft(x,SR,nperseg=n,noverlap=n-hop); A=np.log1p(60*np.abs(Z)); df=f[1]; T=len(t); K=len(N); a0=np.array([q['t']-OFF for q in N])
    S=np.zeros((K,T))
    for i,q in enumerate(N):
        for c in (-0.4,-0.2,0,0.2,0.4):
            f0=440*2**((q['s']-12+60-69+c)/12); s=sum(A[int(round(f0*h/df))]/h**.5 for h in range(1,7)); S[i]=np.maximum(S[i],s)
    S-=S.mean(0,keepdims=True); S/=S.std()+1e-9
    for i in range(K):                        # (not far from where the rhythm game has it)
        z=a0[i+1] if i+1<K else a0[i]+N[i]['d']; S[i]-=np.clip(np.maximum(a0[i]-t,t-z)-0.12,0,None)*9
    C=np.full((K,T),-1e18); B=np.zeros((K,T),int); st=int(max(0,a0[0]-0.3)*SR/hop); C[0,st]=S[0,st]
    for k in range(st+1,T):
        stay=C[:,k-1]; go=np.concatenate([[-1e18],C[:-1,k-1]]); B[:,k]=go>stay; C[:,k]=np.maximum(stay,go)+S[:,k]
    k=min(T-1,int((a0[-1]+N[-1]['d'])*SR/hop)); i=K-1; at=[0]*K
    while k>st:
        if B[i,k]: at[i]=t[k]; i-=1
        k-=1
    at[:3]=FIRST; L=[dict(q) for q in N]; out=[]
    for i,q in enumerate(L):
        z=min(at[i+1] if i+1<K else 1e9,at[i]+max(q['d'],0.18)+0.3); q['t']=at[i]+OFF; q['d']=round(z-at[i],3); out.append(q)
    print('sung',[(q['s'],round(q['t']-OFF,2),round(q['t']-m['t'],2)) for q,m in zip(out,N)]); return out
def voice(x,N):
    """just the one voice: its harmonics, followed through the tune"""
    n=4096; hop=512; f,t,Z=stft(x,SR,nperseg=n,noverlap=n-hop); A=np.abs(Z); df=f[1]
    hz=np.zeros(len(t)); ev=[(q['t']-OFF,q['t']+q['d']-OFF,q['s']-12) for q in N]
    # each note's own start and end as sung: the rhythm game's, and up to the next one
    want=np.full(len(t),np.nan)
    for a,z,s in ev: want[(t>=a-0.05)&(t<z+0.1)]=s
    def strength(k,fr):
        s=0
        for h in range(1,7):
            b=fr*h/df; i=int(b); s+=np.log1p(40*(A[i,k]*(1-b+i)+A[i+1,k]*(b-i)))/h
        return s
    cents=np.arange(-1.3,1.31,0.1)
    for k in range(len(t)):
        if np.isnan(want[k]): continue
        base=want[k]; c=[strength(k,440*2**((base+60-69+d)/12))-0.12*abs(d) for d in cents]; hz[k]=base+cents[int(np.argmax(c))]
    on=~np.isnan(want); g=hz.copy()
    for k in np.where(on)[0]:
        w=[hz[q] for q in range(max(0,k-3),min(len(t),k+4)) if on[q] and abs(want[q]-want[k])<0.1]; g[k]=np.median(w)
    M=np.zeros_like(A)
    for k in np.where(on)[0]:
        f0=440*2**((g[k]+60-69)/12)
        for h in range(1,15):
            c=f0*h; w=11+c*0.012; M[:,k]=np.maximum(M[:,k],np.exp(-0.5*((f-c)/w)**2)*(1 if h<8 else 0.7))
        M[f<f0*0.8,k]=0
    # soft at the ends of notes and breaths
    e=np.convolve(on.astype(float),np.hanning(9)/np.hanning(9).sum(),'same'); M*=e
    y=istft(Z*M,SR,nperseg=n,noverlap=n-hop)[1]; return y[:len(x)]
def cave(x,wet,sec=2.4,seed=5):
    r=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR; h=r.standard_normal(n)*np.exp(-t*3.1)
    F=np.fft.rfft(h); fr=np.fft.rfftfreq(n,1/SR); F*=1/(1+(fr/1500)**2)*(fr/(fr+140)); h=np.fft.irfft(F,n); h[:int(.018*SR)]=0; h/=np.sqrt((h**2).sum())
    return x*(1-wet*0.35)+fftconvolve(x,h)[:len(x)]*wet
def edge(x,a=0.012,z=0.12):
    x=x.copy(); n=int(a*SR); k=min(int(z*SR),len(x)//2); x[:n]*=np.linspace(0,1,n); x[-k:]*=np.linspace(1,0,k)**1.5; return x
def norm(x,rms):
    a=x[np.abs(x)>np.abs(x).max()*0.05]; g=rms/np.sqrt((a**2).mean()); return x*min(g,0.92/np.abs(x).max())
def enc(x,out,kb):
    subprocess.run([ff,'-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','aac','-b:a',kb,'-movflags','+faststart',out],input=x.astype(np.float32).tobytes(),check=True)

def main():
    N=notes(); t0=N[0]['t']-OFF; t1=N[-1]['t']+N[-1]['d']-OFF
    x=load('assets/audio/music_sunshine_hum.m4a',0,t1+1.2); F=N; N=sung(x,N); v=voice(x,N)
    # evened out, note to note (its first notes are a good deal louder than the rest)
    G=np.ones(len(v)); lv=0.1
    for q in N:
        i,j=int((q['t']-OFF)*SR),int((q['t']-OFF+q['d'])*SR); r=np.sqrt((v[i:j]**2).mean())+1e-4; G[i:j]=np.clip(lv/r,0.35,2.6)**0.85
    w=int(.09*SR); v=v*np.convolve(np.pad(G,w,'edge'),np.hanning(w)/np.hanning(w).sum(),'same')[w:-w]; t0=N[0]['t']-OFF
    a=t0-0.12; hum=np.concatenate([edge(v[int(a*SR):int((t1+0.25)*SR)],0.05,0.35),np.zeros(int(REST*SR))])
    hum=norm(cave(hum,0.5),0.14); hum=edge(hum,0.005,0.4); enc(hum,'assets/audio/root_hum.m4a','72k')
    fl=load('assets/audio/songs/sunshine_flute.m4a',F[0]['t']-1,20); f0=F[0]['t']-1
    parts=[]; at=[0.3]; parts.append(np.zeros(int(.3*SR)))
    def put(y):
        s=at[0]; parts.append(y); parts.append(np.zeros(int(GAP*SR))); at[0]+=len(y)/SR+GAP; return round(s,3),round(len(y)/SR,3)
    import librosa
    lv=np.sqrt((v[np.abs(v)>0.02]**2).mean()); D={'loop':round(len(hum)/SR,3),'ph':[],'last':None,'n':[]}; i=0
    for c in PH:                          # (the first phrase, the lesson: the same three notes from further on, where they're held)
        L=N[i:i+c] if i else N[16:19]; last=i+c==len(N); a=L[0]['t']-OFF-0.06; z=(L[-1]['t'] if last else L[-1]['t']+L[-1]['d'])-OFF+(0 if last else 0.03)
        w=librosa.effects.time_stretch(v[int(a*SR):int(z*SR)],rate=1/SLOW,n_fft=4096)
        y=np.concatenate([edge(w,0.04,0.12),np.zeros(int(.5*SR))]); s,d=put(cave(y,0.3)*0.14/lv)
        D['ph'].append({'at':s,'len':d,'n':[[round((q['t']-OFF-a)*SLOW,3),round(q['d']*SLOW,3),q['s']] for q in L]}); i+=c
    q=N[-1]; y=np.concatenate([edge(v[int((q['t']-OFF-.04)*SR):int((q['t']+q['d']-OFF+.2)*SR)],0.03,0.4),np.zeros(int(1.2*SR))]); D['last']=put(cave(y,0.45)*0.15/lv)
    fr=np.sqrt((fl[np.abs(fl)>0.02]**2).mean())
    for k,q in enumerate(F):
        j,up=LIKE.get(k,(k,0)); u=F[j]; d=min(q['d'],u['d'],1.1); a=u['t']-f0; y=fl[int((a-0.004)*SR):int((a+d+0.02)*SR)]
        if up: y=librosa.effects.pitch_shift(y,sr=SR,n_steps=up,n_fft=4096)
        y=edge(y,0.014,min(0.14,d*0.5)); D['n'].append([*put(cave(np.concatenate([y,np.zeros(int(.35*SR))]),0.18)*0.15/fr),q['s']])
    y=np.concatenate(parts); print('peak',np.abs(y).max()); y=np.clip(y,-0.98,0.98); enc(y,'assets/audio/root_notes.m4a','80k')
    open('js/data/rootnotes.js','w',encoding='utf-8',newline='\n').write('/* written by tools/build_root_notes.py: where each is in assets/audio/root_notes.m4a (s: [at, length]); ph: the phrases hummed, n: its notes\n   ([from its start, how long, semitones from middle C as the flute plays it]); last: the hum\'s last note; n: the flute\'s notes; loop: root_hum.m4a\'s length */\nconst ROOT_NOTES='+json.dumps(D,separators=(',',':'))+';\n')
    print('loop',D['loop'],'notes file',round(len(y)/SR,1))
    if '--check' in sys.argv:
        import soundfile
        d=sys.argv[sys.argv.index('--check')+1]; os.makedirs(d,exist_ok=True); soundfile.write(d+'/hum.wav',hum,SR); soundfile.write(d+'/notes.wav',y,SR); soundfile.write(d+'/orig.wav',x,SR)
if __name__=='__main__': main()
