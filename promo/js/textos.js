// Schematic Lab — trailer promocional.
// © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE en la raíz del repositorio.

/**
 * Textos del trailer como datos (versión inglesa, la aprobada).
 * `scripts/idiomas.mjs` escribe una copia de este archivo por idioma en
 * `.idiomas/<codigo>/js/textos.js`, con el mismo formato:
 *
 * - Los títulos son listas de segmentos (uno por palabra o grupo que entra a la
 *   vez); un segmento entre `*` es el acento musgo. Una lista de listas es un
 *   título de varias líneas.
 * - `sinEspacios`: los segmentos se unen sin espacio (japonés, chino, tailandés),
 *   salvo junto a una palabra latina o una cifra («3D で見る»). Un segmento que
 *   empieza por `~` se pega siempre al anterior (p. ej. la coma tras un acento).
 * - Las unidades son `[antes, después]` del número (el catálogo partido por `{n}`,
 *   con sus espacios: un espacio junto al número es un margen; sin él, van pegados).
 * - `espejo`: la interfaz de las capturas sale espejada (árabe, hebreo), así que
 *   la geometría ligada a ellas (cámaras, recortes, cifras) se espeja; los textos no.
 * - `tam`: `{ idElemento: px }`, solo donde un texto no cabe a su tamaño normal.
 */
window.TEXTOS = {
  lang: "en",
  dir: "ltr",
  intl: "en-US",
  sinEspacios: false,
  espejo: false,
  intro: { sub: ["for", "Minecraft", "schematics"] },
  drop: { titulo: ["Drop", "*any*", "schematic"] },
  build: {
    t1: ["See", "it", "in", "*3D*"],
    t2: ["With", "*your*", "game's", "textures"],
    ficha: "Test House · 241 blocks · 7 × 6 × 8",
  },
  mats: {
    titulo: [["Know", "*exactly*"], ["what", "to", "gather"]],
    bloques: ["", " blocks"],
    stacks: ["", " stacks"],
    shulkers: ["", " shulker boxes"],
  },
  edit: { titulo: ["Edit", "and", "*slice*", "layer", "by", "layer"] },
  langs: {
    palabras: [
      ["es", "Biblioteca"], ["fr", "Bibliothèque"], ["ja", "ライブラリ"], ["de", "Bibliothek"],
      ["ru", "Библиотека"], ["ar", "المكتبة"], ["it", "Libreria"], ["zh-CN", "库"],
      ["pt-BR", "Biblioteca"], ["ko", "라이브러리"], ["el", "Βιβλιοθήκη"], ["nl", "Bibliotheek"],
      ["he", "ספרייה"], ["pl", "Biblioteka"], ["th", "คลัง"], ["tr", "Kitaplık"],
      ["uk", "Бібліотека"], ["vi", "Thư viện"], ["zh-TW", "資料庫"], ["sv", "Bibliotek"],
      ["fi", "Kirjasto"], ["da", "Bibliotek"], ["nb", "Bibliotek"], ["cs", "Knihovna"],
      ["sk", "Knižnica"], ["hu", "Könyvtár"], ["ro", "Bibliotecă"], ["bg", "Библиотека"],
      ["hr", "Biblioteka"], ["sr-Latn", "Biblioteka"], ["sl", "Knjižnica"], ["lt", "Biblioteka"],
      ["lv", "Bibliotēka"], ["et", "Raamatukogu"], ["pt-PT", "Biblioteca"], ["id", "Pustaka"],
      ["en", "Library"],
    ],
    linea: ["*37 languages*", "Offline", "No account"],
  },
  end: { boton: "Free on the Microsoft Store" },
  tam: {},
};

(function () {
  const T = window.TEXTOS;
  document.documentElement.lang = T.lang;
  document.documentElement.dir = "ltr"; // el cuadro no se espeja: solo los elementos de texto

  /** Aplica el tamaño de letra ajustado de este idioma, si lo hay. */
  function ajustar(el) {
    const px = T.tam[el.id];
    if (px) el.style.fontSize = `${px}px`;
  }

  /** Un segmento: `<span>` (con la clase `acento` si va entre `*`). */
  function segmento(texto) {
    const span = document.createElement("span");
    const acento = /^\*.*\*$/.test(texto);
    span.textContent = acento ? texto.slice(1, -1) : texto;
    if (acento) span.className = "acento";
    return span;
  }

  /** Rellena un título por segmentos (o por líneas de segmentos) en su sentido de lectura. */
  window.ponerTitulo = function (el, segmentos) {
    const lineas = Array.isArray(segmentos[0]) ? segmentos : [segmentos];
    el.textContent = "";
    lineas.forEach((linea, i) => {
      if (i > 0) el.appendChild(document.createElement("br"));
      let previo = "";
      linea.forEach((s, j) => {
        const pegado = s.startsWith("~");
        const texto = pegado ? s.slice(1) : s;
        const limpio = texto.replace(/^\*|\*$/g, "");
        // Sin espacios (CJK, tailandés): espacio solo junto a palabras latinas o cifras.
        const latino = /[A-Za-z0-9]$/.test(previo) || /^[A-Za-z0-9]/.test(limpio);
        if (j > 0 && !pegado && (!T.sinEspacios || latino)) el.appendChild(document.createTextNode(" "));
        el.appendChild(segmento(texto));
        previo = limpio;
      });
    });
    el.dir = T.dir;
    ajustar(el);
  };

  /** Rellena un texto simple. */
  window.ponerTexto = function (el, texto) {
    el.textContent = texto;
    el.dir = T.dir;
    ajustar(el);
  };

  /**
   * Cámara con `transform-origin: 0 0` sobre una captura espejada: la misma toma en
   * el lado contrario. `x' = 1920·(1 − escala) − x`.
   */
  window.camX = function (escala, x) {
    return T.espejo ? 1920 * (1 - escala) - x : x;
  };
})();
