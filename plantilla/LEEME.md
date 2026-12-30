# Plantilla de videos

1. `tts.py`: genera la voz y los tiempos de cada palabra (`words.json`).
2. `prep.py`: prepara las fotos y mezcla voz, música y efectos (espera las fotos al lado y la carpeta `proj/public/`).
3. `src/index.tsx`: animación en Remotion, 1080x1920 a 30 cuadros. Usa `src/meta.json`.

Los paquetes de Remotion están en `/opt/video-tools/remotion`. Render: `npx remotion render <bundle> reel salida.mp4`.

## Cómo habla la voz

- En primera persona, como si el dueño vendiera el producto: "Te vendo...", "Escribime", "Pedímelo".
- Los precios siempre terminan en "pesos": "cuarenta y nueve mil novecientos noventa pesos".
- Todos los videos dicen "seguime" en la voz y en el botón.

## Historias animadas

`campana/hist.py` tiene la lista de historias (votación, adivinanza, idea de regalo, pasos, lista con precios y saludo) y arma la música. Cada una es la composición `s-<fecha>-<turno>`, de 8 segundos.

## Comienzo de los reels

`campana/skits.py` tiene el comienzo de cada reel: un chat, notificaciones, una llamada o la batería en 1%. Muestra una situación graciosa en los primeros 3 segundos y recién después aparece el producto. No volver a las siluetas negras con pregunta: el 86% se iba enseguida.
