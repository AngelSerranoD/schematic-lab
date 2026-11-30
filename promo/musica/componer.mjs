// Schematic Lab — trailer · compositor de la pista.
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.

/**
 * Escribe `pista.strudel.js` a partir de la TABLA DE EVENTOS del vídeo: cada momento visual
 * (un bloque que cae, una etiqueta que aterriza, una capa que encaja…) lleva su nota en el
 * mismo instante. Todo va en una rejilla de fusas a 120 BPM (0,0625 s), y el script se niega a
 * escribir si un evento no cae exacto en ella: así la música encaja con la imagen al milímetro.
 *
 * Los tiempos de la tabla son los de las composiciones (`index.html` y `vertical/`); si se
 * retoca uno allí, hay que retocarlo aquí y volver a `npm run componer && npm run grabar`.
 *
 * Estilo: dibujos animados / consola clásica (sin copiar ninguna melodía existente):
 * campanitas triangulares en pentatónica de do, bajo «oom-pah», melodía cuadrada suave,
 * «boing» en las caídas y glissandos en las transiciones.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BPM = 120;
const COMPAS = 240 / BPM; // 2 s
const FUSA = COMPAS / 32; // 0,0625 s
const COMPASES = 16;

/** Evento → { t: segundos, n: nota o acorde "[c5,e5]" } */
const ev = (t, n) => ({ t, n });
const serie = (t0, paso, notas) => notas.map((n, i) => ev(t0 + paso * i, n));
const PENTA = ["c", "d", "e", "g", "a"];
const pentaDesde = (oct, cuantas, inicio = 0) =>
  Array.from({ length: cuantas }, (_, i) => PENTA[(inicio + i) % 5] + (oct + Math.floor((inicio + i) / 5)));

// ── TABLA DE EVENTOS (segundos globales del vídeo) ──
const VOCES = {
  // Campanitas: cada cosa que aparece o aterriza.
  campanita: [
    ...serie(1.125, 0.0625, pentaDesde(5, 12)), // «SCHEMATIC LAB» letra a letra
    ev(3.0, "[c5,e5,g5]"), // aparece la biblioteca
    ...serie(3.5, 0.375, ["c6", "e6", "g6", "a6", "c7", "e7"]), // las 6 etiquetas aterrizan
    ...serie(8.5, 0.5, ["c5", "e5", "g5", "c6", "e6", "a6"]), // las 6 capas de la Test House
    ev(13.5, "[e6,g6]"), // «With your game's textures»
    ...serie(16.0, 0.125, pentaDesde(4, 8, 4)), // cuentan 241 · 18 · 1
    ev(17.0, "[a5,e6]"),
    ...serie(18.25, 0.125, pentaDesde(5, 9)), // cuentan 3,456
    ev(19.5, "[g5,b5,d6]"), // = 54 stacks
    ...serie(22.5, 0.5, ["e6", "c6", "a5"]), // corte Y 4 → 3 → 2
    ...serie(24.25, 0.125, ["a5", "c6", "e6"]), // vuelta a Y 5
  ],
  // Rueda de idiomas: una nota por idioma (37), como una tragaperras.
  rueda: serie(25.0, 0.0625, Array.from({ length: 36 }, (_, i) => ["c6", "e6", "g6", "e6"][i % 4])),
  // Cajita de música para los momentos grandes.
  campana: [ev(20.0, "[c6,g6,c7]"), ev(27.25, "[c7,e7]"), ev(29.0, "[c6,e6,g6,c7]"), ev(29.5, "g6"), ev(30.0, "c7")], // shulkers, «Library», icono, botón, web
  // «Boing»: cuando algo cae y aterriza.
  boing: [ev(1.0, "c3"), ev(29.0, "c3")],
  // Glissandos hacia arriba en cada transición.
  subida: [
    ...serie(2.5, 0.0625, ["g4", "c5", "e5", "g5", "c6", "e6", "g6"]), // zoom a través del bloque
    ...serie(7.5, 0.0625, ["c5", "e5", "g5", "c6", "e6", "g6"]), // la tarjeta crece
    ...serie(13.0, 0.0625, ["c5", "d5", "e5", "g5", "a5", "c6", "d6", "e6"]), // barrido de texturas
    ...serie(18.0, 0.0625, ["e5", "g5", "c6"]), // iris de papel
    ...serie(21.0, 0.0625, ["g5", "c6", "e6"]), // látigo al modo Edit
    ...serie(28.0, 0.0625, ["c5", "e5", "g5", "c6"]), // barrido del cierre
  ],
};

// ── Armonía por compás (do mayor) y estructura ──
// 1 C · 2 Am · 3 F · 4 G | 5 C · 6 Am · 7 F · 8 G | 9 Am · 10 F→G | 11 C (shulkers) · 12 Am · 13 F · 14 G | 15 F→C (icono) · 16 C
const ACORDES = ["C", "Am", "F", "G", "C", "Am", "F", "G", "Am", "F G", "C", "Am", "F", "G", "F C", "C"];
const RAIZ = { C: ["c2", "g2"], Am: ["a1", "e2"], F: ["f1", "c2"], G: ["g1", "d2"] };
const TRIADA = { C: "[c4,e4,g4]", Am: "[a3,c4,e4]", F: "[a3,c4,f4]", G: "[b3,d4,g4]" };
const FRASE = {
  C: "[e5 g5 c6 ~ b5 g5 e5 ~]",
  Am: "[c6 ~ a5 e5 ~ a5 c6 e6]",
  F: "[f6 ~ c6 a5 ~ f5 a5 c6]",
  G: "[d6 ~ b5 g5 ~ a5 b5 d6]",
};
const en = (compases) => (i) => compases.includes(i + 1);

// ── Utilidades de rejilla ──
function aRejilla(eventos) {
  const compases = Array.from({ length: COMPASES }, () => Array(32).fill(null));
  for (const { t, n } of eventos) {
    const pos = t / FUSA;
    if (Math.abs(pos - Math.round(pos)) > 1e-6) throw new Error(`Evento fuera de la rejilla: ${t} s (${n})`);
    const p = Math.round(pos);
    const c = Math.floor(p / 32), k = p % 32;
    if (c >= COMPASES) throw new Error(`Evento después del final: ${t} s`);
    const previa = compases[c][k];
    compases[c][k] = previa ? `[${previa.replace(/^\[|\]$/g, "")},${n.replace(/^\[|\]$/g, "")}]` : n;
  }
  return "<" + compases.map((cs) => (cs.every((x) => !x) ? "~" : `[${cs.map((x) => x ?? "~").join(" ")}]`)).join("\n  ") + ">";
}
const porCompas = (f) => "<" + ACORDES.map((a, i) => f(a, i)).join(" ") + ">";
const mitades = (a, g) => {
  const [x, y] = a.split(" ");
  return y ? `[${g(x)} ${g(y)}]` : g(x);
};
const mascara = (pred) => "<" + Array.from({ length: COMPASES }, (_, i) => (pred(i) ? 1 : 0)).join(" ") + ">";

const BAJO = porCompas((a) => mitades(a, (x) => `[${RAIZ[x][0]} ${RAIZ[x][1]} ${RAIZ[x][0]} ${RAIZ[x][1]}]`));
const COLCHON = porCompas((a) => mitades(a, (x) => TRIADA[x]));
const MELODIA = porCompas((a, i) => (en([5, 6, 7, 8, 11, 12, 13, 14])(i) ? (i === 13 ? "[g5 a5 b5 d6 ~ g6 ~ ~]" : FRASE[a.split(" ")[0]]) : "~"));

const codigo = `// Schematic Lab — trailer · pista original (Strudel, solo sintes integrados)
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// GENERADO por componer.mjs a partir de la tabla de eventos del vídeo: no editar a mano.
// ${BPM} BPM · do mayor · ${COMPASES} compases de ${COMPAS} s · rejilla de fusas (${FUSA} s).

setcpm(${BPM}/4)

// ── lo que suena con cada cosa que pasa en pantalla ──
campanita: note(\`${aRejilla(VOCES.campanita)}\`)
  .sound("triangle").decay(.18).sustain(0).release(.08)
  .lpf(6000).room(.25).o(2).gain(.42)

rueda: note(\`${aRejilla(VOCES.rueda)}\`)
  .sound("triangle").decay(.05).sustain(0).release(.03)
  .o(2).gain(.22)

// cajita de música (antes una campana FM: sonaba a sintetizador y 7 dB por encima del resto)
campana: note(\`${aRejilla(VOCES.campana)}\`)
  .sound("triangle").decay(.45).sustain(0).release(.35)
  .lpf(4500).room(.3).o(3).gain(.2)

boing: note(\`${aRejilla(VOCES.boing)}\`)
  .sound("sine").penv(24).pdecay(.18).pcurve(1)
  .decay(.35).sustain(0).o(4).gain(.55)

subida: note(\`${aRejilla(VOCES.subida)}\`)
  .sound("square").decay(.06).sustain(0).release(.03)
  .lpf(3500).o(2).gain(.16)

// ── el acompañamiento ──
bajo: note("${BAJO}")
  .sound("triangle").decay(.16).sustain(0).release(.06)
  .o(4).gain(.55)
  .mask("${mascara((i) => i >= 1 && i <= 14)}")

colchon: note("${COLCHON}")
  .sound("triangle").attack(.08).decay(.6).sustain(.5).release(.4)
  .lpf(1800).o(3).gain(.1)
  .mask("${mascara((i) => i <= 14)}")

melodia: note("${MELODIA}")
  .sound("square").decay(.12).sustain(.15).release(.05)
  .lpf(2600).delay(.18).delaysync(3/16).delayfeedback(.25)
  .o(2).gain(.12)

bombo: s("sbd ~ sbd ~").decay(.22).gain(.4).o(4)
  .mask("${mascara(en([5, 6, 7, 8, 10, 11, 12, 13, 14]))}")

caja: s("~ white ~ white").decay(.06).sustain(0).hpf(2500)
  .gain(.12).o(5)
  .mask("${mascara(en([5, 6, 7, 8, 11, 12, 13, 14]))}")

charles: s("white*8").decay(.02).sustain(0).hpf(8000)
  .gain("[.07 .04]*4").o(5)
  .mask("${mascara(en([3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]))}")

// ── el final: acorde tenido desde que cae el icono ──
final: note("<~!14 [~ [c4,e4,g4,c5]] [c4,e4,g4,c5]>")
  .sound("triangle").attack(.02).decay(1.5).sustain(.4).release(1.5)
  .room(.4).o(3).gain(.16)

all(x => x.velocity(.8))
`;

writeFileSync(join(dirname(fileURLToPath(import.meta.url)), "pista.strudel.js"), codigo);
const total = Object.values(VOCES).reduce((s, v) => s + v.length, 0);
console.log(`pista.strudel.js escrita: ${total} eventos sincronizados en ${COMPASES} compases.`);
