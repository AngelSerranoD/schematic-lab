// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { memo, type Ref } from "react";
import { useBiblioteca, type CampoOrden, type Orden } from "../estado/biblioteca";
import { useAjustes } from "../estado/ajustes";
import { t, useT, type Clave } from "../i18n";
import { IconoAjustes, IconoBuscar, IconoLista, IconoRejilla, IconoSentido } from "./Iconos";
import "./BarraBiblioteca.css";

const CAMPOS: { campo: CampoOrden; etiqueta: Clave; ordenarPor: Clave }[] = [
  { campo: "fecha", etiqueta: "biblioteca.orden.fecha", ordenarPor: "biblioteca.orden.porFecha" },
  { campo: "nombre", etiqueta: "biblioteca.orden.nombre", ordenarPor: "biblioteca.orden.porNombre" },
  { campo: "tamano", etiqueta: "biblioteca.orden.tamano", ordenarPor: "biblioteca.orden.porTamano" },
];

/** «Ordenado por fecha, recientes primero»: lo que se lee y lo que se ve. */
function describirOrden({ campo, direccion }: Orden): string {
  const asc = direccion === "asc";
  switch (campo) {
    case "nombre":
      return t(asc ? "biblioteca.orden.nombreAsc" : "biblioteca.orden.nombreDesc");
    case "tamano":
      return t(asc ? "biblioteca.orden.tamanoAsc" : "biblioteca.orden.tamanoDesc");
    default:
      return t(asc ? "biblioteca.orden.fechaAsc" : "biblioteca.orden.fechaDesc");
  }
}

interface Props {
  /** El campo de búsqueda, para enfocarlo con «/». */
  refBuscar: Ref<HTMLInputElement>;
  /** Esc en la búsqueda: limpia y devuelve el foco a la rejilla. */
  alSalirDeBusqueda: () => void;
}

/**
 * Barra de la biblioteca como el cajetín de un plano: casillas de la misma
 * altura separadas por filetes verticales. Buscar, ordenar, vista, importar.
 */
export const BarraBiblioteca = memo(function BarraBiblioteca({
  refBuscar,
  alSalirDeBusqueda,
}: Props) {
  const busqueda = useBiblioteca((s) => s.busqueda);
  const orden = useBiblioteca((s) => s.orden);
  const modoVista = useBiblioteca((s) => s.modoVista);
  const establecerBusqueda = useBiblioteca((s) => s.establecerBusqueda);
  const alternarOrden = useBiblioteca((s) => s.alternarOrden);
  const establecerModoVista = useBiblioteca((s) => s.establecerModoVista);
  const elegirEImportar = useBiblioteca((s) => s.elegirEImportar);
  const abrirAjustes = useAjustes((s) => s.abrir);
  const { t } = useT();

  return (
    // Sin role="toolbar": ese patrón pide mover el foco con las flechas, que
    // dentro del campo de búsqueda tienen que mover el cursor.
    <div className="barra-biblioteca">
      <label className="barra-biblioteca__buscar">
        <IconoBuscar />
        <span className="solo-lectores">{t("biblioteca.buscar")}</span>
        <input
          ref={refBuscar}
          type="search"
          value={busqueda}
          placeholder={t("biblioteca.buscar.placeholder")}
          spellCheck={false}
          autoComplete="off"
          aria-keyshortcuts="/"
          onChange={(e) => establecerBusqueda(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              // Esc limpia y sale; preventDefault para que el Esc global no actúe.
              e.preventDefault();
              e.stopPropagation();
              establecerBusqueda("");
              alSalirDeBusqueda();
            }
          }}
        />
        {!busqueda && (
          <kbd className="barra-biblioteca__atajo" aria-hidden="true">
            /
          </kbd>
        )}
      </label>

      <div className="barra-biblioteca__grupo" role="group" aria-label={t("biblioteca.ordenar")}>
        <span className="barra-biblioteca__etiqueta" aria-hidden="true">
          {t("biblioteca.ordenar")}
        </span>
        {CAMPOS.map(({ campo, etiqueta, ordenarPor }) => {
          const activo = orden.campo === campo;
          return (
            <button
              key={campo}
              type="button"
              className="casilla"
              aria-pressed={activo}
              aria-label={
                activo
                  ? t("biblioteca.orden.activo", { campo: t(etiqueta), orden: describirOrden(orden) })
                  : t(ordenarPor)
              }
              title={activo ? t("biblioteca.orden.titulo", { orden: describirOrden(orden) }) : undefined}
              onClick={() => alternarOrden(campo)}
            >
              {t(etiqueta)}
              <span className="casilla__sentido">
                {activo && <IconoSentido ascendente={orden.direccion === "asc"} />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="barra-biblioteca__grupo" role="group" aria-label={t("biblioteca.vista")}>
        <button
          type="button"
          className="casilla casilla--icono"
          aria-pressed={modoVista === "rejilla"}
          aria-label={t("biblioteca.vista.rejilla.etiqueta")}
          title={t("biblioteca.vista.rejilla")}
          onClick={() => establecerModoVista("rejilla")}
        >
          <IconoRejilla />
        </button>
        <button
          type="button"
          className="casilla casilla--icono"
          aria-pressed={modoVista === "lista"}
          aria-label={t("biblioteca.vista.lista.etiqueta")}
          title={t("biblioteca.vista.lista")}
          onClick={() => establecerModoVista("lista")}
        >
          <IconoLista />
        </button>
      </div>

      <button
        type="button"
        className="casilla casilla--icono"
        aria-label={t("ajustes.titulo")}
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+,"
        title={t("biblioteca.ajustes.titulo")}
        onClick={() => void abrirAjustes()}
      >
        <IconoAjustes />
      </button>

      <button
        type="button"
        className="casilla casilla--importar"
        aria-keyshortcuts="Control+O"
        onClick={() => void elegirEImportar()}
      >
        {t("biblioteca.importar")}
        <kbd>{t("teclas.ctrl")} O</kbd>
      </button>
    </div>
  );
});
