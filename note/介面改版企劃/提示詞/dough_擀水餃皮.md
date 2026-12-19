# 擀水餃皮（dough）— 五個新主題

分類：手感　·　現況畫面：[dough.png](../現況/dough.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 不規則麵皮輪廓曲線與虛線目標形狀。 |
| 為什麼生硬 | 麵皮只是一條閉合曲線，沒有厚度、彈性、麵粉、手指壓痕，拉扯像調向量圖。 |
| 真實生活的行為 | 手掌推、指尖捏、擀麵棍壓；麵皮被推時另一邊會鼓起，放手回縮一點。 |
| 換皮時不能犧牲 | 總量守恆感（推這邊那邊鼓）；外輪廓可拉可推；放手回縮；虛線目標形狀一定要清楚。 |

## 主題 1　外婆的水餃桌

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dough/dough_1_%E5%A4%96%E5%A9%86%E7%9A%84%E6%B0%B4%E9%A4%83%E6%A1%8C.png)

- **怎麼玩**：推拉麵皮貼合虛線，邊緣有厚度、按下有指痕；成功就包餡捏花。
- **元件**：不規則麵皮、擀麵棍、餡料碗、包好的水餃
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：灑滿麵粉的木桌俯視，中央不規則麵皮帶厚邊與指壓痕，白色虛線圓，擀麵棍、肉餡碗、包好的水餃。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a floury wooden table, an irregular dumpling wrapper with thick edges and finger dents in the centre, a dashed circle outline, rolling pin, filling bowl and finished dumplings.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——不規則麵皮、擀麵棍、餡料碗、包好的水餃——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — irregular dough wrapper, rolling pin, filling bowl, finished dumplings — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：不規則麵皮、擀麵棍、餡料碗、包好的水餃。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: irregular dough wrapper, rolling pin, filling bowl, finished dumplings. No text.
```

## 主題 2　披薩甩餅師

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dough/dough_2_%E6%8A%AB%E8%96%A9%E7%94%A9%E9%A4%85%E5%B8%AB.png)

- **怎麼玩**：往外撐開麵糰，彈性會縮回；符合木鏟上的形狀就灑料進窯。
- **元件**：披薩麵糰、木鏟、番茄醬、羅勒葉
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：義式廚房大理石檯，鬆軟披薩麵糰有氣泡與鼓邊，圓木鏟上虛線輪廓，番茄醬與羅勒在旁。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An Italian kitchen marble counter, a pillowy pizza dough with bubbles and puffy rim on a wooden peel with dashed outline, tomato sauce and basil beside.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——披薩麵糰、木鏟、番茄醬、羅勒葉——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — pizza dough with puffy rim, wooden pizza peel, tomato sauce, basil leaves — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：披薩麵糰、木鏟、番茄醬、羅勒葉。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: pizza dough with puffy rim, wooden pizza peel, tomato sauce, basil leaves. No text.
```

## 主題 3　史萊姆實驗室

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dough/dough_3_%E5%8F%B2%E8%90%8A%E5%A7%86%E5%AF%A6%E9%A9%97%E5%AE%A4.png)

- **怎麼玩**：捏拉綠色史萊姆，讓它塞滿模具虛線；放手「啵」地彈一下還會對你眨眼。
- **元件**：亮面史萊姆（程式上色）、星形虛線模具、燒杯、氣泡
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮兒童實驗桌，一坨亮晶晶半透明綠色史萊姆帶笑臉與氣泡，星形虛線模具，燒杯。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright kids lab table, a glossy translucent green slime with a smiling face and bubbles, a dashed star outline, beakers around.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——亮面史萊姆、星形虛線模具、燒杯、氣泡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glossy translucent slime, dashed star mold, beakers, bubbles — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：亮面史萊姆、星形虛線模具、燒杯、氣泡。其中「亮面史萊姆」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glossy translucent slime, dashed star mold, beakers, bubbles. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: glossy translucent slime. No text.
```

## 主題 4　捏陶小碗口

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dough/dough_4_%E6%8D%8F%E9%99%B6%E5%B0%8F%E7%A2%97%E5%8F%A3.png)

- **怎麼玩**：溼陶土在指尖下推開，泥水順著邊緣流；貼合虛線就進窯上釉。
- **元件**：溼陶土、指紋溝痕、水盆海綿、成品小盤
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視轉盤上一塊溼潤赤陶土，表面有一圈圈指紋與泥水，彎月形虛線，旁邊水盆與海綿、成品小盤。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of wet terracotta clay on a wheel with finger grooves and slip, a dashed kidney-shaped outline, water basin, sponge and small finished dishes.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——溼陶土、指紋溝痕、水盆海綿、成品小盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wet terracotta clay, finger grooves, water basin and sponge, finished dishes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：溼陶土、指紋溝痕、水盆海綿、成品小盤。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wet terracotta clay, finger grooves, water basin and sponge, finished dishes. No text.
```

## 主題 5　軟糖星球造物主

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dough/dough_5_%E8%BB%9F%E7%B3%96%E6%98%9F%E7%90%83%E9%80%A0%E7%89%A9%E4%B8%BB.png)

- **怎麼玩**：把軟糖大陸推成島嶼形狀，推過的地方會擠出山脈，完成後長出小樹與房子。
- **元件**：軟糖大陸、糖漿海、小樹小房、鯨魚
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；視差景深（前中後景分層，跟著手指微微位移）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視藍色糖漿海面上一塊粉紅軟糖大陸，邊緣圓潤有厚度，凸字形虛線；小樹、小房子、鯨魚圍繞。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a blue syrup sea with a pink gummy continent, thick rounded edges, a dashed outline of a target island shape; tiny trees, houses and a whale around.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——軟糖大陸、糖漿海、小樹小房、鯨魚——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — gummy continent, syrup sea, tiny trees and houses, little whale — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：軟糖大陸、糖漿海、小樹小房、鯨魚。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: gummy continent, syrup sea, tiny trees and houses, little whale. No text.
```
