import json,subprocess,sys,numpy as np,wave
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageEnhance
from items import I
SR=48000; V=json.load(open('voz.json')); PUB='proj/public/'
def assets():
    dim={}
    import glob,os
    for f in glob.glob('cut/*.png'):
        i=Image.open(f).convert('RGBA'); a=i.split()[3].point(lambda v:0 if v<60 else v); i.putalpha(a); i=i.crop(a.getbbox())
        n=os.path.basename(f)[:-4]
        if n in('salvo','ody'): rgb=ImageEnhance.Brightness(i.convert('RGB')).enhance(1.25); rgb.putalpha(i.split()[3]); i=rgb
        s=1000/max(i.size); 
        if s>1: i=i.resize((int(i.width*s),int(i.height*s)),3)
        i.save(PUB+f'f/{n}.png'); dim[n]=[i.width,i.height]
    for it in I:
        im=Image.open(f"photo/{it['f']}.jpg").convert('RGB')
        if it['f'] in('h03','p13','p12'): im=im.crop((70,0,1246,im.height))
        im.save(PUB+f"f/{it['f']}.jpg",quality=92)
    return dim
def tone(f,d,kind):
    n=int(d*SR); u=np.arange(n)/SR
    if kind=='pad': s=sum(np.sin(2*np.pi*f*h*u*(1+dt))/h**1.6 for h in(1,2,3) for dt in(-.0015,.0015)); e=np.minimum(1,u/.12)*np.minimum(1,(d-u)/.25)
    elif kind=='pl': s=sum(np.sin(2*np.pi*f*h*u)*np.exp(-u*(4+3*h))/h for h in(1,2,3,4)); e=np.minimum(1,u/.004)
    elif kind=='bell': s=np.sin(2*np.pi*f*u)*np.exp(-u*5)+.4*np.sin(2*np.pi*f*2.76*u)*np.exp(-u*9); e=np.minimum(1,u/.003)
    else: s=np.sin(2*np.pi*f*u)+.25*np.sin(4*np.pi*f*u); e=np.minimum(1,u/.01)*np.minimum(1,(d-u)/.05)
    return s*np.clip(e,0,1)
nf=lambda m:440*2**((m-69)/12)
MU=[(112,[(57,60,64,67),(53,57,60,64),(48,55,60,64),(55,59,62,67)],'pl',[(0,0),(.75,2),(1.5,1)]),(104,[(50,57,60,65),(55,59,62,65),(48,55,59,64),(57,60,64,67)],'bell',[(0,2),(.5,1),(1.25,3)]),(120,[(53,57,60,65),(55,59,62,67),(52,55,59,64),(57,60,64,69)],'pl',[(0,1),(.5,2),(1,3),(1.5,2)])]
def one(a):
    j,it=a; rng=np.random.default_rng(j+5); segs=V[it['k']]; tail=[.35,.3,.45,.6,2.3]; v=[];T=[];off=0
    for i,(w,m) in enumerate(segs):
        x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','0','-i',f"voz/{it['k']}_{i}.mp3",'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
        lead=max(0,w[0][1]-.06); x=x[int(lead*SR):]; D=round((w[-1][1]+w[-1][2]-lead+tail[i])*30)/30; n=int(round(D*SR))
        x=np.pad(x,(0,max(0,n-len(x))))[:n].copy(); x[-240:]*=np.linspace(1,0,240); v.append(x)
        T.append({'s':round(off*30),'d':round(D*30),'w':[round((q[1]-lead)*30) for q in w],'m':[round((w[k][1]-lead)*30) for k in m]}); off+=D
    voice=np.concatenate(v); N=len(voice); voice*=.8/np.abs(voice).max(); t=np.arange(N)/SR
    bpm,CH,pk,pat=MU[j%3]; tr=(0,2,-3,5,-2)[j%5]; bt=60/bpm; M=np.zeros(N+SR*4); dr=np.zeros_like(M)
    def put(b,s,at,g):
        k=max(0,int(at*SR)); e=min(len(b),k+len(s)); b[k:e]+=s[:e-k]*g if e>k else 0
    u=np.arange(int(.28*SR))/SR; kick=np.sin(2*np.pi*(48*u+22*(1-np.exp(-u*28))/9))*np.exp(-u*13)
    h=np.diff(rng.normal(size=int(.05*SR)),prepend=0); h*=np.exp(-np.arange(len(h))/SR*90); c=np.convolve(rng.normal(size=int(.16*SR)),[.5,0,-.5],'same'); c*=np.exp(-np.arange(len(c))/SR*26)
    nb=int(off/bt)+1
    for b in range(nb):
        ch=[z+tr for z in CH[(b//4)%4]]; at=b*bt
        if b%4==0:
            for m in ch: put(M,tone(nf(m),4*bt,'pad'),at,.045)
        put(dr,kick,at,.5); put(dr,h,at+bt/2,.09)
        if b%2: put(dr,c,at,.10)
        put(M,tone(nf(ch[0]-12),bt*.45,'bs'),at+bt/2,.16)
        if b%2==0:
            for k,o in pat: put(M,tone(nf(ch[o]+12),.6,pk),at+k*bt,.09)
    M=M[:N]; dr=dr[:N]; ph=(t%bt)/.22; M=M*(.45+.55*np.clip(ph,0,1))+dr; M/=np.abs(M).max()
    cs=np.cumsum(np.pad(voice**2,(4800,4800))); lv=np.sqrt(np.maximum(0,(cs[9600:]-cs[:-9600])/9600))[:N]; lv=np.pad(lv,(0,N-len(lv)))
    dk=1-.55*np.clip(lv/.05,0,1); cs=np.cumsum(np.pad(dk,(3600,3600),'edge')); dk=((cs[7200:]-cs[:-7200])/7200)[:N]; dk=np.pad(dk,(0,N-len(dk)),'edge')
    M=M*dk*np.minimum(1,t/.15)*np.clip((off-t)/1.1,0,1)*.20; F=np.zeros(N+SR*2)
    def whoosh(d):
        n=int(d*SR); X=np.fft.rfft(rng.normal(size=n)); fr=np.fft.rfftfreq(n,1/SR); x=np.fft.irfft(X*np.exp(-((fr-1500)/1500)**2),n); return x/np.abs(x).max()*np.sin(np.pi*np.linspace(0,1,n))**2
    def pop(f): u=np.arange(int(.12*SR))/SR; return np.sin(2*np.pi*(f*u+f*2*u*u))*np.exp(-u*34)
    d0=T[0]['d']; ms=it['sk'].get('m') or [1,1,1]; at=[0]+[round((d0-14)*q/len(ms)) for q in range(1,len(ms))]; it['sk']['at']=at
    for q in at: put(F,pop(700 if q%2 else 620),q/30+.02,.3)
    for s in T[1:]: put(F,whoosh(.42),s['s']/30-.2,.15)
    for q,m in enumerate(T[2]['m']): put(F,pop(520+90*q),(T[2]['s']+m)/30,.15)
    put(F,tone(nf(88),.7,'bell'),T[3]['s']/30+.05,.12); put(F,tone(nf(93),.8,'bell'),T[3]['s']/30+.13,.12)
    for k,mm in enumerate((72,76,79,84)): put(F,tone(nf(mm),1.2,'pl'),T[4]['s']/30+.1+k*.07,.08)
    x=np.clip(voice+M+F[:N],-1,1); w=wave.open(PUB+it['k']+'.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32000).astype('<i2').tobytes()); w.close()
    sp=lv>.03; db=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1)
    return it['k'],T+[at],round(off,1),db(voice[sp])-db(M[sp])
if __name__=='__main__':
    dim=assets(); out=[]
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(one,enumerate(I)))
    for it,(k,T,d,g) in zip(I,R):
        print(k,d,'voz-musica dB',round(g,1)); q={a:it[a] for a in('k','n','s','p','c','f','col','st','hk','ft')}; q['T']=T[:5]; q['sk']={**it['sk'],'at':T[5]}; out.append(q)
    json.dump({'items':out,'dim':dim},open('proj/src/data.json','w'),ensure_ascii=False)
