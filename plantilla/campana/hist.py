import json,numpy as np,wave
from mix import tone,nf,MU,SR
H=[]
def a(id,t,**k): H.append({'id':id,'t':t,**k})
VS=lambda id,q,x,y,lx,ly,col,st=0:a(id,'vs',q=q,x=x,y=y,lx=lx,ly=ly,col=col,st=st)
azul=['#1f6bff','#031a6b'];vio=['#7a5cff','#1c0b52'];ros=['#f06aa8','#6d1040'];ver=['#12b5a5','#033b3a'];nar=['#ff7a1a','#7a2400'];dor=['#c9973a','#2a1604'];gri=['#5a6b8c','#141b2b']
VS('12-29-noche','¿Cuál te *regalarías?*','masajeadora','smartwatch','Masajeadora','Smartwatch',azul)
a('12-30-manana','idea',top='Faltan 7 días para Reyes',q='Un regalo que *siempre se usa*',k='medias-nike')
a('12-30-noche','guess',q='¿Qué *es?*',c='bv12',hint='Pista: va en tus orejas y tiene pantalla',col=vio,st=1)
a('12-31-manana','steps',q='¿Cómo me *comprás?*',it=['Me escribís por privado o WhatsApp','Me decís qué producto querés','Pagás en efectivo o por transferencia'],col=azul,st=2,cta='WhatsApp 341-559-6064')
a('12-31-noche','logo',q='¡Feliz *2027!*',s='Gracias por estar este año',col=['#c9973a','#1a1002'],st=0,cta='¡Salud! 🥂')
a('01-01-manana','idea',top='Primer día del año',q='¿Arrancás *entrenando?*',k='balanza')
VS('01-01-noche','¿Con cuál *te quedás?*','airbuds9','airbuds12','AirBuds 9','AirBuds 12',vio,1)
a('01-02-manana','idea',top='Faltan 4 días para Reyes',q='Para la que ama *oler rico*',k='victoria-5')
a('01-02-noche','guess',q='¿Qué *es?*',c='ali1',hint='Pista: lo usás para el pelo',col=ros,st=1)
a('01-03-manana','list',q='Regalos hasta *$30.000*',ks=['medias-nike','alisador','masajeadora'],col=nar,st=2)
a('01-03-noche','guess',q='¿Qué *es?*',c='esf',hint='Pista: es para decorar',col=vio,st=1)
a('01-04-manana','idea',top='Faltan 2 días para Reyes',q='Un reloj distinto *cada día*',k='smartwatch')
VS('01-04-noche','¿Cuál le *regalarías?*','alisador','victoria-5','Cepillo alisador','Body splash',ros)
a('01-05-manana','idea',top='¡Mañana es Reyes!',q='¿Todavía te falta *un regalo?*',k='galaxy-buds-core')
a('01-05-noche','logo',q='¿Ya dejaste *los zapatos?*',s='Esta noche vienen los Reyes 👑🐪',col=vio,st=0,cta='Respondeme: ¿qué pediste?')
a('01-06-manana','logo',q='¡Feliz día *de Reyes!*',s='¿Qué te trajeron? 👑',col=['#c9973a','#1a1002'],st=0,cta='Respondeme y contame')
VS('01-06-noche','¿Cuál es *más vos?*','#vs1','#vs5','Love Spell Bliss','Cherry Milkshake',ros)
a('01-07-manana','steps',q='Que el perfume *te dure más*',it=['Ponételo con la piel hidratada','En cuello y muñecas','No frotes las muñecas'],col=dor,st=2,cta='Guardate este tip con una captura')
VS('01-07-noche','¿Cuál va con tu *2027?*','masajeadora','balanza','Masajeadora','Balanza',ver)
a('01-08-manana','list',q='Para los que *entrenan*',ks=['masajeadora','balanza','smartwatch'],col=ver,st=0)
a('01-08-noche','guess',q='¿Qué hay *en la caja?*',c='core',hint='Pista: es para escuchar música',col=azul,st=2)
a('01-09-manana','steps',q='¿Cómo me *comprás?*',it=['Me escribís por privado o WhatsApp','Me decís qué producto querés','Pagás en efectivo o por transferencia'],col=ver,st=2,cta='WhatsApp 341-559-6064')
VS('01-09-noche','¿Team JBL o *Samsung?*','wave-buds-2','galaxy-buds-core','Wave Buds 2','Galaxy Buds Core',nar,2)
a('01-10-manana','idea',top='Para el que nunca para en casa',q='Que no te falte *batería*',k='ecopower')
a('01-10-noche','guess',q='¿Qué *es?*',c='yara',hint='Pista: mañana te muestro los cuatro',col=dor,st=2)
a('01-11-manana','logo',q='¿No sabés *qué regalar?*',s='Decime para quién es y cuánto querés gastar',col=azul,st=0,cta='Respondeme y te paso ideas')
VS('01-11-noche','¿Cuál te *ponés hoy?*','#hawas','#ody','Hawas for Him','Odyssey Homme',dor,2)
a('01-12-manana','list',q='Auriculares para *cada bolsillo*',ks=['airbuds9','airbuds12','wave-buds-2','galaxy-buds-core'],col=vio,st=1)
a('01-12-noche','logo',q='¿Qué querés *ver acá?*',s='Decime qué producto te muestro',col=gri,st=0,cta='Respondeme esta historia')
json.dump(H,open('proj/src/hist.json','w'),ensure_ascii=False); print(len(H))
D=8;N=D*SR;t=np.arange(N)/SR
for j,(bpm,CH,pk,pat) in enumerate(MU):
    M=np.zeros(N+4*SR);dr=np.zeros_like(M);bt=60/bpm;rng=np.random.default_rng(j)
    def put(b,s,at,g):
        k=int(at*SR);e=min(len(b),k+len(s))
        if e>k: b[k:e]+=s[:e-k]*g
    u=np.arange(int(.28*SR))/SR;kick=np.sin(2*np.pi*(48*u+22*(1-np.exp(-u*28))/9))*np.exp(-u*13)
    h=np.diff(rng.normal(size=2400),prepend=0)*np.exp(-np.arange(2400)/SR*90)
    for b in range(int(D/bt)+1):
        ch=CH[(b//4)%4];at=b*bt
        if b%4==0:
            for m in ch: put(M,tone(nf(m),4*bt,'pad'),at,.05)
        put(dr,kick,at,.5);put(dr,h,at+bt/2,.1);put(M,tone(nf(ch[0]-12),bt*.45,'bs'),at+bt/2,.16)
        if b%2==0:
            for k,o in pat: put(M,tone(nf(ch[o]+12),.6,pk),at+k*bt,.1)
    x=M[:N]+dr[:N];x=x/np.abs(x).max()*.55*np.minimum(1,t/.1)*np.clip((D-t)/.9,0,1)
    w=wave.open(f'proj/public/m{j}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32000).astype('<i2').tobytes());w.close()
