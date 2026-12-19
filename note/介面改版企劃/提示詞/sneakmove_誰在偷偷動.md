# 誰在偷偷動（sneakmove）— 五個新主題

分類：視覺　·　現況畫面：[sneakmove.png](../現況/sneakmove.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白底上散佈 20 多個 emoji 人臉，有一個會慢慢漂移。 |
| 為什麼生硬 | 人頭懸浮在白紙上，為什麼會動沒有故事；字型 emoji 各裝置不一樣。 |
| 真實生活的行為 | 一二三木頭人、保全盯監視器、看雕像是不是真人。 |
| 換皮時不能犧牲 | 物件種類多但會動的外觀不能特別；移動是緩慢平移；背景不能有會動的裝飾；每個點擊範圍夠大。 |

## 主題 1　博物館石像之夜

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/sneakmove/sneakmove_1_%E5%8D%9A%E7%89%A9%E9%A4%A8%E7%9F%B3%E5%83%8F%E4%B9%8B%E5%A4%9C.png)

- **怎麼玩**：夜巡保全拿手電筒看石像，有人偷偷挪步；點到牠，石像嚇得定格。
- **元件**：大理石半身像（多款）、棋盤地板、立柱
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：月光照進明亮展廳，二十多尊大小相近、造型不同的白色半身石像散立在棋盤地板上。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A moonlit museum hall with about twenty similarly sized white marble busts of different characters scattered on a pale checkered floor.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大理石半身像（多款）、棋盤地板、立柱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — assorted marble busts, pale checkered floor, classical columns — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大理石半身像（多款）、棋盤地板、立柱。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: assorted marble busts, pale checkered floor, classical columns. No text.
```

## 主題 2　花園裡的小矮人

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/sneakmove/sneakmove_2_%E8%8A%B1%E5%9C%92%E8%A3%A1%E7%9A%84%E5%B0%8F%E7%9F%AE%E4%BA%BA.png)

- **怎麼玩**：主人一轉身，花園矮人就偷走位；盯住草地，點出正在溜的那幾個。
- **元件**：陶瓷小矮人（多色帽）、草地、花叢、白木柵
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視修剪整齊的花園草地，二十個戴不同顏色尖帽的陶瓷小矮人散站在花叢間。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A trimmed garden lawn with twenty ceramic gnomes in differently coloured pointed hats scattered among flowers.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——陶瓷小矮人（多色帽）、草地、花叢、白木柵——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ceramic garden gnome, garden lawn, flower clumps, white picket fence — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：陶瓷小矮人（多色帽）、草地、花叢、白木柵。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ceramic garden gnome, garden lawn, flower clumps, white picket fence. No text.
```

## 主題 3　水族館海星走路

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/sneakmove/sneakmove_3_%E6%B0%B4%E6%97%8F%E9%A4%A8%E6%B5%B7%E6%98%9F%E8%B5%B0%E8%B7%AF.png)

- **怎麼玩**：海星看起來不動，其實有幾隻在慢慢爬；點到牠，牠縮成一團。
- **元件**：海星（多色）、海膽、貝殼、沙底與水光
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視觸摸池的淺沙底，二十多隻不同顏色的海星、海膽、貝殼散布在清水下。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a shallow sandy touch pool with more than twenty starfish, sea urchins and shells of different colours under clear water.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——海星（多色）、海膽、貝殼、沙底與水光——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — assorted starfish, sea urchin, shells, sandy bottom with water caustics — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：海星（多色）、海膽、貝殼、沙底與水光。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: assorted starfish, sea urchin, shells, sandy bottom with water caustics. No text.
```

## 主題 4　樹上的貓頭鷹

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/sneakmove/sneakmove_4_%E6%A8%B9%E4%B8%8A%E7%9A%84%E8%B2%93%E9%A0%AD%E9%B7%B9.png)

- **怎麼玩**：枝頭一群貓頭鷹裝睡，有一隻正偷偷往旁邊挪；點牠，牠瞪大眼睛。
- **元件**：貓頭鷹（多花色）、橫枝、樹葉、黃昏天空
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：黃昏大樹的層層橫枝上停著二十隻不同花色的圓胖貓頭鷹，背景是柔和橘紫天空。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A large tree at dusk with rows of horizontal branches holding twenty plump owls of different patterns, soft orange-purple sky behind.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——貓頭鷹（多花色）、橫枝、樹葉、黃昏天空——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — plump owls of various patterns, horizontal branches, leaves, dusk sky — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：貓頭鷹（多花色）、橫枝、樹葉、黃昏天空。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: plump owls of various patterns, horizontal branches, leaves, dusk sky. No text.
```

## 主題 5　玩具箱熄燈後

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/sneakmove/sneakmove_5_%E7%8E%A9%E5%85%B7%E7%AE%B1%E7%86%84%E7%87%88%E5%BE%8C.png)

- **怎麼玩**：關燈後玩具偷偷挪位子，你一看就停；抓到就放回玩具箱。
- **元件**：玩具（多款）、地毯、打開的玩具箱
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視兒童房地毯，散落二十多件積木、娃娃、小車、陀螺等玩具；角落有打開的玩具箱。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a kids' room rug with over twenty scattered toys — blocks, dolls, cars, tops; an open toy chest in the corner.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——玩具（多款）、地毯、打開的玩具箱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — assorted small toys, play rug, open toy chest — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：玩具（多款）、地毯、打開的玩具箱。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: assorted small toys, play rug, open toy chest. No text.
```
