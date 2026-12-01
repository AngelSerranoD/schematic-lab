// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Genera el CSV de fichas de la Store (importación de Partner Center) con los 37 idiomas.
//
// Uso (desde la raíz del repo):
//   node scripts/fichas-csv.mjs [--exportado <csv>] [--capturas [carpeta] | --trailers] [--trailers-nuevos]
// Lee   docs/store/listados/exportado-0.2.1.csv  (exportación de Partner Center, sin tocar)
//       docs/store/ficha.<codigo>.md             (una por idioma)
// Escribe docs/store/listados/fichas-0.3.0.csv   (UTF-8 con BOM, CRLF, todo entre comillas)
//
// No toca las columnas Field, ID, Type, default. Con --capturas rellena
// DesktopScreenshot1…4 de los 37 idiomas con <carpeta>/<codigo>/0N-….png (por defecto
// docs/store/capturas-idiomas) y deja la carpeta lista para *Importar carpeta* en
// docs/store/listados/importar-0.3.0/ (el .csv + las capturas, todo plano). Sale con
// error si algún texto pasa el límite de Partner Center o falta una captura.
import fs from "node:fs";
import path from "node:path";

//
// TRAILERS (regla que no se puede romper): en una importación, una celda de trailer
// vacía o una fila de trailer quitada BORRA ese trailer en Partner Center (doc. de
// Microsoft «Import and export Store listings»). Por eso, en todos los modos:
//   - cada idioma lleva siempre Trailer1, TrailerThumbnail1 y TrailerTitle1: la URL que
//     ya tenga en la exportación o, en los modos de carpeta, el archivo de
//     promo/renders/store/<columna> - <nombre>/ (tarea 33);
//   - el script se niega a escribir vacía ninguna celda de trailer que en la exportación
//     de partida tenga valor, y nunca quita filas de trailer.
// Partir siempre de la ÚLTIMA exportación de Partner Center: --exportado <csv>.
//
// --trailers  Carpeta docs/store/listados/importar-trailers/ con un CSV que solo trae
//             las filas de trailers y del Super hero (PromoImage1920x1080) + los MP4 y
//             PNG. Las demás filas no van, así que textos y capturas no se tocan.
// --trailers-nuevos  Vuelve a subir los archivos aunque la exportación ya tenga URL.
// --lote N    Con --trailers: solo sube los N siguientes idiomas sin trailer en la
//             exportación (la carpeta entera, 636 MB, no la acepta Partner Center; de 1 en 1
//             funcionó el 2026-12-01). Los ya subidos van con su URL y los demás, vacíos
//             (no tienen nada que borrar). Tras importar cada tanda: exportar de nuevo y
//             repetir con esa exportación hasta que diga que no queda ninguno.
const arg = (nombre, defecto) => {
  const i = process.argv.indexOf(nombre);
  return i < 0 ? null : (process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : defecto);
};
const CAPTURAS = arg("--capturas", "docs/store/capturas-idiomas");
const SOLO_TRAILERS = process.argv.includes("--trailers");
const TRAILERS_NUEVOS = process.argv.includes("--trailers-nuevos");
const LOTE = Number(arg("--lote", "0")) || 0;
if (LOTE && !SOLO_TRAILERS) throw new Error("--lote solo vale con --trailers");
const CARPETA = SOLO_TRAILERS ? "docs/store/listados/importar-trailers" : "docs/store/listados/importar-0.3.0";
const PNGS = ["01-biblioteca", "02-visor-3d", "03-materiales", "04-modificar"];
const RENDERS = "promo/renders/store";
// En la importación por carpeta, cada archivo se escribe con el nombre de la carpeta raíz
// delante (`importar-trailers/espanol-trailer.mp4`): con el nombre solo, Partner Center
// responde «El valor proporcionado no es válido» (comprobado el 2026-12-01).
const enRaiz = (archivo) => `${path.basename(CARPETA)}/${archivo}`;

const ENTRADA = arg("--exportado", "docs/store/listados/exportado-0.2.1.csv") ?? "docs/store/listados/exportado-0.2.1.csv";
const SALIDA = "docs/store/listados/fichas-0.3.0.csv";

// codigo de la app, cabecera de columna. Los 14 primeros ya tienen columna en la
// exportación (se reutiliza tal cual); los 23 nuevos, el que usa Partner Center
// (ver la nota de la lista).
const IDIOMAS = [
  ["es", "es-es"], ["en", "en-us"], ["fr", "fr"], ["de", "de"], ["it", "it"],
  ["pt-BR", "pt-br"], ["nl", "nl"], ["pl", "pl"], ["ru", "ru"], ["uk", "uk"],
  ["tr", "tr"], ["zh-CN", "zh"], ["ja", "ja"], ["ko", "ko"],
  // Códigos tal como los exporta Partner Center (comprobado en la exportación del
  // 30-11-2026): casi todos sin país. Con otro código el importador no rellena la
  // ficha existente, sino que crea una ficha duplicada.
  ["vi", "vi"], ["zh-TW", "zh-tw"], ["sv", "sv"], ["fi", "fi"], ["da", "da"],
  ["nb", "nb-no"], ["cs", "cs"], ["sk", "sk"], ["hu", "hu"], ["ro", "ro"],
  ["el", "el"], ["bg", "bg"], ["hr", "hr"], ["sr-Latn", "sr-latn"], ["sl", "sl"],
  ["lt", "lt"], ["lv", "lv"], ["et", "et"], ["pt-PT", "pt-pt"], ["th", "th"],
  ["id", "id"], ["ar", "ar-sa"], ["he", "he"],
];

// Nombre del idioma para los PNG de la carpeta de importación, como lo muestra
// Partner Center pero sin tildes ni espacios (por si el importador se atraganta).
const NOMBRE_ARCHIVO = {
  es: "espanol", en: "ingles", fr: "frances", de: "aleman", it: "italiano",
  "pt-BR": "portugues-brasil", nl: "neerlandes", pl: "polaco", ru: "ruso", uk: "ucraniano",
  tr: "turco", "zh-CN": "chino", ja: "japones", ko: "coreano",
  vi: "vietnamita", "zh-TW": "chino-taiwan", sv: "sueco", fi: "fines", da: "danes",
  nb: "noruego-bokmal", cs: "checo", sk: "eslovaco", hu: "hungaro", ro: "rumano",
  el: "griego", bg: "bulgaro", hr: "croata", "sr-Latn": "serbio-latino", sl: "esloveno",
  lt: "lituano", lv: "leton", et: "estonio", "pt-PT": "portugues-portugal", th: "tailandes",
  id: "indonesio", ar: "arabe", he: "hebreo",
};

const LIMITES = { Title: 100, Description: 10000, ShortDescription: 1000, ReleaseNotes: 1500, Feature: 200, SearchTerm: 40, Copyright: 200 };

// ---- CSV ----
function leerCsv(t) {
  t = t.replace(/^﻿/, "");
  const filas = [];
  let fila = [], campo = "", comillas = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (comillas) {
      if (c === '"') { if (t[i + 1] === '"') { campo += '"'; i++; } else comillas = false; }
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") { fila.push(campo); campo = ""; }
    else if (c === "\r") { /* el CRLF de fin de fila: se ignora */ }
    else if (c === "\n") { fila.push(campo); filas.push(fila); fila = []; campo = ""; }
    else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}
const escribirCsv = (filas) =>
  "﻿" + filas.map((f) => f.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\r\n") + "\r\n";

// ---- ficha.<codigo>.md ----
function leerFicha(codigo) {
  const md = fs.readFileSync(`docs/store/ficha.${codigo}.md`, "utf8").replace(/\r\n/g, "\n");
  const secciones = md.split(/^## .*$/m).slice(1).map((s) => s.trim());
  // orden fijo: 0 nombre, 1 corta, 2 descripción, 3 características, 4 términos,
  // y la última «Otros datos»
  const lista = (s) => s.split("\n").filter((l) => /^\d+\. /.test(l)).map((l) => l.replace(/^\d+\. /, "").trim());
  const otros = secciones[secciones.length - 1].split("\n").filter((l) => l.startsWith("- "));
  const valor = (l) => l.replace(/^- [^:]*?:\s*/, "");
  const nov = otros.find((l) => l.includes("0.3.0"));
  const cop = otros.find((l) => l.includes("©"));
  if (!nov || !cop) throw new Error(`${codigo}: faltan Novedades 0.3.0 o Copyright`);
  return {
    Title: secciones[0],
    ShortDescription: secciones[1],
    Description: secciones[2],
    Features: lista(secciones[3]),
    Terms: lista(secciones[4]),
    ReleaseNotes: valor(nov),
    Copyright: valor(cop),
  };
}

const errores = [];
const limite = (cod, campo, texto, max) => {
  if ([...texto].length > max) errores.push(`${cod}: ${campo} tiene ${[...texto].length} > ${max}`);
};

const filas = leerCsv(fs.readFileSync(ENTRADA, "utf8"));
const cab = filas[0];
for (const [, col] of IDIOMAS) if (!cab.includes(col)) cab.push(col);
const ancho = cab.length;
for (const f of filas) while (f.length < ancho) f.push("");
const porCampo = new Map(filas.slice(1).map((f) => [f[0], f]));

for (const [cod, col] of IDIOMAS) {
  const x = leerFicha(cod);
  const i = cab.indexOf(col);
  const poner = (campo, texto) => {
    const f = porCampo.get(campo);
    if (!f) { errores.push(`${cod}: el CSV no tiene la fila ${campo}`); return; }
    f[i] = texto;
  };
  limite(cod, "Title", x.Title, LIMITES.Title);
  limite(cod, "Description", x.Description, LIMITES.Description);
  limite(cod, "ShortDescription", x.ShortDescription, LIMITES.ShortDescription);
  limite(cod, "ReleaseNotes", x.ReleaseNotes, LIMITES.ReleaseNotes);
  limite(cod, "Copyright", x.Copyright, LIMITES.Copyright);
  if (x.Features.length !== 10) errores.push(`${cod}: ${x.Features.length} características (deben ser 10)`);
  if (x.Terms.length < 1 || x.Terms.length > 7) errores.push(`${cod}: ${x.Terms.length} términos de búsqueda (máximo 7)`);
  x.Features.forEach((t, k) => { limite(cod, `Feature${k + 1}`, t, LIMITES.Feature); poner(`Feature${k + 1}`, t); });
  x.Terms.forEach((t, k) => {
    limite(cod, `SearchTerm${k + 1}`, t, LIMITES.SearchTerm);
    if (/minecraft|litematica/i.test(t)) errores.push(`${cod}: el término «${t}» nombra otro producto (norma 10.1.3)`);
    poner(`SearchTerm${k + 1}`, t);
  });
  const palabras = new Set(x.Terms.flatMap((t) => t.toLowerCase().split(/\s+/)));
  if (palabras.size > 7) errores.push(`${cod}: ${palabras.size} palabras distintas en los términos (máximo 7)`);
  poner("Title", x.Title);
  poner("Description", x.Description);
  poner("ShortDescription", x.ShortDescription);
  poner("ReleaseNotes", x.ReleaseNotes);
  poner("CopyrightTrademarkInformation", x.Copyright);
  if (CAPTURAS) {
    PNGS.forEach((n, k) => {
      const origen = path.join(CAPTURAS, cod, n + ".png");
      if (!fs.existsSync(origen)) { errores.push(`${cod}: falta ${origen}`); return; }
      const nombre = `${NOMBRE_ARCHIVO[cod]}-${n}.png`;
      fs.mkdirSync(CARPETA, { recursive: true });
      fs.copyFileSync(origen, path.join(CARPETA, nombre));
      poner(`DesktopScreenshot${k + 1}`, enRaiz(nombre));
    });
  }
}

// ---- Trailers y Super hero (ver la regla de la cabecera) ----
const esTrailer = (campo) => /^Trailer/.test(campo);
const enCarpeta = SOLO_TRAILERS || Boolean(CAPTURAS);
const original = new Map(leerCsv(fs.readFileSync(ENTRADA, "utf8")).slice(1).map((f) => [f[0], f]));
const cabOriginal = leerCsv(fs.readFileSync(ENTRADA, "utf8"))[0];
const deExportacion = (campo, col) => {
  const j = cabOriginal.indexOf(col);
  return j < 0 ? "" : (original.get(campo)?.[j] ?? "");
};
const carpetasRender = fs.existsSync(RENDERS) ? fs.readdirSync(RENDERS) : [];
// La carpeta de trailers se rehace en cada ejecución (que no se cuelen archivos de otra tanda).
if (SOLO_TRAILERS) fs.rmSync(CARPETA, { recursive: true, force: true });
const pendientes = IDIOMAS.filter(([, col]) => !deExportacion("Trailer1", col) || TRAILERS_NUEVOS).map(([cod]) => cod);
const tanda = new Set(LOTE ? pendientes.slice(0, LOTE) : pendientes);
if (SOLO_TRAILERS && tanda.size === 0) {
  console.log(`Ningún idioma sin trailer en ${ENTRADA}: no hay nada que importar.`);
  process.exit(0);
}

for (const [cod, col] of IDIOMAS) {
  const i = cab.indexOf(col);
  const poner = (campo, valor) => {
    const f = porCampo.get(campo);
    if (!f) { errores.push(`${cod}: el CSV no tiene la fila ${campo}`); return; }
    f[i] = valor;
  };
  const titulo = (() => {
    const dir = carpetasRender.find((d) => d.startsWith(`${col} - `));
    return dir && fs.existsSync(path.join(RENDERS, dir, "titulo.txt"))
      ? fs.readFileSync(path.join(RENDERS, dir, "titulo.txt"), "utf8").trim() : "";
  })();
  const url = deExportacion("Trailer1", col);
  if (url && !TRAILERS_NUEVOS) {
    // Ya está en Partner Center: se conserva tal cual (no se vuelve a subir).
    poner("Trailer1", url);
    poner("TrailerThumbnail1", deExportacion("TrailerThumbnail1", col));
    poner("TrailerTitle1", deExportacion("TrailerTitle1", col) || titulo);
  } else if (SOLO_TRAILERS && !tanda.has(cod)) {
    continue; // pendiente para otra tanda: sin trailer todavía, no hay nada que borrar
  } else if (enCarpeta) {
    const dir = carpetasRender.find((d) => d.startsWith(`${col} - `));
    const mp4 = dir && path.join(RENDERS, dir, `SchematicLab-trailer-${cod}.mp4`);
    const png = dir && path.join(RENDERS, dir, `SchematicLab-miniatura-${cod}.png`);
    if (!dir || !fs.existsSync(mp4) || !fs.existsSync(png) || !titulo) {
      errores.push(`${cod}: falta su trailer en ${RENDERS}/${col} - …/ (node scripts/idiomas.mjs --render ${cod} en promo/)`);
      continue;
    }
    fs.mkdirSync(CARPETA, { recursive: true });
    const nombre = NOMBRE_ARCHIVO[cod];
    fs.copyFileSync(mp4, path.join(CARPETA, `${nombre}-trailer.mp4`));
    fs.copyFileSync(png, path.join(CARPETA, `${nombre}-miniatura.png`));
    poner("Trailer1", enRaiz(`${nombre}-trailer.mp4`));
    poner("TrailerThumbnail1", enRaiz(`${nombre}-miniatura.png`));
    poner("TrailerTitle1", titulo);
  } else {
    errores.push(`${cod}: la exportación no tiene su trailer; usa --trailers o --capturas (carpeta) para subirlo`);
    continue;
  }
  // Super hero 16:9 (sin él la Store no pone el trailer arriba). Misma imagen para todos,
  // pero con un archivo por idioma: el mismo archivo en 37 idiomas no lo aceptó.
  const promo = deExportacion("PromoImage1920x1080", col);
  if (promo && !TRAILERS_NUEVOS) poner("PromoImage1920x1080", promo);
  else if (enCarpeta) {
    const nombre = `${NOMBRE_ARCHIVO[cod]}-superhero.png`;
    fs.copyFileSync(path.join(RENDERS, "SchematicLab-superhero.png"), path.join(CARPETA, nombre));
    poner("PromoImage1920x1080", enRaiz(nombre));
  }
}

// Ninguna celda de trailer que tenga valor en la exportación puede quedar vacía.
for (const [campo, f] of original) {
  if (!esTrailer(campo)) continue;
  cabOriginal.forEach((col, j) => {
    if (j < 3 || !f[j]) return;
    const salida = porCampo.get(campo)?.[cab.indexOf(col)] ?? "";
    if (!salida) errores.push(`BORRARÍA un trailer: ${campo} de «${col}» tiene valor en ${ENTRADA} y saldría vacío`);
  });
}

if (errores.length) {
  console.error("Errores:\n" + errores.map((e) => "  " + e).join("\n"));
  process.exit(1);
}

// En --trailers solo van las filas de trailers y el Super hero (todas las de trailer,
// aunque estén vacías: quitar una fila de trailer la borraría).
const salidaFilas = SOLO_TRAILERS
  ? [cab, ...filas.slice(1).filter((f) => esTrailer(f[0]) || f[0] === "PromoImage1920x1080")]
  : filas;
const destino = SOLO_TRAILERS ? path.join(CARPETA, "trailers.csv")
  : CAPTURAS ? path.join(CARPETA, "fichas-0.3.0.csv") : SALIDA;
fs.writeFileSync(destino, escribirCsv(salidaFilas));
console.log(`${destino}: ${IDIOMAS.length} idiomas, ${salidaFilas.length - 1} filas, ${ancho} columnas`);
if (SOLO_TRAILERS) {
  const quedan = pendientes.filter((c) => !tanda.has(c));
  console.log(`Esta tanda sube: ${[...tanda].join(", ")}`);
  console.log(quedan.length ? `Quedan después: ${quedan.length} (${quedan.join(", ")})` : "Es la última tanda.");
}
