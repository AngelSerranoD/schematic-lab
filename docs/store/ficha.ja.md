# Ficha de la Microsoft Store (japonés, ja-JP)

<!-- Schematic Lab — © 2026 Ángel Serrano Domínguez. Todos los derechos reservados. -->

Textos para Partner Center, traducidos de [ficha.en.md](ficha.en.md) (que manda
si cambia). Mismos límites que la ficha inglesa (en japonés los límites cuentan
caracteres, así que sobra margen). Los nombres de la interfaz («設定», «スタック»,
«シュルカー») son los del catálogo `src/i18n/catalogos/ja.ts`. Cómo darla de
alta: [fichas-idiomas.md](fichas-idiomas.md).

## Nombre del producto

Schematic Lab

## Descripción corta

Windows 用の Minecraft スキマティック 3D ビューアー兼エディター。.litematic、.schem、.schematic、.nbt ファイルを読み込み、ローカルライブラリで管理し、3D で表示して、建築に必要な材料を計算します。オフラインで動作します。

## Descripción

Schematic Lab は、Minecraft の建築物をスキマティック（schematic）として保存している人のためのデスクトップアプリです。開いて、3D で眺めて、建てるのに必要な材料を調べられます。

読み込めるのは .litematic、.schem、.schematic、.nbt の 4 つの形式です。形式は拡張子ではなくファイルの中身で判別するため、実際には古いスキマティックである .nbt ファイルもそのまま開けます。各スキマティックはサムネイルとともにローカルライブラリにコピーされ、元のファイルは変更されません。

3D ビューアーでは、モデルを回転させたり、ブロックを 1 つずつ調べたり、層ごとに切って内部を見たりできます。Minecraft Java Edition がインストールされていれば、ゲームの JAR ファイルのテクスチャを使用し、なければ各ブロックを平均色で表示します。

材料リストは 3 つのモードで計算されます。正確な個数、スタック単位、シュルカーボックス単位です。範囲や特定の層に絞り込んだり、集め終わったものにチェックを付けたり、CSV にエクスポートしたりできます。

編集モードでは、ブロックを 1 つずつ変更したり、ある種類のすべてのブロックを似たブロック、またはブロックファミリー全体に置き換えたりできます。変更はライブラリ内のコピーに .litematic として上書き保存され、20 バージョンの履歴が残ります。元に戻す、やり直す、古いバージョンの復元とエクスポートが可能です。

インターフェースは 37 言語で利用できます。アラビア語とヘブライ語（右から左）も含まれます。既定では Windows の言語に従います。ブロック名は選択した言語で表示され、お使いの Minecraft のインストールから読み取られます。ない場合は英語になります。

プライバシー：アプリはデータを一切送信せず、アカウントもテレメトリもなく、オフラインで動作します。読み取るのは、あなたが渡したファイル、.minecraft フォルダー（インストール済みバージョンと各言語のブロック名を探すため）、Minecraft の JAR（テクスチャ用）だけです。ライブラリは Windows がアプリ用に確保したデータフォルダーに保存され、アンインストール時に削除されます。削除したスキマティックは Windows のごみ箱に入ります。

動作環境：Windows 10（バージョン 2004 以降）または Windows 11、64 ビット（x64）。テクスチャを使うには Minecraft Java Edition が必要です。なければ単色のブロックで動作します。

Minecraft の公式製品ではありません。Mojang や Microsoft の承認を受けておらず、関係もありません。Litematica やその作者とも関係ありません。

## Características destacadas

1. .litematic、.schem、.schematic、.nbt を読み込み、ファイルの中身で判別。
2. サムネイル付きのローカルライブラリ。削除するとファイルはごみ箱へ。
3. 回転、ブロック検査、層ごとの切断ができる 3D ビューアー。
4. 3 つのモードの材料表示：正確、スタック、シュルカーボックス。
5. 集めたものにチェックを付け、リストを CSV にエクスポート。
6. 編集モード：ブロックを 1 つずつ変更、またはブロックやそのファミリーを置換。
7. スキマティックごとに 20 バージョンの履歴、復元とエクスポート付き。
8. Minecraft があれば本物のテクスチャ、なければブロックごとの平均色。
9. 37 言語対応、ブロック名は選択した言語で表示。
10. オフライン、アカウントなし、テレメトリなし。

## Términos de búsqueda

1. schematic
2. schem
3. 3d ビューアー
4. 材料リスト
5. shulker
6. スキマティック

Seis términos; sin nombres de productos ajenos (norma 10.1.3).

## Aviso de marca

Minecraft の公式製品ではありません。Mojang や Microsoft の承認を受けておらず、関係もありません。Litematica やその作者とも関係ありません。

## Otros datos

- Copyright: © 2026 Ángel Serrano Domínguez. All rights reserved.
- Novedades de la 0.2.0: Schematic Lab が 14 言語に対応しました。スペイン語、英語、フランス語、ドイツ語、イタリア語、ブラジルのポルトガル語、オランダ語、ポーランド語、ロシア語、ウクライナ語、トルコ語、簡体字中国語、日本語、韓国語。既定では Windows の言語を使用し、タイトルバーまたは設定から変更できます。ブロック名も選択した言語で表示され、お使いの Minecraft のインストールから読み取られます。また、設定に Microsoft Store でアプリを評価するボタンを追加しました。
- Novedades de la 0.2.1: Microsoft Store のページに、アプリが対応する 14 言語がすべて表示されるようになり、ファイルの種類はエクスプローラーで英語名で表示されます。その他の変更はありません。
- Novedades de la 0.3.0: Schematic Lab が 37 言語に対応しました。右から左へのレイアウトのアラビア語とヘブライ語も含まれます。Windows の言語に自動で従い、ブロック名もお使いの言語で表示されます。
