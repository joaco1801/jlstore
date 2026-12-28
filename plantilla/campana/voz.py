import certifi,os,asyncio,json
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts
from items import I
sem=asyncio.Semaphore(8)
async def one(k,i,t):
    t2=t.replace('|',' '); W=[]
    async with sem:
        for tr in range(4):
            try:
                W=[]; b=b''
                async for ch in edge_tts.Communicate(t2,'es-AR-ElenaNeural',rate='+12%',pitch='+12Hz',boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')).stream():
                    if ch['type']=='audio': b+=ch['data']
                    elif ch['type']=='WordBoundary': W.append([ch['text'],ch['offset']/1e7,ch['duration']/1e7])
                open(f'voz/{k}_{i}.mp3','wb').write(b); break
            except Exception as e:
                if tr==3: raise
                await asyncio.sleep(1+tr)
    m=[0]; n=0
    for p in t.split('|')[:-1]: n+=len(p.split()); m.append(n)
    if len(W)!=len(t2.split()): print('ojo',k,i,len(W),len(t2.split()),[w[0] for w in W])
    return [W,m]
async def main():
    J=[(it['k'],i,t) for it in I for i,t in enumerate(it['v'])]; R=await asyncio.gather(*[one(*j) for j in J]); o={}
    for (k,i,_),r in zip(J,R): o.setdefault(k,[]).append(r)
    json.dump(o,open('voz.json','w'),ensure_ascii=False)
asyncio.run(main())
