// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

/**
 * Los 14 idiomas de la app (docs/idiomas.md). `nombre` va en el propio idioma
 * (así se reconoce en la lista aunque no se entienda el actual), `intl` es la
 * etiqueta para `Intl.*` y `lang`, y `mc` el código de idioma de Minecraft
 * (para los nombres de los bloques).
 */
export const IDIOMAS = [
  { codigo: "es", nombre: "Español", intl: "es-ES", mc: "es_es" },
  { codigo: "en", nombre: "English", intl: "en-US", mc: "en_us" },
  { codigo: "fr", nombre: "Français", intl: "fr-FR", mc: "fr_fr" },
  { codigo: "de", nombre: "Deutsch", intl: "de-DE", mc: "de_de" },
  { codigo: "it", nombre: "Italiano", intl: "it-IT", mc: "it_it" },
  { codigo: "pt-BR", nombre: "Português (Brasil)", intl: "pt-BR", mc: "pt_br" },
  { codigo: "nl", nombre: "Nederlands", intl: "nl-NL", mc: "nl_nl" },
  { codigo: "pl", nombre: "Polski", intl: "pl-PL", mc: "pl_pl" },
  { codigo: "ru", nombre: "Русский", intl: "ru-RU", mc: "ru_ru" },
  { codigo: "uk", nombre: "Українська", intl: "uk-UA", mc: "uk_ua" },
  { codigo: "tr", nombre: "Türkçe", intl: "tr-TR", mc: "tr_tr" },
  { codigo: "zh-CN", nombre: "简体中文", intl: "zh-CN", mc: "zh_cn" },
  { codigo: "ja", nombre: "日本語", intl: "ja-JP", mc: "ja_jp" },
  { codigo: "ko", nombre: "한국어", intl: "ko-KR", mc: "ko_kr" },
] as const;

export type Idioma = (typeof IDIOMAS)[number]["codigo"];
export type PreferenciaIdioma = Idioma | "sistema";
export type DatosIdioma = (typeof IDIOMAS)[number];

/** Idioma al que se cae cuando el del sistema no está entre los 14. */
export const IDIOMA_RESPALDO: Idioma = "en";

export function datosIdioma(codigo: Idioma): DatosIdioma {
  return IDIOMAS.find((i) => i.codigo === codigo) ?? IDIOMAS[0];
}

export function esPreferenciaIdioma(valor: unknown): valor is PreferenciaIdioma {
  return valor === "sistema" || IDIOMAS.some((i) => i.codigo === valor);
}

/** Lo que va antes del primer guion: «pt-PT» → «pt». */
const prefijo = (etiqueta: string) => etiqueta.split(/[-_]/)[0].toLowerCase();

/**
 * Primer idioma de `langs` (`navigator.languages`, por orden de preferencia)
 * que la app tiene: exacto («pt-BR») o por prefijo («pt-PT» → pt-BR,
 * «zh-TW» → zh-CN, «es-MX» → es). Si no hay ninguno, inglés.
 */
export function idiomaDelSistema(langs: readonly string[]): Idioma {
  for (const lang of langs) {
    const exacto = IDIOMAS.find((i) => i.codigo.toLowerCase() === lang.toLowerCase());
    if (exacto) return exacto.codigo;
    const parecido = IDIOMAS.find((i) => prefijo(i.codigo) === prefijo(lang));
    if (parecido) return parecido.codigo;
  }
  return IDIOMA_RESPALDO;
}

/** Idiomas del sistema según el navegador (WebView2 los toma de Windows). */
function idiomasDelNavegador(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  return navigator.languages?.length ? navigator.languages : [navigator.language];
}

/** La preferencia en un idioma concreto: «sistema» se resuelve con el de Windows. */
export function resolver(p: PreferenciaIdioma): Idioma {
  return p === "sistema" ? idiomaDelSistema(idiomasDelNavegador()) : p;
}
