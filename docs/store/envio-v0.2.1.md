# Envío de la actualización 0.2.1 a la Microsoft Store

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Pasos para Ángel en Partner Center: los agentes dejan el paquete y los textos
listos, pero el envío lo hace él. La 0.2.0 ya está publicada (ID
`9P3WWV65DTR6`). La 0.2.1 **no cambia la app**: solo declara en el manifiesto
los 14 idiomas que ya trae y añade 12 fichas nuevas, para que la Store deje de
anunciar «English, Español». Los nombres de los menús de Partner Center
cambian a menudo; si alguno no coincide, se busca el equivalente.

## Antes de empezar

1. **Reseña de EE. UU. (19-11-2026, «I dont under stand spanish»):** si aún
   no está respondida, responderla ya (la 0.2.0 ya está en la Store). El
   texto está en la memoria del proyecto `monetizacion-pro`. No va en este
   envío.
2. **Paquete:** `src-tauri\target\msix\SchematicLab_0.2.1.0_x64.msix` (sin
   firmar: lo firma la Store). Para regenerarlo:

   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\empaquetar-msix.ps1
   ```

## Envío (Partner Center → Apps y juegos → Schematic Lab → *Iniciar actualización*)

### 1. Paquetes

- Subir `SchematicLab_0.2.1.0_x64.msix` y quitar el 0.2.0.0 de la lista.
- Partner Center lista ahora 14 idiomas admitidos.

### 2. Idiomas de la ficha

- *Descripción de Store* → *Administrar idiomas adicionales*: dar de alta los
  12 nuevos: francés, alemán, italiano, portugués (Brasil), neerlandés,
  polaco, ruso, ucraniano, turco, chino simplificado, japonés y coreano.
- En cada idioma nuevo, pegar desde su archivo (`docs/store/ficha.<código>.md`,
  tabla en [fichas-idiomas.md](fichas-idiomas.md)): descripción corta,
  descripción, características destacadas (una por casilla), términos de
  búsqueda (uno por casilla), copyright y novedades. El nombre es siempre
  «Schematic Lab».
- **Capturas:** copiarlas de inglés (el formulario deja copiarlas de otro
  idioma).

### 3. Novedades en los 14 idiomas

En cada ficha (también es-ES y en-US), el campo *Novedades de esta versión*
lleva la línea «Novedades de la 0.2.1» de su archivo. Texto base (inglés):

```
The Microsoft Store page now lists all 14 languages the app is available in, and file types show English names in File Explorer. No other changes.
```

Mantener la novedad de la 0.2.0 delante, si cabe en el límite de 1500
caracteres (en es-ES y en-US cabe sobrado).

### 4. Opciones de envío → Notas para certificación (en inglés)

Añadir al final de las notas que ya hay:

```
Version 0.2.1 only declares in the package manifest the 14 UI languages already bundled since 0.2.0 and shows file type names in English. No functional changes; the app still sends no data and needs no internet connection.
```

### 5. Enviar a la Store

Si la rechazan, el informe dice qué norma falla; recordar la 10.1.3 (nada de
nombres de productos ajenos en los términos de búsqueda: las fichas nuevas no
llevan «Minecraft» ni «Litematica» ahí).

## Después

- Cuando salga publicada, comprobar que la ficha muestra los 14 idiomas en
  «Idiomas admitidos» y que cada idioma carga su descripción.
- Release de GitHub: **no** hay v0.2.1 (el instalador `.exe` no cambia).
- Hacia mediados de diciembre de 2026: capturas de Uso (cohortes) para decidir
  el Pro (memoria del proyecto `monetizacion-pro`).
