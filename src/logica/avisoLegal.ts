// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { t } from "../i18n";

/**
 * Aviso de marca en el idioma activo (clave `aviso.marca`). El texto en
 * español va también en el README y el inglés en la ficha de la Store
 * (docs/store/); si se cambia aquí, hay que cambiarlo también allí.
 */
export const avisoMarca = (): string => t("aviso.marca");
