<!--
Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
Ver LICENSE y NOTICE.
-->

# Idiomas

Schematic Lab está traducido dentro de la propia app: no hay traductor en línea
ni descarga de nada (offline-first). Hay 37 idiomas previstos: español, inglés, francés, alemán, italiano, portugués
de Brasil y de Portugal, neerlandés, polaco, ruso, ucraniano, turco, chino
simplificado y tradicional, japonés, coreano, vietnamita, sueco, finés, danés,
noruego bokmål, checo, eslovaco, húngaro, rumano, griego, búlgaro, croata,
serbio (latino), esloveno, lituano, letón, estonio, tailandés, indonesio,
árabe y hebreo. Los 23 añadidos en la 0.3.0 usan el catálogo inglés hasta que
tengan el suyo (`cargar` cae al inglés si falta el cargador).

## Cómo funciona

Un **catálogo** es un objeto plano de TypeScript que asocia cada **clave**
(un nombre fijo, como `ajustes.titulo`) con su texto en un idioma. Los
componentes nunca escriben textos: piden la clave y reciben el texto del idioma
activo.

- `src/i18n/idiomas.ts`: la lista `IDIOMAS` (código, nombre en su idioma,
  etiqueta `Intl` y código de Minecraft) y cómo se resuelve la preferencia
  «Sistema»: el primer idioma de Windows que la app tiene, exacto («pt-BR») o
  por prefijo («pt-PT» → pt-BR, «es-MX» → es); si ninguno, inglés.
- `src/i18n/es.ts`: el **catálogo fuente**. Manda sobre los demás: de él salen
  los tipos `Clave` y `Catalogo`.
- `src/i18n/catalogos/<código>.ts`: un catálogo por idioma (`en.ts`…), con el
  tipo `Catalogo`, así que TypeScript no deja compilar si falta una clave.
  Cada uno va en su propio trozo de JavaScript y solo se descarga al elegirlo.
- `src/i18n/index.ts`: el almacén `useIdioma` y las funciones:
  - `t(clave, vars?)` → texto con `{var}` sustituidas. Si el catálogo activo
    no tiene la clave, usa el español.
  - `tn(base, n, vars?)` → texto con plural (ver abajo). `{n}` sale ya con los
    grupos de miles de la app («12 345»).
  - `tr(clave, piezas)` y `trn(base, n, piezas)` → como `t`/`tn`, pero las
    piezas pueden ser elementos de React («Antes de cambiar `<Cifra/>`
    bloques»). Devuelven una lista de nodos.
  - `useT()` → hook para los componentes: devuelve las funciones y el idioma y
    hace que el componente se vuelva a pintar al cambiar de idioma. **Todo
    componente que pinte texto, fechas o números con formato del idioma tiene
    que llamarlo**, aunque no use lo que devuelve. Fuera de React (almacenes,
    `logica/`) se usan `t`/`tn` sueltas.
  - `memoPorIdioma(crear)` → un `Intl.*` por idioma, creado una sola vez
    (fechas, decimales, orden alfabético).
  - `aplicarIdioma(preferencia)` → carga el catálogo, pone `lang` en `<html>` y
    guarda una copia en `localStorage` (`schematiclab.idioma`).
  - `iniciarIdiomaRecordado()` → en `main.tsx`, antes del primer render: el
    idioma de la última sesión, sin parpadeo.

La preferencia de verdad se guarda en `ajustes.json` (campo `idioma`, con
`"sistema"` por defecto; lo escribe Rust, ver docs/visor.md 11.1). Al arrancar,
`useAjustes.iniciar` la lee y aplica; al cambiarla (botón con el código en la
barra de título o fila «Idioma» de Ajustes) se aplica al momento y, si Rust no
la guarda, se vuelve a la anterior.

Las fuentes empaquetadas no traen cirílico ni CJK: `tokens.css` añade las de
Windows detrás (`--fuentes-sistema`) y `base.css` pone delante la propia de
chino, japonés o coreano según `lang`, para que el chino no salga con glifos
japoneses.

## Reglas de claves

- Claves por zona de la interfaz, en camelCase y separadas por puntos:
  `zona.parte.detalle` (`biblioteca.orden.nombreAsc`, `ajustes.carpeta.elegir`).
  Lo que se repite en varias zonas va en `comun.` (`comun.cerrar`).
- Una clave por frase entera, con `{variables}` para lo que cambia. Nunca se
  pegan trozos traducidos por separado («Cambiado» + n + «bloques»): el orden
  de las palabras cambia entre idiomas.
- Todos los catálogos tienen que tener las mismas `{variables}` que el español
  en cada clave, ningún texto vacío y todas las formas de plural de su idioma
  (lo comprueba `src/i18n/catalogos.test.ts`).
- Las variables van sueltas, sin sufijos ni partículas pegados (turco,
  coreano): la forma correcta dependería del valor.
- No se traducen: «Schematic Lab», los nombres propios de formato
  («Litematica», «Sponge», «MCEdit»; «Estructura» sí), los ids `minecraft:…`
  ni el detalle técnico de los errores del núcleo (ver abajo).

## Errores del núcleo (Rust)

Los errores de los comandos llegan como `{ tipo, mensaje, clave, args }`
(`src-tauri/src/error.rs`). `mensaje` es el texto en español, de respaldo;
`clave` y `args` son lo que se traduce, en `normalizarError`
(`src/api/llamar.ts`):

- Si la clave no está en el catálogo, se enseña `mensaje` tal cual.
- Los args que acaban en `Clave` son claves: `accionClave` se traduce (con
  todos los args, por si lleva `{nombre}`) y entra como `{accion}`. Así se
  montan `error.io` («No se ha podido {accion}: {motivo}.»),
  `error.miniaturaInvalida` y `error.edicionInvalida.estado`.
- `detalle` es texto técnico del parser, solo en español: con el idioma en
  español se usa `<clave>.conDetalle`; en los demás, la clave sin detalle.
- Familias de claves: `error.<tipo>` (o `error.<tipo>.<caso>` para los de
  texto libre, construidos con `Mensaje::new(clave, texto).arg(…)`),
  `accion.*` (qué se intentaba hacer), `io.*` (motivo de E/S),
  `motivoEstado.*` y `motivoMiniatura.*`.
- `src/api/llamar.test.ts` comprueba que toda clave de esas familias escrita
  en el código de Rust está en el catálogo.

## Plurales

Cada idioma tiene sus formas de plural (el español tiene dos; el ruso, cuatro;
el japonés, una). `tn` pregunta a `Intl.PluralRules` qué forma toca para `n` y
busca `base.<forma>`; si el catálogo no la tiene, usa `base.other`.

- En `es.ts` se escriben siempre `x.one` y `x.other`.
- Los demás catálogos tienen que traer esas dos (lo exige el tipo) y pueden
  añadir `x.zero`, `x.two`, `x.few` o `x.many` donde su idioma las use (ruso,
  ucraniano y polaco: `few` y `many`).

```ts
"elemento.bloques.one": "{n} bloque",
"elemento.bloques.other": "{n} bloques",
// ru.ts
"elemento.bloques.one": "{n} блок",
"elemento.bloques.few": "{n} блока",
"elemento.bloques.many": "{n} блоков",
"elemento.bloques.other": "{n} блока",
```

## Nombres de los bloques

Los nombres de los ítems (lista de materiales, edición) no van en los
catálogos: son los oficiales de Minecraft, leídos de la instalación del
usuario (no se redistribuye nada).

- El frontend pide `nombres_items` con el código de Minecraft del idioma
  activo (`mc` en `IDIOMAS`: `de_de`…). Rust no conoce el idioma del sistema,
  así que recibe el código ya resuelto.
- `src-tauri/src/texturas/nombres.rs`, `leer_idioma(jar, mc)`: el inglés sale
  del jar (`en_us.json`); los demás idiomas, de los assets del launcher
  (`assetIndex.id` del JSON de la versión, o el de la versión de
  `inheritsFrom`; el índice `assets/indexes/<id>.json` da el hash de
  `minecraft/lang/<mc>.json`, en `assets/objects/<hash[..2]>/<hash>`). Lo que
  falte queda en inglés; nunca es un error.
- Caché: `<caché>/texturas/<versión>/nombres_<mc>.json`. Un idioma que el
  launcher no ha descargado no se guarda, para volver a mirarlo.
- Al cambiar de idioma, `nombresCambiados()` (`src/estado/materiales.ts`)
  tira los nombres y, si se habían pedido, los pide en el idioma nuevo.

## Derecha a izquierda

- Cada fila de `IDIOMAS` lleva `dir` (`"ltr"` o `"rtl"`; solo `ar` y `he` son `rtl`).
  `aplicarIdioma` lo pone en `document.documentElement.dir`, junto a `lang`.
- En el CSS **solo propiedades lógicas**: `margin-inline-start/end`,
  `padding-inline-*`, `border-inline-*`, `inset-inline-start/end`, `text-align:
  start/end`. Nada de `left`/`right` salvo lo simétrico (centrar con `left: 50%`,
  `left: 0; right: 0`) o geométrico (degradados). Lo que dependa de un origen
  (`transform-origin`) lleva su `[dir="rtl"]`.
- Identificadores de bloque (`minecraft:…`), nombres de archivo, rutas y
  coordenadas van siempre de izquierda a derecha: se envuelven en
  `<bdi dir="ltr">`. El lienzo 3D no cambia.

## Añadir un idioma (o su catálogo)

1. Si es nuevo, una fila en `IDIOMAS` (`src/i18n/idiomas.ts`) y en la prueba
   que lista los idiomas acordados.
2. Copiar `src/i18n/catalogos/en.ts` a `catalogos/<código>.ts`, cambiar el
   nombre de la constante y traducir cada texto (con sus formas de plural).
3. Añadirlo a `CARGADORES` en `src/i18n/index.ts` y a `CATALOGOS` en
   `src/i18n/catalogos.test.ts`.
4. `npm run build` (comprueba que no falta ninguna clave) y `npm test`
   (comprueba claves, `{variables}` y plurales).

## Añadir un texto

1. La clave y el texto en `src/i18n/es.ts`, en su zona.
2. La misma clave en cada catálogo de `src/i18n/catalogos/` (si falta, no
   compila).
3. En el componente, `const { t } = useT();` y `t("zona.clave")`.
