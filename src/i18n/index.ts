// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

// Sistema de idiomas propio (docs/idiomas.md): catálogos planos de claves,
// `{var}` para sustituir y plurales con Intl.PluralRules. Sin librerías: con
// unos cientos de claves no hace falta más.

import { createElement, Fragment, type ReactNode } from "react";
import { create } from "zustand";
import { formatoNumero } from "../logica/formato";
import { es, type Catalogo, type Clave, type ClavePlural } from "./es";
import {
  datosIdioma,
  IDIOMA_RESPALDO,
  esPreferenciaIdioma,
  resolver,
  type Idioma,
  type PreferenciaIdioma,
} from "./idiomas";

export { IDIOMAS, datosIdioma, resolver, type Idioma, type PreferenciaIdioma } from "./idiomas";
export type { Clave, ClavePlural } from "./es";

interface EstadoIdioma {
  preferencia: PreferenciaIdioma;
  idioma: Idioma;
  catalogo: Catalogo;
}

/** Idioma en vigor. Arranca en español (el de las pruebas) hasta `iniciarIdiomaRecordado`. */
export const useIdioma = create<EstadoIdioma>()(() => ({
  preferencia: "sistema",
  idioma: "es",
  catalogo: es,
}));

/** Catálogos que no van en el trozo de entrada: uno por idioma, se cargan al elegirlo. */
const CARGADORES: Partial<Record<Idioma, () => Promise<Catalogo>>> = {
  en: () => import("./catalogos/en").then((m) => m.en),
  fr: () => import("./catalogos/fr").then((m) => m.fr),
  de: () => import("./catalogos/de").then((m) => m.de),
  it: () => import("./catalogos/it").then((m) => m.it),
  "pt-BR": () => import("./catalogos/pt-BR").then((m) => m.ptBR),
  nl: () => import("./catalogos/nl").then((m) => m.nl),
  pl: () => import("./catalogos/pl").then((m) => m.pl),
  ru: () => import("./catalogos/ru").then((m) => m.ru),
  uk: () => import("./catalogos/uk").then((m) => m.uk),
  tr: () => import("./catalogos/tr").then((m) => m.tr),
  "zh-CN": () => import("./catalogos/zh-CN").then((m) => m.zhCN),
  ja: () => import("./catalogos/ja").then((m) => m.ja),
  ko: () => import("./catalogos/ko").then((m) => m.ko),
  sv: () => import("./catalogos/sv").then((m) => m.sv),
  fi: () => import("./catalogos/fi").then((m) => m.fi),
  da: () => import("./catalogos/da").then((m) => m.da),
  nb: () => import("./catalogos/nb").then((m) => m.nb),
  cs: () => import("./catalogos/cs").then((m) => m.cs),
  sk: () => import("./catalogos/sk").then((m) => m.sk),
  hu: () => import("./catalogos/hu").then((m) => m.hu),
  ro: () => import("./catalogos/ro").then((m) => m.ro),
  el: () => import("./catalogos/el").then((m) => m.el),
  bg: () => import("./catalogos/bg").then((m) => m.bg),
  hr: () => import("./catalogos/hr").then((m) => m.hr),
  "sr-Latn": () => import("./catalogos/sr-Latn").then((m) => m.srLatn),
  sl: () => import("./catalogos/sl").then((m) => m.sl),
  lt: () => import("./catalogos/lt").then((m) => m.lt),
  lv: () => import("./catalogos/lv").then((m) => m.lv),
  et: () => import("./catalogos/et").then((m) => m.et),
  "pt-PT": () => import("./catalogos/pt-PT").then((m) => m.ptPT),
  vi: () => import("./catalogos/vi").then((m) => m.vi),
  "zh-TW": () => import("./catalogos/zh-TW").then((m) => m.zhTW),
  th: () => import("./catalogos/th").then((m) => m.th),
  id: () => import("./catalogos/id").then((m) => m.id),
  ar: () => import("./catalogos/ar").then((m) => m.ar),
  he: () => import("./catalogos/he").then((m) => m.he),
};

const cargados = new Map<Idioma, Catalogo>([["es", es]]);

/**
 * Catálogo de un idioma. Uno que aún no tiene traducción usa el de inglés
 * (y lo que falte en él, el español, en `t`).
 */
export async function cargar(idioma: Idioma): Promise<Catalogo> {
  const ya = cargados.get(idioma);
  if (ya) return ya;
  const cargador = CARGADORES[idioma] ?? CARGADORES[IDIOMA_RESPALDO];
  const catalogo = cargador ? await cargador() : es;
  cargados.set(idioma, catalogo);
  return catalogo;
}

type Vars = Record<string, string | number>;

function sustituir(texto: string, vars?: Vars): string {
  if (!vars) return texto;
  return texto.replace(/\{(\w+)\}/g, (todo, nombre: string) =>
    nombre in vars ? String(vars[nombre]) : todo,
  );
}

function buscar(clave: string): string {
  const catalogo = useIdioma.getState().catalogo as Record<string, string | undefined>;
  return catalogo[clave] ?? (es as Record<string, string | undefined>)[clave] ?? clave;
}

/** ¿Es `clave` una clave del catálogo? (Para claves que llegan de fuera, como las de Rust.) */
export function esClave(clave: string): clave is Clave {
  return Object.prototype.hasOwnProperty.call(es, clave);
}

/** Texto de `clave` en el idioma activo, con `{var}` sustituidas. */
export function t(clave: Clave, vars?: Vars): string {
  return sustituir(buscar(clave), vars);
}

/** Etiqueta BCP 47 del idioma activo («es-ES»), para `Intl.*`. */
export const intl = (): string => datosIdioma(useIdioma.getState().idioma).intl;

/**
 * Un objeto `Intl.*` (u otro) por idioma, creado la primera vez que se pide:
 * crear un `Intl.DateTimeFormat` en cada llamada es caro.
 */
export function memoPorIdioma<T>(crear: (etiqueta: string) => T): () => T {
  const cache = new Map<string, T>();
  return () => {
    const etiqueta = intl();
    let valor = cache.get(etiqueta);
    if (valor === undefined) {
      valor = crear(etiqueta);
      cache.set(etiqueta, valor);
    }
    return valor;
  };
}

const reglasPlural = memoPorIdioma((etiqueta) => new Intl.PluralRules(etiqueta));

/** Clave de la forma plural de `n` (`base.one`, `base.few`…; si falta, `base.other`). */
function clavePlural(base: ClavePlural, n: number): string {
  const catalogo = useIdioma.getState().catalogo as Record<string, string | undefined>;
  const forma = `${base}.${reglasPlural().select(n)}`;
  return catalogo[forma] !== undefined ? forma : `${base}.other`;
}

/** Texto con plural: `{n}` va ya con los grupos de miles («1 234»). */
export function tn(base: ClavePlural, n: number, vars?: Vars): string {
  return sustituir(buscar(clavePlural(base, n)), { n: formatoNumero(n), ...vars });
}

/** Parte un texto por `{pieza}` y mete en su sitio los nodos de React. */
function trocear(texto: string, piezas: Record<string, ReactNode>): ReactNode[] {
  return texto.split(/(\{\w+\})/).map((trozo, i) => {
    const nombre = /^\{(\w+)\}$/.exec(trozo)?.[1];
    const nodo = nombre !== undefined && nombre in piezas ? piezas[nombre] : trozo;
    return createElement(Fragment, { key: i }, nodo);
  });
}

/** Como `t`, pero las `{pieza}` pueden ser elementos: «Antes de cambiar <Cifra/> bloques». */
export function tr(clave: Clave, piezas: Record<string, ReactNode>): ReactNode[] {
  return trocear(buscar(clave), piezas);
}

/** `tr` con plural (`{n}` es el número con grupos, salvo que `piezas.n` diga otra cosa). */
export function trn(base: ClavePlural, n: number, piezas: Record<string, ReactNode> = {}): ReactNode[] {
  return trocear(buscar(clavePlural(base, n)), { n: formatoNumero(n), ...piezas });
}

const funciones = { t, tn, tr, trn };

/**
 * Para los componentes: se repintan al cambiar de idioma. Cualquier
 * componente que pinte texto (o fechas y números con formato del idioma)
 * tiene que llamarlo, aunque no use lo que devuelve.
 */
export function useT() {
  const idioma = useIdioma((s) => s.idioma);
  useIdioma((s) => s.catalogo);
  return { ...funciones, idioma };
}

// ── Preferencia ──

/** Copia en localStorage para pintar el primer fotograma ya en su idioma. */
const CLAVE_IDIOMA = "schematiclab.idioma";
/** Sube en cada cambio: si llegan dos seguidos, gana el último. */
let generacion = 0;

/** Pone el idioma de una preferencia: carga su catálogo, `lang` en <html> y lo recuerda. */
export async function aplicarIdioma(preferencia: PreferenciaIdioma): Promise<void> {
  const mia = ++generacion;
  const idioma = resolver(preferencia);
  const catalogo = await cargar(idioma);
  if (mia !== generacion) return;
  useIdioma.setState({ preferencia, idioma, catalogo });
  if (typeof document !== "undefined") {
    const datos = datosIdioma(idioma);
    document.documentElement.lang = datos.intl;
    document.documentElement.dir = datos.dir;
  }
  try {
    localStorage.setItem(CLAVE_IDIOMA, preferencia);
  } catch {
    // Sin almacenamiento: el primer fotograma sale con el idioma del sistema.
  }
}

/** Idioma de la última sesión, antes de que respondan los ajustes de Rust. */
export async function iniciarIdiomaRecordado(): Promise<void> {
  let guardada: string | null = null;
  try {
    guardada = localStorage.getItem(CLAVE_IDIOMA);
  } catch {
    // Sin almacenamiento: «sistema».
  }
  await aplicarIdioma(esPreferenciaIdioma(guardada) ? guardada : "sistema");
}
