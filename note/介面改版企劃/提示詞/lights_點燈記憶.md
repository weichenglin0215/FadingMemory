# 點燈記憶（lights）— 五個新主題

分類：記憶　·　現況畫面：[lights.png](../現況/lights.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 方格燈板，幾格變亮。 |
| 為什麼生硬 | 方塊亮暗像開關面板，燈沒有溫度。 |
| 真實生活的行為 | 記住哪幾戶亮燈、點蠟燭、夜裡哪朵花在發光。 |
| 換皮時不能犧牲 | 同時短亮再熄；格子大小可從少到多；亮與暗的差別要明顯但不刺眼；熄燈後完全一樣。 |

## 主題 1　公寓夜歸人

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/lights/lights_1_%E5%85%AC%E5%AF%93%E5%A4%9C%E6%AD%B8%E4%BA%BA.png)

- **怎麼玩**：記住哪幾扇窗亮過，再一扇扇敲開，裡面的人探頭打招呼。
- **元件**：亮窗、暗窗（同款）、磚牆、窗台盆栽
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：暮色磚造公寓正面，四乘四的窗戶，幾扇透出暖光與人影，窗台有小盆栽。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dusk brick apartment facade with a 4 by 4 set of windows, a few glowing warm with silhouettes, small plants on sills.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——亮窗、暗窗（同款）、磚牆、窗台盆栽——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — lit window, dark window same shape, brick facade, sill plants — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：亮窗、暗窗（同款）、磚牆、窗台盆栽。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: lit window, dark window same shape, brick facade, sill plants. No text.
```

## 主題 2　生日蛋糕吹蠟燭

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/lights/lights_2_%E7%94%9F%E6%97%A5%E8%9B%8B%E7%B3%95%E5%90%B9%E8%A0%9F%E7%87%AD.png)

- **怎麼玩**：蠟燭亮了一下就熄，把剛亮過的重新點燃，許願成功。
- **元件**：小蠟燭、火焰、方形蛋糕、火柴
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視方形大蛋糕，四乘四小蠟燭，幾支有火焰，奶油花邊；火柴在旁。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A large square cake from a high angle with 4 by 4 little candles, some lit, cream border, a match beside.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小蠟燭、火焰、方形蛋糕、火柴——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — little candle, candle flame, square cake, match — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小蠟燭、火焰、方形蛋糕、火柴。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: little candle, candle flame, square cake, match. No text.
```

## 主題 3　夜光水母群

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/lights/lights_3_%E5%A4%9C%E5%85%89%E6%B0%B4%E6%AF%8D%E7%BE%A4.png)

- **怎麼玩**：水母輪流發光，記住亮過的，輕碰牠們再亮一次。
- **元件**：水母、發光水母、氣泡、深海
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：柔藍深海，四乘四半透明水母整齊漂浮，幾隻亮粉紫光，觸手搖曳。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A soft blue deep sea with a 4 by 4 group of translucent jellyfish, several glowing pink-violet, tentacles swaying.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——水母、發光水母、氣泡、深海——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — translucent jellyfish, glowing jellyfish, bubbles, soft blue deep sea — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：水母、發光水母、氣泡、深海。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: translucent jellyfish, glowing jellyfish, bubbles, soft blue deep sea. No text.
```

## 主題 4　燈籠祭許願牆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/lights/lights_4_%E7%87%88%E7%B1%A0%E7%A5%AD%E8%A8%B1%E9%A1%98%E7%89%86.png)

- **怎麼玩**：老街燈籠同時亮了幾盞，再把它們點起來；全對就放煙火。
- **元件**：圓燈籠、亮燈籠、繩索、老街木樓
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：老街暮色，四排繩索掛滿紅燈籠，幾盞透出暖光，木樓與石階在後。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An old street at dusk with four strings of round lanterns, some glowing warm, wooden houses and stone steps behind.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓燈籠、亮燈籠、繩索、老街木樓——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round lantern, glowing lantern, hanging string, old wooden houses — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓燈籠、亮燈籠、繩索、老街木樓。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round lantern, glowing lantern, hanging string, old wooden houses. No text.
```

## 主題 5　仙人掌開花夜

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/lights/lights_5_%E4%BB%99%E4%BA%BA%E6%8E%8C%E9%96%8B%E8%8A%B1%E5%A4%9C.png)

- **怎麼玩**：沙漠仙人掌一年只開一夜，記住哪幾盆開過花，再澆水叫醒。
- **元件**：圓仙人掌盆栽、發亮大花、木層架、小澆水壺
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫室木架上四乘四盆圓仙人掌，幾盆頂端開著發亮大花；旁邊小澆水壺。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A greenhouse shelf rack with 4 by 4 potted round cacti, several topped with big luminous flowers; a small watering can.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓仙人掌盆栽、發亮大花、木層架、小澆水壺——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — potted round cactus, luminous flower, wooden shelf, small watering can — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓仙人掌盆栽、發亮大花、木層架、小澆水壺。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: potted round cactus, luminous flower, wooden shelf, small watering can. No text.
```
