import certifi,os,asyncio,json,subprocess
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts
L=["¿Te faltan los regalos de Reyes? Mirá estas cuatro ideas.","¿Vive con música? Auriculares JBL Wave Buds dos: ochenta y nueve mil quinientos.","¿Ama los perfumes? Body splash original de Victoria's Secret: cuarenta mil.","¿Le gusta cambiar? Smartwatch con siete mallas: cuarenta y un mil.","¿Entrena? Pistola masajeadora con cuatro cabezales: veintinueve mil.","¿Con cuál te quedás? Comentá, y seguinos en JL Store."]
async def one(i,t):
    c=edge_tts.Communicate(t,'es-AR-ElenaNeural',rate='+12%',pitch='+12Hz',boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')); W=[]
    with open(f'{i}.mp3','wb') as f:
        async for ch in c.stream():
            if ch['type']=='audio': f.write(ch['data'])
            elif ch['type']=='WordBoundary': W.append([ch['text'],ch['offset']/1e7,ch['duration']/1e7])
    return W
async def main(): return await asyncio.gather(*[one(i,t) for i,t in enumerate(L)])
r=asyncio.run(main()); json.dump(r,open('words.json','w'),ensure_ascii=False)
for i,w in enumerate(r): print(i,round(w[-1][1]+w[-1][2],2),[(a,round(b,2)) for a,b,_ in w])
