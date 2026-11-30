// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { useEffect, useId, useRef, useState } from "react";
import { useAjustes } from "../estado/ajustes";
import { datosIdioma, IDIOMAS, resolver, useT, type PreferenciaIdioma } from "../i18n";
import "./SelectorIdioma.css";

/** «Sistema (Español)» + los 14 idiomas por su nombre nativo. */
export function opcionesIdioma(
  t: ReturnType<typeof useT>["t"],
): { valor: PreferenciaIdioma; texto: string; lang?: string }[] {
  return [
    {
      valor: "sistema",
      texto: t("idioma.sistema", { idioma: datosIdioma(resolver("sistema")).nombre }),
    },
    ...IDIOMAS.map((i) => ({ valor: i.codigo, texto: i.nombre, lang: i.intl })),
  ];
}

/** Código corto para el botón: «ES», «PT-BR», «ZH». */
const codigoCorto = (codigo: string) =>
  codigo === "zh-CN" ? "ZH" : codigo === "sr-Latn" ? "SR" : codigo.toUpperCase();

/**
 * Botón con el código del idioma en la barra de título: abre una lista
 * propia (sin librería). Flechas para moverse, Enter para elegir, Esc o un
 * clic fuera para cerrar. Queda fuera de la zona de arrastre de la ventana.
 */
export function SelectorIdioma() {
  const { t, idioma } = useT();
  const preferencia = useAjustes((s) => s.guardados.idioma);
  const [abierto, setAbierto] = useState(false);
  const [activa, setActiva] = useState(0);
  const raiz = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const idLista = useId();

  const opciones = opcionesIdioma(t);
  const elegida = Math.max(
    0,
    opciones.findIndex((o) => o.valor === preferencia),
  );

  const abrir = () => {
    setActiva(elegida);
    setAbierto(true);
  };
  const cerrar = (devolverFoco = true) => {
    setAbierto(false);
    if (devolverFoco) boton.current?.focus();
  };
  const elegir = (valor: PreferenciaIdioma) => {
    cerrar();
    if (valor !== preferencia) void useAjustes.getState().cambiar({ idioma: valor });
  };

  // Foco en la lista al abrir; clic fuera la cierra.
  useEffect(() => {
    if (!abierto) return;
    lista.current?.focus();
    const alPulsar = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) cerrar(false);
    };
    window.addEventListener("pointerdown", alPulsar);
    return () => window.removeEventListener("pointerdown", alPulsar);
  }, [abierto]);

  // La opción activa siempre a la vista.
  useEffect(() => {
    if (!abierto) return;
    lista.current?.querySelector(`[data-indice="${activa}"]`)?.scrollIntoView({ block: "nearest" });
  }, [abierto, activa]);

  const alTeclear = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        setActiva((i) => (i + 1) % opciones.length);
        break;
      case "ArrowUp":
        setActiva((i) => (i - 1 + opciones.length) % opciones.length);
        break;
      case "Home":
        setActiva(0);
        break;
      case "End":
        setActiva(opciones.length - 1);
        break;
      case "Enter":
      case " ":
        elegir(opciones[activa].valor);
        break;
      case "Escape":
        cerrar();
        break;
      case "Tab":
        cerrar(false);
        return;
      default:
        return;
    }
    // Esc tampoco debe llegar a la app (volvería a la biblioteca).
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="selector-idioma" ref={raiz}>
      <button
        ref={boton}
        type="button"
        className="selector-idioma__boton cifras"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={abierto ? idLista : undefined}
        aria-label={t("idioma.cambiar")}
        title={t("idioma.cambiar")}
        onClick={() => (abierto ? cerrar() : abrir())}
        onKeyDown={(e) => {
          if (!abierto && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            abrir();
          }
        }}
      >
        {codigoCorto(idioma)}
      </button>
      {abierto && (
        <ul
          ref={lista}
          id={idLista}
          className="selector-idioma__lista"
          role="listbox"
          tabIndex={-1}
          aria-label={t("idioma.titulo")}
          aria-activedescendant={`${idLista}-${activa}`}
          onKeyDown={alTeclear}
        >
          {opciones.map((o, i) => (
            <li
              key={o.valor}
              id={`${idLista}-${i}`}
              data-indice={i}
              role="option"
              lang={o.lang}
              aria-selected={o.valor === preferencia}
              className="selector-idioma__opcion"
              data-activa={i === activa || undefined}
              onPointerEnter={() => setActiva(i)}
              onClick={() => elegir(o.valor)}
            >
              <span className="selector-idioma__marca" aria-hidden="true">
                {o.valor === preferencia ? "●" : ""}
              </span>
              {o.texto}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
