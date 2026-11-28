// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { useEffect, useRef, type KeyboardEvent } from "react";
import { m } from "motion/react";
import {
  bloquesAfectados,
  numPendientes,
  useEdicion,
  type Confirmacion,
  type MotivoDescarte,
} from "../../estado/edicion";
import { muelle } from "../../estilos/movimiento";
import { t, tn, useT, type Clave } from "../../i18n";
import "./Edicion.css";
import "./Confirmacion.css";

const PREGUNTA_DESCARTE: Record<MotivoDescarte, Clave> = {
  salirModo: "confirmacion.pregunta.salirModo",
  salirSchematic: "confirmacion.pregunta.salirSchematic",
  cerrarVentana: "confirmacion.pregunta.cerrarVentana",
  restaurar: "confirmacion.pregunta.restaurar",
  todo: "confirmacion.pregunta.todo",
};

/** «Se aplicarán 3 cambios que afectan a al menos 12 bloques. …» */
function textoAplicar(n: number, total: number, exacto: boolean): string {
  return t("confirmacion.aplicar.texto", {
    cambios: tn("confirmacion.aplicar.cambios", n),
    bloques: tn(exacto ? "confirmacion.bloques" : "confirmacion.bloquesAlMenos", total),
  });
}

/**
 * Pregunta de la edición en un <dialog> modal nativo (atrapa el foco y
 * devuelve el foco al cerrarse): aplicar los pendientes, o descartarlos
 * antes de salir de Modificar, del schematic o de restaurar una versión.
 * Al descartar, el foco inicial está en el botón que no pierde nada.
 */
export function ConfirmacionEdicion() {
  const confirmacion = useEdicion((s) => s.confirmacion);
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogo.current;
    if (!d) return;
    if (confirmacion && !d.open) {
      d.showModal();
      // autoFocus de React no sirve aquí: el botón se monta con el diálogo aún cerrado.
      d.querySelector<HTMLElement>("[data-foco-inicial]")?.focus();
    } else if (!confirmacion && d.open) d.close();
  }, [confirmacion]);

  const cancelar = () => useEdicion.getState().cancelarConfirmacion();

  // Esc cierra la pregunta y nada más: preventDefault para que ni el visor ni
  // App (volver a la biblioteca) lo usen también.
  const alPulsar = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    cancelar();
  };

  return (
    <dialog
      ref={dialogo}
      className="confirmacion-edicion"
      aria-labelledby="titulo-confirmacion-edicion"
      aria-describedby="texto-confirmacion-edicion"
      onCancel={(e) => {
        e.preventDefault();
        cancelar();
      }}
      onKeyDown={alPulsar}
    >
      {confirmacion && <Contenido confirmacion={confirmacion} onCancelar={cancelar} />}
    </dialog>
  );
}

function Contenido({
  confirmacion,
  onCancelar,
}: {
  confirmacion: Confirmacion;
  onCancelar: () => void;
}) {
  const cambios = useEdicion((s) => s.cambios);
  const reemplazos = useEdicion((s) => s.reemplazos);
  const n = useEdicion(numPendientes);
  const confirmar = useEdicion((s) => s.confirmar);
  const { total, exacto } = bloquesAfectados(cambios, reemplazos);
  const aplicar = confirmacion.tipo === "aplicar";
  useT();

  const titulo = aplicar ? t("confirmacion.aplicar.titulo") : t("confirmacion.descartar.titulo");
  const texto = aplicar
    ? textoAplicar(n, total, exacto)
    : `${tn("confirmacion.hayPendientes", n)} ${t(PREGUNTA_DESCARTE[confirmacion.motivo])}`;

  return (
    <m.div
      className="confirmacion-edicion__caja"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={muelle("pulsacion")}
    >
      <h2 id="titulo-confirmacion-edicion" className="confirmacion-edicion__titulo rotulo">
        {titulo}
      </h2>
      <p id="texto-confirmacion-edicion" className="confirmacion-edicion__texto">
        {texto}
      </p>
      <div className="confirmacion-edicion__botones">
        {/* Al descartar, el foco empieza en «Seguir editando»: Intro no tira
            nada por descuido. Aplicar se puede deshacer: ahí empieza en Aplicar. */}
        <button
          type="button"
          className="boton-plano"
          data-foco-inicial={!aplicar || undefined}
          onClick={onCancelar}
        >
          {aplicar ? t("comun.cancelar") : t("confirmacion.seguir")}
        </button>
        <button
          type="button"
          className={
            aplicar ? "boton-plano boton-plano--primario" : "boton-plano boton-plano--aviso"
          }
          data-foco-inicial={aplicar || undefined}
          onClick={confirmar}
        >
          {aplicar ? t("comun.aplicar") : t("comun.descartar")}
        </button>
      </div>
    </m.div>
  );
}
