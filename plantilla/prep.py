import json,subprocess,numpy as np,wave
from PIL import Image,ImageFilter
SR=48000; P='proj/public/'
for f in('a04','p05','h06'):
    i=Image.open(f+'.png').convert('RGBA'); a=i.split()[3].point(lambda v:0 if v<40 else v); i.putalpha(a); i.crop(a.getbbox()).save(P+f+'.png')
Image.open('h04.jpg').save(P+'h04.jpg',quality=93); Image.open('logo.png').save(P+'logo.png')
W=json.load(open('words.json')); firstq=[6,3,3,3,1,4]; tail=[.25,.3,.3,.3,.35,2.6]
v=[];meta=[];off=0
for i,w in enumerate(W):
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','0','-i',f'{i}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
    q=firstq[i]; qe=w[q-1][1]+w[q-1][2]; ns=w[q][1]; cut=max(0,ns-qe-.38); a,b=int((qe+.2)*SR),int((qe+.2+cut)*SR)
    f=240; l=x[:a].copy(); r=x[b:].copy(); l[-f:]*=np.linspace(1,0,f); r[:f]*=np.linspace(0,1,f)
    y=np.concatenate([l,r]); ws=[[t,s if k<q else s-cut,d] for k,(t,s,d) in enumerate(w)]
    D=round((ws[-1][1]+ws[-1][2]+tail[i])*30)/30; n=int(D*SR); y=np.pad(y,(0,max(0,n-len(y))))[:n]
    v.append(y); meta.append({'start':off,'dur':D,'words':ws,'q':q}); off+=D
voice=np.concatenate(v); N=len(voice); voice*=.8/np.abs(voice).max()
json.dump(meta,open('proj/src/meta.json','w'),ensure_ascii=False); print(off,[(round(m['start'],2),m['dur']) for m in meta])
# original music: warm pop-house loop
t=np.arange(N)/SR; bpm=112; bt=60/bpm; M=np.zeros(N+SR*3); rng=np.random.default_rng(3)
def put(b,s,at,g=1):
    k=int(at*SR); e=min(len(b),k+len(s)); 
    if e>k: b[k:e]+=s[:e-k]*g
def tone(f,d,kind):
    n=int(d*SR); u=np.arange(n)/SR
    if kind=='pad': s=sum(np.sin(2*np.pi*f*h*u*(1+dt))/h**1.6 for h in(1,2,3) for dt in(-.0015,.0015)); e=np.minimum(1,u/.12)*np.minimum(1,(d-u)/.25)
    elif kind=='pl': s=sum(np.sin(2*np.pi*f*h*u)*np.exp(-u*(4+3*h))/h for h in(1,2,3,4)); e=np.minimum(1,u/.004)
    else: s=np.sin(2*np.pi*f*u)+.25*np.sin(4*np.pi*f*u); e=np.minimum(1,u/.01)*np.minimum(1,(d-u)/.05)
    return s*np.clip(e,0,1)
nf=lambda m:440*2**((m-69)/12); CH=[(57,60,64,67),(53,57,60,64),(48,55,60,64),(55,59,62,67)]
u=np.arange(int(.28*SR))/SR; kick=np.sin(2*np.pi*(48*u+22*(1-np.exp(-u*28))/9))*np.exp(-u*13)
h=rng.normal(size=int(.05*SR)); h=np.diff(h,prepend=0)*np.exp(-np.arange(len(h))/SR*90)
c=rng.normal(size=int(.16*SR)); c=np.convolve(c,[.5,0,-.5],'same')*np.exp(-np.arange(len(c))/SR*26)
nb=int(off/bt)+1; drums=np.zeros_like(M)
for b in range(nb):
    ch=CH[(b//4)%4]; at=b*bt
    if b%4==0:
        for m in ch: put(M,tone(nf(m),4*bt,'pad'),at,.045)
    put(drums,kick,at,.5); put(drums,h,at+bt/2,.09)
    if b%2: put(drums,c,at,.10)
    put(M,tone(nf(ch[0]-12),bt*.45,'bs'),at+bt/2,.16)
    for k,o in((0,0),(.75,2),(1.5,1)) if b%2==0 else((.5,3),): put(M,tone(nf(ch[o]+12),.5,'pl'),at+k*bt,.09)
M=M[:N]; drums=drums[:N]; env=np.ones(N)
for b in range(nb):
    k=int(b*bt*SR); n=int(.22*SR); e=min(N,k+n); env[k:e]=np.minimum(env[k:e],.45+.55*np.linspace(0,1,n)[:e-k])
M=M*env+drums; M/=np.abs(M).max()
lv=np.sqrt(np.convolve(voice**2,np.ones(9600)/9600,'same')); duck=np.convolve(1-.55*np.clip(lv/.05,0,1),np.ones(7200)/7200,'same')
fade=np.minimum(1,t/.15)*np.clip((off-t)/1.1,0,1); M=M*duck*fade*.20
# sfx
F=np.zeros(N+SR)
def whoosh(d=.45):
    n=int(d*SR); x=rng.normal(size=n); X=np.fft.rfft(x); fr=np.fft.rfftfreq(n,1/SR); x=np.fft.irfft(X*np.exp(-((fr-1500)/1500)**2),n); return x/np.abs(x).max()*np.sin(np.pi*np.linspace(0,1,n))**2
def pop(f=620): u=np.arange(int(.12*SR))/SR; return np.sin(2*np.pi*(f*u+f*2*u*u))*np.exp(-u*34)
pr=[None,8,9,7,6,None]; rv=[None,3,3,3,1,None]
for i,m in enumerate(meta):
    if i: put(F,whoosh(),m['start']-.22,.16)
    if pr[i]: put(F,pop(),m['start']+m['words'][pr[i]][1],.20); put(F,whoosh(.25),m['start']+m['words'][rv[i]][1]-.1,.09)
L=meta[5]; e=L['start']+L['words'][8][1]
for k,mm in enumerate((72,76,79,84)): put(F,tone(nf(mm),1.2,'pl'),e+k*.07,.09)
mix=np.stack([voice+M+F[:N]]*2,1); 
w=wave.open(P+'mix.wav','wb'); w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32000).astype('<i2').tobytes()); w.close()
sp=lv>.03; r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print('voz',r(voice[sp]),'musica bajo voz',r(M[sp]),'musica sola',r(M[~sp]))
