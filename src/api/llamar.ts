// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { invoke, type InvokeArgs, type InvokeOptions } from "@tauri-apps/api/core";
import type { ErrorApp } from "./biblioteca";
import { esClave, t, useIdioma } from "../i18n";

/** Sufijo de los args que son claves: `accionClave` → `{accion}` ya traducido. */
const SUFIJO_CLAVE = "Clave";

/**
 * Texto de un error de Rust en el idioma activo. Si falta su clave (o la de
 * algún arg), el `mensaje` en español de Rust. El `detalle` técnico solo se
 * enseña en español (variante `<clave>.conDetalle`).
 */
function traducir(e: ErrorApp): string {
  const { clave, args = {} } = e;
  if (!clave || !esClave(clave)) return e.mensaje;
  const vars: Record<string, string> = {};
  for (const [nombre, valor] of Object.entries(args)) {
    if (!nombre.endsWith(SUFIJO_CLAVE)) {
      vars[nombre] = valor;
      continue;
    }
    if (!esClave(valor)) return e.mensaje;
    vars[nombre.slice(0, -SUFIJO_CLAVE.length)] = t(valor, args);
  }
  const conDetalle = `${clave}.conDetalle`;
  const final =
    "detalle" in args && useIdioma.getState().idioma === "es" && esClave(conDetalle)
      ? conDetalle
      : clave;
  return t(final, vars);
}

/** Convierte lo que rechace `invoke` en un ErrorApp (tipo «interno» si no lo es). */
export function normalizarError(e: unknown): ErrorApp {
  if (
    typeof e === "object" &&
    e !== null &&
    "tipo" in e &&
    "mensaje" in e &&
    typeof e.tipo === "string" &&
    typeof e.mensaje === "string"
  ) {
    const error = e as ErrorApp;
    return { ...error, mensaje: traducir(error) };
  }
  const mensaje =
    typeof e === "string" ? e : e instanceof Error ? e.message : t("error.inesperado");
  return { tipo: "interno", mensaje };
}

/** `invoke` del núcleo con los errores ya normalizados a ErrorApp. */
export async function llamar<T>(
  orden: string,
  args?: InvokeArgs,
  opciones?: InvokeOptions,
): Promise<T> {
  try {
    return await invoke<T>(orden, args, opciones);
  } catch (e) {
    throw normalizarError(e);
  }
}
