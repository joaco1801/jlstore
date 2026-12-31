import React from 'react';
import {registerRoot,Composition,AbsoluteFill,Img,Audio,OffthreadVideo,Sequence,staticFile,useCurrentFrame,spring,interpolate} from 'remotion';
import '@fontsource/anton/400.css'; import '@fontsource/poppins/600.css'; import '@fontsource/poppins/800.css';
import A from './ad.json'; import raw from './data.json';
const dim=(raw as any).dim; const Y='#ffe14d'; const C={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
const sp=(f:number,d=0,c:any={damping:12,stiffness:210,mass:.6})=>f<d?0:spring({frame:f-d,fps:30,config:c});
const cen={position:'absolute',left:0,right:0,textAlign:'center'} as any;
const TX=[['Mi','jefe','me','llama','a','las','11','de','la','noche'],['Mi','jefe…','SOY','YO'],['Arranqué','en','agosto,','de','CERO,','acá','en','Rosario'],['Compro,','filmo,','armo','y','ENTREGO'],[],['Si','bancás','a','los','que','arrancan','de','cero,','dale','me','gusta','y','seguime']];
const GR=[[[0,4],[4,10]],[[0,2],[2,4]],[[0,3],[3,5],[5,8]],[[0,1],[1,2],[2,3],[3,5]],[],[[0,2],[2,6],[6,8],[8,11],[11,13]]];
const Cap=({T,i,y=1180}:{T:any;i:number;y?:number})=>{const f=useCurrentFrame(),g=f-T[i].s;const gs=GR[i];let k=-1;gs.forEach(([a],q)=>{if(g>=T[i].w[a]-2||(i===0&&q===0))k=q});if(k<0||g>=T[i].d)return null;const [a,b]=gs[k];const p=i===0&&k===0?1:sp(g,T[i].w[a]-2);const big=b-a<=2;
 return <div style={{...cen,left:70,right:70,top:y,transform:`scale(${.75+.25*p})`,opacity:Math.min(1,p*2),fontFamily:'Poppins',fontWeight:800,fontSize:big?124:94,lineHeight:1.14,color:'#fff',WebkitTextStroke:'18px #000',paintOrder:'stroke fill',textShadow:'0 10px 26px rgba(0,0,0,.5)'} as any}>{TX[i].slice(a,b).map((w,q)=>{const on=g>=T[i].w[a+q]-1&&(q===b-a-1||g<T[i].w[a+q+1]-1);return <span key={q} style={{display:'inline-block',margin:'0 .12em',color:on?Y:'#fff',transform:on?'scale(1.06)':undefined}}>{w}</span>})}</div>};
const Clip=({n,from=0,z0=1,z1=1.08,len,ox='50%',oy='45%'}:{n:string;from?:number;z0?:number;z1?:number;len:number;ox?:string;oy?:string})=>{const f=useCurrentFrame();const hit=.10*Math.max(0,1-f/5);return <AbsoluteFill style={{overflow:'hidden',background:'#000'}}><OffthreadVideo muted src={staticFile(`ad/${n}.mp4`)} startFrom={from} style={{width:'100%',height:'100%',objectFit:'cover',transform:`scale(${interpolate(f,[0,len],[z0,z1],C)+hit})`,transformOrigin:`${ox} ${oy}`}}/><AbsoluteFill style={{background:'linear-gradient(rgba(0,0,0,.30),transparent 22%,transparent 52%,rgba(0,0,0,.45))'}}/><AbsoluteFill style={{background:'#fff',opacity:Math.max(0,.55-f*.16)}}/></AbsoluteFill>};
const Seq=({a,b,children}:{a:number;b:number;children:any})=><Sequence from={a} durationInFrames={Math.max(1,b-a)}>{children}</Sequence>;
const Call=({end}:{end:number})=>{const f=useCurrentFrame();const sh=(f%28)<16?Math.sin(f*2.7)*9:0;return <AbsoluteFill style={{background:'radial-gradient(circle at 50% 32%, #35507a, #0b1322 75%)',color:'#fff',fontFamily:'Poppins',transform:`scale(${1+.03*Math.max(0,1-f/6)+f*.0006})`}}><AbsoluteFill style={{transform:`translateX(${sh}px)`}}>
 <div style={{...cen,top:190,fontWeight:800,fontSize:64,letterSpacing:2}}>23:00</div><div style={{...cen,top:275,fontWeight:600,fontSize:44,opacity:.8}}>llamada entrante…</div>
 {[0,1,2].map(q=>{const g=((f+q*14)%42)/42;return <div key={q} style={{position:'absolute',left:370,top:380,width:340,height:340,borderRadius:'50%',border:'6px solid #fff',transform:`scale(${1+g*.9})`,opacity:(1-g)*.55}}/>})}
 <div style={{position:'absolute',left:370,top:380,width:340,height:340,borderRadius:'50%',background:'#fff',display:'grid',placeItems:'center',fontSize:210,transform:`rotate(${Math.sin(f*1.6)*6}deg)`}}>😤</div>
 <div style={{...cen,top:770,fontWeight:800,fontSize:150,lineHeight:1.1}}>Mi jefe</div><div style={{...cen,top:950,fontWeight:600,fontSize:50,opacity:.85}}>47 llamadas perdidas</div>
 {[['#ff3b30',230,'✕'],['#34c759',670,'✓']].map(([c,x,l]:any,q)=><div key={q} style={{position:'absolute',left:x,top:1480,width:180,height:180,borderRadius:'50%',background:c,display:'grid',placeItems:'center',fontSize:92,fontWeight:800,transform:q?`translateY(${-Math.abs(Math.sin(f*.35))*26}px)`:undefined}}>{l}</div>)}
 </AbsoluteFill></AbsoluteFill>};
const Tag=({t,d=4}:{t:string;d?:number})=>{const f=useCurrentFrame();const p=sp(f,d);return <div style={{...cen,top:260,transform:`translateY(${(1-p)*-200}px) rotate(-2deg)`}}><span style={{background:'#1f6bff',color:'#fff',fontFamily:'Poppins',fontWeight:800,fontSize:56,padding:'14px 40px',borderRadius:60,boxShadow:'0 16px 36px rgba(0,0,0,.4)'}}>{t}</span></div>};
const P=[{t:'PERFUMES',s:'Salvo · Hawas · Odyssey · Yara',im:['p13','p15'],p:'Precio por privado',u:''},{t:'AURICULARES',s:'Samsung Galaxy Buds Core',im:['a05'],p:'$96.900',u:''},{t:'REGALOS',s:'Pistola masajeadora',im:['h06'],p:'$29.000',u:''}];
const Pr=({i}:{i:number})=>{const f=useCurrentFrame(),q=P[i],a=sp(f,0),two=q.im.length>1;const pr=sp(f,6,{damping:9,stiffness:220,mass:.6});const z=1.04+f*.0028+.10*Math.max(0,1-f/5);const sh='0 8px 34px rgba(0,0,0,.75)';
 return <AbsoluteFill style={{background:'#111',overflow:'hidden'}}>
 {two?q.im.map((x,k)=><div key={x} style={{position:'absolute',left:0,top:k*960,width:1080,height:960,overflow:'hidden',borderTop:k?'10px solid #fff':undefined,transform:`translateX(${(1-a)*(k?500:-500)}px)`}}><Img src={staticFile(`ad/f/${x}.jpg`)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 60%',transform:`scale(${z})`}}/></div>)
 :<><Img src={staticFile(`ad/f/${q.im[0]}.jpg`)} style={{position:'absolute',width:'100%',height:'100%',objectFit:'cover',filter:'blur(34px) brightness(.62)',transform:'scale(1.15)'}}/><Img src={staticFile(`ad/f/${q.im[0]}.jpg`)} style={{position:'absolute',left:0,top:345,width:1080,height:1080,transform:`scale(${z})`,WebkitMaskImage:'linear-gradient(transparent,#000 9%,#000 91%,transparent)'}}/></>}
 <AbsoluteFill style={{background:'linear-gradient(rgba(0,0,0,.72),transparent 30%,transparent 62%,rgba(0,0,0,.55))'}}/>
 <div style={{...cen,top:190,fontFamily:'Anton',fontSize:q.t.length>9?172:200,lineHeight:1.15,color:'#fff',transform:`scale(${1.4-.4*a})`,textShadow:sh}}>{q.t}</div>
 <div style={{...cen,top:415}}><span style={{background:'#fff',color:'#0a1530',fontFamily:'Poppins',fontWeight:800,fontSize:44,padding:'10px 34px',borderRadius:50,boxShadow:'0 10px 26px rgba(0,0,0,.4)'}}>{q.s}</span></div>
 <div style={{...cen,top:two?905:1375,transform:`scale(${pr}) rotate(-3deg)`}}><span style={{display:'inline-block',background:Y,color:'#0a1530',fontFamily:'Anton',fontSize:two?92:165,lineHeight:1,padding:two?'16px 44px 24px':'22px 58px 34px',borderRadius:42,boxShadow:'0 26px 55px rgba(0,0,0,.5)'}}>{q.p}</span></div>
 <AbsoluteFill style={{background:'#fff',opacity:Math.max(0,.5-f*.16)}}/></AbsoluteFill>};
const End=()=>{const f=useCurrentFrame();const a=sp(f,0),b=sp(f,7);const fol=f>34;const tap=interpolate(f,[28,32,36],[1,.88,1],C);return <AbsoluteFill style={{background:'radial-gradient(circle at 50% 42%, #1f6bff, #050d3a 78%)'}}>{[0,1,2].map(i=>{const g=((f+i*16)%48)/48;return <div key={i} style={{position:'absolute',left:540-620*g,top:700-620*g,width:1240*g,height:1240*g,borderRadius:'50%',border:'5px solid rgba(255,255,255,.35)',opacity:1-g}}/>})}
 <div style={{position:'absolute',left:310,top:470,transform:`scale(${a}) rotate(${(1-a)*-90}deg)`}}><Img src={staticFile('logo.png')} style={{width:460,height:460,borderRadius:'50%',background:'#05070d',border:'8px solid #fff',boxShadow:'0 30px 70px rgba(0,0,0,.5)'}}/></div>
 <div style={{...cen,top:985,fontFamily:'Anton',fontSize:140,color:'#fff',transform:`translateY(${(1-b)*120}px)`,opacity:b}}>@jlstore.arg</div><div style={{...cen,top:1180,fontFamily:'Poppins',fontWeight:600,fontSize:50,color:'#fff',opacity:b}}>Rosario · Pedidos por privado</div>
 <div style={{...cen,top:1310,transform:`scale(${b*tap})`}}><span style={{display:'inline-block',background:fol?'#fff':'#ff2f55',color:fol?'#0a1530':'#fff',fontFamily:'Poppins',fontWeight:800,fontSize:72,padding:'26px 80px',borderRadius:80,boxShadow:'0 20px 45px rgba(0,0,0,.4)'}}>{fol?'✓ Siguiendo':'Seguime'}</span></div></AbsoluteFill>};
const Hearts=()=>{const f=useCurrentFrame();const p=sp(f,0,{damping:8,stiffness:230,mass:.6});return <AbsoluteFill><div style={{...cen,top:560,fontSize:380,lineHeight:1,transform:`scale(${p}) rotate(-8deg)`,filter:'drop-shadow(0 20px 40px rgba(0,0,0,.5))'}}>❤️</div>{[...Array(12)].map((_,i)=>{const r=((i*0.618034)%1),g=Math.max(0,f-i*.9)/26;return <div key={i} style={{position:'absolute',left:90+r*840,top:1150-g*(800+r*500),fontSize:60+((i*31)%60),opacity:g>0?Math.max(0,1-g):0,transform:`rotate(${(r-.5)*50}deg)`}}>❤️</div>})}</AbsoluteFill>};
const Ad=({v}:{v:string})=>{const T=(A as any)[v];const w=(i:number,k:number)=>T[i].s+T[i].w[k];const s1=T[1].s,rv=w(1,2)-1,s2=T[2].s,s3=T[3].s,s4=T[4].s,s5=T[5].s,end=s5+T[5].d;const mid=w(2,5)-2,like=w(5,8)-2,seg=w(5,12)-3,ab=w(5,3)-2;
 return <AbsoluteFill style={{background:'#000'}}>
 <Seq a={0} b={s1}><Call end={s1}/></Seq>
 <Seq a={s1} b={rv}><Clip n="mesa" from={2} len={rv-s1} z0={1.05} z1={1.2}/></Seq>
 <Seq a={rv} b={s2}><Clip n="yo" from={62} len={s2-rv} z0={1.35} z1={1.6} ox="78%" oy="30%"/></Seq>
 <Seq a={s2} b={mid}><Clip n="maneja" from={24} len={mid-s2}/><Tag t="📅 Agosto 2026"/></Seq>
 <Seq a={mid} b={s3}><Clip n="caja" from={8} len={s3-mid}/><Tag t="🏠 Rosario"/></Seq>
 <Seq a={s3} b={w(3,1)-2}><Clip n="bolsa" from={14} len={20} z1={1.12}/></Seq>
 <Seq a={w(3,1)-2} b={w(3,2)-2}><Clip n="lago" len={20}/></Seq>
 <Seq a={w(3,2)-2} b={w(3,4)-2}><Clip n="abre" from={7} len={20}/></Seq>
 <Seq a={w(3,4)-2} b={s4}><Clip n="llega" from={6} len={30}/></Seq>
 <Seq a={s4} b={w(4,1)-2}><Pr i={0}/></Seq><Seq a={w(4,1)-2} b={w(4,3)-2}><Pr i={1}/></Seq><Seq a={w(4,3)-2} b={s5}><Pr i={2}/></Seq>
 <Seq a={s5} b={ab}><Clip n="mano" len={24}/></Seq><Seq a={ab} b={seg}><Clip n="abre" from={42} len={seg-ab} z1={1.15}/></Seq><Seq a={like} b={seg}><Hearts/></Seq>
 <Seq a={seg} b={end}><End/></Seq>
 <Cap T={T} i={0}/><Cap T={T} i={1}/><Cap T={T} i={2}/><Cap T={T} i={3}/>{<CapE T={T} seg={seg}/>}
 <Audio src={staticFile(`ad-${v}.wav`)}/></AbsoluteFill>};
const CapE=({T,seg}:{T:any;seg:number})=>useCurrentFrame()<seg-4?<Cap T={T} i={5}/>:null;
registerRoot(()=><>{['tomas','elena'].map(v=>{const T=(A as any)[v];return <Composition key={v} id={`ad-${v}`} component={Ad} defaultProps={{v}} width={1080} height={1920} fps={30} durationInFrames={T[5].s+T[5].d}/>})}</>);
