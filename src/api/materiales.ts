// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

// Comandos de la pantalla de materiales: lista de comprobación, nombres de
// los ítems (en el idioma elegido) y guardado del CSV. El cálculo en sí es `materiales`
// (src/api/biblioteca.ts).

import { llamar } from "./llamar";
import { t } from "../i18n";

/** IDs de ítem (`minecraft:…`) marcados como reunidos en este schematic. */
export const comprobacion = (id: string) => llamar<string[]>("comprobacion", { id });

/** Marca o desmarca un ítem como reunido. */
export const marcar = (id: string, item: string, reunido: boolean) =>
  llamar<null>("marcar", { id, item, reunido });

/**
 * Nombres de los ítems en el idioma `mc` de Minecraft (`de_de`:
 * `minecraft:stone` → «Stein»), sacados del jar y los assets de Minecraft; lo
 * que falte, en inglés. Vacío si no hay Minecraft instalado.
 */
export const nombresItems = (mc: string) =>
  llamar<Record<string, string>>("nombres_items", { idioma: mc });

/**
 * Pide con el diálogo de guardar dónde dejar el CSV y lo escribe. `false` si
 * el usuario cancela.
 */
export const guardarCsv = (nombre: string, contenido: string) =>
  llamar<boolean>("guardar_csv", {
    nombre,
    contenido,
    titulo: t("dialogo.csv.titulo"),
    filtro: t("dialogo.csv.filtro"),
  });
