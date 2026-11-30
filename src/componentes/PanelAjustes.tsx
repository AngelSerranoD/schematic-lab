// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { openUrl } from "@tauri-apps/plugin-opener";
import type { Ajustes, Tema } from "../api/atlas";
import { normalizarError } from "../api/llamar";
import { elegirCarpetaMinecraft } from "../api/dialogo";
import { useAjustes, versionEfectiva, type EstadoAtlas } from "../estado/ajustes";
import { muelle } from "../estilos/movimiento";
import { avisoMarca } from "../logica/avisoLegal";
import { t, useT, type Clave } from "../i18n";
import { opcionesIdioma } from "./SelectorIdioma";
import "./PanelAjustes.css";

const TEMAS: { valor: Tema; etiqueta: Clave }[] = [
  { valor: "claro", etiqueta: "ajustes.tema.claro" },
  { valor: "oscuro", etiqueta: "ajustes.tema.oscuro" },
  { valor: "sistema", etiqueta: "ajustes.tema.sistema" },
];

const URL_RESENA = "ms-windows-store://review/?ProductId=9P3WWV65DTR6";
const URL_STORE = "https://apps.microsoft.com/detail/9P3WWV65DTR6";
/**
 * Página de donaciones (Ko-fi). Vacía = el botón no se muestra. La donación no
 * desbloquea nada (política 10.8.2 de la Store); el permiso del opener ya
 * admite cualquier página de ko-fi.com.
 */
const URL_DONAR = "https://ko-fi.com/angelserranodominguez";

/** Texto del estado del atlas para la versión elegida. */
function describirAtlas(atlas: EstadoAtlas, hayVersiones: boolean): string {
  if (!hayVersiones || atlas.tipo === "sinJar") return t("ajustes.atlas.sinJar");
  switch (atlas.tipo) {
    case "listo":
      return t("ajustes.atlas.listo", {
        version: atlas.datos.version,
        ancho: atlas.datos.ancho,
        alto: atlas.datos.alto,
      });
    case "preparando":
      return t("ajustes.atlas.preparando");
    default:
      return t("ajustes.atlas.comprobando");
  }
}

/**
 * Ajustes de la app en un diálogo modal (Ctrl+, lo abre; Esc lo cierra):
 * idioma, tema, carpeta de Minecraft, versión de las texturas y fluidos en los
 * materiales. Cada cambio se guarda al momento. Usa <dialog> nativo, que ya
 * atrapa el foco e inhabilita el resto de la página.
 */
export function PanelAjustes() {
  const abierto = useAjustes((s) => s.abierto);
  const cerrar = useAjustes((s) => s.cerrar);
  const dialogo = useRef<HTMLDialogElement>(null);
  const { t } = useT();

  // El estado manda: el <dialog> se abre y se cierra para seguirlo.
  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    else if (!abierto && d.open) d.close();
  }, [abierto]);

  return (
    <dialog
      ref={dialogo}
      className="ajustes"
      aria-labelledby="titulo-ajustes"
      // Esc: se cierra por el estado, para que no se desfase del <dialog>.
      onCancel={(e) => {
        e.preventDefault();
        cerrar();
      }}
      onClick={(e) => {
        // Clic en el fondo (fuera de la caja).
        if (e.target === e.currentTarget) cerrar();
      }}
    >
      {/* Se monta en cada apertura: así entra siempre con su muelle. */}
      {abierto && (
        <m.div
          className="ajustes__caja"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={muelle("pulsacion")}
        >
          <header className="ajustes__cabecera">
            <h2 id="titulo-ajustes" className="ajustes__titulo rotulo">
              {t("ajustes.titulo")}
            </h2>
            <button type="button" className="boton-plano" onClick={cerrar} aria-keyshortcuts="Escape">
              {t("comun.cerrar")} <kbd className="ajustes__tecla">Esc</kbd>
            </button>
          </header>

          <div className="ajustes__filas">
            <FilaIdioma />
            <FilaTema />
            <FilaCarpeta />
            <FilaVersion />
            <FilaFluidos />
          </div>

          <Pie />
        </m.div>
      )}
    </dialog>
  );
}

/** Idioma: el mismo selector que el de la barra de título, como <select> nativo. */
function FilaIdioma() {
  const idioma = useAjustes((s) => s.guardados.idioma);
  const guardando = useAjustes((s) => s.guardando);
  const cambiar = useAjustes((s) => s.cambiar);
  const { t } = useT();
  return (
    <div className="ajustes__fila">
      <label htmlFor="ajustes-idioma" className="ajustes__etiqueta">
        {t("idioma.titulo")}
      </label>
      <div className="ajustes__control">
        <select
          id="ajustes-idioma"
          className="ajustes__selector"
          value={idioma}
          disabled={guardando}
          aria-describedby="ajustes-idioma-ayuda"
          onChange={(e) => void cambiar({ idioma: e.target.value as Ajustes["idioma"] })}
        >
          {opcionesIdioma(t).map((o) => (
            <option key={o.valor} value={o.valor} lang={o.lang}>
              {o.texto}
            </option>
          ))}
        </select>
        <p id="ajustes-idioma-ayuda" className="ajustes__ayuda">
          {t("ajustes.idioma.ayuda")}
        </p>
      </div>
    </div>
  );
}

/** Tema: tres botones de radio en una tira; la marca del elegido se desliza. */
function FilaTema() {
  const tema = useAjustes((s) => s.guardados.tema);
  const cambiar = useAjustes((s) => s.cambiar);
  const { t } = useT();
  return (
    <div className="ajustes__fila">
      <span id="ajustes-tema" className="ajustes__etiqueta">
        {t("ajustes.tema")}
      </span>
      <div className="ajustes__control">
        <div className="segmentos" role="radiogroup" aria-labelledby="ajustes-tema">
          {TEMAS.map((o) => (
            <label key={o.valor} className="segmentos__opcion">
              <input
                type="radio"
                name="ajustes-tema"
                className="segmentos__entrada"
                value={o.valor}
                checked={tema === o.valor}
                onChange={() => void cambiar({ tema: o.valor })}
              />
              {tema === o.valor && (
                <m.span
                  layoutId="ajustes-tema-marca"
                  className="segmentos__marca"
                  transition={muelle("pulsacion")}
                  aria-hidden="true"
                />
              )}
              <span className="segmentos__texto">{t(o.etiqueta)}</span>
            </label>
          ))}
        </div>
        <p className="ajustes__ayuda">{t("ajustes.tema.ayuda")}</p>
      </div>
    </div>
  );
}

/** Carpeta `.minecraft`: la habitual o una elegida a mano. */
function FilaCarpeta() {
  const ruta = useAjustes((s) => s.guardados.rutaMinecraft ?? null);
  const porDefecto = useAjustes((s) => s.carpetaPorDefecto);
  const guardando = useAjustes((s) => s.guardando);
  const cambiar = useAjustes((s) => s.cambiar);
  const { t } = useT();

  const elegir = async () => {
    try {
      const nueva = await elegirCarpetaMinecraft(ruta ?? porDefecto ?? undefined);
      if (nueva) await cambiar({ rutaMinecraft: nueva });
    } catch (e) {
      useAjustes.setState({ error: normalizarError(e).mensaje });
    }
  };

  const mostrada = ruta ?? porDefecto;
  return (
    <div className="ajustes__fila" role="group" aria-labelledby="ajustes-carpeta">
      <span id="ajustes-carpeta" className="ajustes__etiqueta">
        {t("ajustes.carpeta")}
      </span>
      <div className="ajustes__control">
        <p className="ajustes__ruta cifras" title={mostrada ?? undefined}>
          {mostrada ? <bdi dir="ltr">{mostrada}</bdi> : t("ajustes.carpeta.noEncontrada")}
        </p>
        <p className="ajustes__ayuda">
          {ruta ? t("ajustes.carpeta.aMano") : t("ajustes.carpeta.habitual")}{" "}
          {t("ajustes.carpeta.requisito")}
        </p>
        <div className="ajustes__botones">
          <button type="button" className="boton-plano" disabled={guardando} onClick={() => void elegir()}>
            {t("ajustes.carpeta.elegir")}
          </button>
          {ruta && (
            <button
              type="button"
              className="boton-plano"
              disabled={guardando}
              onClick={() => void cambiar({ rutaMinecraft: undefined })}
            >
              {t("ajustes.carpeta.usarHabitual")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/** Versión de Minecraft de la que salen las texturas (y los nombres). */
function FilaVersion() {
  const versiones = useAjustes((s) => s.versiones);
  const cargando = useAjustes((s) => s.cargando);
  const guardando = useAjustes((s) => s.guardando);
  const guardada = useAjustes((s) => s.guardados.versionMinecraft);
  const atlas = useAjustes((s) => s.atlas);
  const cambiar = useAjustes((s) => s.cambiar);

  // Releases primero (el orden ya viene así de Rust) y las demás detrás.
  const releases = versiones.filter((v) => v.esRelease);
  const otras = versiones.filter((v) => !v.esRelease);
  const sinVersiones = !cargando && versiones.length === 0;
  const automatica = versionEfectiva(versiones, null);
  const noInstalada = guardada !== null && !cargando && !versiones.some((v) => v.id === guardada);
  const { t } = useT();

  return (
    <div className="ajustes__fila">
      <label htmlFor="ajustes-version" className="ajustes__etiqueta">
        {t("ajustes.version")}
      </label>
      <div className="ajustes__control">
        <select
          id="ajustes-version"
          className="ajustes__selector cifras"
          value={guardada ?? ""}
          disabled={cargando || sinVersiones || guardando}
          onChange={(e) => void cambiar({ versionMinecraft: e.target.value || null })}
        >
          <option value="">
            {cargando
              ? t("ajustes.version.buscando")
              : sinVersiones
                ? t("ajustes.version.ninguna")
                : t("ajustes.version.automatica", { version: automatica ?? "" })}
          </option>
          {noInstalada && (
            <option value={guardada}>{t("ajustes.version.noInstalada", { version: guardada })}</option>
          )}
          {releases.length > 0 && (
            <optgroup label={t("ajustes.version.oficiales")}>
              {releases.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.id}
                </option>
              ))}
            </optgroup>
          )}
          {otras.length > 0 && (
            <optgroup label={t("ajustes.version.otras")}>
              {otras.map((v) => (
                <option key={v.id} value={v.id}>
                  {t("ajustes.version.noRelease", { version: v.id })}
                </option>
              ))}
            </optgroup>
          )}
        </select>
        <p className="ajustes__estado" role="status" aria-live="polite">
          {describirAtlas(atlas, versiones.length > 0)}
        </p>
        <p className="ajustes__ayuda">
          {t("ajustes.version.ayuda")}
        </p>
      </div>
    </div>
  );
}

/** Fluidos en la lista de materiales: interruptor. */
function FilaFluidos() {
  const incluir = useAjustes((s) => s.guardados.incluirFluidos);
  const cambiar = useAjustes((s) => s.cambiar);
  const { t } = useT();
  return (
    <div className="ajustes__fila">
      <span className="ajustes__etiqueta">{t("ajustes.materiales")}</span>
      <div className="ajustes__control">
        <label className="interruptor">
          <input
            type="checkbox"
            role="switch"
            className="interruptor__entrada"
            checked={incluir}
            aria-describedby="ajustes-fluidos-ayuda"
            onChange={(e) => void cambiar({ incluirFluidos: e.target.checked })}
          />
          <span className="interruptor__pista" aria-hidden="true">
            <m.span
              className="interruptor__boton"
              initial={false}
              animate={{ x: incluir ? 14 : 0 }}
              transition={muelle("pulsacion")}
            />
          </span>
          <span>{t("ajustes.fluidos")}</span>
        </label>
        <p id="ajustes-fluidos-ayuda" className="ajustes__ayuda">
          {t("ajustes.fluidos.ayuda")}
        </p>
      </div>
    </div>
  );
}

/** Errores y estado del guardado, y los atajos. */
function Pie() {
  const error = useAjustes((s) => s.error);
  const guardando = useAjustes((s) => s.guardando);
  const [estadoResena, setEstadoResena] = useState<"alternativa" | "error" | null>(null);
  const [errorDonar, setErrorDonar] = useState(false);
  const { t, tr } = useT();

  const abrirResena = async () => {
    setEstadoResena(null);
    try {
      await openUrl(URL_RESENA);
    } catch {
      try {
        await openUrl(URL_STORE);
        setEstadoResena("alternativa");
      } catch {
        setEstadoResena("error");
      }
    }
  };

  const abrirDonar = async () => {
    setErrorDonar(false);
    try {
      await openUrl(URL_DONAR);
    } catch {
      setErrorDonar(true);
    }
  };

  return (
    <footer className="ajustes__pie">
      <div className="ajustes__botones">
        <button type="button" className="boton-plano" onClick={() => void abrirResena()}>
          {t("ajustes.resena")}
        </button>
        {URL_DONAR && (
          <button
            type="button"
            className="boton-plano"
            aria-describedby="ajustes-donar-ayuda"
            onClick={() => void abrirDonar()}
          >
            {t("ajustes.donar")}
          </button>
        )}
      </div>
      {URL_DONAR && (
        <p id="ajustes-donar-ayuda" className="ajustes__ayuda ajustes__linea">
          {t("ajustes.donar.ayuda")}
        </p>
      )}
      {errorDonar && (
        <p className="ajustes__error" role="alert">
          {t("ajustes.donar.error")}
        </p>
      )}
      {estadoResena === "alternativa" && (
        <p className="ajustes__ayuda" role="status">
          {t("ajustes.resena.alternativa")}
        </p>
      )}
      {estadoResena === "error" && (
        <p className="ajustes__error" role="alert">
          {t("ajustes.resena.error")}
        </p>
      )}
      {error ? (
        <p className="ajustes__error" role="alert">
          {error}
        </p>
      ) : (
        <p className="ajustes__guardado" aria-live="polite">
          {guardando ? t("ajustes.guardando") : t("ajustes.guardadoAlMomento")}
        </p>
      )}
      <p className="ajustes__atajos cifras" aria-hidden="true">
        {tr("ajustes.atajos", {
          abrir: <kbd className="ajustes__tecla">{t("teclas.ctrl")}+,</kbd>,
          cerrar: <kbd className="ajustes__tecla">Esc</kbd>,
        })}
      </p>
      <p className="ajustes__aviso">{avisoMarca()}</p>
    </footer>
  );
}
