// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.
// Historial de versiones del schematic, con Restaurar.

import { useEffect } from "react";
import { MAX_VERSIONES } from "../../api/edicion";
import { useEdicion } from "../../estado/edicion";
import { Cifra } from "../Cifra";
import { fechaCompleta, nombreFormato } from "../../logica/formato";
import { useT } from "../../i18n";
import "./Historial.css";

export function SeccionHistorial() {
  const versiones = useEdicion((s) => s.versiones);
  const cargando = useEdicion((s) => s.cargandoHistorial);
  const error = useEdicion((s) => s.errorHistorial);
  const ocupado = useEdicion((s) => s.ocupado);
  const restaurar = useEdicion((s) => s.restaurar);
  const { t, trn } = useT();

  // Al montar (p. ej. al volver a la pestaña) se pide otra vez: puede haber cambiado.
  useEffect(() => {
    void useEdicion.getState().cargarHistorial();
  }, []);

  if (error)
    return (
      <p className="edicion__error" role="alert">
        {t("historial.error", { error })}
      </p>
    );
  if (!versiones)
    return (
      <p className="edicion__ayuda" role="status">
        {cargando ? t("historial.leyendo") : ""}
      </p>
    );
  if (versiones.length === 0)
    return (
      <p className="edicion__ayuda">
        {t("historial.vacio", { max: MAX_VERSIONES })}
      </p>
    );

  return (
    <ul className="historial" aria-label={t("historial.titulo")} aria-busy={cargando}>
      {versiones.map((v) => (
        <li key={v.version} className="historial__fila">
          <div className="historial__datos">
            <p className="historial__fecha">{fechaCompleta(v.fecha)}</p>
            <p className="historial__detalle">
              {v.motivo === "aplicar" ? (
                trn("historial.antesDeCambiar", v.cambios, { n: <Cifra valor={v.cambios} /> })
              ) : (
                t("historial.antesDeRestaurar")
              )}
            </p>
            <p className="historial__detalle">
              {nombreFormato(v.formato)} ·{" "}
              {trn("elemento.bloques", v.totalBloques, { n: <Cifra valor={v.totalBloques} /> })}
            </p>
          </div>
          <button
            type="button"
            className="boton-plano"
            disabled={ocupado !== null}
            aria-label={t("historial.restaurar.etiqueta", { fecha: fechaCompleta(v.fecha) })}
            onClick={() => void restaurar(v.version)}
          >
            {t("historial.restaurar")}
          </button>
        </li>
      ))}
    </ul>
  );
}
