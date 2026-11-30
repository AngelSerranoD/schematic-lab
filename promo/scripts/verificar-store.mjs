// Schematic Lab — trailer promocional.
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE en la raíz del repositorio.

/**
 * Verificación final de los trailers de la Store (tarea 33, paso 7).
 *
 *   1. El `en` nuevo frente al aprobado (renders/trailer-16x9.mp4): SSIM ≥ 0,99 en los
 *      instantes de QA y audio idéntico (MD5 del audio decodificado).
 *   2. Los 37 MP4: 1920×1080, 30 fps, 32,0 s, H.264 + AAC, menos de 2 GB.
 *   3. Miniaturas y Super hero: PNG 1920×1080 sin alfa.
 *   4. Los 37 `titulo.txt`: no vacíos y de 255 caracteres como mucho.
 *   5. 37 carpetas, cada una con sus 4 archivos y nada más.
 *
 * Uso: node scripts/verificar-store.mjs   (sale con código 1 si algo falla)
 */

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { INSTANTES, leerCodigosStore, leerIdiomas } from "./idiomas.mjs";

const PROMO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const STORE = join(PROMO, "renders", "store");
const APROBADO = join(PROMO, "renders", "trailer-16x9.mp4");

let fallos = 0;
const ok = (cond, texto) => {
  console.log(`${cond ? "  ✓" : "  ✗"} ${texto}`);
  if (!cond) fallos++;
};

/** ffmpeg devolviendo su salida de error, que es donde escribe ssim y md5 informativos. */
function ffmpeg(args) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...args], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(`ffmpeg ${args.join(" ")}: ${r.stderr}`);
  return `${r.stdout} ${r.stderr}`;
}
const probe = (ruta) => JSON.parse(execFileSync("ffprobe", ["-v", "error", "-show_streams", "-show_format", "-of", "json", ruta], { encoding: "utf8" }));

/** SSIM de un fotograma (instante t) entre dos vídeos. */
function ssim(a, b, t) {
  const salida = ffmpeg(["-ss", String(t), "-i", a, "-ss", String(t), "-i", b, "-frames:v", "1", "-lavfi", "[0:v][1:v]ssim", "-f", "null", "-"]);
  return Number(/All:([\d.]+)/.exec(salida)?.[1] ?? NaN);
}

/** MD5 del audio decodificado (PCM). */
const md5Audio = (ruta) => /MD5=([0-9a-f]+)/.exec(ffmpeg(["-i", ruta, "-map", "0:a", "-f", "md5", "-"]))?.[1];

const idiomas = leerIdiomas();
const codigosStore = leerCodigosStore();
const carpetaDe = (i) => join(STORE, `${codigosStore[i.codigo]} - ${i.nombre}`);

// ── 1. Inglés frente al aprobado ──
console.log("1. Inglés frente al trailer aprobado");
const en = join(carpetaDe(idiomas.find((i) => i.codigo === "en")), "SchematicLab-trailer-en.mp4");
if (!existsSync(en) || !existsSync(APROBADO)) ok(false, "faltan el MP4 inglés o el aprobado");
else {
  for (const t of INSTANTES) {
    const v = ssim(en, APROBADO, Math.min(t, 31.9));
    ok(v >= 0.99, `SSIM a los ${t} s: ${v.toFixed(4)}`);
  }
  const a = md5Audio(en), b = md5Audio(APROBADO);
  ok(a && a === b, `audio decodificado idéntico (MD5 ${a?.slice(0, 8)}… / ${b?.slice(0, 8)}…)`);
}

// ── 2–5. Carpetas ──
console.log("2–5. Carpetas de la Store");
const carpetas = readdirSync(STORE, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith("_"));
ok(carpetas.length === 37, `37 carpetas (hay ${carpetas.length})`);

const pngOk = (ruta) => {
  const s = probe(ruta).streams[0];
  // Sin canal alfa: rgba, ya8, rgba64be… lo llevan; rgb24 no.
  return s && s.codec_name === "png" && s.width === 1920 && s.height === 1080 && !/^(rgba|bgra|argb|abgr|ya)/.test(s.pix_fmt);
};

for (const idioma of idiomas) {
  const dir = carpetaDe(idioma);
  const c = idioma.codigo;
  const esperados = [`SchematicLab-trailer-${c}.mp4`, `SchematicLab-miniatura-${c}.png`, "SchematicLab-superhero.png", "titulo.txt"];
  if (!existsSync(dir)) { ok(false, `${c}: falta la carpeta`); continue; }
  const hay = readdirSync(dir).sort();
  const problemas = [];
  if (JSON.stringify(hay) !== JSON.stringify([...esperados].sort())) problemas.push(`archivos: ${hay.join(", ")}`);

  const mp4 = join(dir, esperados[0]);
  if (existsSync(mp4)) {
    const p = probe(mp4);
    const v = p.streams.find((s) => s.codec_type === "video");
    const a = p.streams.find((s) => s.codec_type === "audio");
    const dur = Number(p.format.duration);
    if (!v || v.codec_name !== "h264" || v.width !== 1920 || v.height !== 1080) problemas.push(`vídeo ${v?.codec_name} ${v?.width}×${v?.height}`);
    if (v && v.r_frame_rate !== "30/1") problemas.push(`fps ${v.r_frame_rate}`);
    if (!a || a.codec_name !== "aac") problemas.push(`audio ${a?.codec_name ?? "ninguno"}`);
    if (Math.abs(dur - 32) > 0.05) problemas.push(`duración ${dur.toFixed(3)} s`);
    if (statSync(mp4).size >= 2 * 1024 ** 3) problemas.push("≥ 2 GB");
  }
  for (const png of [esperados[1], esperados[2]]) {
    const ruta = join(dir, png);
    if (existsSync(ruta) && !pngOk(ruta)) problemas.push(`${png}: no es PNG 1920×1080 sin alfa`);
  }
  const tit = join(dir, "titulo.txt");
  if (existsSync(tit)) {
    const t = readFileSync(tit, "utf8");
    if (!t.trim() || [...t].length > 255) problemas.push(`titulo.txt de ${[...t].length} caracteres`);
  }
  ok(problemas.length === 0, `${c.padEnd(7)} ${problemas.length ? problemas.join(" · ") : "MP4, miniatura, Super hero y título correctos"}`);
}

const sh = join(STORE, "SchematicLab-superhero.png");
ok(existsSync(sh) && pngOk(sh), "Super hero maestro: PNG 1920×1080 sin alfa");

console.log(fallos ? `\n✗ ${fallos} comprobación(es) fallida(s)` : "\n✓ Todo correcto");
process.exit(fallos ? 1 : 0);
