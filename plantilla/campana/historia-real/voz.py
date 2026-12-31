import certifi,os,asyncio,json
certifi.where=lambda:'/root/.ccr/ca-bundle.crt'
import edge_tts
L=['Mi jefe me llama a las once de la noche.','Mi jefe, soy yo.','Arranqué en agosto, de cero, acá en Rosario.','Compro, filmo, armo, y entrego.','Perfumes, auriculares, relojes, cargadores portátiles, medias, alisadores, balanzas, masajeadoras, y mucho más.','Si bancás a los que arrancan de cero, dale me gusta, y seguime.']
async def one(vn,n,rate,p,i,t):
    b=b'';W=[]
    async for ch in edge_tts.Communicate(t,n,rate=rate,pitch=p,boundary='WordBoundary',proxy=os.environ.get('HTTPS_PROXY')).stream():
        if ch['type']=='audio': b+=ch['data']
        elif ch['type']=='WordBoundary': W.append([ch['text'],ch['offset']/1e7,ch['duration']/1e7])
    open(f'adv/{vn}_{i}.mp3','wb').write(b); return W
async def main():
    o={}
    for vn,n,r,p in(('tomas','es-AR-TomasNeural','+12%','+6Hz'),('elena','es-AR-ElenaNeural','+12%','+12Hz')):
        o[vn]=await asyncio.gather(*[one(vn,n,r,p,i,t) for i,t in enumerate(L)])
        print(vn,[round(w[-1][1]+w[-1][2],2) for w in o[vn]],[[x[0] for x in w] for w in o[vn]] if vn=='tomas' else '')
    json.dump(o,open('adv/voz.json','w'),ensure_ascii=False)
asyncio.run(main())
