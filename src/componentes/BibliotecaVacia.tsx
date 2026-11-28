// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { useBiblioteca } from "../estado/biblioteca";
import { useT } from "../i18n";
import icono from "../assets/icono-64.png";
import "./BibliotecaVacia.css";

/**
 * Biblioteca sin schematics: toda la vista es la zona de soltar. Mientras
 * se arrastran archivos sobre la ventana, el filete pasa de discontinuo a
 * continuo y el texto dice qué va a pasar al soltar.
 */
export function BibliotecaVacia({ soltando }: { soltando: boolean }) {
  const elegirEImportar = useBiblioteca((s) => s.elegirEImportar);
  const { t } = useT();

  return (
    <div className="vacia" data-soltando={soltando || undefined}>
      <img className="vacia__icono" src={icono} alt="" width={64} height={64} />
      <h2 className="vacia__titulo rotulo" aria-live="polite">
        {soltando ? t("soltar.soltarParaImportar") : t("vacia.titulo")}
      </h2>
      <p className="vacia__texto">
        {t("vacia.texto")}
      </p>
      <button
        type="button"
        className="boton-plano vacia__boton"
        aria-keyshortcuts="Control+O"
        onClick={() => void elegirEImportar()}
      >
        {t("vacia.elegir")}
        <kbd>{t("teclas.ctrl")} O</kbd>
      </button>
    </div>
  );
}
