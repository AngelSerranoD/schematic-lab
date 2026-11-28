// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import type { Region } from "../../api/biblioteca";
import type { CampoOrdenMateriales, OrdenMateriales } from "../../logica/materiales";
import { useT, type Clave } from "../../i18n";

const ORDENES: { campo: CampoOrdenMateriales; etiqueta: Clave; ordenarPor: Clave }[] = [
  { campo: "cantidad", etiqueta: "materiales.cantidad", ordenarPor: "materiales.orden.porCantidad" },
  { campo: "nombre", etiqueta: "biblioteca.orden.nombre", ordenarPor: "biblioteca.orden.porNombre" },
];

interface Props {
  busqueda: string;
  setBusqueda: (v: string) => void;
  orden: OrdenMateriales;
  alternarOrden: (campo: CampoOrdenMateriales) => void;
  ocultarReunidos: boolean;
  setOcultarReunidos: (v: boolean) => void;
  regiones: Region[];
  region: string | null;
  setRegion: (v: string | null) => void;
  soloVisibles: boolean;
  setSoloVisibles: (v: boolean) => void;
  /** «Y 5–44», o `null` si aún no hay rango. */
  rotuloCapas: string | null;
}

/** Barra de filtros de materiales: búsqueda, orden, reunidos, región y capas. */
export function BarraFiltros({
  busqueda,
  setBusqueda,
  orden,
  alternarOrden,
  ocultarReunidos,
  setOcultarReunidos,
  regiones,
  region,
  setRegion,
  soloVisibles,
  setSoloVisibles,
  rotuloCapas,
}: Props) {
  const { t } = useT();
  return (
    <div className="materiales__filtros">
      <label className="materiales__buscar">
        <span className="solo-lectores">{t("materiales.buscar")}</span>
        <input
          type="search"
          value={busqueda}
          placeholder={t("materiales.buscar.placeholder")}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setBusqueda(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && busqueda) {
              // Esc limpia la búsqueda; preventDefault para no volver a la biblioteca.
              e.preventDefault();
              setBusqueda("");
            }
          }}
        />
      </label>

      <div className="materiales__fila-filtros">
        <div className="materiales__grupo" role="group" aria-label={t("biblioteca.ordenar")}>
          <span className="materiales__etiqueta rotulo" aria-hidden="true">
            {t("materiales.orden")}
          </span>
          {ORDENES.map(({ campo, etiqueta, ordenarPor }) => {
            const activo = orden.campo === campo;
            const sentido = orden.ascendente
              ? t("materiales.orden.ascendente")
              : t("materiales.orden.descendente");
            return (
              <button
                key={campo}
                type="button"
                className="materiales__casilla"
                aria-pressed={activo}
                aria-label={
                  activo
                    ? t("materiales.orden.activo", { campo: t(etiqueta), sentido })
                    : t(ordenarPor)
                }
                onClick={() => alternarOrden(campo)}
              >
                {t(etiqueta)}
                <span className="materiales__sentido" aria-hidden="true">
                  {activo && (orden.ascendente ? "↑" : "↓")}
                </span>
              </button>
            );
          })}
        </div>
        <label className="materiales__interruptor">
          <input
            type="checkbox"
            className="casilla-verificacion"
            checked={ocultarReunidos}
            onChange={(e) => setOcultarReunidos(e.target.checked)}
          />
          {t("materiales.ocultarReunidos")}
        </label>
      </div>

      <div className="materiales__fila-filtros">
        {regiones.length > 1 && (
          <label className="materiales__region">
            <span className="materiales__etiqueta rotulo">{t("bloque.region")}</span>
            <select
              value={region ?? ""}
              onChange={(e) => setRegion(e.target.value === "" ? null : e.target.value)}
            >
              <option value="">{t("materiales.region.todas")}</option>
              {regiones.map((r) => (
                <option key={r.nombre} value={r.nombre}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="materiales__interruptor">
          <input
            type="checkbox"
            className="casilla-verificacion"
            checked={soloVisibles}
            onChange={(e) => setSoloVisibles(e.target.checked)}
          />
          {t("materiales.soloVisibles")}
          <span className="materiales__capas cifras" aria-live="polite">
            {rotuloCapas ?? (soloVisibles ? "…" : t("materiales.filtro.todas"))}
          </span>
        </label>
      </div>
    </div>
  );
}
