// Schematic Lab — trailer · pista original (Strudel, solo sintes integrados)
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// 120 BPM · la menor · 16 compases de 2 s = 32 s, cuadrados con el montaje:
//  1-2  logo y biblioteca: stabs que se abren
//  3-7  bajo y charles; bombo en el montaje 3D (8 s)
//  8-9  subida (14-18 s) mientras cuentan las cifras
// 10-14 drop en el pago de materiales (18 s), edición e idiomas
// 15-16 cierre: golpe al caer el icono (29 s) y acorde final

setcpm(120/4)

// Am F Dm E, una raíz por compás
const ROOTS = "<a2 f2 d2 [e2@3 g2]>"

stabs: note(ROOTS)
  .seg(16).trans("[0, 12, 7]")
  .sound("square")
  .lpf(slider(4200, 400, 6000)
    .mul("<.12 .25 .45 .7 1!12>"))
  .o(2).postgain(.26)
  .mask("<1!14 0!2>")

bass: note(ROOTS).trans("[-12, 0]")
  .struct("x - - x - - x - x - - x - x - -")
  .sound("[sawtooth, sine]").o(2)
  .lpf(1000).decay(.22).sustain(.25).release(.15)
  .gain(.5)
  .mask("<0 1!13 0!2>")

kick: s("sbd*4").decay(.45).gain(.62).duck(2)
  .mask("<0!4 1!3 0!2 1!5 0!2>")

hats: s("white*16").decay(.035).sustain(0).hpf(7000)
  .gain("[.26 .1 .36 .1]*4").o(3)
  .mask("<0!2 1!12 0!2>")

snare: s("- white - white").decay(.14).sustain(0)
  .hpf(1400).gain(.4).room(.3).o(3)
  .mask("<0!9 1!5 0!2>")

roll: s("white*16").decay(.05).sustain(0).hpf(2500)
  .gain(saw.range(.05, .42)).o(3)
  .mask("<0!8 1 0!4 1 0!2>")

// lead tipo voz: una sierra a través de vocales que cambian
lead: note(`<[a4 - c5 e5 - a5 - e5 c5 - e5 - g5 e5 - c5]
  [a4 - c5 f5 - a5 - f5 c5 - f5 - a5 f5 - c5]
  [a4 - d5 f5 - a5 - f5 d5 - f5 - g5 f5 - d5]
  [g#4 - b4 e5 - g#5 - e5 b4 - e5 - f5 e5 - b4]>`)
  .sound("sawtooth").vowel("[a o e o]*4")
  .decay(.12).sustain(0).release(.05).lpf(3200)
  .delay(.3).delaysync(3/16).delayfeedback(.4)
  .o(2).gain(.3)
  .mask("<0!9 1!5 0!2>")

// cierre: golpe y acorde al caer el icono (tercer tiempo del compás 15)
golpe: s("<~!14 [~ ~ sbd ~] ~>").decay(1.2).gain(.85)

acorde: note("<~!14 [~ ~ [a2,e3,c4,e4]@2] ~>")
  .sound("sawtooth").lpf(1500)
  .attack(.01).decay(1.5).sustain(.35).release(2.5)
  .room(.6).size(4).o(4).gain(.22)

// la subida: barrido de paso alto y reverberación en los compases 8-9
const BUILD = saw.mul(.5)
  .add("<0!7 0 .5 0!7>")
  .mul("<0!7 1!2 0!7>")
all(x => x
  .hpf(BUILD.mul(BUILD).mul(1800))
  .hpq(BUILD.mul(5).add(.7))
  .room(BUILD.mul(.5).add(.2))
  .velocity(.6))
