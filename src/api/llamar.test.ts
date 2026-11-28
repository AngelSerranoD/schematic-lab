// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));

import { normalizarError } from "./llamar";
import { cargar, esClave, useIdioma } from "../i18n";
import { es } from "../i18n/es";

afterEach(() => useIdioma.setState({ preferencia: "sistema", idioma: "es", catalogo: es }));

const enIngles = async () => useIdioma.setState({ idioma: "en", catalogo: await cargar("en") });

describe("normalizarError", () => {
  it("traduce un error con clave conocida", async () => {
    await enIngles();
    const e = normalizarError({
      tipo: "formatoDesconocido",
      mensaje: "El archivo «a.txt» no es un schematic…",
      clave: "error.formatoDesconocido",
      args: { archivo: "a.txt" },
    });
    expect(e.tipo).toBe("formatoDesconocido");
    expect(e.mensaje).toBe(
      "The file “a.txt” is not a schematic that can be opened (.litematic, .schem, .schematic or .nbt).",
    );
  });

  it("con clave desconocida deja el mensaje de Rust", async () => {
    await enIngles();
    const e = normalizarError({ tipo: "interno", mensaje: "Texto de Rust.", clave: "error.noExiste" });
    expect(e.mensaje).toBe("Texto de Rust.");
    expect(normalizarError({ tipo: "interno", mensaje: "Sin clave." }).mensaje).toBe("Sin clave.");
  });

  it("traduce los args que son claves (accionClave, motivoClave) antes de sustituir", async () => {
    await enIngles();
    const e = normalizarError({
      tipo: "io",
      mensaje: "No se ha podido leer «c.nbt»: no existe.",
      clave: "error.io",
      args: { accionClave: "accion.leerArchivo", motivoClave: "io.noExiste", nombre: "c.nbt" },
    });
    expect(e.mensaje).toBe("Could not read “c.nbt”: it does not exist.");
    useIdioma.setState({ idioma: "es", catalogo: es });
    expect(normalizarError(e).mensaje).toBe("No se ha podido leer «c.nbt»: no existe.");
  });

  it("el detalle técnico solo sale en español", async () => {
    const corrupto = {
      tipo: "archivoCorrupto" as const,
      mensaje: "El archivo «x» está dañado o incompleto: falta Regions.",
      clave: "error.archivoCorrupto",
      args: { archivo: "x", detalle: "falta Regions" },
    };
    expect(normalizarError(corrupto).mensaje).toBe(corrupto.mensaje);
    await enIngles();
    expect(normalizarError(corrupto).mensaje).toBe("The file “x” is damaged or incomplete.");
  });
});

describe("claves que manda Rust", () => {
  it("todas están en el catálogo", () => {
    const fuentes = import.meta.glob<string>("../../src-tauri/src/**/*.rs", {
      query: "?raw",
      import: "default",
      eager: true,
    });
    const claves = new Set<string>();
    for (const texto of Object.values(fuentes)) {
      for (const m of texto.matchAll(/"((?:error|accion|io|motivoEstado|motivoMiniatura)\.[\w.]+)"/g)) {
        claves.add(m[1]);
      }
    }
    expect(claves.size).toBeGreaterThan(50);
    expect([...claves].filter((c) => !esClave(c))).toEqual([]);
  });
});
