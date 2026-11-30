# Ficha de la Microsoft Store (sueco, sv-SE)

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Textos para Partner Center, traducidos de [ficha.en.md](ficha.en.md) (que manda
si cambia). Mismos límites que la ficha inglesa. Los nombres de la interfaz
(«Inställningar», «staplar», «shulkerlådor») son los del catálogo
`src/i18n/catalogos/sv.ts`. Cómo darla de alta: [fichas-idiomas.md](fichas-idiomas.md).

## Nombre del producto

Schematic Lab

## Descripción corta

3D-visare och redigerare för Minecraft-schematics i Windows. Den importerar filer i formaten .litematic, .schem, .schematic och .nbt, sparar dem i ett lokalt bibliotek, visar dem i 3D och räknar ut vilka material som behövs för att bygga dem. Fungerar offline.

## Descripción

Schematic Lab är en skrivbordsapp för dig som sparar Minecraft-byggen som schematics. Du öppnar dem, tittar på dem i 3D och tar reda på vilka material du behöver för att bygga dem.

Den importerar fyra format: .litematic, .schem, .schematic och .nbt. Formatet känns igen på filens innehåll, inte på filändelsen, så en .nbt som egentligen är en gammal schematic öppnas precis lika bra. Varje schematic kopieras till ett lokalt bibliotek med en miniatyrbild; din originalfil rörs aldrig.

I 3D-visaren kan du rotera modellen, granska block ett i taget och skära igenom den lager för lager för att se insidan. Om du har Minecraft Java Edition installerat används spelets texturer, som läses från spelets jar-fil; annars ritas varje block i sin genomsnittsfärg.

Materiallistan räknas ut i tre lägen: exakt antal, i staplar och i shulkerlådor. Du kan begränsa den till en region eller ett intervall av lager, bocka av det du redan har samlat ihop och exportera den till CSV.

Med redigeringsläget kan du ändra ett enskilt block, eller ersätta alla block av en typ med ett liknande – eller med hela dess familj. Varje ändring sparas som .litematic ovanpå kopian i biblioteket och sparar en historik på 20 versioner, så att du kan ångra, göra om, återställa och exportera.

Gränssnittet finns på 37 språk, bland annat arabiska och hebreiska (från höger till vänster). Som standard följer det Windows-språket. Blocknamnen visas på det valda språket och läses från din egen Minecraft-installation; saknas de visas de på engelska.

Integritet: appen skickar inga data någonstans, har inga konton och ingen telemetri och fungerar offline. Den läser bara filerna du pekar ut, mappen .minecraft (för att hitta de installerade versionerna och blocknamnen på ditt språk) och Minecraft-jar-filen (för texturerna). Biblioteket sparas i den datamapp som Windows reserverar för appen och som tas bort när du avinstallerar den, och när du tar bort en schematic hamnar den i Windows papperskorg.

Krav: Windows 10 (version 2004 eller senare) eller Windows 11, 64-bitars (x64). För texturer krävs Minecraft Java Edition; utan det arbetar appen med enfärgade block.

Ingen officiell Minecraft-produkt. Inte godkänd av eller associerad med Mojang eller Microsoft. Inte knuten till Litematica eller dess upphovsman.

## Características destacadas

1. Importerar .litematic, .schem, .schematic och .nbt, igenkända på innehållet.
2. Lokalt bibliotek med miniatyrbilder; borttagning flyttar filen till papperskorgen.
3. 3D-visare med rotation, blockinspektion och lagerskärning.
4. Material i tre lägen: exakt, i staplar och i shulkerlådor.
5. Bocka av det du samlat ihop och exportera listan till CSV.
6. Redigeringsläge: ändra enskilda block eller ersätt ett block eller hela dess familj.
7. Historik på 20 versioner per schematic, med återställning och export.
8. Riktiga texturer om Minecraft är installerat; annars en genomsnittsfärg per block.
9. Finns på 37 språk, med blocknamn på det valda språket.
10. Offline, utan konton och utan telemetri.

## Términos de búsqueda

1. schematic
2. schematic viewer
3. 3d viewer
4. materiallista
5. shulker
6. schem

Sin nombres de productos ajenos (norma 10.1.3); como mucho siete palabras distintas.

## Aviso de marca

Ingen officiell Minecraft-produkt. Inte godkänd av eller associerad med Mojang eller Microsoft. Inte knuten till Litematica eller dess upphovsman.

## Otros datos

- Copyright: © 2026 Ángel Serrano Domínguez. Alla rättigheter förbehållna.
- Novedades de la 0.3.0: Schematic Lab talar nu 37 språk, bland annat arabiska och hebreiska med layout från höger till vänster. Appen följer automatiskt ditt Windows-språk, och blocknamnen visas också på ditt språk.
