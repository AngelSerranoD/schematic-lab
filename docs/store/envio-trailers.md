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

## Por qué por tandas

El 2026-12-01 la carpeta con los 37 idiomas de una vez (636 MB, con el mismo
`superhero.png` en todos) dio «El valor proporcionado no es válido» en `Trailer1` y
`PromoImage1920x1080` de los 37 idiomas. Con un solo idioma (prueba en español) entraron
bien el trailer y el Super hero. Por eso se sube por tandas, con un Super hero por idioma
(`<idioma>-superhero.png`), y cada archivo con la carpeta raíz delante
(`importar-trailers/espanol-trailer.mp4`).

## Envío (Partner Center → Apps y juegos → Schematic Lab → actualización en borrador)

Paquetes, precios y demás: no se tocan (se queda el paquete de la 0.3.0).

Repetir hasta que el script diga que no queda ningún idioma:

1. *Descripciones de Store* → **Exportar descripciones**. Guardar el CSV como
   `docs/store/listados/exportado-trailers.csv` (sustituyendo el anterior).
2. Generar la tanda siguiente (6 idiomas, unos 105 MB):

   ```powershell
   node scripts/fichas-csv.mjs --trailers --lote 6 --exportado docs/store/listados/exportado-trailers.csv
   ```

   Dice qué idiomas sube y cuántos quedan. Los que ya tienen trailer van con su URL de
   Partner Center (no se borran ni se vuelven a subir).
3. **Importar descripciones** → carpeta `docs/store/listados/importar-trailers/`.
4. Mirar *Ver los errores de la última importación*. Si esta tanda falla, repetirla con
   `--lote 3`.

Al acabar, comprobar dos idiomas (uno de derecha a izquierda, p. ej. español y árabe): el
trailer, su miniatura, el título y el Super hero. Después, en **Información complementaria →
Información adicional sobre pruebas** (menú de la izquierda; *Opciones de envío → Notas para la
certificación* ya solo enlaza ahí), añadir en inglés:

```
Store listing update only: adds a 32-second trailer and the 16:9 Super hero image in each of the 37 listing languages. No package or functional changes.
```

Y **Enviar para certificación**.

## Después

- Cuando salga publicada, comprobar en la Store que el trailer se ve arriba de la ficha
  (con el Super hero al terminar) en un par de idiomas.
- **Exportar las fichas** y guardar ese CSV: será la exportación de partida de cualquier
  importación futura (los trailers vendrán como URL de Partner Center).
