# 左右顛倒（mirror）— 五個新主題

分類：手感　·　現況畫面：[mirror.png](../現況/mirror.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 彎曲通道、小球、起點終點，手指左右相反。 |
| 為什麼生硬 | 「左右相反」沒有理由，玩家只覺得操作壞掉。 |
| 真實生活的行為 | 看著鏡子綁蝴蝶結、倒車入庫、划船時船往反方向走。 |
| 換皮時不能犧牲 | 控制反向的原因要一眼看懂；通道寬度與牆要清楚；碰牆就失敗；球小通道窄；終點清楚。 |

## 主題 1　鏡中的指尖

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mirror/mirror_1_%E9%8F%A1%E4%B8%AD%E7%9A%84%E6%8C%87%E5%B0%96.png)

- **怎麼玩**：看著鏡子動手，鏡裡的小瓢蟲反著走，帶牠回到花朵。
- **元件**：梳妝鏡、瓢蟲、彎曲小徑、終點花朵
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：梳妝台大鏡子裡有一條花圃小徑，瓢蟲在徑上爬向大花；鏡外下方露出你的手指。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A vanity mirror reflecting a winding garden path with a ladybird heading to a big flower; your finger visible below outside the mirror.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——梳妝鏡、瓢蟲、彎曲小徑、終點花朵——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — vanity mirror, ladybird, winding garden path, goal flower — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：梳妝鏡、瓢蟲、彎曲小徑、終點花朵。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: vanity mirror, ladybird, winding garden path, goal flower. No text.
```

## 主題 2　倒車入庫

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mirror/mirror_2_%E5%80%92%E8%BB%8A%E5%85%A5%E5%BA%AB.png)

- **怎麼玩**：方向盤往右，車尾往左；把小車倒進停車格不碰花圃。
- **元件**：黃色小車、彎曲車道、花圃、方向盤
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；筆跡（依速度變粗細的筆觸、刻痕、光軌）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視彎彎的車道，兩側是花圃，一輛黃色小車倒著開往停車格；下方有方向盤。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a winding driveway between flower beds, a yellow car reversing toward a parking spot; a steering wheel at the bottom.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——黃色小車、彎曲車道、花圃、方向盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — yellow little car, winding driveway, flower beds, steering wheel — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：黃色小車、彎曲車道、花圃、方向盤。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: yellow little car, winding driveway, flower beds, steering wheel. No text.
```

## 主題 3　皮影戲班

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mirror/mirror_3_%E7%9A%AE%E5%BD%B1%E6%88%B2%E7%8F%AD.png)

- **怎麼玩**：手在幕後往右，幕前的影子往左；帶小騎士穿過竹林。
- **元件**：皮影騎士、竹林剪影、暖光布幕、操縱桿
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：皮影戲布幕透著暖光，剪影竹林圍出彎曲通道，彩色皮影小騎士在路上；幕下有操縱桿。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A shadow-puppet screen glowing warm, silhouetted bamboo forming a winding passage, a coloured shadow-puppet rider in it; control rods below.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——皮影騎士、竹林剪影、暖光布幕、操縱桿——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — shadow-puppet rider, bamboo silhouettes, warm backlit screen, control rods — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：皮影騎士、竹林剪影、暖光布幕、操縱桿。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: shadow-puppet rider, bamboo silhouettes, warm backlit screen, control rods. No text.
```

## 主題 4　划著小船倒著走

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mirror/mirror_4_%E5%88%92%E8%91%97%E5%B0%8F%E8%88%B9%E5%80%92%E8%91%97%E8%B5%B0.png)

- **怎麼玩**：划槳往右船就往左，讓小鴨船穿過睡蓮水道。
- **元件**：小划船與小雞、睡蓮葉、水波漣漪、木碼頭
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視池塘，睡蓮葉圍出彎曲水道，小木船上坐著小雞，船槳撥出漣漪；終點是碼頭。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a pond, lily pads forming a curvy channel, a small rowing boat with a chick, oar ripples; a wooden jetty as the goal.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小划船與小雞、睡蓮葉、水波漣漪、木碼頭——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — rowing boat with chick, lily pads, ripples, wooden jetty — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小划船與小雞、睡蓮葉、水波漣漪、木碼頭。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: rowing boat with chick, lily pads, ripples, wooden jetty. No text.
```

## 主題 5　提線木偶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mirror/mirror_5_%E6%8F%90%E7%B7%9A%E6%9C%A8%E5%81%B6.png)

- **怎麼玩**：線是交叉的，手往右木偶往左；讓木偶走過彎彎的舞台小路。
- **元件**：提線木偶、交叉操縱架、彎曲紅毯、終點聚光圈
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木偶劇場，紅布幕下一條彎曲紅毯，提線木偶小丑站在上面，上方交叉的木架拉著線。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A marionette theatre with a winding red carpet, a string-puppet clown on it, crossed wooden control bar above with strings.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——提線木偶、交叉操縱架、彎曲紅毯、終點聚光圈——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — string puppet, crossed control bar, winding red carpet, goal spotlight — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：提線木偶、交叉操縱架、彎曲紅毯、終點聚光圈。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: string puppet, crossed control bar, winding red carpet, goal spotlight. No text.
```
