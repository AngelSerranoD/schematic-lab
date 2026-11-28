// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.
// Pendientes de la edición, siempre a la vista, con Descartar y Aplicar.

import { AnimatePresence, m } from "motion/react";
import {
  bloquesAfectados,
  numPendientes,
  useEdicion,
  type CambioPendiente,
  type ReemplazoPendiente,
} from "../../estado/edicion";
import { muelle } from "../../estilos/movimiento";
import { CifraAnimada } from "../CifraAnimada";
import { formatoNumero } from "../../logica/formato";
import { useT } from "../../i18n";
import { Bloque, useNombre } from "./BloqueEdicion";
import "./Parecidos.css";
import "./Pendientes.css";

export function SeccionPendientes() {
  const cambios = useEdicion((s) => s.cambios);
  const reemplazos = useEdicion((s) => s.reemplazos);
  const n = useEdicion(numPendientes);
  const ocupado = useEdicion((s) => s.ocupado);
  const error = useEdicion((s) => s.error);
  const { total, exacto } = bloquesAfectados(cambios, reemplazos);
  const { t, trn } = useT();

  return (
    <section className="pendientes-edicion" aria-labelledby="titulo-pendientes-edicion">
      <header className="pendientes-edicion__cabecera">
        <h2 id="titulo-pendientes-edicion" className="rotulo pendientes-edicion__titulo">
          {t("pendientes.titulo")}
        </h2>
        <CifraAnimada valor={n} className="pendientes-edicion__cuenta" />
      </header>

      {n === 0 ? (
        <p className="edicion__ayuda">{t("pendientes.nada")}</p>
      ) : (
        <ul className="pendientes-edicion__lista" aria-label={t("pendientes.lista")}>
          <AnimatePresence initial={false}>
            {reemplazos.map((r) => (
              <FilaReemplazo key={`r:${r.estadoOrigen}`} reemplazo={r} />
            ))}
            {cambios.map((c) => (
              <FilaCambio key={`c:${c.clave}`} cambio={c} />
            ))}
          </AnimatePresence>
        </ul>
      )}

      {error && (
        <p className="edicion__error" role="alert">
          {error}
        </p>
      )}

      <div className="pendientes-edicion__acciones">
        <span className="pendientes-edicion__total">
          {n > 0 && (
            <>
              {exacto ? "" : "≥ "}
              {trn("elemento.bloques", total, {
                n: <span className="cifras">{formatoNumero(total)}</span>,
              })}
            </>
          )}
        </span>
        <button
          type="button"
          className="boton-plano"
          disabled={n === 0 || ocupado !== null}
          onClick={() => useEdicion.getState().pedirDescartar("todo", () => {})}
        >
          {t("pendientes.descartarTodo")}
        </button>
        <button
          type="button"
          className="boton-plano boton-plano--primario"
          disabled={n === 0 || ocupado !== null}
          aria-busy={ocupado === "aplicar"}
          onClick={() => useEdicion.getState().pedirAplicar()}
        >
          {ocupado === "aplicar" ? t("pendientes.aplicando") : t("pendientes.aplicar")}
        </button>
      </div>
    </section>
  );
}

/** Fila de la lista de pendientes: origen → destino, dónde, y quitar. */
function FilaPendiente({
  origen,
  destino,
  donde,
  onQuitar,
}: {
  origen: string;
  destino: string;
  donde: string;
  onQuitar: () => void;
}) {
  const nombreOrigen = useNombre(origen);
  const nombreDestino = useNombre(destino);
  const { t } = useT();
  return (
    <m.li
      className="pendiente-edicion"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={muelle("pulsacion")}
    >
      <span className="pendiente-edicion__bloques">
        <Bloque estado={origen} />
        <span className="pendiente-edicion__flecha" aria-hidden="true">
          →
        </span>
        <span className="edicion__solo-lectores">{t("pendientes.por")}</span>
        <Bloque estado={destino} />
      </span>
      <span className="pendiente-edicion__donde cifras">{donde}</span>
      <button
        type="button"
        className="pendiente-edicion__quitar"
        aria-label={t("pendientes.quitar.etiqueta", {
          origen: nombreOrigen,
          destino: nombreDestino,
          donde,
        })}
        title={t("pendientes.quitar")}
        onClick={onQuitar}
      >
        <svg viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
          <path d="M1 1L9 9M9 1L1 9" />
        </svg>
      </button>
    </m.li>
  );
}

function FilaCambio({ cambio }: { cambio: CambioPendiente }) {
  const quitar = useEdicion((s) => s.quitarCambio);
  return (
    <FilaPendiente
      origen={cambio.estadoAnterior}
      destino={cambio.nuevoEstado}
      donde={`${cambio.x}, ${cambio.y}, ${cambio.z}`}
      onQuitar={() => quitar(cambio.clave)}
    />
  );
}

function FilaReemplazo({ reemplazo }: { reemplazo: ReemplazoPendiente }) {
  const quitar = useEdicion((s) => s.quitarReemplazo);
  const { t, tn } = useT();
  const donde =
    reemplazo.cantidad === null
      ? t("pendientes.todos")
      : tn("elemento.bloques", reemplazo.cantidad);
  return (
    <FilaPendiente
      origen={reemplazo.estadoOrigen}
      destino={reemplazo.estadoDestino}
      donde={donde}
      onQuitar={() => quitar(reemplazo.estadoOrigen)}
    />
  );
}
