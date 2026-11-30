# Fichas de la Store en los 37 idiomas

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Por qué: hasta la 0.1.x la app solo estaba en español y la única reseña
(3★, EE. UU., 19-11-2026) era «I dont under stand spanish». La 0.2.0 trajo
14 idiomas y la 0.2.1 los declaró en el manifiesto con una ficha por idioma.
La 0.3.0 llega a 37 (todos los idiomas de pantalla completos de Windows 11 más
vietnamita e indonesio, con árabe y hebreo de derecha a izquierda), según los
insights de dispositivos activos por país del 30-11-2026 (Vietnam, países
árabes, Suecia, Israel, Finlandia, Taiwán…).

| Idioma | Código de la Store | Archivo | Columna del CSV |
|---|---|---|---|
| Español | es-ES | [ficha.es.md](ficha.es.md) | `es-es` |
| English | en-US (por defecto) | [ficha.en.md](ficha.en.md) | `en-us` |
| Français | fr-FR | [ficha.fr.md](ficha.fr.md) | `fr` |
| Deutsch | de-DE | [ficha.de.md](ficha.de.md) | `de` |
| Italiano | it-IT | [ficha.it.md](ficha.it.md) | `it` |
| Português (Brasil) | pt-BR | [ficha.pt-BR.md](ficha.pt-BR.md) | `pt-br` |
| Nederlands | nl-NL | [ficha.nl.md](ficha.nl.md) | `nl` |
| Polski | pl-PL | [ficha.pl.md](ficha.pl.md) | `pl` |
| Русский | ru-RU | [ficha.ru.md](ficha.ru.md) | `ru` |
| Українська | uk-UA | [ficha.uk.md](ficha.uk.md) | `uk` |
| Türkçe | tr-TR | [ficha.tr.md](ficha.tr.md) | `tr` |
| 中文（简体） | zh-CN | [ficha.zh-CN.md](ficha.zh-CN.md) | `zh` |
| 日本語 | ja-JP | [ficha.ja.md](ficha.ja.md) | `ja` |
| 한국어 | ko-KR | [ficha.ko.md](ficha.ko.md) | `ko` |
| Tiếng Việt | vi-VN | [ficha.vi.md](ficha.vi.md) | `vi-vn` |
| 繁體中文 | zh-TW | [ficha.zh-TW.md](ficha.zh-TW.md) | `zh-tw` |
| Svenska | sv-SE | [ficha.sv.md](ficha.sv.md) | `sv-se` |
| Suomi | fi-FI | [ficha.fi.md](ficha.fi.md) | `fi-fi` |
| Dansk | da-DK | [ficha.da.md](ficha.da.md) | `da-dk` |
| Norsk bokmål | nb-NO | [ficha.nb.md](ficha.nb.md) | `nb-no` |
| Čeština | cs-CZ | [ficha.cs.md](ficha.cs.md) | `cs-cz` |
| Slovenčina | sk-SK | [ficha.sk.md](ficha.sk.md) | `sk-sk` |
| Magyar | hu-HU | [ficha.hu.md](ficha.hu.md) | `hu-hu` |
| Română | ro-RO | [ficha.ro.md](ficha.ro.md) | `ro-ro` |
| Ελληνικά | el-GR | [ficha.el.md](ficha.el.md) | `el-gr` |
| Български | bg-BG | [ficha.bg.md](ficha.bg.md) | `bg-bg` |
| Hrvatski | hr-HR | [ficha.hr.md](ficha.hr.md) | `hr-hr` |
| Srpski (latinica) | sr-Latn-RS | [ficha.sr-Latn.md](ficha.sr-Latn.md) | `sr-latn-rs` |
| Slovenščina | sl-SI | [ficha.sl.md](ficha.sl.md) | `sl-si` |
| Lietuvių | lt-LT | [ficha.lt.md](ficha.lt.md) | `lt-lt` |
| Latviešu | lv-LV | [ficha.lv.md](ficha.lv.md) | `lv-lv` |
| Eesti | et-EE | [ficha.et.md](ficha.et.md) | `et-ee` |
| Português (Portugal) | pt-PT | [ficha.pt-PT.md](ficha.pt-PT.md) | `pt-pt` |
| ไทย | th-TH | [ficha.th.md](ficha.th.md) | `th-th` |
| Bahasa Indonesia | id-ID | [ficha.id.md](ficha.id.md) | `id-id` |
| العربية | ar-SA | [ficha.ar.md](ficha.ar.md) | `ar-sa` |
| עברית | he-IL | [ficha.he.md](ficha.he.md) | `he-il` |

Reglas de las fichas: la inglesa manda; los términos de búsqueda nunca llevan
«Minecraft» ni «Litematica» (rechazo 10.1.3 del 15-10-2026) y suman como mucho
siete palabras distintas; los nombres de la interfaz salen del catálogo
`src/i18n/catalogos/<idioma>.ts`. Todas llevan la línea «Novedades de la 0.3.0».

## El CSV de importación

`node scripts/fichas-csv.mjs` (desde la raíz) lee la exportación de Partner
Center (`docs/store/listados/exportado-0.2.1.csv`, sin tocar) y las 37
`ficha.*.md`, y escribe `docs/store/listados/fichas-0.3.0.csv`:

- Conserva las columnas `Field`, `ID`, `Type (Tipo)` y `default`, y todas las
  filas que no son texto (capturas, logos, trailers).
- Los 14 idiomas de antes reutilizan su columna (cabeceras `es-es`, `en-us`,
  `de`, `zh`, `pt-br`…); los 23 nuevos añaden una con el código de la Store en
  minúsculas.
- Rellena `Title`, `Description`, `ShortDescription`, `ReleaseNotes` (solo las
  novedades de la 0.3.0), `Feature1…10`, `SearchTerm1…6` y
  `CopyrightTrademarkInformation`.
- UTF-8 con BOM, filas con CRLF, todos los campos entre comillas.
- Sale con error si algún texto pasa un límite (título 100, descripción
  10 000, corta 1000, novedades 1500, característica 200, término 40, copyright
  200), si hay más de siete palabras distintas en los términos o si alguno
  nombra «Minecraft»/«Litematica».
- Las capturas (`DesktopScreenshot*`) quedan como vienen de Partner Center;
  las de los idiomas nuevos las añade la tarea 30.

Si Partner Center cambia las cabeceras o filas de su exportación, volver a
exportar y regenerar.

## Pasos en Partner Center

Están en [envio-v0.3.0.md](envio-v0.3.0.md).

## Idiomas declarados en el manifiesto

`src-tauri/msix/AppxManifest.xml` declara desde la 0.3.0 los 37 `Resource`, con
`en-US` el primero (idioma por defecto del paquete). La Store saca de ahí la
lista «Idiomas admitidos». Los textos fijos del manifiesto (descripción y
nombres de tipos de archivo) están en inglés; no se localizan con
`resources.pri`.
