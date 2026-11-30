# Ficha de la Microsoft Store (chino simplificado, zh-CN)

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Textos para Partner Center, traducidos de [ficha.en.md](ficha.en.md) (que manda
si cambia). Mismos límites que la ficha inglesa (en chino los límites cuentan
caracteres, así que sobra margen). Los nombres de la interfaz («设置», «组»,
«盒») son los del catálogo `src/i18n/catalogos/zh-CN.ts`. Cómo darla de alta:
[fichas-idiomas.md](fichas-idiomas.md).

## Nombre del producto

Schematic Lab

## Descripción corta

适用于 Windows 的 Minecraft 投影文件（schematic）3D 查看器与编辑器。可导入 .litematic、.schem、.schematic 和 .nbt 文件，在本地库中管理，以 3D 方式查看，并计算建造所需的材料。可离线使用。

## Descripción

Schematic Lab 是一款桌面应用，适合把 Minecraft 建筑保存为投影文件（schematic）的玩家。你可以打开它们、以 3D 方式查看，并了解建造所需的材料。

支持导入四种格式：.litematic、.schem、.schematic 和 .nbt。格式按文件内容而非扩展名识别，因此实际上是旧版 schematic 的 .nbt 文件也能正常打开。每个 schematic 都会连同缩略图复制到本地库中；你的原始文件保持不变。

在 3D 查看器中，你可以旋转模型、检查单个方块，并逐层剖切以查看内部。如果已安装 Minecraft Java 版，将使用游戏 JAR 文件中的纹理；否则每个方块以其平均颜色显示。

材料清单有三种计算模式：精确数量、按组（stack）和按潜影盒（shulker box）。你可以把清单限定在某个区域或某些层，勾选已经收集的材料，并导出为 CSV。

在编辑模式下，你可以修改单个方块，或把某一类型的所有方块替换为相近的方块，甚至替换为整个方块家族。每次修改都会以 .litematic 格式覆盖保存到库中的副本，并保留 20 个版本的历史：可以撤销、重做、恢复旧版本并导出。

界面提供 37 种语言，包括阿拉伯语和希伯来语（从右到左）。默认跟随 Windows 语言。方块名称以所选语言显示，并从你自己的 Minecraft 安装中读取；如果没有，则显示英文。

隐私：应用不发送任何数据，没有账户和遥测，可离线使用。它只读取你提供的文件、.minecraft 文件夹（用于查找已安装的版本和你所用语言的方块名称）以及 Minecraft 的 JAR 文件（用于纹理）。库保存在 Windows 为应用保留的数据文件夹中，卸载时会被删除。删除的 schematic 会进入 Windows 回收站。

系统要求：Windows 10（2004 或更高版本）或 Windows 11，64 位（x64）。使用纹理需要安装 Minecraft Java 版；没有的话，应用以纯色方块工作。

非官方 Minecraft 产品。未获 Mojang 或 Microsoft 批准，也与其无关联。与 Litematica 或其作者无关联。

## Características destacadas

1. 导入 .litematic、.schem、.schematic 和 .nbt，按文件内容识别。
2. 带缩略图的本地库；删除时文件移入回收站。
3. 3D 查看器：旋转、检查方块、逐层剖切。
4. 三种材料模式：精确、按组、按潜影盒。
5. 勾选已收集的材料，并将清单导出为 CSV。
6. 编辑模式：修改单个方块，或替换某个方块及其整个家族。
7. 每个 schematic 保留 20 个版本的历史，可恢复和导出。
8. 已安装 Minecraft 时使用真实纹理；否则每个方块使用平均颜色。
9. 提供 37 种语言，方块名称以所选语言显示。
10. 离线、无账户、无遥测。

## Términos de búsqueda

1. schematic
2. schem
3. 3d 查看器
4. 材料清单
5. shulker
6. 投影文件

Seis términos; sin nombres de productos ajenos (norma 10.1.3).

## Aviso de marca

非官方 Minecraft 产品。未获 Mojang 或 Microsoft 批准，也与其无关联。与 Litematica 或其作者无关联。

## Otros datos

- Copyright: © 2026 Ángel Serrano Domínguez。保留所有权利。
- Novedades de la 0.2.0: Schematic Lab 现已提供 14 种语言：西班牙语、英语、法语、德语、意大利语、巴西葡萄牙语、荷兰语、波兰语、俄语、乌克兰语、土耳其语、简体中文、日语和韩语。默认使用 Windows 语言，可在标题栏或设置中更改。方块名称也以所选语言显示，从你的 Minecraft 安装中读取。此外，设置中新增了一个在 Microsoft Store 中为应用评分的按钮。
- Novedades de la 0.2.1: Microsoft Store 页面现在会列出应用支持的全部 14 种语言，文件类型在文件资源管理器中以英文名称显示。没有其他更改。
- Novedades de la 0.3.0: Schematic Lab 现已支持 37 种语言，包括采用从右到左布局的阿拉伯语和希伯来语。它会自动跟随 Windows 语言，方块名称也会以你的语言显示。
