// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

// Comprueba los 36 catálogos traducidos contra el español (docs/idiomas.md):
// mismas claves, mismas {variables}, nada vacío y todas las formas de plural
// que pide cada idioma.

import { describe, expect, it } from "vitest";
import { es } from "./es";
import { en } from "./catalogos/en";
import { fr } from "./catalogos/fr";
import { de } from "./catalogos/de";
import { it as italiano } from "./catalogos/it";
import { ptBR } from "./catalogos/pt-BR";
import { nl } from "./catalogos/nl";
import { pl } from "./catalogos/pl";
import { ru } from "./catalogos/ru";
import { uk } from "./catalogos/uk";
import { tr } from "./catalogos/tr";
import { zhCN } from "./catalogos/zh-CN";
import { ja } from "./catalogos/ja";
import { ko } from "./catalogos/ko";
import { sv } from "./catalogos/sv";
import { fi } from "./catalogos/fi";
import { da } from "./catalogos/da";
import { nb } from "./catalogos/nb";
import { cs } from "./catalogos/cs";
import { sk } from "./catalogos/sk";
import { hu } from "./catalogos/hu";
import { ro } from "./catalogos/ro";
import { el } from "./catalogos/el";
import { bg } from "./catalogos/bg";
import { hr } from "./catalogos/hr";
import { srLatn } from "./catalogos/sr-Latn";
import { sl } from "./catalogos/sl";
import { lt } from "./catalogos/lt";
import { lv } from "./catalogos/lv";
import { et } from "./catalogos/et";
import { ptPT } from "./catalogos/pt-PT";
import { vi } from "./catalogos/vi";
import { zhTW } from "./catalogos/zh-TW";
import { th } from "./catalogos/th";
import { id } from "./catalogos/id";
import { ar } from "./catalogos/ar";
import { he } from "./catalogos/he";
import { datosIdioma, idiomaDelSistema, IDIOMAS, type Idioma } from "./idiomas";
import { cargar } from "./index";

/** Los 36 idiomas con catálogo propio (todos menos el español). */
const CATALOGOS: Partial<Record<Exclude<Idioma, "es">, Record<string, string>>> = {
  en, fr, de, it: italiano, "pt-BR": ptBR, nl, pl, ru, uk, tr, "zh-CN": zhCN, ja, ko,
  sv, fi, da, nb, cs, sk, hu, ro, el, bg, hr, "sr-Latn": srLatn,
  sl, lt, lv, et, "pt-PT": ptPT, vi, "zh-TW": zhTW, th, id, ar, he,
};

const variables = (texto: string) => [...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

/** Bases con plural: las claves de `es` que tienen `.one` y `.other`. */
const BASES_PLURALES = Object.keys(es)
  .filter((c) => c.endsWith(".other") && `${c.slice(0, -".other".length)}.one` in es)
  .map((c) => c.slice(0, -".other".length));

describe("catálogos", () => {
  it("los 37 idiomas (salvo el español) tienen catálogo y todos pertenecen a la lista", () => {
    const codigos = Object.keys(CATALOGOS);
    for (const c of IDIOMAS.map((i) => i.codigo).filter((c) => c !== "es")) {
      expect(codigos, c).toContain(c);
    }
    for (const c of codigos) expect(IDIOMAS.map((i) => i.codigo), c).toContain(c);
  });

  for (const [codigo, textos] of Object.entries(CATALOGOS) as [Exclude<Idioma, "es">, Record<string, string>][]) {
    describe(codigo, () => {
      it("mismas claves y mismas {variables} que el español", () => {
        for (const [clave, texto] of Object.entries(es)) {
          expect(textos[clave], clave).toBeDefined();
          expect(variables(textos[clave]), clave).toEqual(variables(texto));
        }
        // Lo que sobra solo pueden ser formas de plural de una clave con plural.
        for (const clave of Object.keys(textos).filter((c) => !(c in es))) {
          expect(clave, clave).toMatch(/\.(zero|two|few|many)$/);
          expect(`${clave.replace(/\.\w+$/, "")}.other` in es, clave).toBe(true);
          expect(variables(textos[clave]), clave).toEqual(variables(es[`${clave.replace(/\.\w+$/, "")}.other` as keyof typeof es]));
        }
      });

      it("ningún texto vacío", () => {
        for (const [clave, texto] of Object.entries(textos)) {
          expect(texto.trim(), clave).not.toBe("");
        }
      });

      it("todas las formas de plural del idioma", () => {
        const categorias = new Intl.PluralRules(datosIdioma(codigo).intl)
          .resolvedOptions()
          .pluralCategories // zero/two no los usa ninguno de los 14: caen en `other`.
          .filter((c) => c !== "zero" && c !== "two");
        for (const base of BASES_PLURALES) {
          for (const categoria of categorias) {
            expect(textos[`${base}.${categoria}`], `${base}.${categoria}`).toBeDefined();
          }
        }
      });

      it("se carga con su propio catálogo", async () => {
        expect(await cargar(codigo)).toBe(textos);
      });
    });
  }
});

describe("idiomaDelSistema con idiomas sin catálogo propio", () => {
  it("cae en el más parecido o en inglés", () => {
    expect(idiomaDelSistema(["pt-PT"])).toBe("pt-PT");
    expect(idiomaDelSistema(["zh-TW"])).toBe("zh-TW");
    expect(idiomaDelSistema(["hi"])).toBe("en");
  });
});
