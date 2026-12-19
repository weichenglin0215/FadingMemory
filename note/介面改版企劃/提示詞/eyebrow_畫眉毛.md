# 畫眉毛（eyebrow）— 五個新主題

分類：手感　·　現況畫面：[eyebrow.png](../現況/eyebrow.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一張淡色線稿臉，左眉已畫好，右邊空白。 |
| 為什麼生硬 | 臉像教學圖，畫完只有線條比對，沒有上妝的樂趣。 |
| 真實生活的行為 | 照鏡子畫眉、幫雪人貼眉毛、京劇勾臉、幫獅頭描線。 |
| 換皮時不能犧牲 | 臉的中軸（鼻嘴）要清楚；臉會歪、不在正中；左邊範本與右邊作畫區互為鏡射；筆觸粗細依程式。 |

## 主題 1　新秘化妝間

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/eyebrow/eyebrow_1_%E6%96%B0%E7%A7%98%E5%8C%96%E5%A6%9D%E9%96%93.png)

- **怎麼玩**：拿眉筆照著左眉畫右眉，畫好新娘轉頭一笑。
- **元件**：新娘臉、左眉範本（程式上色）、眉筆、燈泡化妝鏡
- **會用到的技術**：厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：燈泡化妝鏡前一位頭略歪的新娘特寫，左眉已畫好，右眉空白，眉筆靠近；頭紗與花飾。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A vanity mirror with bulbs, close-up of a bride with a slightly tilted head, left brow drawn, right brow blank with a brow pencil approaching; veil and flowers.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——新娘臉、左眉範本、眉筆、燈泡化妝鏡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — bride face, finished left brow, brow pencil, bulb mirror — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：新娘臉、左眉範本、眉筆、燈泡化妝鏡。其中「左眉範本」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: bride face, finished left brow, brow pencil, bulb mirror. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: finished left brow. No text.
```

## 主題 2　幫雪人貼樹枝眉

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/eyebrow/eyebrow_2_%E5%B9%AB%E9%9B%AA%E4%BA%BA%E8%B2%BC%E6%A8%B9%E6%9E%9D%E7%9C%89.png)

- **怎麼玩**：左眉是彎樹枝，右邊用樹枝照鏡像擺一支，雪人就活過來。
- **元件**：雪人臉、彎樹枝眉（程式上色）、紅蘿蔔鼻、毛帽圍巾
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：雪地裡大雪人臉部特寫略歪，紅蘿蔔鼻子，左邊有一根彎樹枝眉，右邊空著；毛帽與圍巾。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A snowy yard, close-up of a slightly tilted snowman face with carrot nose, a curved twig as left eyebrow, right side empty; wool hat and scarf.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——雪人臉、彎樹枝眉、紅蘿蔔鼻、毛帽圍巾——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — snowman face, curved twig eyebrow, carrot nose, wool hat and scarf — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：雪人臉、彎樹枝眉、紅蘿蔔鼻、毛帽圍巾。其中「彎樹枝眉」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: snowman face, curved twig eyebrow, carrot nose, wool hat and scarf. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: curved twig eyebrow. No text.
```

## 主題 3　舞獅點睛師

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/eyebrow/eyebrow_3_%E8%88%9E%E7%8D%85%E9%BB%9E%E7%9D%9B%E5%B8%AB.png)

- **怎麼玩**：照左邊的金色火焰眉，幫獅頭右邊勾上一樣的；畫好鑼鼓響起。
- **元件**：獅頭、火焰金眉（程式上色）、毛筆、金漆碗
- **會用到的技術**：厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：廟埕前一顆彩色獅頭正面微歪，絨毛邊，左邊火焰形眉已上金漆，右邊空白；漆碗與毛筆。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A temple yard, a colourful lion-dance head front view slightly tilted with fluffy trims, a golden flame-shaped left brow painted, the right blank; paint bowl and brush.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——獅頭、火焰金眉、毛筆、金漆碗——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — lion dance head, golden flame brow, brush, bowl of gold paint — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：獅頭、火焰金眉、毛筆、金漆碗。其中「火焰金眉」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: lion dance head, golden flame brow, brush, bowl of gold paint. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: golden flame brow. No text.
```

## 主題 4　老船長的鬍子

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/eyebrow/eyebrow_4_%E8%80%81%E8%88%B9%E9%95%B7%E7%9A%84%E9%AC%8D%E5%AD%90.png)

- **怎麼玩**：理髮師剪好左半邊翹鬍子，換你畫右半邊；剪完老船長吹口哨。
- **元件**：老船長臉、半邊翹鬍子（程式上色）、船長帽、剪刀
- **會用到的技術**：厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：理髮椅上戴船長帽的老先生特寫略歪，左邊一撇捲翹白鬍子，右邊空白；剪刀與泡沫刷。
畫風：厚塗油畫：看得到筆觸與顏料厚度、暖色光。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A barber chair close-up of an old sea captain with cap, slightly tilted, a curled white moustache half on the left, right half blank; scissors and shaving brush.
Style: thick impasto oil painting, visible brush strokes and paint relief, warm light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——老船長臉、半邊翹鬍子、船長帽、剪刀——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — old sea captain face, half curled moustache, captain hat, barber scissors — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：老船長臉、半邊翹鬍子、船長帽、剪刀。其中「半邊翹鬍子」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: old sea captain face, half curled moustache, captain hat, barber scissors. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: half curled moustache. No text.
```

## 主題 5　變臉小貓彩繪

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/eyebrow/eyebrow_5_%E8%AE%8A%E8%87%89%E5%B0%8F%E8%B2%93%E5%BD%A9%E7%B9%AA.png)

- **怎麼玩**：園遊會幫小朋友畫貓咪鬍鬚，左邊畫好了，右邊換你。
- **元件**：彩繪小朋友臉、左頰貓紋（程式上色）、貓耳髮箍、彩繪盤
- **會用到的技術**：厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：園遊會帳篷，戴貓耳的小朋友臉部特寫微歪，左臉頰有彩繪捲紋與鬍鬚，右臉頰空白；彩繪盤。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A fair tent, close-up of a child wearing cat ears, slightly tilted, face paint swirl and whiskers on the left cheek, right cheek blank; paint palette.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩繪小朋友臉、左頰貓紋、貓耳髮箍、彩繪盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — child face with face paint, left cheek cat marks, cat-ear headband, face paint palette — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩繪小朋友臉、左頰貓紋、貓耳髮箍、彩繪盤。其中「左頰貓紋」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: child face with face paint, left cheek cat marks, cat-ear headband, face paint palette. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: left cheek cat marks. No text.
```
