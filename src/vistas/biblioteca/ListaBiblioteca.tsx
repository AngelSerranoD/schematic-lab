// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.
// La colección de la biblioteca como tabla ordenable.

import { AnimatePresence } from "motion/react";
import { FilaLista } from "../../componentes/FilaLista";
import { IconoSentido } from "../../componentes/Iconos";
import { useBiblioteca, type CampoOrden, type Orden } from "../../estado/biblioteca";
import type { PropsColeccion } from "./RejillaBiblioteca";
import { useT } from "../../i18n";

export function ListaBiblioteca({
  refContenedor,
  visibles,
  renombrandoId,
  compartidoId,
  infoEntrada,
  acciones,
  idAyuda,
}: PropsColeccion) {
  const orden = useBiblioteca((s) => s.orden);
  const alternarOrden = useBiblioteca((s) => s.alternarOrden);
  const { t } = useT();
  return (
    <table
      ref={refContenedor}
      className="lista"
      aria-label={t("biblioteca.coleccion", { n: visibles.length })}
      aria-describedby={idAyuda}
    >
      <thead>
        <tr>
          <th scope="col" className="lista__miniatura">
            <span className="solo-lectores">{t("lista.miniatura")}</span>
          </th>
          <CabeceraOrdenable
            campo="nombre"
            etiqueta={t("biblioteca.orden.nombre")}
            orden={orden}
            alPulsar={alternarOrden}
          />
          <th scope="col" className="lista__num">
            {t("lista.medidas")}
          </th>
          <CabeceraOrdenable
            campo="tamano"
            etiqueta={t("lista.bloques")}
            orden={orden}
            alPulsar={alternarOrden}
            numerica
          />
          <th scope="col">{t("lista.formato")}</th>
          <CabeceraOrdenable
            campo="fecha"
            etiqueta={t("lista.importado")}
            orden={orden}
            alPulsar={alternarOrden}
          />
          <th scope="col" className="lista__acciones">
            <span className="solo-lectores">{t("comun.eliminar")}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <AnimatePresence>
          {visibles.map((e, i) => (
            <FilaLista
              key={e.id}
              entrada={e}
              renombrando={e.id === renombrandoId}
              compartido={e.id === compartidoId}
              info={infoEntrada(e.id, i)}
              acciones={acciones}
            />
          ))}
        </AnimatePresence>
      </tbody>
    </table>
  );
}

interface PropsCabecera {
  campo: CampoOrden;
  etiqueta: string;
  orden: Orden;
  alPulsar: (campo: CampoOrden) => void;
  numerica?: boolean;
}

/** Cabecera de columna que ordena; el clic en la activa invierte el sentido. */
function CabeceraOrdenable({ campo, etiqueta, orden, alPulsar, numerica }: PropsCabecera) {
  const activa = orden.campo === campo;
  const ascendente = orden.direccion === "asc";
  return (
    <th
      scope="col"
      className={numerica ? "lista__num" : undefined}
      aria-sort={activa ? (ascendente ? "ascending" : "descending") : "none"}
    >
      <button type="button" className="lista__ordenar" onClick={() => alPulsar(campo)}>
        {etiqueta}
        <span className="casilla__sentido">
          {activa && <IconoSentido ascendente={ascendente} />}
        </span>
      </button>
    </th>
  );
}
