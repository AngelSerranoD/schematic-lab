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
