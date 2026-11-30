// Schematic Lab — trailer · pista original (Strudel, solo sintes integrados)
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// GENERADO por componer.mjs a partir de la tabla de eventos del vídeo: no editar a mano.
// 120 BPM · do mayor · 16 compases de 2 s · rejilla de fusas (0.0625 s).

setcpm(120/4)

// ── lo que suena con cada cosa que pasa en pantalla ──
campanita: note(`<[~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ c5 d5 e5 g5 a5 c6 d6 e6 g6 a6 c7 d7 ~ ~]
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ [c5,e5,g5] ~ ~ ~ ~ ~ ~ ~ c6 ~ ~ ~ ~ ~ e6 ~]
  [~ ~ ~ ~ g6 ~ ~ ~ ~ ~ a6 ~ ~ ~ ~ ~ c7 ~ ~ ~ ~ ~ e7 ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  [~ ~ ~ ~ ~ ~ ~ ~ c5 ~ ~ ~ ~ ~ ~ ~ e5 ~ ~ ~ ~ ~ ~ ~ g5 ~ ~ ~ ~ ~ ~ ~]
  [c6 ~ ~ ~ ~ ~ ~ ~ e6 ~ ~ ~ ~ ~ ~ ~ a6 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ [e6,g6] ~ ~ ~ ~ ~ ~ ~]
  ~
  [a4 ~ c5 ~ d5 ~ e5 ~ g5 ~ a5 ~ c6 ~ d6 ~ [a5,e6] ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  [~ ~ ~ ~ c5 ~ d5 ~ e5 ~ g5 ~ a5 ~ c6 ~ d6 ~ e6 ~ g6 ~ ~ ~ [g5,b5,d6] ~ ~ ~ ~ ~ ~ ~]
  ~
  [~ ~ ~ ~ ~ ~ ~ ~ e6 ~ ~ ~ ~ ~ ~ ~ c6 ~ ~ ~ ~ ~ ~ ~ a5 ~ ~ ~ ~ ~ ~ ~]
  [~ ~ ~ ~ a5 ~ c6 ~ e6 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  ~
  ~>`)
  .sound("triangle").decay(.18).sustain(0).release(.08)
  .lpf(6000).room(.25).o(2).gain(.42)

rueda: note(`<~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ c6 e6 g6 e6 c6 e6 g6 e6 c6 e6 g6 e6 c6 e6 g6 e6]
  [c6 e6 g6 e6 c6 e6 g6 e6 c6 e6 g6 e6 c6 e6 g6 e6 c6 e6 g6 e6 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  ~>`)
  .sound("triangle").decay(.05).sustain(0).release(.03)
  .o(2).gain(.22)

// cajita de música (antes una campana FM: sonaba a sintetizador y 7 dB por encima del resto)
campana: note(`<~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  [[c6,g6,c7] ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  ~
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ [c7,e7] ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ [c6,e6,g6,c7] ~ ~ ~ ~ ~ ~ ~ g6 ~ ~ ~ ~ ~ ~ ~]
  [c7 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]>`)
  .sound("triangle").decay(.45).sustain(0).release(.35)
  .lpf(4500).room(.3).o(3).gain(.2)

boing: note(`<[~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ c3 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  ~
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ c3 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~>`)
  .sound("sine").penv(24).pdecay(.18).pcurve(1)
  .decay(.35).sustain(0).o(4).gain(.55)

subida: note(`<~
  [~ ~ ~ ~ ~ ~ ~ ~ g4 c5 e5 g5 c6 e6 g6 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ c5 e5 g5 c6 e6 g6 ~ ~]
  ~
  ~
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ c5 d5 e5 g5 a5 c6 d6 e6 ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  ~
  [e5 g5 c6 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  [~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ g5 c6 e6 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~
  ~
  ~
  [c5 e5 g5 c6 ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~]
  ~>`)
  .sound("square").decay(.06).sustain(0).release(.03)
  .lpf(3500).o(2).gain(.16)

// ── el acompañamiento ──
bajo: note("<[c2 g2 c2 g2] [a1 e2 a1 e2] [f1 c2 f1 c2] [g1 d2 g1 d2] [c2 g2 c2 g2] [a1 e2 a1 e2] [f1 c2 f1 c2] [g1 d2 g1 d2] [a1 e2 a1 e2] [[f1 c2 f1 c2] [g1 d2 g1 d2]] [c2 g2 c2 g2] [a1 e2 a1 e2] [f1 c2 f1 c2] [g1 d2 g1 d2] [[f1 c2 f1 c2] [c2 g2 c2 g2]] [c2 g2 c2 g2]>")
  .sound("triangle").decay(.16).sustain(0).release(.06)
  .o(4).gain(.55)
  .mask("<0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0>")

colchon: note("<[c4,e4,g4] [a3,c4,e4] [a3,c4,f4] [b3,d4,g4] [c4,e4,g4] [a3,c4,e4] [a3,c4,f4] [b3,d4,g4] [a3,c4,e4] [[a3,c4,f4] [b3,d4,g4]] [c4,e4,g4] [a3,c4,e4] [a3,c4,f4] [b3,d4,g4] [[a3,c4,f4] [c4,e4,g4]] [c4,e4,g4]>")
  .sound("triangle").attack(.08).decay(.6).sustain(.5).release(.4)
  .lpf(1800).o(3).gain(.1)
  .mask("<1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 0>")

melodia: note("<~ ~ ~ ~ [e5 g5 c6 ~ b5 g5 e5 ~] [c6 ~ a5 e5 ~ a5 c6 e6] [f6 ~ c6 a5 ~ f5 a5 c6] [d6 ~ b5 g5 ~ a5 b5 d6] ~ ~ [e5 g5 c6 ~ b5 g5 e5 ~] [c6 ~ a5 e5 ~ a5 c6 e6] [f6 ~ c6 a5 ~ f5 a5 c6] [g5 a5 b5 d6 ~ g6 ~ ~] ~ ~>")
  .sound("square").decay(.12).sustain(.15).release(.05)
  .lpf(2600).delay(.18).delaysync(3/16).delayfeedback(.25)
  .o(2).gain(.12)

bombo: s("sbd ~ sbd ~").decay(.22).gain(.4).o(4)
  .mask("<0 0 0 0 1 1 1 1 0 1 1 1 1 1 0 0>")

caja: s("~ white ~ white").decay(.06).sustain(0).hpf(2500)
  .gain(.12).o(5)
  .mask("<0 0 0 0 1 1 1 1 0 0 1 1 1 1 0 0>")

charles: s("white*8").decay(.02).sustain(0).hpf(8000)
  .gain("[.07 .04]*4").o(5)
  .mask("<0 0 1 1 1 1 1 1 1 1 1 1 1 1 0 0>")

// ── el final: acorde tenido desde que cae el icono ──
final: note("<~!14 [~ [c4,e4,g4,c5]] [c4,e4,g4,c5]>")
  .sound("triangle").attack(.02).decay(1.5).sustain(.4).release(1.5)
  .room(.4).o(3).gain(.16)

all(x => x.velocity(.8))
