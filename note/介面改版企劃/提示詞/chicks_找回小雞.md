# 找回小雞（chicks）— 五個新主題

分類：記憶　·　現況畫面：[chicks.png](../現況/chicks.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一群黃色小雞，其中幾隻頭上有藍星星，之後亂跑。 |
| 為什麼生硬 | 小雞在空白處滑動，跑動沒有腳步、方向、碰撞反應。 |
| 真實生活的行為 | 顧小孩、盯著洗牌、看好自己的羊。 |
| 換皮時不能犧牲 | 記號消失後外觀必須完全一樣；跑動與彈開的軌跡連續可追；停下後才點；物件間要有空隙。 |

## 主題 1　農場頑皮小雞

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/chicks/chicks_1_%E8%BE%B2%E5%A0%B4%E9%A0%91%E7%9A%AE%E5%B0%8F%E9%9B%9E.png)

- **怎麼玩**：記住戴藍蝴蝶結的小雞，母雞收走蝴蝶結後牠們亂跑撞成一團，停下再點回來。
- **元件**：毛茸茸小雞、藍星記號、母雞、木籬笆
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：農家院子沙地俯視，十幾隻毛茸茸小雞散開，三隻戴著發光藍星，母雞在角落看，籬笆圍繞。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sandy farmyard with a dozen fluffy chicks scattered, three wearing glowing blue stars, a mother hen in the corner, wooden fence around.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——毛茸茸小雞、藍星記號、母雞、木籬笆——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — fluffy chick, glowing blue star marker, mother hen, wooden fence — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：毛茸茸小雞、藍星記號、母雞、木籬笆。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: fluffy chick, glowing blue star marker, mother hen, wooden fence. No text.
```

## 主題 2　誰是臥底企鵝

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/chicks/chicks_2_%E8%AA%B0%E6%98%AF%E8%87%A5%E5%BA%95%E4%BC%81%E9%B5%9D.png)

- **怎麼玩**：三隻企鵝吞了發亮的魚，光熄後大家滑來滑去，停下時抓出牠們。
- **元件**：同款企鵝、藍光肚子記號、冰面、滑痕
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：冰面俯視十一隻同款企鵝，三隻肚子發出藍光，滑行痕跡淡淡。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A top view ice sheet with eleven identical penguins, three with bellies glowing blue, faint slide marks.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——同款企鵝、藍光肚子記號、冰面、滑痕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical penguin, glowing blue belly marker, ice sheet, slide marks — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：同款企鵝、藍光肚子記號、冰面、滑痕。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical penguin, glowing blue belly marker, ice sheet, slide marks. No text.
```

## 主題 3　幼兒園捉迷藏

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/chicks/chicks_3_%E5%B9%BC%E5%85%92%E5%9C%92%E6%8D%89%E8%BF%B7%E8%97%8F.png)

- **怎麼玩**：穿上雨衣前記住誰拿氣球；全部套上同款黃雨衣亂跑，停下後點出來。
- **元件**：黃雨衣小朋友、藍氣球記號、軟墊地板、積木
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：遊戲室軟墊地板，十一位穿同款黃雨衣的小朋友，三位手上有藍氣球；散落積木。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A playroom soft-mat floor with eleven children in identical yellow raincoats, three holding blue balloons; scattered blocks.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——黃雨衣小朋友、藍氣球記號、軟墊地板、積木——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — child in yellow raincoat, blue balloon marker, soft play mat, toy blocks — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：黃雨衣小朋友、藍氣球記號、軟墊地板、積木。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: child in yellow raincoat, blue balloon marker, soft play mat, toy blocks. No text.
```

## 主題 4　珍珠蚌洗牌

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/chicks/chicks_4_%E7%8F%8D%E7%8F%A0%E8%9A%8C%E6%B4%97%E7%89%8C.png)

- **怎麼玩**：記住哪些蚌含著珍珠，闔上後隨洋流漂動碰撞，停下再打開。
- **元件**：蚌殼（同款）、發光珍珠記號、波光海底、海星
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：清透淺海海底俯視，十一顆同款蚌殼，三顆打開露出發光珍珠；波光紋。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A clear shallow seabed from above with eleven identical clams, three open showing glowing pearls; light ripples.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——蚌殼（同款）、發光珍珠記號、波光海底、海星——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical clam, glowing pearl marker, rippled light seabed, starfish — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：蚌殼（同款）、發光珍珠記號、波光海底、海星。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical clam, glowing pearl marker, rippled light seabed, starfish. No text.
```

## 主題 5　忍者煙霧彈

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/chicks/chicks_5_%E5%BF%8D%E8%80%85%E7%85%99%E9%9C%A7%E5%BD%88.png)

- **怎麼玩**：三位忍者先亮出藍頭帶，煙霧散去後大家長一樣又跑位，抓出他們。
- **元件**：小忍者（同款）、藍頭帶記號、煙霧、榻榻米
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：和風道場榻榻米，十一位圓頭圓身的小忍者，三位額頭有藍色頭帶發亮；幾團煙。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dojo tatami floor with eleven round little ninjas, three with glowing blue headbands; puffs of smoke.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小忍者（同款）、藍頭帶記號、煙霧、榻榻米——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical little ninja, blue headband marker, smoke puffs, tatami mats — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小忍者（同款）、藍頭帶記號、煙霧、榻榻米。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical little ninja, blue headband marker, smoke puffs, tatami mats. No text.
```
