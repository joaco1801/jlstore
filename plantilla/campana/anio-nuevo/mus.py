import numpy as np,wave,re
SR=48000;D=12.0;N=int(SR*D);rng=np.random.default_rng(27);X=N+SR*4
nf=lambda m:440*2**((m-69)/12)
dry=np.zeros((2,X));wet=np.zeros((2,X))
def put(s,at,g,pan=0,w=.35):
    k=int(at*SR);
    if k<0:s=s[-k:];k=0
    e=min(X,k+len(s));s=s[:e-k]*g;a=(pan+1)*np.pi/4;L,R=np.cos(a)*1.2,np.sin(a)*1.2
    dry[0,k:e]+=s*L;dry[1,k:e]+=s*R;wet[0,k:e]+=s*L*w;wet[1,k:e]+=s*R*w
def bp(n,lo,hi):
    F=np.fft.rfft(rng.normal(size=n));f=np.fft.rfftfreq(n,1/SR);m=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);x=np.fft.irfft(F*m,n);return x/np.abs(x).max()
def piano(m,d,v=1):
    n=int(d*SR);u=np.arange(n)/SR;f=nf(m);s=0
    for h in range(1,9):
        fh=f*h*np.sqrt(1+.0004*h*h)
        if fh<14000:s=s+np.sin(2*np.pi*fh*u+h)*np.exp(-u*(1.1+.55*h)*(f/260)**.35)/h**(1.5-.25*v)
    s*=np.minimum(1,u/.003)*np.minimum(1,(d-u)/.12);return s
def strs(m,d,at=.35,rel=.6,br=1.):
    n=int(d*SR);u=np.arange(n)/SR;s=0;f=nf(m)
    for dt in(-.0035,-.0012,.0014,.0037):
        ph=2*np.pi*f*(1+dt)*u+.25*np.sin(2*np.pi*5.2*u+dt*900)*np.minimum(1,u);k=rng.random()*6
        for h in range(1,10):
            if f*h<9000:s=s+np.sin(h*(ph+k))/h**(1.55/br)
    return s*np.minimum(1,u/at)**1.5*np.clip((d-u)/rel,0,1)*.25
def bell(m,d=2.5):
    u=np.arange(int(d*SR))/SR;f=nf(m);return sum(a*np.sin(2*np.pi*f*q*u)*np.exp(-u*k) for q,a,k in((1,1,1.8),(2.0,.5,2.6),(2.76,.35,4),(5.4,.18,7)))*np.minimum(1,u/.002)
def boom(d=1.6,lo=38):
    u=np.arange(int(d*SR))/SR;s=np.sin(2*np.pi*(lo*u+5*(1-np.exp(-u*18))))*np.exp(-u*3.4);n=bp(len(u),30,420)*np.exp(-u*6);return s+.7*n
def timp(m,d=1.4):
    u=np.arange(int(d*SR))/SR;f=nf(m);return sum(a*np.sin(2*np.pi*f*q*u)*np.exp(-u*k) for q,a,k in((1,1,3),(1.5,.5,5),(1.99,.35,6)))+.25*bp(len(u),80,1500)*np.exp(-u*30)
# --- armonía Re mayor: suspenso, llegada, calidez, final
CH=[(0,3.0,[38,50,57,62,64]),(3,1.5,[38,50,57,62,66,69]),(4.5,1.5,[35,47,54,62,66,69]),(6,1.5,[43,50,55,59,62,71]),(7.5,1.0,[45,52,57,61,64,69]),(8.5,1.0,[45,52,57,62,64,69]),(9.5,2.5,[38,50,57,62,66,69,74])]
for i,(a,d,ns) in enumerate(CH):
    for j,m in enumerate(ns):
        lv=[.05,.12,.085,.085,.10,.11,.13][i];put(strs(m,d+.5,.9 if i==0 else (.05 if i in(1,6) else .3),.6 if i<6 else 1.5,1.12 if i in(1,6) else 1),a,lv,(j%3-1)*.45,.5)
# piano: arpegio y melodía
for i,(a,d,ns) in enumerate(CH[1:6]):
    hi=ns[1:];k=0;t=a
    while t<a+d-.01:put(piano(hi[k%len(hi)]+(12 if k%4>1 else 0),1.6,.6),t,.10,.25*np.sin(k),.4);k+=1;t+=.25
for t,m in((0,74),(.75,81),(1.5,76),(2.25,78)):put(piano(m,2.4,.4),t,.10,.1,.7)
for t,m,d in((3,78,1),(3.5,81,1),(4,86,1.2),(4.5,85,1),(5,81,1),(5.5,78,1.2),(6,79,1),(6.5,83,1),(7,86,1.2),(7.5,88,1),(8,85,1),(8.5,86,.7),(9,88,.8),(9.5,90,2.5),(10,86,2),(10.25,81,2),(10.5,86,2),(10.75,90,2),(11,93,2.5)):put(piano(m,d+.8,1),t,.17,0,.45)
for t in(3,9.5):
    for k,m in enumerate((74,78,81,86,90)):put(bell(m+12),t+k*.045,.07,(k-2)*.3,.8)
for t,m in((4.5,90),(6,91),(7.5,93),(10.5,93),(11,98)):put(bell(m),t,.05,.4,.8)
# percusión
for t in(.45,.72,.99,1.26):put(boom(1.3,34),t,.42,-.6+t*.9,.4)
for t,g in((3,.95),(9.5,.95),(4.5,.25),(6,.25),(7.5,.25)):put(boom(2.4,36),t,g,0,.45);put(timp(38),t,g*.45,0,.4)
for k in range(12):put(timp(45,.6),2.4+k*.05,.04+.02*k,-.2,.3);put(timp(45,.6),8.9+k*.05,.03+.018*k,.2,.3)
for t in(10,10.25,10.5,10.75,11):put(timp(38 if t in(10,10.5,11) else 45),t,.34,0,.4)
def riser(d):
    n=int(d*SR);u=np.linspace(0,1,n);x=bp(n,400,7000);y=bp(n,2500,14000);return (x*(1-u)+y*u)*u**2.6
for a,d in((1.9,1.1),(8.5,1.0)):put(riser(d),a,.30,0,.3)
u=np.arange(int(2.6*SR))/SR
for t in(3,9.5):put(bp(len(u),3500,15000)*np.exp(-u*1.9)*np.minimum(1,u/.004),t,.26,.1,.5)
# --- fuegos: silbido, estallido y chisporroteo según la lista real del video
src=open('main.js').read();F=re.findall(r"\[(-?[\d.]+|IMP|FIN|IMP\+\.06|FIN\+\.05),(-?[\d.]+),([\d.]+),-\d+,'(\w)',\w+,\d+,([\d.]+)\]",src);ev={'IMP':3,'FIN':9.5,'IMP+.06':3.06,'FIN+.05':9.55};print(len(F),'fuegos')
for tt,x,y,ty,p in F:
    t=ev.get(tt) if tt in ev else float(tt);p=float(p);pan=np.clip(float(x)/8,-.85,.85);q=p if (t<4 or t>9.4) else p*.55
    n=int(.95*SR);u=np.arange(n)/SR;f=1500+900*np.sin(u*2.2)+60*np.sin(u*60);w=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u/.95)**2
    if t>.95:put(w,t-1.0,.016*q,pan*.8,.8)
    d=.12;put(boom(1.1,48),t+d,.26*q,pan,.7)
    m=int(1.7*SR);c=np.zeros(m);e=rng.exponential(.55 if ty!='w' else .8,int(150*q));e=e[(e>.12)&(e<1.6)]
    for z in e:
        k=int(z*SR);l=int(rng.uniform(.002,.006)*SR);
        if k+l<m:c[k:k+l]+=rng.normal(size=l)*np.exp(-np.arange(l)/(l/4))*rng.uniform(.2,1)
    put(np.diff(c,prepend=0),t+d,.05*q,pan,.5)
# reverb de sala grande
n=int(2.8*SR);u=np.arange(n)/SR
out=np.zeros((2,N))
for c in(0,1):
    ir=bp(n,160,5200)*np.exp(-u*2.3)*np.minimum(1,u/.012);ir/=np.sqrt((ir**2).sum());L=X+n
    out[c]=(dry[c]+.85*np.fft.irfft(np.fft.rfft(wet[c],L)*np.fft.rfft(ir,L),L)[:X])[:N]
t=np.arange(N)/SR;out*=np.minimum(1,t/.03)*np.clip((D-t)/.55,0,1)**.8;out/=np.percentile(np.abs(out),99.95);out=np.tanh(out*.95)*.9
w=wave.open('mus.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out.T*32000).astype('<i2').tobytes())
print([round(20*np.log10(np.sqrt((out[:,int(i*SR):int((i+1)*SR)]**2).mean())),1) for i in range(12)])
