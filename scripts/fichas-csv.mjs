// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Genera el CSV de fichas de la Store (importación de Partner Center) con los 37 idiomas.
//
// Uso (desde la raíz del repo):  node scripts/fichas-csv.mjs [--capturas [carpeta]]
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

const iCap = process.argv.indexOf("--capturas");
const CAPTURAS = iCap < 0 ? null : (process.argv[iCap + 1] ?? "docs/store/capturas-idiomas");
const CARPETA = "docs/store/listados/importar-0.3.0";
const PNGS = ["01-biblioteca", "02-visor-3d", "03-materiales", "04-modificar"];

const ENTRADA = "docs/store/listados/exportado-0.2.1.csv";
const SALIDA = "docs/store/listados/fichas-0.3.0.csv";

// codigo de la app, cabecera de columna. Los 14 primeros ya tienen columna en la
// exportación (se reutiliza tal cual); los 23 nuevos usan el código de la Store en
// minúsculas.
const IDIOMAS = [
  ["es", "es-es"], ["en", "en-us"], ["fr", "fr"], ["de", "de"], ["it", "it"],
  ["pt-BR", "pt-br"], ["nl", "nl"], ["pl", "pl"], ["ru", "ru"], ["uk", "uk"],
  ["tr", "tr"], ["zh-CN", "zh"], ["ja", "ja"], ["ko", "ko"],
  ["vi", "vi-vn"], ["zh-TW", "zh-tw"], ["sv", "sv-se"], ["fi", "fi-fi"], ["da", "da-dk"],
  ["nb", "nb-no"], ["cs", "cs-cz"], ["sk", "sk-sk"], ["hu", "hu-hu"], ["ro", "ro-ro"],
  ["el", "el-gr"], ["bg", "bg-bg"], ["hr", "hr-hr"], ["sr-Latn", "sr-latn-rs"], ["sl", "sl-si"],
  ["lt", "lt-lt"], ["lv", "lv-lv"], ["et", "et-ee"], ["pt-PT", "pt-pt"], ["th", "th-th"],
  ["id", "id-id"], ["ar", "ar-sa"], ["he", "he-il"],
];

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
      const nombre = `${cod}-${n}.png`;
      fs.mkdirSync(CARPETA, { recursive: true });
      fs.copyFileSync(origen, path.join(CARPETA, nombre));
      poner(`DesktopScreenshot${k + 1}`, nombre);
    });
  }
}

if (errores.length) {
  console.error("Errores:\n" + errores.map((e) => "  " + e).join("\n"));
  process.exit(1);
}
fs.writeFileSync(CAPTURAS ? path.join(CARPETA, "fichas-0.3.0.csv") : SALIDA, escribirCsv(filas));
console.log(`${CAPTURAS ? CARPETA : SALIDA}: ${IDIOMAS.length} idiomas, ${filas.length - 1} filas, ${ancho} columnas`);
