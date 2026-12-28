import certifi,os,asyncio,json,subprocess
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts
L=["¡Reingreso de Victoria's Secret originales! Con nuevas fragancias.","¿Sos tim rosa? Pure Seduction.","¿Sos tim lila? Love Spell.","¿Sos tim celeste? Rush.","¿Cuánto salen? Los originales de doscientos cincuenta: cuarenta mil cada uno.","¿Qué color sos? Comentá, y seguinos en JL Store."]
async def one(i,t):
    c=edge_tts.Communicate(t,'es-AR-ElenaNeural',rate='+12%',pitch='+12Hz',boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')); W=[]
    with open(f'{i}.mp3','wb') as f:
        async for ch in c.stream():
            if ch['type']=='audio': f.write(ch['data'])
            elif ch['type']=='WordBoundary': W.append([ch['text'],ch['offset']/1e7,ch['duration']/1e7])
    return W
async def main(): return await asyncio.gather(*[one(i,t) for i,t in enumerate(L)])
r=asyncio.run(main()); r=[[['team' if a=='tim' else a,b,c] for a,b,c in w] for w in r]; json.dump(r,open('words.json','w'),ensure_ascii=False)
for i,w in enumerate(r): print(i,round(w[-1][1]+w[-1][2],2),[(a,round(b,2)) for a,b,_ in w])
