# Envío de la actualización 0.2.0 a la Microsoft Store

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Pasos para Ángel en Partner Center: los agentes dejan el paquete y los textos
listos, pero el envío lo hace él. La app ya está publicada (ID `9P3WWV65DTR6`)
con fichas es-ES y en-US, así que esto es un **envío de actualización**: solo
cambian el paquete, las novedades, la descripción y una característica. Los
nombres de los menús de Partner Center cambian a menudo; si alguno no
coincide, se busca el equivalente.

## Antes de empezar

1. **Política de privacidad en línea.** El portfolio tiene el cambio en el
   commit `c81d3fe` (lectura de los archivos de idioma y el idioma entre las
   preferencias). Hay que hacer push y comprobar que
   <https://www.aserrano.dev/privacidad/schematic-lab> pone «Última
   actualización: 28 de noviembre de 2026».
2. **Paquete:** `src-tauri\target\msix\SchematicLab_0.2.0.0_x64.msix`
   (4,6 MiB, sin firmar: lo firma la Store). Comprobado por dentro: identidad
   `ngelSerranoDomnguez.SchematicLab`, Publisher
   `CN=D55F1367-3A8A-40AF-8B0C-2A907C0785BE`, versión `0.2.0.0`, recursos
   `es-ES` y `en-US`, `SchematicLab.exe` 0.2.0. Para regenerarlo:

   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\empaquetar-msix.ps1
   ```

## Envío (Partner Center → Apps y juegos → Schematic Lab → *Iniciar actualización*)

*Iniciar actualización* copia el envío publicado; solo se tocan estas
secciones. Las demás (precios y disponibilidad, propiedades, clasificación por
edades) se quedan como están: la 0.2.0 no añade chat, compras ni datos
personales, así que no hace falta repetir el cuestionario IARC.

### 1. Paquetes

- Subir `SchematicLab_0.2.0.0_x64.msix`. Partner Center lo valida al momento.
- Quitar el paquete anterior (0.1.0.0) de la lista para que quede solo el
  nuevo.
- Si avisa de que el paquete declara un idioma sin ficha: las dos fichas
  (es-ES y en-US) ya existen, así que no debería salir.

### 2. Descripción de Store → Español (es-ES)

**Novedades de esta versión** (límite 1500):

```
Schematic Lab ya está disponible en 14 idiomas: español, inglés, francés, alemán, italiano, portugués de Brasil, neerlandés, polaco, ruso, ucraniano, turco, chino simplificado, japonés y coreano. Por defecto usa el idioma de Windows y se puede cambiar desde la barra de título o desde Ajustes. Los nombres de los bloques también salen en el idioma elegido, leídos de tu instalación de Minecraft. Además, en Ajustes hay un botón para valorar la app en la Microsoft Store.
```

**Descripción:** sustituirla entera por la de [ficha.es.md](ficha.es.md)
(sección «Descripción»). Lo nuevo es el párrafo de los 14 idiomas, antes de
«Privacidad», y la mención de los nombres de los bloques en la lectura de la
carpeta .minecraft.

**Características destacadas:** insertar como novena y dejar «Sin conexión,
sin cuentas y sin telemetría» como décima:

```
Disponible en 14 idiomas, con los nombres de los bloques en el idioma elegido.
```

Sin cambios: nombre, descripción corta, términos de búsqueda, capturas,
copyright y aviso de marca.

### 3. Descripción de Store → English (en-US)

**What's new in this version** (limit 1,500):

```
Schematic Lab is now available in 14 languages: Spanish, English, French, German, Italian, Brazilian Portuguese, Dutch, Polish, Russian, Ukrainian, Turkish, Simplified Chinese, Japanese and Korean. By default it uses the Windows language, and you can change it from the title bar or from Settings. Block names are also shown in the chosen language, read from your Minecraft installation. Settings also has a button to rate the app on the Microsoft Store.
```

**Description:** sustituirla entera por la de [ficha.en.md](ficha.en.md)
(sección «Description»).

**Features:** insertar como novena y dejar «Offline, no accounts, no
telemetry.» como décima:

```
Available in 14 languages, with block names in the chosen language.
```

### 4. Opciones de envío → Notas para certificación

Añadir al final de las notas que ya hay (en inglés, como en el primer envío):

```
Version 0.2.0 adds 14 interface languages, bundled in the app (no online translation). By default it follows the Windows display language; it can be changed from the language button in the title bar or in Settings. Translated block names are read locally from the user's own Minecraft Java installation (the launcher's assets folder); nothing from Mojang is shipped in the package, and if a language file is missing the names fall back to English. Settings also has a "Rate on Microsoft Store" button that opens the ms-windows-store review page for this app. The app still sends no data and needs no internet connection.
```

La justificación de `runFullTrust` no cambia.

### 5. Enviar a la Store

La certificación suele tardar de unos días a una semana. Si la rechazan, el
informe dice qué norma falla; recordar la 10.1.3 del primer envío (nada de
nombres de productos ajenos en los términos de búsqueda).

## Después

- Cuando salga publicada, comprobar en la ficha de la Store que aparecen las
  novedades y que la app instalada desde la Store se actualiza a la 0.2.0
  (Ajustes muestra el selector de idioma).
- Release de GitHub `v0.2.0` (aparte de la Store): texto de
  [../release-v0.2.0.md](../release-v0.2.0.md) con
  `SchematicLab_0.2.0_x64-setup.exe` y `SHA256SUMS.txt` de
  `src-tauri\target\release\bundle\publicar\v0.2.0\`.
