<!--
  Schematic Lab — trailer promocional.
  © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
-->

# Revisión del trailer (16:9, render de prueba del 2026-11-30)

## Decisiones creativas
- Guion del relevo (tarea 32), sin las tres historias alternativas de la skill: lo decidió Ángel.
- La escena 3D no usa Three.js: `js/plano.js` dibuja en canvas 2D la **malla real** de la Test
  House (demo-datos) en axonometría, con caras planas y filete de 1 px (plano técnico). Las
  «tapas» en musgo son la sección de las celdas macizas al montar o cortar por capas (la malla
  real omite las caras ocultas).
- Cifras reales de la captura (241 · 18 · 1); el pago 3,456 = 54 stacks = 2 shulker boxes es la
  regla de la app (stack 64, shulker 1728) con un número de ejemplo.
- «Library» en los 37 idiomas sale de `barra.biblioteca` de cada catálogo; CJK, tailandés,
  árabe y hebreo usan las fuentes de Windows, como la propia app.
- Efectos de la skill oficial `media-use` (licencia de Pixabay) en vez de sintetizarlos.

## Medido
- `check`: 0 errores; avisos que quedan: 4 × `font_face_local_only` (fuentes de Windows; el
  render es local) y el layout informativo de las etiquetas que caen desde fuera del cuadro.
- MP4: 1920×1080, 30 fps, 32,0 s, con audio. −17,3 LUFS, pico −2,3 dBTP, sin saturación;
  los golpes caen a ≤ 2 fotogramas de su imagen. **El sonido está medido, no escuchado.**
- Fotogramas decodificados del MP4 revisados en 0; 2,95; 5,5; 10; 13,4; 16,6; 23 y 26 s.

## Música (segunda versión, más suave y sincronizada)
- Estilo dibujos animados, generada desde la tabla de eventos (`musica/componer.mjs`); el vídeo
  se recolocó en la misma rejilla de 120 BPM. Medido en los MP4: 27 eventos a ≤ 5 ms.
- Mezcla −15,8 LUFS, pico −1,4 dBTP. Se quitaron los golpes graves, clics, pops y el riser.
- La campana FM de los momentos grandes (20; 27,25; 29; 29,5 y 30 s) sonaba a sintetizador y
  7 dB por encima del resto: ahora es una cajita de música (triángulo). Mezcla −16,6 LUFS, −1,2 dBTP;
  el cierre (29 s) queda 4 dB por debajo del montaje 3D.
  Medida, no escuchada.

## Versión 9:16 (`vertical/`)
- Mismo guion, tiempos y audio; tarjetas de la biblioteca en 3 × 2, textos y deslizador dentro
  de la zona segura (check sin avisos `outside_safe_zone`).
- Finales: `renders/trailer-16x9.mp4` (1920×1080) y `renders/trailer-9x16.mp4` (1080×1920),
  30 fps, 32,0 s, −16,6 LUFS, pico −1,2 dBTP.

## Lo más flojo
- 16,6 s: asoma un trozo del modelo con texturas en el borde izquierdo tras el empuje al panel.
- El pago (19–21 s) deja vacía la mitad derecha del cuadro.

## Idiomas (tarea 33: trailer de la Store en los 37 idiomas + Super hero)

### Decisiones
- Solo 16:9, misma música y mismos tiempos en todos. El inglés sigue siendo el aprobado: los
  textos pasaron a datos (`js/textos.js`) sin cambiar nada visible.
- Textos de márketing traducidos en `idiomas/textos.mjs` con la terminología de cada ficha;
  el resto sale de la app (nombre de la Test House, unidades con su plural, cifras con su
  formato, capturas traducidas). Excepción: el inglés conserva «shulker boxes».
- **Capturas espejadas (árabe, hebreo).** Medido sobre las capturas: en los 35 idiomas de
  izquierda a derecha la interfaz está en el mismo sitio que en inglés; en `ar` y `he` está
  espejada exactamente (x → 1920 − x) y el modelo de la captura 02 queda 290 px a la derecha.
  Por eso se espeja la geometría ligada a las capturas: cámaras (`camX`), recortes de las
  tarjetas, cifras del panel, el iris del pago y los titulares de las capturas 02 y 03 (que
  irían sobre el panel). Los demás textos no se mueven. Las filas del pago se alinean por la
  derecha en RTL, en el mismo sitio.
- Fuentes: Instrument Sans y JetBrains Mono con su `latin-ext`; para `el ru uk bg vi ar he`,
  Segoe UI, y para `ja zh-CN zh-TW ko th`, la fuente de Windows de la app, primero, para que
  cada línea salga en una sola fuente. La palabra en la que aterriza la rueda va entera en
  Segoe UI si lleva letras que Silkscreen no tiene (lv, ro, sl, sk, tr, vi).
- El separador de miles con espacio se pinta como espacio fino (U+202F): el espacio duro
  abría un hueco de una cifra en la fuente monoespaciada.
- Super hero: una sola imagen para los 37 (la norma prohíbe texto). La casa entera en plano
  técnico en el tercio derecho y, encima, las secciones reales de sus tres capas de arriba en
  musgo, separadas como láminas (cortar por capas); el icono al lado. Mitad izquierda y tercio
  inferior, solo papel. Se probaron antes las capas de la casa separadas: no se leía (la casa
  es hueca y los huecos se pierden).

### Medido
- Inglés nuevo frente a `renders/trailer-16x9.mp4`: SSIM 0,997–1,000 en los 15 instantes de
  revisión y audio decodificado idéntico (MD5). `scripts/verificar-store.mjs`.
- Anchos de todos los textos de los 37 idiomas medidos con las fuentes reales (fontTools sobre
  los woff2 del proyecto y las TTF de Windows) frente al hueco de cada elemento:
  «Drop any» ≤ 1728 px · «See it in 3D» ≤ 740 px (más allá roza el modelo que gira) ·
  «With your game's textures» ≤ 1504 · «Know exactly» ≤ 810 (no pisa el panel) · «Edit and
  slice» ≤ 1424 (no llega al deslizador) · línea de idiomas ≤ 1674 · botón ≤ 1300 · filas del
  pago ≤ 1624. Donde se pasaba mucho se acortó la frase o se partió en dos líneas; donde se
  pasaba poco, `tam` (el más pequeño: 103 px de 124).
- `check` sin errores en en, de, ja y ar. Avisos: las fuentes locales de Windows (el render es
  local) y algún `line_unread` por número de palabras (los tiempos son los del inglés, a
  propósito).

### Mirado
- Las 37 hojas de contacto (`renders/store/_revision/<codigo>.png`, 15 instantes) y una tira
  por idioma con los 8 fotogramas con texto. Corregido tras mirarlas: el francés y el
  noruego se salían, el margen cifra-unidad iba al lado equivocado en RTL, los titulares en
  árabe caían sobre el panel o el modelo, el hueco del separador de miles en ruso y la letra
  suelta de otra fuente en la rueda letona.
- De cerca: tailandés (signos completos), árabe (pago, cifras del panel contando en su sitio,
  modelo alineado con la captura antes del barrido) y la palabra final de lv, tr y vi.
