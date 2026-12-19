# 誰被換掉了（dicechange）— 五個新主題

分類：記憶　·　現況畫面：[dicechange.png](../現況/dicechange.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 方格盤面上的圖案，消失後再出現。 |
| 為什麼生硬 | 格子像表格，換掉的過程沒有「趁你不注意」的戲。 |
| 真實生活的行為 | 媽媽偷換便當菜、博物館竊賊掉包、貓咪移動桌上物品。 |
| 換皮時不能犧牲 | 每格位置固定；先全部消失 3 秒再一格格出現；替換後圖案會越來越像；格數多時物件仍清楚。 |

## 主題 1　博物館掉包案

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dicechange/dicechange_1_%E5%8D%9A%E7%89%A9%E9%A4%A8%E6%8E%89%E5%8C%85%E6%A1%88.png)

- **怎麼玩**：停電 3 秒，有展品被掉包；點出假貨，警鈴響竊賊跌倒。
- **元件**：展示格、小文物（程式上色）、頂燈、竊賊
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮展示櫃三乘四格，每格一件小文物在襯布上，頂燈剛亮；角落竊賊影子帽。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright display cabinet of 3 by 4 niches, each with a small artefact on cloth, lights just back on; a thief hat peeking at the corner.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——展示格、小文物、頂燈、竊賊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — display niche, small artefact, cabinet light, sneaky thief — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：展示格、小文物、頂燈、竊賊。其中「小文物」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: display niche, small artefact, cabinet light, sneaky thief. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: small artefact. No text.
```

## 主題 2　便當菜被偷吃

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dicechange/dicechange_2_%E4%BE%BF%E7%95%B6%E8%8F%9C%E8%A2%AB%E5%81%B7%E5%90%83.png)

- **怎麼玩**：便當蓋子一蓋一開，有幾格菜不一樣了；點出來抓到偷吃的弟弟。
- **元件**：便當格、格中食物（程式上色）、便當蓋、偷吃的手
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視分格大便當，三乘四格裝著不同小菜與水果，蓋子在旁，弟弟的手偷偷伸來。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a large partitioned lunch box with 3 by 4 compartments of different bites and fruit, the lid aside, a sneaky hand reaching in.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——便當格、格中食物、便當蓋、偷吃的手——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — lunch box compartment, food in compartment, lunch box lid, sneaky hand — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：便當格、格中食物、便當蓋、偷吃的手。其中「格中食物」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: lunch box compartment, food in compartment, lunch box lid, sneaky hand. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: food in compartment. No text.
```

## 主題 3　貓咪動了我的書架

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dicechange/dicechange_3_%E8%B2%93%E5%92%AA%E5%8B%95%E4%BA%86%E6%88%91%E7%9A%84%E6%9B%B8%E6%9E%B6.png)

- **怎麼玩**：貓咪尾巴一掃，架上幾樣小物被換了；點出來牠裝無辜。
- **元件**：書架格、小物（程式上色）、貓咪、小盆栽
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫馨木書架三乘四格，盆栽、相機、書、球等小物，一隻貓坐在頂上。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cosy wooden bookshelf with 3 by 4 cubbies of plants, books, balls and toys, a cat sitting on top.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——書架格、小物、貓咪、小盆栽——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — bookshelf cubby, small knick-knack, cat on top, little potted plant — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：書架格、小物、貓咪、小盆栽。其中「小物」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: bookshelf cubby, small knick-knack, cat on top, little potted plant. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: small knick-knack. No text.
```

## 主題 4　花園矮精靈

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dicechange/dicechange_4_%E8%8A%B1%E5%9C%92%E7%9F%AE%E7%B2%BE%E9%9D%88.png)

- **怎麼玩**：精靈趁你眨眼把花換了品種，找出被換掉的花圃。
- **元件**：小花圃、大花（程式上色）、矮精靈、石子路
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視方格花園，三乘四小花圃各種一朵不同大花，矮精靈帽子躲在樹叢；灑水器。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a garden in 3 by 4 little beds, each growing one different big flower, a gnome hat hiding in a bush.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小花圃、大花、矮精靈、石子路——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — little garden bed, big flower, hiding gnome, pebble path — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小花圃、大花、矮精靈、石子路。其中「大花」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: little garden bed, big flower, hiding gnome, pebble path. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: big flower. No text.
```

## 主題 5　糖果機重新補貨

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dicechange/dicechange_5_%E7%B3%96%E6%9E%9C%E6%A9%9F%E9%87%8D%E6%96%B0%E8%A3%9C%E8%B2%A8.png)

- **怎麼玩**：販賣機關燈補貨，有幾格換了口味；按下那格就掉出獎品。
- **元件**：圓窗格、窗內點心（程式上色）、投幣孔、取物口
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：彩色扭糖販賣機正面，三乘四圓窗各裝一種點心，旁邊投幣孔，底部取物口。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Front of a colourful snack vending machine with 3 by 4 round windows each holding one treat, coin slot on the side and pick-up hatch below.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓窗格、窗內點心、投幣孔、取物口——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round window cell, treat in window, coin slot, pick-up hatch — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓窗格、窗內點心、投幣孔、取物口。其中「窗內點心」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round window cell, treat in window, coin slot, pick-up hatch. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: treat in window. No text.
```
