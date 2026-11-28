// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import type { Dimensiones, Formato } from "../api/biblioteca";
import { memoPorIdioma, t } from "../i18n";

/**
 * «9 × 31 × 9»: ancho × alto × largo. Con `compacta`, sin espacios («9×31×9»),
 * para celdas estrechas.
 */
export function formatoDimensiones({ ancho, alto, largo }: Dimensiones, compacta = false): string {
  const sep = compacta ? "×" : " × ";
  return [ancho, alto, largo].join(sep);
}

/** «32 por 18 por 40», para lectores de pantalla. */
export function dimensionesHabladas({ ancho, alto, largo }: Dimensiones): string {
  return t("formato.dimensionesHabladas", { ancho, alto, largo });
}

/**
 * Grupos de tres cifras: 1234567 → ["1", "234", "567"]. Se agrupan también
 * los números de cuatro cifras, para que las columnas queden alineadas.
 */
export function gruposDeMiles(n: number): string[] {
  const signo = n < 0 ? "−" : "";
  const cifras = String(Math.trunc(Math.abs(n)));
  const grupos: string[] = [];
  for (let fin = cifras.length; fin > 0; fin -= 3) {
    grupos.unshift(cifras.slice(Math.max(0, fin - 3), fin));
  }
  grupos[0] = signo + grupos[0];
  return grupos;
}

/**
 * Número en texto con los mismos grupos que `Cifra`, separados por un espacio
 * fino irrompible: «2 932», «12 345».
 */
export const formatoNumero = (n: number): string => gruposDeMiles(n).join(" ");

const formatoDecimales = memoPorIdioma(
  (etiqueta) => new Intl.NumberFormat(etiqueta, { minimumFractionDigits: 3, maximumFractionDigits: 3 }),
);

/** Distancia OKLab con tres decimales, con el separador del idioma: «0,012». */
export const formatoDistancia = (d: number) => formatoDecimales().format(d);

/** Nombres propios de formato (no se traducen) y su extensión; «Estructura» sí se traduce. */
const NOMBRES_FORMATO: Record<Formato, { corto: () => string; extension: string }> = {
  litematic: { corto: () => "Litematica", extension: ".litematic" },
  sponge: { corto: () => "Sponge", extension: ".schem" },
  mcedit: { corto: () => "MCEdit", extension: ".schematic" },
  estructura: { corto: () => t("formato.estructura"), extension: ".nbt" },
};

/** Nombre del formato sin la extensión: «Litematica». */
export const formatoCorto = (f: Formato): string => NOMBRES_FORMATO[f].corto();

/** Nombre del formato con su extensión: «Litematica (.litematic)». */
export const nombreFormato = (f: Formato): string =>
  `${NOMBRES_FORMATO[f].corto()} (${NOMBRES_FORMATO[f].extension})`;

const formatoFechaCorta = memoPorIdioma(
  (etiqueta) => new Intl.DateTimeFormat(etiqueta, { day: "2-digit", month: "2-digit", year: "numeric" }),
);

/** «12/10/2026» (en inglés, «10/12/2026»). */
export const fechaCorta = (ms: number): string => formatoFechaCorta().format(ms);

const formatoFechaLarga = memoPorIdioma(
  (etiqueta) => new Intl.DateTimeFormat(etiqueta, { dateStyle: "long", timeStyle: "short" }),
);

/** «12 de octubre de 2026, 14:03». */
export const fechaCompleta = (ms: number): string => formatoFechaLarga().format(ms);
