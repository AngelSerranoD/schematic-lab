# Envío de la actualización 0.3.0 a la Microsoft Store

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Pasos para Ángel en Partner Center: los agentes dejan el paquete y los textos
listos, pero el envío lo hace él. La 0.2.1 ya está publicada (ID
`9P3WWV65DTR6`). La 0.3.0 añade **23 idiomas de interfaz** (37 en total),
incluidos árabe y hebreo de derecha a izquierda, y 23 fichas nuevas. Los nombres
de los menús de Partner Center cambian a menudo; si alguno no coincide, se busca
el equivalente.

## Antes de empezar

1. **Paquete:** `src-tauri\target\msix\SchematicLab_0.3.0.0_x64.msix` (sin
   firmar: lo firma la Store). Para regenerarlo:

   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\empaquetar-msix.ps1
   ```

2. **CSV de fichas:** `docs/store/listados/fichas-0.3.0.csv` (37 idiomas). Para
   regenerarlo (si se cambia alguna `ficha.*.md`):

   ```powershell
   node scripts\fichas-csv.mjs
   ```

   Si has vuelto a exportar las fichas desde Partner Center, guarda el `.csv` como
   `docs/store/listados/exportado-0.2.1.csv` antes de regenerar.
3. **Capturas y carpeta de importación:** las 4 capturas de los 37 idiomas están en
   `docs/store/capturas-idiomas/` (se regeneran con `scripts/capturas-store.mjs`) y la
   carpeta lista para *Importar carpeta* es `docs/store/listados/importar-0.3.0/`
   (`fichas-0.3.0.csv` + 148 PNG, nombres `<idioma>-0N-….png`, p. ej. `esloveno-01-biblioteca.png`). Ninguna va a git. Para
   regenerarla:

   ```powershell
   node scripts\fichas-csv.mjs --capturas
   ```

## Envío (Partner Center → Apps y juegos → Schematic Lab → *Iniciar actualización*)

### 1. Paquetes

- Subir `SchematicLab_0.3.0.0_x64.msix` y quitar el 0.2.1.0 de la lista.
- Partner Center lista ahora 37 idiomas admitidos.

### 2. Fichas de los 37 idiomas

- *Descripción de Store* → *Importar fichas* → elegir **Importar carpeta** y seleccionar
  `docs/store/listados/importar-0.3.0/` (lleva el `.csv` y las capturas de los 37
  idiomas). Solo con el texto: importar `fichas-0.3.0.csv`.
- Revisar con *Ver errores* lo que rechace el importador (límites de
  caracteres, columnas de idioma desconocidas…). Si no reconoce una cabecera de
  idioma, dar de alta ese idioma antes en *Administrar idiomas adicionales* y
  volver a importar.
- Las cabeceras de idioma tienen que ser **las que exporta Partner Center** (casi
  todas sin país: `bg`, `cs`, `sk`, `sl`, `sv`…). Con otro código (`bg-bg`) el
  importador no rellena la ficha, sino que crea una duplicada. Ante la duda,
  exportar las fichas y comparar la fila de cabecera con `IDIOMAS` de
  `scripts/fichas-csv.mjs`.
- Al subir el .msix, Partner Center crea una ficha vacía con país por cada idioma
  del manifiesto (`de-DE`, `fr-FR`…), que queda «Incompleto» junto a la ficha sin
  país importada. Quitar esas fichas con país incompletas (en la 0.3.0 fueron 30);
  la ficha sin país sirve a todo el idioma. Se quedan con país solo las que el CSV
  importa así: `es-es`, `en-us`, `pt-br`, `pt-pt`, `zh-tw`, `nb-no` y `ar-sa`.
- Comprobar al azar tres fichas (una de derecha a izquierda, p. ej. árabe):
  título «Schematic Lab», descripción completa, 10 características, términos de
  búsqueda y novedades. La lista de textos de cada idioma está en
  [fichas-idiomas.md](fichas-idiomas.md).
- Comprobar que cada idioma muestra sus 4 capturas (también en árabe y hebreo).

### 2 bis. Trailers y Super hero (importación aparte, tarea 33)

- *Importar fichas* → **Importar carpeta** → `docs/store/listados/importar-trailers/`
  (636 MB: `trailers.csv`, 37 MP4, 37 miniaturas y `superhero.png`). El CSV solo trae
  las filas de trailers y `PromoImage1920x1080` (el Super hero 16:9): textos y
  capturas no se tocan. Se regenera con `node scripts/fichas-csv.mjs --trailers`
  (necesita los renders de `promo/renders/store/`).
- Comprobar en dos idiomas (uno de derecha a izquierda) que aparecen el trailer, su
  miniatura, el título y el Super hero.
- Después, **exportar las fichas** y guardar el CSV como la nueva exportación de partida
  (los trailers vendrán como URL de Partner Center).

> **Regla de los trailers (no romper):** en cualquier importación, una celda de trailer
> vacía o una fila de trailer quitada **borra ese trailer** en Partner Center. Partir
> siempre de la última exportación (`--exportado <csv>`) y no borrar a mano celdas ni
> filas `Trailer…`. `fichas-csv.mjs` rellena los trailers de los 37 idiomas en todos los
> modos, conserva las URL que ya traiga la exportación y aborta («BORRARÍA un trailer»)
> si alguna celda de trailer con valor fuese a quedar vacía.

### 3. Opciones de envío → Notas para certificación (en inglés)

Añadir al final de las notas que ya hay:

```
Version 0.3.0 adds 23 UI languages (37 in total), including right-to-left layout for Arabic and Hebrew. It also adds an optional "Buy me a coffee (Ko-fi)" button in Settings that opens https://ko-fi.com/angelserranodominguez in the browser. Per policy 10.8.2, these are voluntary donations: they do not unlock any feature or content, and the app shows this next to the button. No other functional changes; the app still sends no data and needs no internet connection.
```

### 4. Enviar a la Store

Si la rechazan, el informe dice qué norma falla; recordar la 10.1.3 (nada de
nombres de productos ajenos en los términos de búsqueda: las fichas no llevan
«Minecraft» ni «Litematica» ahí).

## Después

- Cuando salga publicada, comprobar que la ficha muestra los 37 idiomas en
  «Idiomas admitidos» y que cada idioma carga su descripción.
- Release de GitHub: decidir aparte (el instalador `.exe` sí cambia con los
  idiomas nuevos; no se ha preparado).
