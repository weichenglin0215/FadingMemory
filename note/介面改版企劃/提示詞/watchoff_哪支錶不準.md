# 哪支錶不準（watchoff）— 五個新主題

分類：視覺　·　現況畫面：[watchoff.png](../現況/watchoff.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 三個小錶面排一列，下方三個「選 A／B／C」按鈕。 |
| 為什麼生硬 | 錶太小、畫面大半是空的，看錶的人沒有角色；按鈕與錶分開。 |
| 真實生活的行為 | 鐘錶師把三支錶放在耳邊與眼前對拍，節拍器、心跳、啄木鳥都是同一件事。 |
| 換皮時不能犧牲 | 三個物件每秒一跳、同時看得見；角度與起點不同；快慢差很小，不能有多餘動畫；直接點物件。 |

## 主題 1　鐘錶師的工作檯

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/watchoff/watchoff_1_%E9%90%98%E9%8C%B6%E5%B8%AB%E7%9A%84%E5%B7%A5%E4%BD%9C%E6%AA%AF.png)

- **怎麼玩**：三只懷錶打開擺在絨布上滴答走；點走不準的那只，螺絲刀打開後蓋修好。
- **元件**：懷錶（3 只）、秒針、放大目鏡、小齒輪
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：鐘錶師木桌，墨綠絨布上三只打開的大懷錶，錶盤朝不同角度；旁邊有放大目鏡、螺絲刀與小齒輪。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A watchmaker bench with three large open pocket watches on green felt, dials rotated at different angles; loupe, screwdrivers and tiny gears beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——懷錶（3 只）、秒針、放大目鏡、小齒輪——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — open pocket watch, red second hand, watchmaker loupe, tiny gears — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：懷錶（3 只）、秒針、放大目鏡、小齒輪。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: open pocket watch, red second hand, watchmaker loupe, tiny gears. No text.
```

## 主題 2　三隻啄木鳥

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/watchoff/watchoff_2_%E4%B8%89%E9%9A%BB%E5%95%84%E6%9C%A8%E9%B3%A5.png)

- **怎麼玩**：三隻啄木鳥每秒啄一下，有一隻節奏偏了；點牠，牠搔搔頭重來。
- **元件**：啄木鳥（3 隻同款）、樹幹、木屑
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：森林裡三棵並排的樹幹，各有一隻紅冠啄木鳥側面啄著樹洞，木屑飛散。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Three tree trunks side by side in a forest, each with a red-crested woodpecker in profile pecking a hole, wood chips flying.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——啄木鳥（3 隻同款）、樹幹、木屑——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical red-crested woodpecker, tree trunk, wood chips — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：啄木鳥（3 隻同款）、樹幹、木屑。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical red-crested woodpecker, tree trunk, wood chips. No text.
```

## 主題 3　招財貓不倒翁

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/watchoff/watchoff_3_%E6%8B%9B%E8%B2%A1%E8%B2%93%E4%B8%8D%E5%80%92%E7%BF%81.png)

- **怎麼玩**：三隻不倒翁貓點頭收拍子，點那隻搶拍的，牠吐舌頭。
- **元件**：不倒翁招財貓（3 隻）、紙門、紙鶴吊飾
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：和室榻榻米上三隻圓滾滾的不倒翁招財貓一字排開，舉手搖擺；背後有紙門與紙鶴吊飾。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Three round roly-poly lucky cats in a row on tatami, one raised paw swinging; paper door and hanging paper cranes behind.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——不倒翁招財貓（3 隻）、紙門、紙鶴吊飾——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — roly-poly lucky cat, paper sliding door, hanging paper cranes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：不倒翁招財貓（3 隻）、紙門、紙鶴吊飾。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: roly-poly lucky cat, paper sliding door, hanging paper cranes. No text.
```

## 主題 4　廚房滴水水龍頭

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/watchoff/watchoff_4_%E5%BB%9A%E6%88%BF%E6%BB%B4%E6%B0%B4%E6%B0%B4%E9%BE%8D%E9%A0%AD.png)

- **怎麼玩**：三個水龍頭每秒滴一滴，有一個滴得不準；點它，轉緊龍頭。
- **元件**：老銅水龍頭（3 個）、水滴、接水杯、藍白磁磚
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：藍白磁磚牆上三個老銅水龍頭並排，各自落下一滴水，下方三只杯子接水泛起漣漪。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Three old brass taps side by side on blue-white tiles, each releasing a single drop into a cup below with ripples.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——老銅水龍頭（3 個）、水滴、接水杯、藍白磁磚——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — old brass tap, water drop, cup with ripples, blue-white tiles — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：老銅水龍頭（3 個）、水滴、接水杯、藍白磁磚。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: old brass tap, water drop, cup with ripples, blue-white tiles. No text.
```

## 主題 5　划船隊鼓手

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/watchoff/watchoff_5_%E5%88%92%E8%88%B9%E9%9A%8A%E9%BC%93%E6%89%8B.png)

- **怎麼玩**：三艘小船各有一位鼓手打拍子，節拍跑掉的那艘會偏航；點他，遞上新鼓槌。
- **元件**：鼓手（3 位）、小木船、大鼓、水紋
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：版畫風河面三艘小木船由上而下，各坐一位敲鼓的小人，水紋整齊；遠方有橋。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A print-style river with three small wooden boats stacked vertically, each with a drummer figure mid-beat, tidy ripples, a bridge far away.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——鼓手（3 位）、小木船、大鼓、水紋——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — drummer figure, small wooden boat, big drum, stylised ripples — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：鼓手（3 位）、小木船、大鼓、水紋。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: drummer figure, small wooden boat, big drum, stylised ripples. No text.
```
