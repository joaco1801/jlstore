import * as T from 'three';
import opentype from 'opentype.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
const W=1080,H=1920,S=+(new URLSearchParams(location.search).get('s')||1);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>cl((t-a)/(b-a));
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,oE=x=>x>=1?1:1-Math.pow(2,-10*x),oB=(x,s=1.4)=>1+(s+1)*Math.pow(x-1,3)+s*Math.pow(x-1,2),sm=x=>x*x*(3-2*x);
const R=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const key=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],p=io(seg(t,a[0],b[0]));return a.slice(1).map((v,k)=>v+(b[k+1]-v)*p)};
export const IMP=3.0,FIN=9.5;
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(W*S,H*S,false);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08;
r.domElement.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px';document.getElementById('st').prepend(r.domElement);
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,W/H,.1,400);
// ---------- estudio de luces (lo que refleja el metal)
{const e=new T.Scene();const bx=(x,y,z,w,h,c,i,rz=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);m.rotateZ(rz);e.add(m)};
 e.add(new T.Mesh(new T.SphereGeometry(60,32,32),new T.ShaderMaterial({side:1,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=p.y*.5+.5;vec3 c=mix(vec3(.004,.008,.02),vec3(.03,.07,.2),smoothstep(.3,.95,h));c+=vec3(.05,.12,.32)*exp(-pow((p.y-.02)*9.,2.));gl_FragColor=vec4(c,1.);}'})));
 bx(-9,8,14,3.2,16,'#f4f8ff',4,.35);bx(-3.2,7,17,1,15,'#dfeaff',2.6,.35);bx(5,9,16,1.8,16,'#cfe0ff',2.2,.35);bx(12,2,8,4,12,'#2e7bff',6);bx(-14,0,2,3,14,'#2e7bff',5);bx(0,17,0,16,5,'#eaf2ff',3.6);bx(0,6,-16,22,3,'#7fb4ff',5);bx(1,-3.2,18,18,2.4,'#3a7bff',2.6);bx(-6,-9,14,3,12,'#6fa4ff',1.6,.4);bx(4,-9,15,1.4,12,'#dfeaff',1.6,.4);
 const pm=new T.PMREMGenerator(r);sc.environment=pm.fromScene(e,0,.1,200).texture;}
// ---------- metal
const U={fd:{value:[0,1,2,3].map(()=>new T.Vector3(0,1,0))},fc:{value:[0,1,2,3].map(()=>new T.Vector3())},sw:{value:-20},swk:{value:0},rim:{value:new T.Vector3()}};
const hook=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vLN,vLP;').replace('#include <project_vertex>','#include <project_vertex>\nvLN=objectNormal;vLP=transformed;vWP=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP,vLN,vLP;uniform vec3 fd[4],fc[4],rim;uniform float sw,swk;').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 wn=inverseTransformDirection(normal,viewMatrix);float fz=smoothstep(.9,.995,abs(vLN.z));wn=normalize(wn+fz*vec3(sin(vLP.x*2.6)*.16+.05*sin(vLP.y*2.2+vWP.x),(vLP.y-.95)*.52+.05*sin(vLP.x*3.+vWP.x*1.3),0.));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`).replace('#include <opaque_fragment>',`
 {vec3 V=normalize(cameraPosition-vWP),N=inverseTransformDirection(normal,viewMatrix),Rr=reflect(-V,N);
 for(int i=0;i<4;i++){float d=max(dot(Rr,normalize(fd[i])),0.);outgoingLight+=fc[i]*(pow(d,60.)*1.5+pow(d,9.)*.16);}
 float fr=pow(1.-max(dot(N,V),0.),3.);outgoingLight+=rim*fr*1.6;
 float b=vWP.x+vWP.y*.38-sw;float bev=1.-smoothstep(.55,.98,abs(N.z));
 outgoingLight+=vec3(.86,.93,1.)*swk*(exp(-b*b*14.)*.45+exp(-b*b*140.)*.9)*(1.+bev*1.6);
 outgoingLight=1.75*(1.-exp(-outgoingLight/1.75));outgoingLight*=mix(.7,1.,smoothstep(-.1,1.1,vWP.y));}
 #include <opaque_fragment>`)};return m};
const front=hook(new T.MeshPhysicalMaterial({color:'#d9e0ec',metalness:1,roughness:.17,clearcoat:.4,clearcoatRoughness:.08,envMapIntensity:1.15}));
const side=hook(new T.MeshPhysicalMaterial({color:'#6f8fcb',metalness:1,roughness:.3,envMapIntensity:1.1}));
let font,D=[],six,seven,bang,groupW,xs=[];
function glyph(ch){const p=font.getPath(ch,0,0,1000),sp=new T.ShapePath();for(const c of p.commands){if(c.type=='M')sp.moveTo(c.x,-c.y);else if(c.type=='L')sp.lineTo(c.x,-c.y);else if(c.type=='C')sp.bezierCurveTo(c.x1,-c.y1,c.x2,-c.y2,c.x,-c.y);else if(c.type=='Q')sp.quadraticCurveTo(c.x1,-c.y1,c.x,-c.y)}
 // outer = area mayor; agujeros = contenidos
 const subs=sp.subPaths.map(q=>{const P=q.getPoints(18),o=[];for(const p of P)if(!o.length||p.distanceTo(o[o.length-1])>2)o.push(p);while(o.length>2&&o[0].distanceTo(o[o.length-1])<2)o.pop();return T.ShapeUtils.isClockWise(o)?o.reverse():o}).filter(q=>q.length>2),ar=q=>Math.abs(T.ShapeUtils.area(q));subs.sort((a,b)=>ar(b)-ar(a));const shapes=[];
 for(const q of subs){const o=shapes.find(s=>{const P=s.getPoints();let ins=false,[x,y]=[q[0].x,q[0].y];for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i].y>y)!=(P[j].y>y)&&x<(P[j].x-P[i].x)*(y-P[i].y)/(P[j].y-P[i].y)+P[i].x)ins=!ins;return ins});if(o)o.holes.push(new T.Path(q));else shapes.push(new T.Shape(q))}
 const g=new T.ExtrudeGeometry(shapes,{depth:170,bevelEnabled:true,bevelThickness:34,bevelSize:21,bevelOffset:-9,bevelSegments:7,curveSegments:1});g.computeBoundingBox();const b=g.boundingBox.clone(),k=2/700;g.translate(-(b.min.x+b.max.x)/2,0,-85);g.scale(k,k,k);
 const m=new T.Mesh(g,[front,side]);m.userData.w=(b.max.x-b.min.x)*k;return m}
function build(){const a=['2','0','2'].map(glyph);six=glyph('6');seven=glyph('7');bang=glyph('!');const g=.12;let x=0;const all=[...a,seven,bang];const ws=all.map(m=>m.userData.w);groupW=ws.reduce((s,w)=>s+w,0)+g*4;x=-groupW/2;ws.forEach((w,i)=>{xs.push(x+w/2);x+=w+g});D=a;[...a,six,seven,bang].forEach(m=>{m.rotation.order='YXZ';sc.add(m)})}
sc.add(Object.assign(new T.DirectionalLight('#f4f8ff',1.6),{})).children.at(-1).position.set(-2,2.5,3);
const rl=new T.DirectionalLight('#7fb4ff',3);rl.position.set(0,2,-2);sc.add(rl);
// ---------- cielo con humo iluminado
const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{t:{value:0},hz:{value:.5},fp:{value:[0,1,2,3,4,5].map(()=>new T.Vector3())},fc:{value:[0,1,2,3,4,5].map(()=>new T.Vector3())}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,.9999,1.);}',fragmentShader:`varying vec2 u;uniform float t,hz;uniform vec3 fp[6],fc[6];
 float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
 void main(){vec2 p=vec2((u.x-.5)*.5625,u.y);float y=max(u.y-hz,0.);vec3 c=mix(vec3(.010,.028,.085),vec3(.0022,.005,.016),smoothstep(0.,.55,y));c+=vec3(.012,.045,.13)*exp(-y*16.);
 float cl=fb(p*vec2(5.,9.)+vec2(t*.05,t*.02)+fb(p*7.)*1.2);c*=.72+.65*cl;
 vec2 gp=u*vec2(135.,240.),gi=floor(gp),gf=fract(gp)-.5-(vec2(h(gi+3.1),h(gi+8.7))-.5)*.6;float s=h(gi);if(s>.99)c+=exp(-dot(gf,gf)*90.)*vec3(.25,.32,.45)*(.4+(s-.99)*160.)*(.6+.4*sin(t*3.+s*9000.))*smoothstep(.02,.2,y);
 for(int i=0;i<6;i++){vec2 d=p-vec2((fp[i].x-.5)*.5625,fp[i].y);float r2=dot(d,d);c+=fc[i]*(exp(-r2*fp[i].z)*(.05+.16*cl*cl)+exp(-r2*7.)*.009);}
 gl_FragColor=vec4(c,1.);}`}));sky.frustumCulled=false;sky.renderOrder=-10;sc.add(sky);
// ---------- puntos (fuegos, chispas, partículas, destellos)
const MX=160000,P=new Float32Array(MX*3),C=new Float32Array(MX*4),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P,3));pg.setAttribute('c',new T.BufferAttribute(C,4));let np=0;
const put=(x,y,z,r,g,b,s)=>{if(np>=MX)return;P[np*3]=x;P[np*3+1]=y;P[np*3+2]=z;C[np*4]=r;C[np*4+1]=g;C[np*4+2]=b;C[np*4+3]=s;np++};
const pts=new T.Points(pg,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:`attribute vec4 c;varying vec3 k;varying float st;void main(){k=c.rgb;st=step(c.a,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=max(abs(c.a)*${S.toFixed(3)},1.);}`,fragmentShader:`varying vec3 k;varying float st;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p),a;if(st>.5){float x=abs(p.x),y=abs(p.y);a=exp(-x*5.)*exp(-y*70.)+exp(-y*7.)*exp(-x*80.)*.7+exp(-r*90.)*1.2;a*=smoothstep(1.,.5,r);}else{if(r>1.)discard;a=exp(-r*3.6)*(1.-r);}gl_FragColor=vec4(k*a,1.);}`}));pts.frustumCulled=false;sc.add(pts);
const B=[.16,.42,1.25],I=[.5,.82,1.25],Sv=[.82,.98,1.3],Wm=[1.2,.74,.36];
// tB,x,y,z,tipo,color,n,fuerza
export const F=[[-.3,-3.4,9.5,-45,'p',I,150,.8],[.95,3.8,9,-42,'c',Sv,150,.9],[1.75,-4,10.5,-46,'p',B,210,1],[IMP,-3.2,10,-38,'c',B,230,1.25],[IMP+.06,4.2,11.5,-46,'c',Sv,200,1.1],[3.6,.2,14,-50,'r',I,110,.9],[4.5,-6.6,11.5,-50,'p',Sv,150,.6],[5.6,6.6,12,-50,'c',B,150,.6],[6.7,-5.6,12.6,-52,'w',Wm,90,.5],[7.8,5.2,11.8,-50,'p',I,150,.6],[8.7,-1.5,13.4,-54,'r',Sv,100,.55],
 [FIN,-4.6,11,-42,'c',B,220,1.15],[FIN+.05,4.8,12.4,-44,'c',Sv,220,1.15],[9.95,.2,16,-46,'p',I,230,1.1],[10.2,-6,16.5,-50,'p',Sv,180,1],[10.42,6,8.6,-46,'r',B,110,1],[10.62,3.4,17.5,-50,'c',B,200,1],[10.85,-2.6,14.4,-44,'w',Wm,120,1.1],[10.95,4,14.6,-46,'w',Sv,130,1.1],[11.2,-6.4,9.4,-48,'p',B,160,.9]];
const Q={p:{v:14,j:.08,k:1.6,L:1.8,S:26,d:.0062,g:3},c:{v:15,j:.06,k:1.4,L:2.3,S:46,d:.0085,g:3},w:{v:10,j:.12,k:1.1,L:3.2,S:62,d:.012,g:4},r:{v:12,j:.02,k:1.6,L:1.6,S:22,d:.0062,g:3}};
const fw=F.map((f,n)=>{const q=Q[f[4]],rn=R(n*77+5),o=[],N=f[6];const tx=rn()*2-1,tz=.5+rn()*.6;for(let i=0;i<N;i++){let x,y,z;if(f[4]=='r'){const a=i/N*6.2832;x=Math.cos(a);y=Math.sin(a)*Math.cos(tz);z=Math.sin(a)*Math.sin(tz);const c=Math.cos(tx*.6),s=Math.sin(tx*.6);[x,y]=[x*c-y*s,x*s+y*c]}else{y=1-2*(i+.5)/N;const rr=Math.sqrt(1-y*y),a=i*2.39996;x=Math.cos(a)*rr+(rn()-.5)*.14;z=Math.sin(a)*rr+(rn()-.5)*.14;y+=(rn()-.5)*.14}const v=q.v*(1+(rn()*2-1)*q.j)*(.84+.16*f[7]);o.push([x*v,y*v,z*v,rn(),rn(),rn(),rn()])}return o});
function fireworks(t){F.forEach((f,n)=>{const [tB,bx,by,bz,ty,col,N,pw]=f,q=Q[ty],a=t-tB;
 if(a<0&&a>-1.05){const u=1+a/1.05;const A=[];for(let k=0;k<46;k++){const uu=u-k*.0085;if(uu<0)break;const e=1-(1-uu)*(1-uu),b=Math.exp(-k/11)*pw;const x=bx*.86+(bx*.14)*e+.15*Math.sin(9*uu+n);A.push([x,by*e,bz,1.2*b,.92*b,.68*b,.055*(1-k/60)]);if(!k)put(x,by*e,bz,1.7*b,1.35*b,1.05*b,11);else if(k%5==0)put(x+Math.sin(k*12.9+n+t*30)*.09*k/20,by*e-.004*k,bz,.6*b,.45*b,.3*b,4)}ribbon(A)}
 if(a<0||a>q.L*1.3)return;const fl=Math.exp(-a*16)*pw;if(fl>.01)put(bx,by,bz,1.5*fl*cl(a*20+.3),1.8*fl*cl(a*20+.3),2.5*fl*cl(a*20+.3),70+a*500);
 const den=cl(.05+a*a*14+a*.9);const SG=14,span=q.S*q.d*1.7*(.4+.6*Math.min(1,a*1.6));for(const s of fw[n]){const L=q.L*(.75+.5*s[3]);if(a>L+.3)continue;const A=[];for(let j=0;j<=SG;j++){const h=j/SG,aj=a-span*h;if(aj<0)break;if(aj>L)continue;const ex=(1-Math.exp(-q.k*aj))/q.k,gy=q.g*(aj/q.k-ex/q.k);let b=Math.exp(-2.0*aj/L)*(1-sm(seg(aj/L,.75,1)))*Math.pow(1-h,1.7)*pw*1.7*den;if(aj>.45*L){const w=(s[5]+a*(9+6*s[6]))%1;if(w<.5)b*=.4}
  const hot=.75*Math.exp(-aj*10),em=sm(seg(aj/L,.55,1))*(ty=='w'?.8:.45);const cr=(col[0]*(1-hot)+2.2*hot)*(1-em)+em*.9,cg=(col[1]*(1-hot)+2.3*hot)*(1-em)+em*.42,cb=(col[2]*(1-hot)+2.6*hot)*(1-em)+em*.16;
  const x=bx+s[0]*ex,y=by+s[1]*ex-gy,z=bz+s[2]*ex;A.push([x,y,z,cr*b,cg*b,cb*b,(.038+.034*s[4])*(1-.6*h)*(-bz/45)]);if(!j)put(x,y,z,cr*b*1.5,cg*b*1.5,cb*b*1.5,cl((.6+.8*s[4])*8.5,3,14))}ribbon(A)}})}
// estelas como cintas continuas
const RM=60000,RP=new Float32Array(RM*3),RC=new Float32Array(RM*4),RI=new Uint32Array(RM*3),rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(RP,3));rg.setAttribute('c',new T.BufferAttribute(RC,4));rg.setIndex(new T.BufferAttribute(RI,1));let rn_=0,ri=0;
const rib=new T.Mesh(rg,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:2,vertexShader:'attribute vec4 c;varying vec4 k;void main(){k=c;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec4 k;void main(){float a=1.-abs(k.a);gl_FragColor=vec4(k.rgb*a*a*(3.-2.*a),1.);}'}));rib.frustumCulled=false;sc.add(rib);
const ribbon=(A)=>{if(A.length<2||rn_+A.length*2>RM)return;const b0=rn_;for(let i=0;i<A.length;i++){const p=A[Math.max(0,i-1)],q=A[Math.min(A.length-1,i+1)];let dx=p[0]-q[0],dy=p[1]-q[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const a=A[i],w=a[6];for(const e of [-1,1]){RP[rn_*3]=a[0]-dy*w*e;RP[rn_*3+1]=a[1]+dx*w*e;RP[rn_*3+2]=a[2];RC[rn_*4]=a[3];RC[rn_*4+1]=a[4];RC[rn_*4+2]=a[5];RC[rn_*4+3]=e;rn_++}if(i){const m=b0+i*2;RI[ri++]=m-2;RI[ri++]=m-1;RI[ri++]=m;RI[ri++]=m-1;RI[ri++]=m+1;RI[ri++]=m}}};
const lum=a=>a<0?0:(Math.exp(-5*a)+.3*Math.exp(-1.25*a))*sm(cl(a/.09));
const rp=R(99),dust=[...Array(420)].map(()=>[rp()*13-6.5,rp()*13,rp()*15-7,.15+rp()*.25,rp()*6.28,.5+rp(),rp()]);
const shore=[...Array(150)].map(()=>[(rp()*2-1)*34,.12+rp()*rp()*1.1,rp(),rp()]);
const RT=[.45,.72,.99,1.26]; // salida del agua
const drops=RT.flatMap((s,d)=>[...Array(120)].map(()=>[s+.12+rp()*.4,d,(rp()-.5)*1.3,(rp()-.5)*1.6,1.6+rp()*3.4,(rp()-.5)*1.6,rp()]));
const flash=[...Array(260)].map(()=>{const a=rp()*6.283,z=rp()*2-1,q=Math.sqrt(1-z*z);return[Math.cos(a)*q,Math.sin(a)*q,z,2+rp()*6,rp()]});
const SW=[[IMP+.25,1.3],[5.3,1.6],[7.4,1.6],[FIN+.15,1.2],[10.9,1.1]];
const GL=[[0,.28,1.98,.35],[1,-.05,1.98,.5],[2,.3,.9,.62],[3,-.42,1.95,.75],[4,0,1.95,.9]];
// ---------- post
const comp=new EffectComposer(r,new T.WebGLRenderTarget(W*S,H*S,{type:T.HalfFloatType,samples:4}));comp.addPass(new RenderPass(sc,cam));
const vs='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const water=new ShaderPass({uniforms:{tDiffuse:{value:null},t:{value:0},hz:{value:.5},k:{value:1},chop:{value:0},dim:{value:0}},vertexShader:vs,fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float t,hz,k,chop,dim;
 void main(){vec4 c=texture2D(tDiffuse,u);float d=hz-u.y;if(d>0.){float z=1./(d+.035);
 float w=sin(z*5.5+t*2.1+sin(u.x*9.+t)*1.3)+.6*sin(z*11.-t*3.1+u.x*21.)+.4*sin(z*2.3+t*1.3-u.x*13.);float w2=sin(z*7.-t*2.4+u.x*17.)+.5*sin(z*15.+t*3.7-u.x*31.);
 float am=(.0016+d*.017)*(1.+chop);vec3 p3=fract(vec3(gl_FragCoord.xyx)*.1031+t*.37);p3+=dot(p3,p3.yzx+33.33);float jt=fract((p3.x+p3.y)*p3.z);vec3 s=vec3(0.);float sm=0.;for(int i=0;i<13;i++){float o=(float(i)-6.5+jt)/6.;float g=exp(-o*o*1.6);vec2 q=vec2(u.x+w2*am*.55*(1.-.5*smoothstep(.15,.4,d))+o*w*am*.18+(jt-.5)*d*.012,hz+d*.70+w*am*1.5+o*(.002+d*.085));q.y=clamp(q.y,hz+.0015,.999);q.x=abs(q.x);q.x=1.-abs(1.-q.x);s+=min(texture2D(tDiffuse,q).rgb,vec3(5.))*g;sm+=g;}
 s/=sm;float fall=mix(.80,.16,smoothstep(0.,.5,d));c.rgb=s*fall*vec3(.72,.87,1.08)*(1.-dim*.55*smoothstep(.02,.12,d))+vec3(.0016,.004,.011);c.rgb+=vec3(.02,.06,.15)*exp(-d*260.)*k;c.rgb+=s*max(w*.5,0.)*.10*exp(-d*5.);}
 c.rgb=clamp(c.rgb,vec3(0.),vec3(9.));gl_FragColor=vec4(c.rgb,1.);}`});comp.addPass(water);
const bloom=new UnrealBloomPass(new T.Vector2(W*S/2,H*S/2),.29,.55,1.05);comp.addPass(bloom);comp.addPass(new OutputPass());
const fin=new ShaderPass({uniforms:{tDiffuse:{value:null},fr:{value:0},ab:{value:0},fl:{value:0}},vertexShader:vs,fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float fr,ab,fl;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 void main(){vec2 d=u-.5;float r2=dot(d*vec2(1.,.8),d*vec2(1.,.8));vec2 o=d*r2*(.004+ab);vec3 c=vec3(texture2D(tDiffuse,u+o).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-o).b);c+=vec3(.55,.75,1.)*fl;c*=1.-.62*smoothstep(.08,.42,r2);float g=h(vec3(gl_FragCoord.xy,floor(fr/2.)))+h(vec3(gl_FragCoord.yx+7.,floor(fr/2.)))-1.;c+=g*(.011+1./255.);gl_FragColor=vec4(c,1.);}`});comp.addPass(fin);
// ---------- cámara: x, distancia, línea del agua en px, giro
const CK=[[0,-2.6,9.5,1230,-.06],[1.9,.5,20,1080,.05],[2.75,1.35,20.8,1060,.066],[3.6,.2,25.4,840,.0],[9.1,-.35,24.8,812,-.013],[10.1,.05,24.4,960,0],[12.2,.2,25.4,960,.008]];
const $=id=>document.getElementById(id);
const letters=(el,s)=>{el.innerHTML='';[...s].forEach(c=>{const e=document.createElement('span');e.textContent=c;e.style.cssText='display:inline-block;white-space:pre';el.append(e)})};
const v3=new T.Vector3();
const pr=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x*.5+.5)*W,(.5-v3.y*.5)*H]};
window.frame=function(t,fr){
 const [cx,cd,base,yaw]=key(CK,t);const sh=.05*Math.exp(-Math.max(0,t-IMP)*9)*(t>=IMP?1:0);cam.position.set(cx+Math.sin(t*61)*sh,.1,cd);cam.rotation.set(0,yaw,0);const pxu=H/(2*cd*Math.tan(Math.PI/12));cam.setViewOffset(W,H,0,H/2-base+.1*pxu+Math.sin(t*47)*sh*pxu*.5,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 const hz=1-pr(0,0,0)[1]/H;
 // cifras
 const amp=sm(seg(t,3.8,4.8));const rise=i=>{const p=seg(t,RT[i],RT[i]+.95);return p<=0?-3:-2.35*(1-oB(p,1.1))};
 const push=.3*Math.sin(Math.PI*seg(t,IMP,IMP+.6))*(1-seg(t,IMP,IMP+.6));
 const pose=(m,i,ry)=>{m.position.set(xs[i],rise(Math.min(i,3)),-push*(i<3?1:0));const p=oE(seg(t,RT[Math.min(i,3)],RT[Math.min(i,3)]+1.3));m.rotation.set(-.35*(1-p),(1-p)*(i%2?-1.1:1.1)+ry+amp*.075*Math.sin(t*1.2566-i*.6),0);m.position.y+=amp*.012*Math.sin(t*1.4+i*.9)};
 D.forEach((m,i)=>pose(m,i,0));const tr=seg(t,2.1,2.5),jit=tr*tr*.045*Math.sin(t*75)*(t<2.5?1:0);const g1=seg(t,2.5,IMP);
 pose(six,3,-Math.PI/2*g1*g1*g1);six.position.x=xs[3];six.rotation.z=jit;six.visible=t<IMP;pose(seven,3,Math.PI/2*(1-oB(seg(t,IMP,IMP+.85),1.5)));seven.visible=t>=IMP;
 const bp=seg(t,IMP+.35,IMP+1.0);bang.visible=bp>0;pose(bang,4,(1-oB(bp,1.2))*2.6);bang.position.y=2.4*(1-oB(bp,.6))*(1-bp)+ (bang.position.y);bang.scale.setScalar(Math.max(.001,oB(Math.min(1,bp*1.3),1.5)));
 sc.environmentRotation.set(0,.32*Math.sin(t*.7)+t*.05,.06*Math.sin(t*.9));
 const rev=.10+.55*sm(seg(t,.4,2.2))+.45*sm(seg(t,IMP-.02,IMP+.12));front.envMapIntensity=1.15*rev;side.envMapIntensity=1.1*rev;
 // luz de los fuegos
 const act=F.map(f=>({f,i:Math.min(.75,lum(t-f[0]))*f[7]*(f[4]=='w'?.7:1)})).filter(a=>a.i>.004).sort((a,b)=>b.i-a.i);U.rim.value.set(.02,.05,.12);
 for(let i=0;i<4;i++){const a=act[i];if(a){U.fd.value[i].set(a.f[1]*1.5,a.f[2]*.75-2,22);U.fc.value[i].set(...a.f[5]).multiplyScalar(a.i*(t>9.3?.6:1));U.rim.value.addScaledVector(U.fc.value[i],1.3)}else U.fc.value[i].set(0,0,0)}
 const sf=sky.material.uniforms;sf.t.value=t;sf.hz.value=hz;for(let i=0;i<6;i++){const a=act[i];if(a){const q=pr(a.f[1],a.f[2],a.f[3]);const e=1-Math.exp(-1.4*Math.max(0,t-a.f[0]));sf.fp.value[i].set(q[0]/W,1-q[1]/H,170-128*e);sf.fc.value[i].set(...a.f[5]).multiplyScalar(a.i*(t>9.3?.55:.8))}else sf.fc.value[i].set(0,0,0)}
 let k=0,sx=-20;for(const [s,d] of SW){const p=(t-s)/d;if(p>0&&p<1){sx=-4.6+9.6*(.5-.5*Math.cos(Math.PI*p));k=Math.sin(Math.PI*p)**.5}}U.sw.value=sx;U.swk.value=k;
 // puntos
 np=0;rn_=0;ri=0;fireworks(t);rg.setDrawRange(0,ri);rg.attributes.position.needsUpdate=rg.attributes.c.needsUpdate=true;rg.index.needsUpdate=true;
 for(const s of shore){const b=.35+.25*Math.sin(t*(1+s[3]*2)+s[2]*20);const w=s[2]>.45;put(s[0],s[1],-60,(w?1.1:.4)*b,(w?.72:.65)*b,(w?.4:1.2)*b,3.6)}
 const im=t>IMP?1.5*(1-Math.exp(-3*(t-IMP))):0;for(const d of dust){const y=(d[1]+d[3]*t)%13;let x=d[0]+.2*Math.sin(t*.8+d[4]);x+=Math.sign(x)*im*.35;const b=(.25+.75*Math.max(0,Math.sin(t*6.28*d[5]*.6+d[4]))**3)*sm(seg(y,0,.8))*sm(seg(t,.2,1.5))*.75;const cs=d[6]>.93?Wm:I;put(x,y,d[2],cs[0]*b,cs[1]*b,cs[2]*b,(3+d[6]*7)*22/(cd-d[2])*(d[2]>3?1.7:1))}
 for(const d of drops){const a=t-d[0];if(a<0||a>1.4)continue;const y=d[4]*a-4.9*a*a;if(y<0)continue;const b=1.3*(1-a/1.4);put(xs[d[1]]+d[2]+d[3]*a*.6,y,.4+d[5]*a,.6*b,.85*b,1.25*b,(3+d[6]*4)*20/cd)}
 {const a=t-IMP;if(a>=0&&a<1.5){const e=(1-Math.exp(-2.6*a))/2.6;for(const d of flash){const b=Math.exp(-2.6*a)*3*(1-seg(a,1.1,1.5));for(let j=0;j<5;j++){const ee=Math.max(0,(1-Math.exp(-2.6*(a-j*.012)))/2.6),g=b*(1-j/5);put(xs[3]+d[0]*d[3]*ee,1+d[1]*d[3]*ee-1.3*a*a,d[2]*d[3]*ee*.6,g*(d[4]>.85?1.2:.75),g*.95,g*(d[4]>.85?.6:1.3),(4+d[4]*5)*(1-j*.12))}}}}
 for(const [s,d] of SW)for(const [i,gx,gy] of GL){const p=(xs[i]+gx+gy*.38+4.6)/9.6;const tt=s+d*Math.acos(1-2*cl(p))/Math.PI,a=(t-tt)/.42;if(a>-.35&&a<1){const e=a<0?1+a/.35:(1-a)**2;put(xs[i]+gx,gy,.36,1.5*e,1.75*e,2.1*e,-330*(.5+.5*e))}}
 {const a=t-IMP;if(a>=0&&a<.6){const e=Math.exp(-a*7);put(xs[3],1.05,.6,1.6*e,2.1*e,3*e,-1000)}}
 pg.setDrawRange(0,np);pg.attributes.position.needsUpdate=true;pg.attributes.c.needsUpdate=true;
 water.uniforms.t.value=t;water.uniforms.hz.value=hz;water.uniforms.chop.value=RT.reduce((s,q)=>s+(t>q?2.2*Math.exp(-2.2*(t-q)):0),0)+(t>IMP?1.6*Math.exp(-2.5*(t-IMP)):0);const msg=sm(seg(t,4,4.7))*(1-sm(seg(t,8.8,9.3)));water.uniforms.dim.value=Math.max(msg,.85*sm(seg(t,9.5,10)));
 const imp=t>=IMP?Math.exp(-(t-IMP)*11):0,im2=t>=FIN?Math.exp(-(t-FIN)*11):0;fin.uniforms.fr.value=fr;fin.uniforms.ab.value=.02*imp+.012*im2;fin.uniforms.fl.value=.10*imp+.03*im2;
 comp.render();
 // ---------- textos
 const top=pr(0,2,.3)[1];const ti=$('ti');ti.style.top=(top-146)+'px';[...ti.children].forEach((e,i)=>{const p=oE(seg(t,3.35+i*.025,4.05+i*.025));e.style.opacity=p;e.style.transform=`translateY(${(1-p)*46}px) scale(${1+.25*(1-p)})`;e.style.filter=p<.98?`blur(${(1-p)*12}px)`:'';});
 const shp=(((t-4.3)%3.1)+3.1)%3.1/1.3;ti.style.setProperty('--g',(shp*160-30)+'%');
 [...$('ms').children].forEach((e,i)=>{const p=oE(seg(t,4.1+i*.16,4.95+i*.16)),o=seg(t,8.85+i*.05,9.25+i*.05);e.style.opacity=p*(1-o);e.style.transform=`translateY(${(1-p)*38-o*o*30}px)`;e.style.filter=(p<.98||o>0)?`blur(${(1-p)*8+o*10}px)`:''});
 $('ve').style.opacity=Math.max(msg,.55*sm(seg(t,9.5,10)));$('ve').style.top=(base+40)+'px';
 const q=oE(seg(t,FIN+.1,FIN+.95));const ce=$('ce');ce.style.opacity=q;ce.style.transform=`translateY(${(1-q)*50}px) scale(${.94+.06*q})`;ce.style.filter=q<.98?`blur(${(1-q)*10}px)`:'';const ln=$('ln');const l=io(seg(t,FIN+.5,FIN+1.4));ln.style.opacity=cl(l*6);ln.style.width=l*420+'px';ln.style.left=540-l*210+'px';
 const z=sm(seg(t,10.3,10.9));$('fi').style.opacity=z*.92;return np};
window.ready=(async()=>{await document.fonts.ready;await Promise.all(['700 84px Montserrat','500 50px Montserrat','600 34px Montserrat','italic 700 70px "Playfair Display"'].map(f=>document.fonts.load(f,'¡ñÑáH')));font=opentype.parse(await(await fetch('bc.woff')).arrayBuffer());build();letters($('ti'),'¡FELIZ AÑO NUEVO');return groupW})();
