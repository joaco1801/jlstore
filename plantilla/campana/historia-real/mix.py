import json,sys,subprocess,numpy as np,wave
sys.path.insert(0,'.')
from mix import tone,nf,SR
V=json.load(open('adv/voz.json')); tail=[.32,.75,.22,.3,.38,1.9]; out={}
for vn in V:
    rng=np.random.default_rng(3); v=[];T=[];off=0
    for i,w in enumerate(V[vn]):
        x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','0','-i',f'adv/{vn}_{i}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
        pre=.45 if i==0 else 0; lead=max(0,w[0][1]-.05); x=np.concatenate([np.zeros(int(pre*SR)),x[int(lead*SR):]]); D=round((pre+w[-1][1]+w[-1][2]-lead+tail[i])*30)/30; n=int(round(D*SR))
        x=np.pad(x,(0,max(0,n-len(x))))[:n].copy(); x[-240:]*=np.linspace(1,0,240); v.append(x)
        T.append(dict(s=round(off*30),d=round(D*30),w=[round((pre+q[1]-lead)*30) for q in w],e=[round((pre+q[1]+q[2]-lead)*30) for q in w])); off+=D
    vo=np.concatenate(v); N=len(vo); vo*=.8/np.abs(vo).max(); M=np.zeros(N+SR*4); dr=np.zeros_like(M); F=np.zeros(N+SR*3); t=np.arange(N)/SR
    def put(b,s,at,g):
        k=max(0,int(at*SR)); e=min(len(b),k+len(s)); b[k:e]+=s[:e-k]*g if e>k else 0
    u=np.arange(int(.3*SR))/SR; kick=np.sin(2*np.pi*(48*u+24*(1-np.exp(-u*28))/9))*np.exp(-u*12)
    h=np.diff(rng.normal(size=int(.05*SR)),prepend=0)*np.exp(-np.arange(int(.05*SR))/SR*90); c=np.convolve(rng.normal(size=int(.18*SR)),[.5,0,-.5],'same'); c*=np.exp(-np.arange(len(c))/SR*24)
    # la base arranca en el remate "soy yo"
    drop=(T[1]['s']+T[1]['w'][2])/30; bt=60/116; CH=[(53,57,60,65),(55,59,62,67),(57,60,64,69),(48,55,60,64)]
    for b in range(int((off-drop)/bt)+1):
        ch=CH[(b//4)%4]; at=drop+b*bt
        if b%4==0: [put(M,tone(nf(m),4*bt,'pad'),at,.05) for m in ch]
        put(dr,kick,at,.55); put(dr,h,at+bt/2,.10); put(dr,h,at+bt*.75,.05)
        if b%2: put(dr,c,at,.13)
        put(M,tone(nf(ch[0]-12),bt*.4,'bs'),at+bt/2,.17); put(M,tone(nf(ch[0]-12),bt*.2,'bs'),at+bt*.75,.10)
        for k,o in ([(0,1),(.5,3),(.75,2)] if b%2==0 else [(.25,2),(.5,1)]): put(M,tone(nf(ch[o]+12),.6,'pl'),at+k*bt,.10)
    M=M[:N]; dr=dr[:N]; ph=((t-drop)%bt)/.22; M=M*(.45+.55*np.clip(ph,0,1))+dr; M/=np.abs(M).max()
    cs=np.cumsum(np.pad(vo**2,(4800,4800))); lv=np.sqrt(np.maximum(0,(cs[9600:]-cs[:-9600])/9600))[:N]; lv=np.pad(lv,(0,N-len(lv)))
    dk=1-.5*np.clip(lv/.05,0,1); cs=np.cumsum(np.pad(dk,(3600,3600),'edge')); dk=((cs[7200:]-cs[:-7200])/7200)[:N]; dk=np.pad(dk,(0,N-len(dk)),'edge')
    M*=dk*np.clip((off-t)/.9,0,1)*.24
    # timbre propio, no es el de ningún teléfono
    for r in (0,.95,1.9):
        if r<drop-.55:
            for k,m in enumerate((79,84,88,84)): put(F,tone(nf(m),.35,'bell'),r+k*.11,.13)
    def wh(d,cf=1500):
        n=int(d*SR); X=np.fft.rfft(rng.normal(size=n)); fr=np.fft.rfftfreq(n,1/SR); x=np.fft.irfft(X*np.exp(-((fr-cf)/cf)**2),n); return x/np.abs(x).max()*np.sin(np.pi*np.linspace(0,1,n))**2
    put(F,wh(.5),drop-.45,.2); u=np.arange(int(.9*SR))/SR; put(F,np.sin(2*np.pi*(42*u+6*(1-np.exp(-u*9))))*np.exp(-u*5),drop,.5)
    for s in (T[2],T[4],T[5]): put(F,wh(.36),s['s']/30-.17,.15)
    for q in (1,2,4): put(F,wh(.22,2600),(T[3]['s']+T[3]['w'][q])/30-.12,.12)
    for q in (0,1,2,3,5,6,7,8,9): put(F,tone(nf(88),.5,'bell'),(T[4]['s']+T[4]['w'][q])/30+.05,.07); put(F,wh(.2,2600),(T[4]['s']+T[4]['w'][q])/30-.12,.08)
    for q in (8,): 
        for k,m in enumerate((76,81,88)): put(F,tone(nf(m),.6,'pl'),(T[5]['s']+T[5]['w'][q])/30+k*.05,.12)
    for k,m in enumerate((72,76,79,84)): put(F,tone(nf(m),1.4,'pl'),(T[5]['s']+T[5]['w'][12])/30+k*.07,.10)
    x=vo+M+F[:N]; x=np.tanh(x*1.05); wf=wave.open(f'proj/public/ad-{vn}.wav','wb'); wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((x*31000).astype('<i2').tobytes()); wf.close()
    out[vn]=T; sp=lv>.03; db=lambda z:20*np.log10(np.sqrt((z**2).mean())+1e-9); post=sp&(t>drop); print(vn,round(off,2),'voz-musica dB',round(db(vo[post])-db(M[post]),1))
json.dump(out,open('proj/src/ad.json','w'))
