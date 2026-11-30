// Schematic Lab — trailer promocional.
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE en la raíz del repositorio.

/**
 * Prepara `promo/assets/` (carpeta ignorada por git) con todo lo que usa el
 * trailer, copiado desde el propio repositorio:
 *
 * - fuentes de la app (`src/assets/fuentes/`),
 * - capturas en inglés de la Store (`docs/store/capturas-idiomas/en/`),
 * - icono de la app (`src-tauri/icons/128x128@2x.png`),
 * - GSAP (`node_modules/gsap`),
 * - efectos de sonido de la skill oficial de HyperFrames (licencia de Pixabay),
 * - la malla real de la «Test House» de la demo (`demo-datos/<id>/malla.bin`),
 *   decodificada (formato en docs/visor.md §3) y partida en caras de un bloque
 *   como máximo, para que el dibujante 2D del trailer las ordene sin errores.
 *
 * Al final copia todo `assets/` (y `js/plano.js`) al proyecto vertical, `vertical/assets/`.
 *
 * Uso: `npm run preparar` desde `promo/` (después de `npm run grabar` en `musica/`, si cambia la música).
 */

import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PROMO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RAIZ = resolve(PROMO, "..");
const ASSETS = join(PROMO, "assets");

const ID_CASITA = "bbd1662d-6223-489b-8d85-6acf30813e9c"; // «Casita de prueba» = «Test House»

function copiar(origen, destino) {
  if (!existsSync(origen)) throw new Error(`Falta ${origen}`);
  mkdirSync(dirname(destino), { recursive: true });
  copyFileSync(origen, destino);
}

// ── Fuentes ──
const FUENTES = join(RAIZ, "src", "assets", "fuentes");
for (const f of readdirSync(FUENTES)) copiar(join(FUENTES, f), join(ASSETS, "fonts", f));

// ── Capturas (inglés) e icono ──
const CAPTURAS = join(RAIZ, "docs", "store", "capturas-idiomas", "en");
for (const f of ["01-biblioteca.png", "02-visor-3d.png", "03-materiales.png", "04-modificar.png"]) {
  copiar(join(CAPTURAS, f), join(ASSETS, "capturas", f));
}
copiar(join(RAIZ, "src-tauri", "icons", "128x128@2x.png"), join(ASSETS, "icono.png"));

// ── GSAP ──
copiar(join(PROMO, "node_modules", "gsap", "dist", "gsap.min.js"), join(ASSETS, "lib", "gsap.min.js"));

// ── Efectos de sonido (skill media-use de HyperFrames, licencia de Pixabay) ──
const SFX = join(homedir(), ".claude", "skills", "media-use", "audio", "assets", "sfx");
for (const f of ["impact-bass-1.mp3", "impact-bass-2.mp3", "whoosh.mp3", "whoosh-short.mp3",
  "whoosh-cinematic.mp3", "pop.mp3", "click.mp3", "click-soft.mp3", "riser.mp3", "key-press.mp3",
  "CREDITS.md"]) {
  copiar(join(SFX, f), join(ASSETS, "audio", "sfx", f));
}

// ── Malla de la Test House → caras unitarias ──
const buf = readFileSync(join(RAIZ, "demo-datos", ID_CASITA, "malla.bin"));
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const dv = new DataView(ab);
const pad4 = (n) => (n + 3) & ~3;

if (String.fromCharCode(...new Uint8Array(ab, 0, 4)) !== "L3DM") throw new Error("Magia incorrecta");
const nChunks = dv.getUint32(12, true);
const tamano = [dv.getUint32(28, true), dv.getUint32(32, true), dv.getUint32(36, true)];
const bytesJson = dv.getUint32(40, true);
const json = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 48, bytesJson)));

// Normales 0..5 (docs/visor.md §3.3): eje fijo y signo.
const EJE_NORMAL = [1, 1, 2, 2, 0, 0];
const SIGNO_NORMAL = [1, -1, -1, 1, -1, 1];

const caras = [];
let p = 48 + pad4(bytesJson);
for (let c = 0; c < nChunks; c++) {
  const ox = dv.getInt32(p, true), oy = dv.getInt32(p + 4, true), oz = dv.getInt32(p + 8, true);
  const nV = dv.getUint32(p + 20, true);
  const nI = dv.getUint32(p + 24, true);
  const bytesIndice = dv.getUint32(p + 32, true);
  const bytesDatos = dv.getUint32(p + 36, true);
  let q = p + 40;
  const pos = new Uint16Array(ab, q, 3 * nV); q += pad4(6 * nV);
  const nor = new Uint8Array(ab, q, nV); q += pad4(nV);
  q += pad4(4 * nV); // uvs (no se usan: colores planos)
  const mat = new Uint16Array(ab, q, nV); q += pad4(2 * nV);
  const idx = bytesIndice === 2 ? new Uint16Array(ab, q, nI) : new Uint32Array(ab, q, nI);

  for (let i = 0; i < nI; i += 6) {
    const vs = [...new Set(Array.from(idx.subarray(i, i + 6)))];
    const pts = vs.map((v) => [ox * 16 + pos[3 * v], oy * 16 + pos[3 * v + 1], oz * 16 + pos[3 * v + 2]]);
    const n = nor[vs[0]];
    const m = json.materiales[mat[vs[0]]];
    const base = { c: m.color, t: m.tipo === "translucido" ? 1 : 0, n };

    if (n >= 6) {
      // Planos cruzados (plantas): se dejan enteros.
      caras.push({ ...base, p: pts.map((v) => v.map((x) => x / 16)) });
      continue;
    }
    // Cara alineada con los ejes: se parte en celdas de 16/16 como máximo.
    const eje = EJE_NORMAL[n];
    const [a, b] = [0, 1, 2].filter((k) => k !== eje);
    const fijo = pts[0][eje];
    const amin = Math.min(...pts.map((v) => v[a])), amax = Math.max(...pts.map((v) => v[a]));
    const bmin = Math.min(...pts.map((v) => v[b])), bmax = Math.max(...pts.map((v) => v[b]));
    const cortes = (lo, hi) => {
      const r = [lo];
      for (let k = Math.floor(lo / 16) * 16 + 16; k < hi; k += 16) r.push(k);
      r.push(hi);
      return r;
    };
    const ca = cortes(amin, amax), cb = cortes(bmin, bmax);
    for (let i1 = 0; i1 < ca.length - 1; i1++) {
      for (let j1 = 0; j1 < cb.length - 1; j1++) {
        const esquina = (ua, ub) => {
          const v = [0, 0, 0];
          v[eje] = fijo; v[a] = ua; v[b] = ub;
          return v.map((x) => x / 16);
        };
        caras.push({
          ...base,
          p: [esquina(ca[i1], cb[j1]), esquina(ca[i1 + 1], cb[j1]), esquina(ca[i1 + 1], cb[j1 + 1]), esquina(ca[i1], cb[j1 + 1])],
        });
      }
    }
  }
  p += 40 + bytesDatos;
}

// Capa de cada cara: la Y del bloque al que pertenece (centro desplazado hacia dentro).
for (const f of caras) {
  const cy = f.p.reduce((s, v) => s + v[1], 0) / f.p.length;
  const ny = f.n === 0 ? 1 : f.n === 1 ? -1 : 0;
  f.y = Math.floor(cy - 0.01 * ny);
  f.p = f.p.map((v) => v.map((x) => Math.round(x * 1000) / 1000));
  f.s = SIGNO_NORMAL[f.n] ?? 0;
}

// Celdas macizas (para las tapas de sección al cortar o montar por capas): en cada
// columna (x, z), una cara de abajo abre lo macizo al subir y una de arriba lo cierra.
const columnas = new Map();
for (const f of caras) {
  if (f.n > 1) continue;
  const xs = f.p.map((v) => v[0]), zs = f.p.map((v) => v[2]);
  const x = Math.floor((Math.min(...xs) + Math.max(...xs)) / 2);
  const z = Math.floor((Math.min(...zs) + Math.max(...zs)) / 2);
  const clave = `${x},${z}`;
  if (!columnas.has(clave)) columnas.set(clave, []);
  columnas.get(clave).push({ y: f.p[0][1], abre: f.n === 1 });
}
const solidas = [];
for (const [clave, eventos] of columnas) {
  const [x, z] = clave.split(",").map(Number);
  for (let y = 0; y < tamano[1]; y++) {
    const c = y + 0.5;
    const dentro = eventos.filter((e) => e.y <= c).reduce((s, e) => s + (e.abre ? 1 : -1), 0);
    if (dentro > 0) solidas.push([x, y, z]);
  }
}

const datos = { tamano, totalBloques: json.totalBloques, caras, solidas };
mkdirSync(join(ASSETS, "datos"), { recursive: true });
writeFileSync(
  join(ASSETS, "datos", "casita.js"),
  `// Generado por scripts/preparar.mjs a partir de demo-datos (Test House). No editar.\nwindow.CASITA = ${JSON.stringify(datos)};\n`,
);
// ── Proyecto vertical (9:16): mismo material ──
const VERTICAL = join(PROMO, "vertical", "assets");
cpSync(ASSETS, VERTICAL, { recursive: true });
copiar(join(PROMO, "js", "plano.js"), join(VERTICAL, "js", "plano.js"));

console.log(`Listo: ${caras.length} caras, ${solidas.length} celdas macizas, tamaño ${tamano.join("×")}, ${json.totalBloques} bloques.`);
