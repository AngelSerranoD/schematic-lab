<!--
  Schematic Lab — trailer promocional.
  © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
-->

# Guion y SPEC del trailer

Fuente: tarea 32 del relevo (`~/.claude/relevos/schematic-lab.md`). Este archivo es el
`SPEC.md` de HyperFrames: el guion con números en vez de adjetivos.

```text
GOAL:    quien lo ve entiende en 30 s que Schematic Lab abre cualquier schematic, lo enseña
         en 3D y le dice exactamente qué materiales juntar; y sabe dónde bajarlo gratis.
OUTPUT:  HyperFrames 0.10.2 · 1920×1080 a 30 fps (`index.html`) y 1080×1920 recolocado
         (`vertical/`, mismo guion y tiempos, dentro de la zona segura de TikTok/Reels/Shorts).
TIME:    32 s × 30 = 960 fotogramas. Rejilla de 120 BPM (0,5 s = 15 fotogramas) hasta que
         haya música; con la pista, los golpes se recolocan a sus tiempos fuertes.
LOOK:    «Cuaderno de obra», el de la app (src/estilos/tokens.css):
         · Mundo papel: #ebf4e7 con rejilla milimetrada (8 px rgb(114 91 49/.07), 40 px /.13),
           tinta #30261a, tinta-2 #66512b, filetes 1 px rgb(114 91 49/.32–.6).
         · Mundo app: las capturas reales en inglés (tema oscuro de la app); texto encima
           en #b3daa8 sobre #18130b.
         · Acento #aabc6d (musgo), solo en: la palabra clave de cada titular, las cifras del
           pago, el botón final. Oliva #959360 y tierra #725b31 en las caras del bloque.
         · Tipos: Silkscreen 400 solo logotipo y «LIBRARY»; Instrument Sans 600 titulares
           (96–120 px, −2 % de tracking), 500 texto; JetBrains Mono 500 cifras (tabular-nums).
         · Radio 0–2 px. Sin sombras, degradados, brillos ni partículas.
OBJECTS: el bloque isométrico (3 caras: musgo arriba, oliva izquierda, tierra derecha, filete
         tinta 2 px); la Test House real (demo-datos, 241 bloques, 7×6×8) dibujada con caras
         planas y filete de 1 px como un plano técnico; las capturas reales de la app; el
         icono real; los ficheros como etiquetas de 1 px con la extensión en mono.
MOTION:  llegada expo.out / power4.out; cámara power2.inOut; salida power3.in;
         muelles con elastic.out(1, 0.55) (≈ amortiguación 0,6) solo en posición y escala;
         títulos por palabra: blur 6 px → 0 y opacidad 0 → 1 en 0,13 s, 0,067 s entre
         palabras, sin desplazamiento; salida con blur 8 px en 0,2 s.
SHOTS:
  1  0,0–3,0  Papel. La rejilla mayor se traza (0–0,8 s); el bloque cae desde arriba y aterriza
              en 1,0 s con muelle (golpe grave). «SCHEMATIC LAB» letra a letra (1,1 s, 0,05 s
              entre letras). 2,55 s: el bloque crece y su cara oscura llena el cuadro (zoom a
              través, power3.in, whoosh) → mundo app.
  2  3,0–8,0  Biblioteca real (captura 01) a 1,3×. Las 6 tarjetas están vacías; caen 6
              etiquetas (.schematic, .nbt, .schem, .schem, .litematic, .litematic) y cada una
              se convierte en su tarjeta con muelle (pop, 0,35 s entre ellas). Titular «Drop any
              schematic» abajo a la izquierda (3,3 s). 7,55 s: la tarjeta «Test House» crece
              hasta llenar el cuadro (transición de elemento compartido, como en la app).
  3  8,0–15,0 Papel. La Test House real se monta por capas Y 0→5 (cada capa cae 3 bloques con
              muelle, 0,42 s entre capas) y gira 70° en total. Titular «See it in 3D» (8,6 s);
              contador «Y 0 → 5» en mono. 12,9 s: barrido vertical que pinta la captura 02 con
              texturas encima («With your own game's textures», 13,3 s).
  4  15,0–21,0 Captura 03. Empuje hacia el panel de materiales; BLOCKS 241 · STACKS 18 ·
              SHULKERS 1 cuentan desde 0. 18,2 s: cambio a papel con el pago grande:
              «3,456 blocks» cuenta → «54 stacks» → «2 shulker boxes» (regla: stack 64,
              shulker 1728). Titular «Know exactly what to gather».
  5  21,0–25,0 Captura 04 (modo Edit, lista de bloques parecidos) 1,4 s; luego la Test House
              en plano técnico se corta capa a capa (Y 5 → 2 → 5) con un deslizador Y
              reconstruido. Titular «Edit and slice layer by layer».
  6  25,0–28,0 Papel. «LIBRARY» rueda por los 37 idiomas reales de la app (barra.biblioteca de
              cada catálogo), contador 01/37 → 37/37; aterriza en inglés. Debajo:
              «37 languages · Offline · No account».
  7  28,0–32,0 Papel. El icono real cae como el bloque del plano 1 (riser → golpe, una vez);
              «SCHEMATIC LAB» entra con barrido; «Free on the Microsoft Store» (botón musgo)
              y «aserrano.dev». Se sostiene ≥ 2,5 s.
BANNED:  los de la skill (fondo vacío oscuro con cosas flotando, brillo, partículas,
         degradados, cristal, tarjetas en fila, todo centrado, todo entrando igual, títulos que
         se mueven mientras se leen, logo en una esquina) + interfaz inventada, interfaz
         inclinada en 3D, texturas o música de Mojang, locución.
QA:      0,0 (miniatura no vacía) · 1,05 (aterrizaje) · 2,7 (zoom) · 5,4 (tarjetas) · 7,8 ·
         10,5 (montaje) · 13,6 (barrido) · 16,6 (cifras) · 19,8 (pago) · 23,0 (corte) ·
         26,5 (idiomas) · 31,0 (cierre).
```

## Sonido
- Música original compuesta por Claude en Strudel (`musica/pista.strudel.js`, solo sintes
  integrados, sin samples), como en la skill comunitaria `prod-by-claude`. Se graba sin
  conexión con `npm run grabar` desde `musica/` → `assets/audio/musica.wav`.
  120 BPM: compás = 2 s. Subida en 14–18 s, drop a los 18 s (pago), golpe y acorde a los 29 s.
- Efectos de la skill oficial (`media-use`, licencia de Pixabay) en `assets/audio/sfx/`.
- Mezcla: música a 1,4 (+2,9 dB); resultado −15,6 LUFS, pico −1,0 dBTP.

## Cómo se regenera
1. `npm install` en `promo/` y en `promo/musica/`.
2. Si cambia la pista: `npm run grabar` en `promo/musica/`.
3. `npm run preparar` en `promo/` (copia el material a `assets/` y a `vertical/assets/`).
4. Render: `node <skills>/hyperframes/scripts/plugin-cli.mjs --cli-version 0.10.2 render
   --quality delivery -o renders/trailer-16x9.mp4` en `promo/`, y lo mismo en `promo/vertical/`
   con `-o ../renders/trailer-9x16.mp4`.
