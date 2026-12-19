# 心在正中央（stamp）— 五個新主題

分類：手感　·　現況畫面：[stamp.png](../現況/stamp.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白色公文紙、四個紅色角標、紅色愛心印章。 |
| 為什麼生硬 | 紙上無內容、角標太小，蓋下去沒有「咚」的重量與印泥質感。 |
| 真實生活的行為 | 蓋章前對齊、屏住呼吸、壓下、慢慢抬起看印泥。 |
| 換皮時不能犧牲 | 紙是歪的；只看得到四個角標；愛心大小與虛線不同；中心以外接矩形計算；對準後再按「蓋章」。 |

## 主題 1　郵局蓋愛心戳

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stamp/stamp_1_%E9%83%B5%E5%B1%80%E8%93%8B%E6%84%9B%E5%BF%83%E6%88%B3.png)

- **怎麼玩**：拖著木柄印章對準信封上的四角標記，按下「咚」，印泥微微暈開。
- **元件**：歪斜信封、紅色角標、愛心印面（程式上色）、印泥盒
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；暈染擴散（顏色沿紙纖維滲開，邊緣有深色水痕）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：郵局木檯上一封歪斜的牛皮信封，中央四個紅色角標，木柄愛心印章懸在上方；旁邊印泥盒與郵票。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A post-office counter with a tilted kraft envelope, four red corner marks in the middle, a wooden-handled heart stamp hovering; ink pad and stamps beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——歪斜信封、紅色角標、愛心印面、印泥盒——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — tilted envelope, red corner marks, heart stamp face, ink pad — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：歪斜信封、紅色角標、愛心印面、印泥盒。其中「愛心印面」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: tilted envelope, red corner marks, heart stamp face, ink pad. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: heart stamp face. No text.
```

## 主題 2　拿鐵拉花置中

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stamp/stamp_2_%E6%8B%BF%E9%90%B5%E6%8B%89%E8%8A%B1%E7%BD%AE%E4%B8%AD.png)

- **怎麼玩**：移動奶泡愛心到杯子正中央，按一下定型，咖啡師比讚。
- **元件**：奶泡愛心、咖啡杯、方形餐墊角標、方糖
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視咖啡館桌面，一個歪斜的方形餐墊上有四個角標，上方咖啡杯裡浮著奶泡愛心；旁邊小湯匙與方糖。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a cafe table, a tilted square coaster with four corner marks and a coffee cup with a heart of milk foam; spoon and sugar cubes beside.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——奶泡愛心、咖啡杯、方形餐墊角標、方糖——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — milk foam heart, coffee cup from above, coaster corner marks, sugar cubes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：奶泡愛心、咖啡杯、方形餐墊角標、方糖。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: milk foam heart, coffee cup from above, coaster corner marks, sugar cubes. No text.
```

## 主題 3　烘焙師的餅乾模

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stamp/stamp_3_%E7%83%98%E7%84%99%E5%B8%AB%E7%9A%84%E9%A4%85%E4%B9%BE%E6%A8%A1.png)

- **怎麼玩**：把愛心餅乾模對準麵皮標記，壓下去再抬起，留下完美的愛心。
- **元件**：方形麵皮、四角壓痕、金屬愛心模、擀麵棍
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：灑了麵粉的大理石檯上一塊歪斜的方形麵皮，四角有小壓痕，金屬愛心模懸在上方；擀麵棍在旁。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A floured marble counter with a tilted square of dough, four small corner dents, a metal heart cutter hovering; rolling pin beside.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——方形麵皮、四角壓痕、金屬愛心模、擀麵棍——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — square rolled dough, corner dent marks, metal heart cutter, rolling pin — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：方形麵皮、四角壓痕、金屬愛心模、擀麵棍。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: square rolled dough, corner dent marks, metal heart cutter, rolling pin. No text.
```

## 主題 4　熱氣球上的愛心傘兵

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stamp/stamp_4_%E7%86%B1%E6%B0%A3%E7%90%83%E4%B8%8A%E7%9A%84%E6%84%9B%E5%BF%83%E5%82%98%E5%85%B5.png)

- **怎麼玩**：拖動愛心降落傘對準田裡的四根小旗正中央，放下去小熊著陸。
- **元件**：愛心降落傘、四角紅旗、拼布田野、小熊
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視拼布般的田野，歪斜的方形田地四角插著紅旗，愛心形降落傘吊著小熊在空中，地上有影子。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Aerial view of patchwork fields, a tilted square field with red flags at its four corners, a heart-shaped parachute carrying a bear, shadow on the ground.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——愛心降落傘、四角紅旗、拼布田野、小熊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — heart parachute, four corner flags, patchwork fields, teddy bear — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：愛心降落傘、四角紅旗、拼布田野、小熊。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: heart parachute, four corner flags, patchwork fields, teddy bear. No text.
```

## 主題 5　珠寶盒刻心

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stamp/stamp_5_%E7%8F%A0%E5%AF%B6%E7%9B%92%E5%88%BB%E5%BF%83.png)

- **怎麼玩**：把愛心寶石對準銀盒上的四爪，放下「喀」一聲鑲住，閃一圈光。
- **元件**：紅愛心寶石、四爪鑲座、銀方盒、放大鏡
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：珠寶師工作檯，歪斜的銀色方盒頂面四個爪釦，鑷子夾著紅色愛心寶石懸在上方；放大鏡。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A jeweller bench, a tilted square silver box lid with four claw settings, tweezers holding a red heart gem above; a magnifier.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——紅愛心寶石、四爪鑲座、銀方盒、放大鏡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — red heart gem, four-claw setting, square silver box, magnifier — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：紅愛心寶石、四爪鑲座、銀方盒、放大鏡。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: red heart gem, four-claw setting, square silver box, magnifier. No text.
```
