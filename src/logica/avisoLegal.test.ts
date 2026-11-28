// Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados.
// Ver LICENSE y NOTICE.

import { describe, expect, it } from "vitest";
import { avisoMarca } from "./avisoLegal";
import { es } from "../i18n/es";
import { en } from "../i18n/catalogos/en";
import ajustes from "../componentes/PanelAjustes.tsx?raw";
import readme from "../../README.md?raw";
import fichaEn from "../../docs/store/ficha.en.md?raw";

describe("aviso de marca", () => {
  it("dice lo acordado", () => {
    expect(avisoMarca()).toBe(
      "No es un producto oficial de Minecraft. No está aprobado por Mojang ni Microsoft ni asociado con ellos. Tampoco está afiliado a Litematica ni a su autor.",
    );
  });

  it("aparece en Ajustes, en el README y en la ficha inglesa de la Store", () => {
    expect(ajustes).toContain("{avisoMarca()}");
    expect(readme).toContain(es["aviso.marca"]);
    expect(fichaEn).toContain(en["aviso.marca"]);
  });
});
