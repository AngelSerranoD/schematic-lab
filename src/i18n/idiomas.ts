// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

/**
 * Los 37 idiomas de la app (docs/idiomas.md). `nombre` va en el propio idioma
 * (así se reconoce en la lista aunque no se entienda el actual), `intl` es la
 * etiqueta para `Intl.*` y `lang`, `mc` el código de idioma de Minecraft
 * (para los nombres de los bloques) y `dir` el sentido de la escritura.
 */
export const IDIOMAS = [
  { codigo: "es", nombre: "Español", intl: "es-ES", mc: "es_es", dir: "ltr" },
  { codigo: "en", nombre: "English", intl: "en-US", mc: "en_us", dir: "ltr" },
  { codigo: "fr", nombre: "Français", intl: "fr-FR", mc: "fr_fr", dir: "ltr" },
  { codigo: "de", nombre: "Deutsch", intl: "de-DE", mc: "de_de", dir: "ltr" },
  { codigo: "it", nombre: "Italiano", intl: "it-IT", mc: "it_it", dir: "ltr" },
  { codigo: "pt-BR", nombre: "Português (Brasil)", intl: "pt-BR", mc: "pt_br", dir: "ltr" },
  { codigo: "nl", nombre: "Nederlands", intl: "nl-NL", mc: "nl_nl", dir: "ltr" },
  { codigo: "pl", nombre: "Polski", intl: "pl-PL", mc: "pl_pl", dir: "ltr" },
  { codigo: "ru", nombre: "Русский", intl: "ru-RU", mc: "ru_ru", dir: "ltr" },
  { codigo: "uk", nombre: "Українська", intl: "uk-UA", mc: "uk_ua", dir: "ltr" },
  { codigo: "tr", nombre: "Türkçe", intl: "tr-TR", mc: "tr_tr", dir: "ltr" },
  { codigo: "zh-CN", nombre: "简体中文", intl: "zh-CN", mc: "zh_cn", dir: "ltr" },
  { codigo: "ja", nombre: "日本語", intl: "ja-JP", mc: "ja_jp", dir: "ltr" },
  { codigo: "ko", nombre: "한국어", intl: "ko-KR", mc: "ko_kr", dir: "ltr" },
  { codigo: "vi", nombre: "Tiếng Việt", intl: "vi-VN", mc: "vi_vn", dir: "ltr" },
  { codigo: "zh-TW", nombre: "繁體中文", intl: "zh-TW", mc: "zh_tw", dir: "ltr" },
  { codigo: "sv", nombre: "Svenska", intl: "sv-SE", mc: "sv_se", dir: "ltr" },
  { codigo: "fi", nombre: "Suomi", intl: "fi-FI", mc: "fi_fi", dir: "ltr" },
  { codigo: "da", nombre: "Dansk", intl: "da-DK", mc: "da_dk", dir: "ltr" },
  { codigo: "nb", nombre: "Norsk bokmål", intl: "nb-NO", mc: "no_no", dir: "ltr" },
  { codigo: "cs", nombre: "Čeština", intl: "cs-CZ", mc: "cs_cz", dir: "ltr" },
  { codigo: "sk", nombre: "Slovenčina", intl: "sk-SK", mc: "sk_sk", dir: "ltr" },
  { codigo: "hu", nombre: "Magyar", intl: "hu-HU", mc: "hu_hu", dir: "ltr" },
  { codigo: "ro", nombre: "Română", intl: "ro-RO", mc: "ro_ro", dir: "ltr" },
  { codigo: "el", nombre: "Ελληνικά", intl: "el-GR", mc: "el_gr", dir: "ltr" },
  { codigo: "bg", nombre: "Български", intl: "bg-BG", mc: "bg_bg", dir: "ltr" },
  { codigo: "hr", nombre: "Hrvatski", intl: "hr-HR", mc: "hr_hr", dir: "ltr" },
  { codigo: "sr-Latn", nombre: "Srpski (latinica)", intl: "sr-Latn-RS", mc: "sr_cs", dir: "ltr" },
  { codigo: "sl", nombre: "Slovenščina", intl: "sl-SI", mc: "sl_si", dir: "ltr" },
  { codigo: "lt", nombre: "Lietuvių", intl: "lt-LT", mc: "lt_lt", dir: "ltr" },
  { codigo: "lv", nombre: "Latviešu", intl: "lv-LV", mc: "lv_lv", dir: "ltr" },
  { codigo: "et", nombre: "Eesti", intl: "et-EE", mc: "et_ee", dir: "ltr" },
  { codigo: "pt-PT", nombre: "Português (Portugal)", intl: "pt-PT", mc: "pt_pt", dir: "ltr" },
  { codigo: "th", nombre: "ไทย", intl: "th-TH", mc: "th_th", dir: "ltr" },
  { codigo: "id", nombre: "Bahasa Indonesia", intl: "id-ID", mc: "id_id", dir: "ltr" },
  { codigo: "ar", nombre: "العربية", intl: "ar-SA-u-nu-latn", mc: "ar_sa", dir: "rtl" },
  { codigo: "he", nombre: "עברית", intl: "he-IL", mc: "he_il", dir: "rtl" },
] as const;

export type Idioma = (typeof IDIOMAS)[number]["codigo"];
export type PreferenciaIdioma = Idioma | "sistema";
export type DatosIdioma = (typeof IDIOMAS)[number];

/** Idioma al que se cae cuando el del sistema no está entre los 37. */
export const IDIOMA_RESPALDO: Idioma = "en";

export function datosIdioma(codigo: Idioma): DatosIdioma {
  return IDIOMAS.find((i) => i.codigo === codigo) ?? IDIOMAS[0];
}

export function esPreferenciaIdioma(valor: unknown): valor is PreferenciaIdioma {
  return valor === "sistema" || IDIOMAS.some((i) => i.codigo === valor);
}

/** Lo que va antes del primer guion: «pt-PT» → «pt». */
const prefijo = (etiqueta: string) => etiqueta.split(/[-_]/)[0].toLowerCase();

/** Casos con varias variantes: chino, noruego, serbio y portugués. */
function casoEspecial(lang: string): Idioma | undefined {
  const p = prefijo(lang);
  if (p === "zh") return /hant|[-_](tw|hk|mo)\b/i.test(lang) ? "zh-TW" : "zh-CN";
  if (p === "no" || p === "nn" || p === "nb") return "nb";
  if (p === "sr") return "sr-Latn";
  if (p === "pt") return /^pt[-_]br$/i.test(lang) || /^pt$/i.test(lang) ? "pt-BR" : "pt-PT";
  return undefined;
}

/**
 * Primer idioma de `langs` (`navigator.languages`, por orden de preferencia)
 * que la app tiene: los casos especiales (zh, no/nn/nb, sr, pt), exacto
 * («pt-BR») o por prefijo («es-MX» → es). Si no hay ninguno, inglés.
 */
export function idiomaDelSistema(langs: readonly string[]): Idioma {
  for (const lang of langs) {
    const especial = casoEspecial(lang);
    if (especial) return especial;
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
