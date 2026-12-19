# 大家來找碴（spot）— 五個新主題

分類：視覺　·　現況畫面：[spot.png](../現況/spot.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 黑底、4×4 共 16 個圓角純色方塊。 |
| 為什麼生硬 | 純色方格像色盲測驗，找到之後也沒有「挑出來」的動作。 |
| 真實生活的行為 | 挑蛋、挑瓷磚、挑馬卡龍——把顏色不對的那一個用手拿出來。 |
| 換皮時不能犧牲 | 16 個物件大小、造型、光線必須完全一樣，只差顏色；每個物件要有大面積平整色；背景中性；程式染色。 |

## 主題 1　馬卡龍禮盒

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spot/spot_1_%E9%A6%AC%E5%8D%A1%E9%BE%8D%E7%A6%AE%E7%9B%92.png)

- **怎麼玩**：禮盒裡 16 顆馬卡龍，有一顆烤色不對；點它，夾子把它夾出來，甜點師點頭。
- **元件**：馬卡龍（16 顆同款）（程式上色）、4×4 禮盒、緞帶、甜點夾
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視打開的法式禮盒，4×4 格子裡整齊放著 16 顆一模一樣的鵝黃馬卡龍，其中第二排右邊一顆顏色稍微偏綠；盒外有緞帶與金屬甜點夾。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of an open French gift box with a 4x4 grid holding 16 identical pale-yellow macarons; one in the second row right is slightly greener. A ribbon and a metal pastry tong lie outside the box.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——馬卡龍（16 顆同款）、4×4 禮盒、緞帶、甜點夾——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical macaron, 4x4 gift box, satin ribbon, pastry tongs — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：馬卡龍（16 顆同款）、4×4 禮盒、緞帶、甜點夾。其中「馬卡龍（16 顆同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical macaron, 4x4 gift box, satin ribbon, pastry tongs. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical macaron. No text.
```

## 主題 2　蛋農撿蛋

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spot/spot_2_%E8%9B%8B%E8%BE%B2%E6%92%BF%E8%9B%8B.png)

- **怎麼玩**：清晨雞舍的蛋盤，有一顆殼色不同；點一下，把它輕輕拿到小草窩裡。
- **元件**：雞蛋（16 顆同款）（程式上色）、紙漿蛋盤、草窩、母雞、羽毛
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：鄉村木桌上的 4×4 紙漿蛋盤，16 顆一樣大的淺褐雞蛋，一顆稍微偏粉；旁邊有小草窩、羽毛和一隻好奇的母雞。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A 4x4 paper-pulp egg tray on a farmhouse table with 16 equal light-brown eggs, one slightly pinker. A little straw nest, feathers and a curious hen beside it.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——雞蛋（16 顆同款）、紙漿蛋盤、草窩、母雞、羽毛——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical egg, paper-pulp egg tray, straw nest, hen, feather — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：雞蛋（16 顆同款）、紙漿蛋盤、草窩、母雞、羽毛。其中「雞蛋（16 顆同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical egg, paper-pulp egg tray, straw nest, hen, feather. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical egg. No text.
```

## 主題 3　花磚老屋修復

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spot/spot_3_%E8%8A%B1%E7%A3%9A%E8%80%81%E5%B1%8B%E4%BF%AE%E5%BE%A9.png)

- **怎麼玩**：老屋玄關 16 塊花磚，有一塊換過、顏色不對；點它，磚刀撬起來，換上正確的一塊。
- **元件**：浮雕花磚（16 塊同款）（程式上色）、老屋牆面、磚刀、小水桶
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：台灣老洋樓玄關牆面的 4×4 花磚牆，每塊都是同一種浮雕花紋的湖綠色瓷磚，一塊顏色略偏藍；牆邊靠著磚刀與水桶。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A 4x4 wall of vintage Taiwanese majolica tiles in an old house entrance, all the same lake-green raised floral pattern, one slightly bluer. A trowel and a bucket lean by the wall.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——浮雕花磚（16 塊同款）、老屋牆面、磚刀、小水桶——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical embossed tile, old plaster wall, trowel, small bucket — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：浮雕花磚（16 塊同款）、老屋牆面、磚刀、小水桶。其中「浮雕花磚（16 塊同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical embossed tile, old plaster wall, trowel, small bucket. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical embossed tile. No text.
```

## 主題 4　元宵燈籠牆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spot/spot_4_%E5%85%83%E5%AE%B5%E7%87%88%E7%B1%A0%E7%89%86.png)

- **怎麼玩**：廟埕掛著 16 盞燈籠，有一盞染布顏色不同；點它，燈籠熄掉換新，整面牆一起亮起來。
- **元件**：圓燈籠（16 盞同款）（程式上色）、竹架、燈籠流蘇、石階
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：傍晚廟埕的竹架上掛著 4×4 共 16 盞一樣大小的圓燈籠，布面都是橘紅色，一盞稍微偏粉；下方是石階與屋簷剪影。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An evening temple square. A bamboo frame holds a 4x4 wall of 16 equal round lanterns in orange-red cloth, one slightly pinker. Stone steps and an eave silhouette below.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓燈籠（16 盞同款）、竹架、燈籠流蘇、石階——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical round lantern, bamboo frame, lantern tassels, stone steps — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓燈籠（16 盞同款）、竹架、燈籠流蘇、石階。其中「圓燈籠（16 盞同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical round lantern, bamboo frame, lantern tassels, stone steps. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical round lantern. No text.
```

## 主題 5　荷塘青蛙跳葉

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spot/spot_5_%E8%8D%B7%E5%A1%98%E9%9D%92%E8%9B%99%E8%B7%B3%E8%91%89.png)

- **怎麼玩**：16 片荷葉有一片葉色不同，那片才有露珠；點它，青蛙跳上去，水面漾開一圈圈。
- **元件**：荷葉（16 片同款）（程式上色）、小青蛙、荷花、水面
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視清澈荷塘，4×4 共 16 片一樣大的圓荷葉，同一種綠，一片偏黃綠；岸邊一隻小青蛙蹲著，兩朵荷花點綴在邊角。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a clear lotus pond with a 4x4 arrangement of 16 equal round lily pads in one green, one slightly yellower. A little frog sits on the bank; two lotus flowers in the corners.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——荷葉（16 片同款）、小青蛙、荷花、水面——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical lily pad, little frog, lotus flower, clear pond water — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：荷葉（16 片同款）、小青蛙、荷花、水面。其中「荷葉（16 片同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical lily pad, little frog, lotus flower, clear pond water. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical lily pad. No text.
```
