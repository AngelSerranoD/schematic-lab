# Ficha de la Microsoft Store (chino tradicional, zh-TW)

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Textos para Partner Center, traducidos de [ficha.en.md](ficha.en.md) (que manda
si cambia). Mismos límites que la ficha inglesa. Los nombres de la interfaz
(«設定», «組», «界伏盒») son los del catálogo
`src/i18n/catalogos/zh-TW.ts`. Cómo darla de alta: [fichas-idiomas.md](fichas-idiomas.md).

## Nombre del producto

Schematic Lab

## Descripción corta

適用於 Windows 的 Minecraft schematic 3D 檢視器與編輯器。可匯入 .litematic、.schem、.schematic 和 .nbt 檔案，存放在本機資料庫中，以 3D 顯示，並計算建造所需的材料。可離線使用。

## Descripción

Schematic Lab 是一款桌面應用程式，適合把 Minecraft 建築以 schematic 形式保存的人。你可以開啟它們、以 3D 檢視，並知道建造需要哪些材料。

支援四種格式：.litematic、.schem、.schematic 和 .nbt。格式依檔案內容判斷，而非副檔名，因此實際上是舊版 schematic 的 .nbt 檔案同樣能開啟。每個 schematic 都會連同縮圖複製到本機資料庫；你的原始檔案絕不會被更動。

3D 檢視器可讓你旋轉模型、逐一檢查方塊，並依圖層切開以查看內部。如果你已安裝 Minecraft Java 版，就會使用遊戲的材質（從遊戲的 jar 讀取）；否則每個方塊以平均色彩繪製。

材料清單以三種模式計算：精確數量、以組計算，以及以界伏盒計算。你可以將範圍限制在某個區域或圖層範圍，勾選已經收集好的項目，並匯出為 CSV。

編輯模式可讓你變更單一方塊，或將某一類型的所有方塊替換成相似的方塊，甚至整個方塊系列。每次變更都會以 .litematic 格式儲存在資料庫副本上，並保留 20 個版本的歷程，方便復原、重做、還原與匯出。

介面提供 37 種語言，包括阿拉伯語和希伯來語（從右到左）。預設會跟隨 Windows 語言。方塊名稱會以所選語言顯示，並從你自己的 Minecraft 安裝中讀取；若沒有，則顯示英文。

隱私：本應用程式不會將任何資料傳送到任何地方，沒有帳號、沒有遙測，且可離線使用。它只會讀取你指定的檔案、.minecraft 資料夾（用來尋找已安裝的版本和你所用語言的方塊名稱），以及 Minecraft 的 jar（用於材質）。資料庫儲存在 Windows 為應用程式保留的資料資料夾中，解除安裝時會一併移除；刪除 schematic 時，檔案會移至 Windows 資源回收筒。

系統需求：Windows 10（2004 版或更新版本）或 Windows 11，64 位元（x64）。材質需要安裝 Minecraft Java 版；沒有的話，應用程式會使用純色方塊。

非 Minecraft 官方產品。未經 Mojang 或 Microsoft 核准，亦與其無關。與 Litematica 或其作者無關。

## Características destacadas

1. 匯入 .litematic、.schem、.schematic 和 .nbt，依檔案內容辨識。
2. 本機資料庫附縮圖；刪除時檔案會移至資源回收筒。
3. 3D 檢視器：旋轉、檢查方塊、依圖層切開。
4. 三種材料模式：精確數量、以組計算、以界伏盒計算。
5. 勾選已收集的材料，並將清單匯出為 CSV。
6. 編輯模式：變更單一方塊，或替換某個方塊及其整個系列。
7. 每個 schematic 保留 20 個版本歷程，可還原與匯出。
8. 已安裝 Minecraft 時使用真實材質；否則每個方塊使用平均色彩。
9. 提供 37 種語言，方塊名稱以所選語言顯示。
10. 離線使用，無需帳號，無遙測。

## Términos de búsqueda

1. schematic
2. schematic viewer
3. 3d viewer
4. 材料清單
5. shulker
6. schem

Sin nombres de productos ajenos (norma 10.1.3); como mucho siete palabras distintas.

## Aviso de marca

非 Minecraft 官方產品。未經 Mojang 或 Microsoft 核准，亦與其無關。與 Litematica 或其作者無關。

## Otros datos

- Copyright: © 2026 Ángel Serrano Domínguez. 保留一切權利。
- Novedades de la 0.3.0: Schematic Lab 現在支援 37 種語言，包括採用從右到左版面配置的阿拉伯語和希伯來語。它會自動跟隨你的 Windows 語言，方塊名稱也會以你的語言顯示。
