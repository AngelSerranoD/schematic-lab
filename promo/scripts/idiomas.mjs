// Schematic Lab — trailer promocional.
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE en la raíz del repositorio.

/**
 * Trailer de la Store en los 37 idiomas (tarea 33).
 *
 * Por cada idioma arma `TEXTOS` (promo/js/textos.js) con:
 *   - los 9 textos de márketing de `idiomas/textos.mjs`,
 *   - el nombre de la Test House (`NOMBRES` de scripts/capturas-store.mjs),
 *   - las unidades del catálogo de la app con su plural (`Intl.PluralRules`),
 *   - `intl` y `dir` de src/i18n/idiomas.ts,
 *   - la rueda de «Library» (barra.biblioteca) que aterriza en su idioma,
 * y crea `promo/.idiomas/<codigo>/` (copia del proyecto con sus capturas).
 *
 * Uso: node scripts/idiomas.mjs [--superhero] [--check] [--revisar] [--render] [codigo...]
 *   sin códigos, los 37. Sin opciones solo genera las carpetas.
 *   --superhero  PNG del arte Super hero (promo/superhero/) en renders/store/ (solo, sin
 *                más opciones ni códigos, no genera idiomas).
 *   --check    `hyperframes check` en cada carpeta.
 *   --revisar  13 instantes de QA → hoja de contacto en renders/store/_revision/<codigo>.png.
 *   --render   MP4 + miniatura + titulo.txt + Super hero en renders/store/<carpeta>/.
 */

import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SIN_ESPACIOS, TEXTOS } from "../idiomas/textos.mjs";

const PROMO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RAIZ = resolve(PROMO, "..");
const IDIOMAS_DIR = join(PROMO, ".idiomas");
const STORE = join(PROMO, "renders", "store");
const REVISION = join(STORE, "_revision");
const SUPERHERO = join(STORE, "SchematicLab-superhero.png");
const CLI = join(homedir(), ".claude", "skills", "hyperframes", "scripts", "plugin-cli.mjs");
const VERSION_CLI = "0.10.2";

/**
 * Instantes de QA del guion (guion.md), más 14,4 s («With your game's textures» entero),
 * 20,6 s (la fila de shulkers) y 27,5 s (la rueda ya aterrizada en su idioma).
 */
export const INSTANTES = [0, 1.05, 2.7, 5.4, 7.8, 10.5, 13.6, 14.4, 16.6, 19.8, 20.6, 23, 26.5, 27.5, 31];

// ── Datos de la app ──

/** src/i18n/idiomas.ts: código, nombre nativo, intl y sentido. */
export function leerIdiomas() {
  const ts = readFileSync(join(RAIZ, "src", "i18n", "idiomas.ts"), "utf8");
  const re = /\{ codigo: "([^"]+)", nombre: "([^"]+)", intl: "([^"]+)", mc: "[^"]+", dir: "(ltr|rtl)" \}/g;
  const lista = [...ts.matchAll(re)].map(([, codigo, nombre, intl, dir]) => ({ codigo, nombre, intl, dir }));
  if (lista.length !== 37) throw new Error(`idiomas.ts: esperaba 37 idiomas y hay ${lista.length}`);
  return lista;
}

/**
 * Bloque `const NOMBRE = <literal>;` de un script de este mismo repositorio, evaluado:
 * son datos literales nuestros (no entrada externa) y esos scripts no se pueden importar
 * (capturas-store.mjs se conecta a la app al cargarse).
 */
function literal(archivo, nombre, cierre) {
  const src = readFileSync(join(RAIZ, archivo), "utf8");
  const ini = src.indexOf(`const ${nombre} = `);
  if (ini < 0) throw new Error(`${archivo}: no encuentro ${nombre}`);
  const fin = src.indexOf(cierre, ini);
  return new Function(`return ${src.slice(ini + `const ${nombre} = `.length, fin + cierre.length - 1)};`)();
}

/** Código de la ficha de la Store (cabecera del CSV de scripts/fichas-csv.mjs). */
export function leerCodigosStore() {
  return Object.fromEntries(literal("scripts/fichas-csv.mjs", "IDIOMAS", "\n];"));
}

/** Catálogo de la app como mapa clave → texto (sin importar TS). */
function leerCatalogo(codigo) {
  const ruta = codigo === "es"
    ? join(RAIZ, "src", "i18n", "es.ts")
    : join(RAIZ, "src", "i18n", "catalogos", `${codigo}.ts`);
  const mapa = {};
  for (const [, clave, valor] of readFileSync(ruta, "utf8").matchAll(/^\s*"([^"]+)": "((?:[^"\\]|\\.)*)",\s*$/gm)) {
    mapa[clave] = JSON.parse(`"${valor}"`);
  }
  return mapa;
}

/** Forma plural del catálogo para `n`, partida en [antes, después] del número. */
function unidad(cat, intl, base, n) {
  const forma = new Intl.PluralRules(intl).select(n);
  const texto = cat[`${base}.${forma}`] ?? cat[`${base}.other`];
  if (!texto || !texto.includes("{n}")) throw new Error(`${base}.${forma}: falta en el catálogo`);
  return texto.split("{n}");
}

// ── TEXTOS de un idioma ──

export function armarTextos(idioma, todos, nombres) {
  const { codigo, intl, dir } = idioma;
  const m = TEXTOS[codigo];
  if (!m) throw new Error(`${codigo}: faltan sus textos en idiomas/textos.mjs`);
  const cat = leerCatalogo(codigo);
  const fmt = new Intl.NumberFormat(intl);

  // Rueda: mismo orden que el trailer inglés (que acaba en inglés), girada para acabar aquí.
  const orden = ["es", "fr", "ja", "de", "ru", "ar", "it", "zh-CN", "pt-BR", "ko", "el", "nl",
    "he", "pl", "th", "tr", "uk", "vi", "zh-TW", "sv", "fi", "da", "nb", "cs", "sk", "hu", "ro",
    "bg", "hr", "sr-Latn", "sl", "lt", "lv", "et", "pt-PT", "id", "en"];
  if (orden.length !== todos.length) throw new Error("la rueda no tiene los 37 idiomas");
  const k = orden.indexOf(codigo);
  const girada = [...orden.slice(k + 1), ...orden.slice(0, k + 1)];
  const palabras = girada.map((c) => [c, leerCatalogo(c)["barra.biblioteca"]]);

  const bloques241 = unidad(cat, intl, "elemento.bloques", 241).join(fmt.format(241));
  const nombreCasa = nombres[codigo]?.[5];
  if (!nombreCasa) throw new Error(`${codigo}: falta el nombre de la Test House`);

  return {
    lang: codigo,
    dir,
    intl,
    sinEspacios: SIN_ESPACIOS.has(codigo),
    espejo: dir === "rtl",
    intro: { sub: m.sub },
    drop: { titulo: m.drop },
    build: { t1: m.t1, t2: m.t2, ficha: `${nombreCasa} · ${bloques241} · 7 × 6 × 8` },
    mats: {
      titulo: m.mats,
      bloques: m.unidades?.bloques ?? unidad(cat, intl, "elemento.bloques", 3456),
      stacks: m.unidades?.stacks ?? unidad(cat, intl, "materiales.texto.stacks", 54),
      shulkers: m.unidades?.shulkers ?? unidad(cat, intl, "materiales.texto.shulkers", 2),
    },
    edit: { titulo: m.edit },
    langs: { palabras, linea: m.linea },
    end: { boton: m.boton },
    tam: m.tam ?? {},
  };
}

/** Comprueba límites y que no haya textos vacíos. */
function validar(codigo, textos) {
  const titulo = TEXTOS[codigo].titulo;
  if (!titulo || [...titulo].length > 255) throw new Error(`${codigo}: título de la Store vacío o de más de 255`);
  const vacio = (v, ruta) => {
    if (typeof v === "string") { if (!v.replace(/[*~]/g, "").trim()) throw new Error(`${codigo}: texto vacío en ${ruta}`); }
    else if (Array.isArray(v)) v.forEach((x, i) => (ruta.startsWith("mats.bloques") || ruta.startsWith("mats.stacks") || ruta.startsWith("mats.shulkers") ? null : vacio(x, `${ruta}[${i}]`)));
    else if (v && typeof v === "object") for (const [c, x] of Object.entries(v)) vacio(x, ruta ? `${ruta}.${c}` : c);
  };
  vacio({ intro: textos.intro, drop: textos.drop, build: textos.build, edit: textos.edit, langs: textos.langs, end: textos.end, mats: { titulo: textos.mats.titulo } }, "");
  for (const u of ["bloques", "stacks", "shulkers"]) {
    if (!textos.mats[u].join("").trim()) throw new Error(`${codigo}: unidad vacía (${u})`);
  }
}

// ── Carpetas ──

/** Copia el proyecto a .idiomas/<codigo>/ con sus capturas y su textos.js. */
export function generar(idioma, textos) {
  const dir = join(IDIOMAS_DIR, idioma.codigo);
  // Se vacía (no se borra la carpeta: puede estar abierta en una consola).
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(dir)) rmSync(join(dir, f), { recursive: true, force: true });
  for (const f of ["index.html", "hyperframes.json", "meta.json"]) copyFileSync(join(PROMO, f), join(dir, f));
  for (const d of ["compositions", "js", "assets"]) cpSync(join(PROMO, d), join(dir, d), { recursive: true });

  const capturas = join(RAIZ, "docs", "store", "capturas-idiomas", idioma.codigo);
  for (const f of ["01-biblioteca.png", "02-visor-3d.png", "03-materiales.png", "04-modificar.png"]) {
    copyFileSync(join(capturas, f), join(dir, "assets", "capturas", f));
  }

  const base = readFileSync(join(PROMO, "js", "textos.js"), "utf8");
  const ini = base.indexOf("window.TEXTOS = ");
  const fin = base.indexOf("\n};\n", ini);
  if (ini < 0 || fin < 0) throw new Error("js/textos.js: no encuentro window.TEXTOS");
  const js = `${base.slice(0, ini)}window.TEXTOS = ${JSON.stringify(textos, null, 2)};\n${base.slice(fin + 4)}`;
  writeFileSync(join(dir, "js", "textos.js"), js);
  return dir;
}

function cli(dir, args, opciones = {}) {
  return execFileSync(process.execPath, [CLI, "--cli-version", VERSION_CLI, ...args], {
    cwd: dir, stdio: opciones.silencio ? "pipe" : "inherit", encoding: "utf8", maxBuffer: 64 * 1024 * 1024,
  });
}

/** Hoja de contacto con ffmpeg a partir de una lista de PNG. */
function hoja(codigo, dir, pngs) {
  const fotos = join(dir, ".revision");
  const lista = join(fotos, "lista.txt");
  writeFileSync(lista, pngs.map((p) => `file '${join(fotos, p).replace(/\\/g, "/")}'`).join("\n"));
  const salida = join(REVISION, `${codigo}.png`);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", lista,
    "-vf", "scale=480:270,tile=4x4", "-frames:v", "1", "-pix_fmt", "rgb24", salida], { stdio: "inherit" });
  return salida;
}

/** MP4 de entrega, miniatura a los 31 s, título y Super hero en su carpeta. */
function renderizar(idioma, codigoStore, dir) {
  const carpeta = join(STORE, `${codigoStore} - ${idioma.nombre}`);
  mkdirSync(carpeta, { recursive: true });
  const mp4 = join(carpeta, `SchematicLab-trailer-${idioma.codigo}.mp4`);
  cli(dir, ["render", "--quality", "delivery", "-o", mp4]);
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-ss", "31", "-i", mp4,
    "-frames:v", "1", "-pix_fmt", "rgb24", join(carpeta, `SchematicLab-miniatura-${idioma.codigo}.png`)], { stdio: "inherit" });
  writeFileSync(join(carpeta, "titulo.txt"), TEXTOS[idioma.codigo].titulo);
  if (!existsSync(SUPERHERO)) throw new Error("Falta renders/store/SchematicLab-superhero.png (paso del Super hero)");
  copyFileSync(SUPERHERO, join(carpeta, "SchematicLab-superhero.png"));
  return carpeta;
}

/**
 * Super hero (composición fija de promo/superhero/): copia su material, captura el
 * fotograma de 0,5 s y lo guarda como PNG RGB de 1920×1080 sin alfa.
 */
function superhero() {
  const dir = join(PROMO, "superhero");
  const assets = join(dir, "assets");
  rmSync(assets, { recursive: true, force: true });
  for (const [origen, destino] of [
    ["assets/lib/gsap.min.js", "lib/gsap.min.js"],
    ["assets/datos/casita.js", "datos/casita.js"],
    ["js/plano.js", "js/plano.js"],
    ["assets/icono.png", "icono.png"],
  ]) {
    mkdirSync(dirname(join(assets, destino)), { recursive: true });
    copyFileSync(join(PROMO, origen), join(assets, destino));
  }
  for (const f of ["hyperframes.json", "meta.json"]) copyFileSync(join(PROMO, f), join(dir, f));
  const fotos = join(dir, ".revision");
  rmSync(fotos, { recursive: true, force: true });
  cli(dir, ["snapshot", "--at", "0.5", "--no-end", "-o", fotos], { silencio: true });
  const png = readdirSync(fotos).find((f) => /^frame-.*\.png$/.test(f));
  if (!png) throw new Error("superhero: sin captura");
  mkdirSync(STORE, { recursive: true });
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", join(fotos, png),
    "-vf", "scale=1920:1080", "-pix_fmt", "rgb24", SUPERHERO], { stdio: "inherit" });
  console.log(`superhero: ${SUPERHERO}`);
}

// ── Principal ──

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opcion = (o) => args.includes(o);
  if (opcion("--superhero")) superhero();
  const pedidos = args.filter((a) => !a.startsWith("--"));
  if (opcion("--superhero") && args.length === 1) process.exit(0);
  const todos = leerIdiomas();
  const codigosStore = leerCodigosStore();
  const nombres = literal("scripts/capturas-store.mjs", "NOMBRES", "\n};");
  const lista = pedidos.length ? pedidos.map((c) => todos.find((i) => i.codigo === c) ?? (() => { throw new Error(`Idioma desconocido: ${c}`); })()) : todos;

  for (const idioma of lista) {
    const t0 = Date.now();
    const textos = armarTextos(idioma, todos, nombres);
    validar(idioma.codigo, textos);
    const dir = generar(idioma, textos);
    if (opcion("--check")) cli(dir, ["check"]);
    if (opcion("--revisar")) {
      const fotos = join(dir, ".revision");
      rmSync(fotos, { recursive: true, force: true });
      cli(dir, ["snapshot", "--at", INSTANTES.join(","), "--no-end", "-o", fotos], { silencio: true });
      const pngs = readdirSync(fotos).filter((f) => /^frame-\d+-at-.*\.png$/.test(f)).sort();
      if (pngs.length !== INSTANTES.length) throw new Error(`${idioma.codigo}: snapshots incompletos (${pngs.length})`);
      mkdirSync(REVISION, { recursive: true });
      hoja(idioma.codigo, dir, pngs);
    }
    if (opcion("--render")) renderizar(idioma, codigosStore[idioma.codigo], dir);
    console.log(`${idioma.codigo}: listo en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
}
