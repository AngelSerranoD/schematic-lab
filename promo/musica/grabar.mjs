// Schematic Lab — trailer · grabación de la pista.
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Adaptado del record.mjs de la skill prod-by-claude (HeyGen, hyperframes-community-skills,
// Apache-2.0): aquí solo se graba la mezcla y se miden los niveles.

/**
 * Renderiza `pista.strudel.js` sin conexión con el renderizador de Strudel en un Chrome local
 * silenciado y la deja en `../assets/audio/musica.wav`.
 *
 * Uso (desde promo/musica): `npm run grabar`
 * Variables: CHROME (ruta de Chrome; por defecto el de Program Files), COMPASES (16).
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import puppeteer from "puppeteer-core";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const COMPASES = Number(process.env.COMPASES ?? 16);
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SALIDA = path.resolve(aqui, "..", "assets", "audio");
const codigo = fs.readFileSync(path.join(aqui, "pista.strudel.js"), "utf8");
const t0 = Date.now();
const paso = (m) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0).padStart(3)} s] ${m}`);

// Un nombre de parte que empieza por S mayúscula silencia a las demás en Strudel.
const partes = [...codigo.matchAll(/^([A-Za-z$][\w$]*):\s/gm)].map((m) => m[1]);
if (partes.some((p) => p.length > 1 && p.startsWith("S"))) throw new Error("Una parte empieza por S mayúscula: renómbrala");

// Servidor estático solo para grabador.html y node_modules, en 127.0.0.1.
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const servidor = http.createServer((req, res) => {
  const archivo = path.join(aqui, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!archivo.startsWith(aqui) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TIPOS[path.extname(archivo)] ?? "application/octet-stream" });
  fs.createReadStream(archivo).pipe(res);
});
await new Promise((r) => servidor.listen(0, "127.0.0.1", r));

fs.mkdirSync(SALIDA, { recursive: true });
const destino = path.join(SALIDA, "musica.wav");
if (fs.existsSync(destino)) fs.rmSync(destino); // es un generado de esta misma orden
const navegador = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--mute-audio"], protocolTimeout: 600000 });
try {
  const cdp = await navegador.target().createCDPSession();
  let hecho = false;
  cdp.on("Browser.downloadProgress", (e) => { if (e.state === "completed") hecho = true; });
  await cdp.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: SALIDA, eventsEnabled: true });

  const pagina = await navegador.newPage();
  pagina.on("pageerror", (e) => console.error("página: " + e.message));
  await pagina.goto(`http://127.0.0.1:${servidor.address().port}/grabador.html`, { waitUntil: "load" });
  await pagina.mouse.click(10, 10); // Strudel arranca el audio con el primer clic
  await pagina.waitForFunction(() => window.listo, { timeout: 60000 });
  await pagina.evaluate(() => window.listo);

  paso(`renderizando ${COMPASES} compases (${partes.join(", ")})`);
  const cps = await pagina.evaluate(async ({ codigo, compases }) => {
    const patron = await window.repl.evaluate(codigo, false);
    if (!patron) throw new Error("La pista no evalúa: " + (window.repl.state?.evalError?.message ?? "error desconocido"));
    const cps = window.repl.scheduler.cps;
    await window.strudel.renderPatternAudio(patron, cps, 0, compases, 44100, 512, false, "musica");
    return cps;
  }, { codigo, compases: COMPASES });
  for (let i = 0; i < 1200 && !hecho; i++) await new Promise((r) => setTimeout(r, 100));
  if (!hecho) throw new Error("No llegó musica.wav");

  // Niveles cada 2 compases, para medir antes de que nadie escuche.
  const wav = fs.readFileSync(destino);
  let off = 12, datos = 0, largo = 0, canales = 2, tasa = 44100;
  while (off < wav.length) {
    const id = wav.toString("ascii", off, off + 4), n = wav.readUInt32LE(off + 4);
    if (id === "fmt ") { canales = wav.readUInt16LE(off + 10); tasa = wav.readUInt32LE(off + 12); }
    if (id === "data") { datos = off + 8; largo = n; break; }
    off += 8 + n;
  }
  const marcos = largo / 2 / canales, porCompas = tasa / cps;
  const db = (v) => (v > 0 ? (20 * Math.log10(v)).toFixed(1) : "-inf");
  let saturadas = 0;
  for (let c0 = 0; c0 < COMPASES; c0 += 2) {
    let pico = 0, suma = 0, n = 0;
    for (let f = Math.floor(c0 * porCompas); f < Math.min(marcos, Math.floor((c0 + 2) * porCompas)); f++) {
      for (let c = 0; c < canales; c++) {
        const v = Math.abs(wav.readInt16LE(datos + (f * canales + c) * 2) / 32768);
        pico = Math.max(pico, v); suma += v * v; n++; if (v >= 0.999) saturadas++;
      }
    }
    console.log(`  compases ${String(c0 + 1).padStart(2)}-${String(c0 + 2).padEnd(2)} (${(c0 / cps).toFixed(0).padStart(2)} s)  pico ${db(pico).padStart(6)} dBFS  rms ${db(Math.sqrt(suma / Math.max(1, n))).padStart(6)}`);
  }
  if (saturadas) console.warn(`AVISO: ${saturadas} muestras saturadas: baja la ganancia y vuelve a grabar`);
  // Sonoridad para redes: −16 LUFS integrados y pico real ≤ −1,5 dBTP (loudnorm de FFmpeg).
  const crudo = destino.replace(/\.wav$/, "-cruda.wav");
  fs.renameSync(destino, crudo);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", crudo, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", destino]);
  fs.rmSync(crudo); // intermedio de esta misma orden
  paso(`normalizada a −16 LUFS`);
  paso(`listo: ${destino} (${(marcos / tasa).toFixed(2)} s, ${Math.round(cps * 240)} BPM)`);
} finally {
  await navegador.close();
  servidor.close();
}
