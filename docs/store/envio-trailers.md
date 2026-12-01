# Envío de los trailers y el Super hero a la Microsoft Store

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Pasos para Ángel en Partner Center. La 0.3.0 ya está publicada, así que los trailers van en
una **actualización nueva solo de fichas**: no hay paquete nuevo ni cambia la versión. Los
trailers y el Super hero salen de la tarea 33 (`promo/`, ver `promo/guion.md`). Los nombres
de los menús de Partner Center cambian a menudo; si alguno no coincide, se busca el
equivalente.

## Regla de los trailers (no romper)

En cualquier importación de fichas, **una celda `Trailer…` vacía o una fila de trailer
quitada borra ese trailer** en Partner Center (documentación de Microsoft, *Import and
export Store listings*). Por eso:

- Los CSV de fichas se generan siempre con `scripts/fichas-csv.mjs` a partir de la **última
  exportación** de Partner Center (`--exportado <csv>`), nunca de una vieja.
- No se borran a mano celdas ni filas `Trailer…` del CSV.
- El script rellena los trailers de los 37 idiomas en todos los modos, conserva las URL que
  traiga la exportación y aborta con «BORRARÍA un trailer» si alguna celda de trailer con
  valor fuese a quedar vacía. Si lo dice, se para y se mira qué pasa; no hay forma de
  saltarse esa comprobación.

## Antes de empezar

- La carpeta `docs/store/listados/importar-trailers/` tiene que estar generada (636 MB, no
  va a git): `trailers.csv`, 37 MP4, 37 miniaturas y `superhero.png`. Para regenerarla
  (necesita los renders de `promo/renders/store/`, ver `promo/guion.md`):

  ```powershell
  node scripts/fichas-csv.mjs --trailers
  ```

- Opcional pero recomendable: exportar ahora las fichas (*Exportar fichas*), guardar el CSV
  como `docs/store/listados/exportado-0.3.0.csv` y regenerar la carpeta con
  `--exportado docs/store/listados/exportado-0.3.0.csv`, para que la comprobación compare
  con el estado real de la Store.

## Envío (Partner Center → Apps y juegos → Schematic Lab → *Iniciar actualización*)

1. **Paquetes:** no se toca nada (se queda el de la 0.3.0).
2. **Descripción de Store** → *Importar fichas* → **Importar carpeta** →
   `docs/store/listados/importar-trailers/`. El CSV solo trae las filas de trailers y
   `PromoImage1920x1080` (el Super hero 16:9): textos y capturas no cambian.
3. Revisar con *Ver errores* lo que rechace el importador.
4. Comprobar dos idiomas (uno de derecha a izquierda, p. ej. español y árabe): aparecen el
   trailer, su miniatura, el título y el Super hero.
5. **Opciones de envío → Notas para certificación** (en inglés), añadir:

   ```
   Store listing update only: adds a 32-second trailer and the 16:9 Super hero image in each of the 37 listing languages. No package or functional changes.
   ```

6. Enviar a certificación.

## Después

- Cuando salga publicada, comprobar en la Store que el trailer se ve arriba de la ficha
  (con el Super hero al terminar) en un par de idiomas.
- **Exportar las fichas** y guardar ese CSV: será la exportación de partida de cualquier
  importación futura (los trailers vendrán como URL de Partner Center).
