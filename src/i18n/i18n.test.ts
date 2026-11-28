// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { afterEach, describe, expect, it } from "vitest";
import { isValidElement } from "react";
import { es } from "./es";
import { en } from "./catalogos/en";
import { idiomaDelSistema, IDIOMAS } from "./idiomas";
import { cargar, t, tn, tr, useIdioma } from "./index";

afterEach(() => useIdioma.setState({ preferencia: "sistema", idioma: "es", catalogo: es }));

describe("idiomaDelSistema", () => {
  it("coge el primero que la app tiene, exacto o por prefijo", () => {
    expect(idiomaDelSistema(["es-ES"])).toBe("es");
    expect(idiomaDelSistema(["es-MX", "en-US"])).toBe("es");
    expect(idiomaDelSistema(["pt-PT"])).toBe("pt-BR");
    expect(idiomaDelSistema(["zh-TW"])).toBe("zh-CN");
    expect(idiomaDelSistema(["ar-SA", "de-AT"])).toBe("de");
  });

  it("cae en inglés si no tiene ninguno", () => {
    expect(idiomaDelSistema(["ar-SA", "he-IL"])).toBe("en");
    expect(idiomaDelSistema([])).toBe("en");
  });

  it("tiene los 14 idiomas acordados", () => {
    expect(IDIOMAS.map((i) => i.codigo)).toEqual([
      "es", "en", "fr", "de", "it", "pt-BR", "nl", "pl", "ru", "uk", "tr", "zh-CN", "ja", "ko",
    ]);
  });
});

describe("t, tn y tr", () => {
  it("sustituye {var} y devuelve la clave si no existe", () => {
    expect(t("biblioteca.error.renombrar", { error: "x" })).toBe("No se pudo renombrar: x");
  });

  it("elige el plural con Intl.PluralRules y agrupa {n}", () => {
    expect(tn("elemento.bloques", 1)).toBe("1 bloque");
    expect(tn("elemento.bloques", 12345)).toBe("12 345 bloques");
  });

  it("cambia de idioma al cargar otro catálogo", async () => {
    useIdioma.setState({ idioma: "en", catalogo: await cargar("en") });
    expect(tn("elemento.bloques", 1)).toBe("1 block");
    expect(tn("elemento.bloques", 2)).toBe("2 blocks");
  });

  it("cada idioma trae su catálogo (no el inglés)", async () => {
    expect(await cargar("ja")).not.toBe(en);
  });

  it("tr mete nodos de React en las piezas", () => {
    const nodos = tr("pendiente.texto", { nombre: "Casa" });
    expect(nodos.every(isValidElement)).toBe(true);
    expect(nodos.map((n) => (isValidElement(n) ? (n.props as { children: unknown }).children : n)))
      .toEqual(["«", "Casa", "» irá a la Papelera"]);
  });
});
