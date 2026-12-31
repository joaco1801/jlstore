const {chromium}=require('playwright'),fs=require('fs');const [,,sc,out,...ts]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8123/index.html?s='+sc);console.log('w',await p.evaluate(()=>window.ready));
let fr=ts[0]=='r'?(()=>{const a=[];for(let i=+ts[1];i<+ts[3];i+=+ts[2])a.push(i);return a})():ts.map(x=>Math.round(x*60));
for(const f of fr){const o=`${out}/${String(f).padStart(4,'0')}.png`;if(fs.existsSync(o))continue;const a=Date.now();const n=await p.evaluate(f=>{const n=window.frame(f/60,f);return n},f);await p.screenshot({path:o+'.tmp',type:'png'});fs.renameSync(o+'.tmp',o);if(ts[0]!='r')console.log(f,n,Date.now()-a)}await b.close()})()
