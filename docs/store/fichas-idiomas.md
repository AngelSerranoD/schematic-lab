# Fichas de la Store en los 14 idiomas

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Por qué: hasta la 0.1.x la app solo estaba en español y la única reseña
(3★, EE. UU., 19-11-2026) era «I dont under stand spanish». La 0.2.0 trae
14 idiomas, pero la ficha seguía solo en es-ES y en-US. Desde la 0.2.1 el
manifiesto declara los 14 y hay una ficha por idioma (insights del
29-11-2026: EE. UU., Alemania, Reino Unido, Rusia, Brasil, Francia y Países
Bajos son los mercados que más instalan).

| Idioma | Código | Archivo |
|---|---|---|
| Español | es-ES | [ficha.es.md](ficha.es.md) |
| English | en-US (por defecto) | [ficha.en.md](ficha.en.md) |
| Français | fr-FR | [ficha.fr.md](ficha.fr.md) |
| Deutsch | de-DE | [ficha.de.md](ficha.de.md) |
| Italiano | it-IT | [ficha.it.md](ficha.it.md) |
| Português (Brasil) | pt-BR | [ficha.pt-BR.md](ficha.pt-BR.md) |
| Nederlands | nl-NL | [ficha.nl.md](ficha.nl.md) |
| Polski | pl-PL | [ficha.pl.md](ficha.pl.md) |
| Русский | ru-RU | [ficha.ru.md](ficha.ru.md) |
| Українська | uk-UA | [ficha.uk.md](ficha.uk.md) |
| Türkçe | tr-TR | [ficha.tr.md](ficha.tr.md) |
| 中文（简体） | zh-CN | [ficha.zh-CN.md](ficha.zh-CN.md) |
| 日本語 | ja-JP | [ficha.ja.md](ficha.ja.md) |
| 한국어 | ko-KR | [ficha.ko.md](ficha.ko.md) |

Reglas de las fichas: la inglesa manda; los términos de búsqueda nunca llevan
«Minecraft» ni «Litematica» (rechazo 10.1.3 del 15-10-2026); los nombres de la
interfaz salen del catálogo `src/i18n/catalogos/<idioma>.ts`.

## Pasos en Partner Center

Están en [envio-v0.2.1.md](envio-v0.2.1.md) (envío único con el paquete 0.2.1
y las 12 fichas nuevas).

## Idiomas declarados en el manifiesto

`src-tauri/msix/AppxManifest.xml` declara desde la 0.2.1 los 14 `Resource`,
con `en-US` el primero (idioma por defecto del paquete). La Store saca de ahí
la lista «Idiomas admitidos». Los textos fijos del manifiesto (descripción y
nombres de tipos de archivo) están en inglés; no se localizan con
`resources.pri`.
