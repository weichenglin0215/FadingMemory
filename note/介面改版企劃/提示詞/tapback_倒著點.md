# 倒著點（tapback）— 五個新主題

分類：記憶　·　現況畫面：[tapback.png](../現況/tapback.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 散落的圓圈依序亮起。 |
| 為什麼生硬 | 圓圈亮暗沒有材質，「倒著」也沒有理由。 |
| 真實生活的行為 | 倒帶、沿原路走回去、把疊好的東西一件件收回來。 |
| 換皮時不能犧牲 | 圓形點擊區、位置不規則且不重疊；亮的順序有節奏；倒著點的理由要一看就懂；第一個要點的可以有箭頭提示。 |

## 主題 1　踩著腳印回家

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tapback/tapback_1_%E8%B8%A9%E8%91%97%E8%85%B3%E5%8D%B0%E5%9B%9E%E5%AE%B6.png)

- **怎麼玩**：雪人走過九塊冰磚，你要倒著踩回去，每塊冰磚響一個音。
- **元件**：圓冰磚、發亮冰磚、小雪人、出發小屋
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：雪地上九塊圓冰磚散落，最近踩過的發亮，小雪人站在最後一塊，遠方小屋是出發點。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A snowy field with nine round ice pads scattered, the latest glowing, a little snowman on the last pad, a cottage in the distance as the starting point.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓冰磚、發亮冰磚、小雪人、出發小屋——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round ice pad, glowing ice pad, little snowman, starting cottage — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓冰磚、發亮冰磚、小雪人、出發小屋。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round ice pad, glowing ice pad, little snowman, starting cottage. No text.
```

## 主題 2　倒帶的卡帶機

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tapback/tapback_2_%E5%80%92%E5%B8%B6%E7%9A%84%E5%8D%A1%E5%B8%B6%E6%A9%9F.png)

- **怎麼玩**：九個鼓墊依序敲響，按下倒帶，換你反過來打一遍。
- **元件**：圓鼓墊（多色）、亮起的鼓墊、卡帶窗、機身
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：彩色玩具鼓墊九顆圓鈕散落在圓角機身，上方透明卡帶窗，其中一顆亮黃。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A colourful toy drum machine with nine round pads scattered on a rounded body, a cassette window at the top, one pad lit yellow.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓鼓墊（多色）、亮起的鼓墊、卡帶窗、機身——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round drum pad, lit pad, cassette window, rounded machine body — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓鼓墊（多色）、亮起的鼓墊、卡帶窗、機身。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round drum pad, lit pad, cassette window, rounded machine body. No text.
```

## 主題 3　猴子摘椰子

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tapback/tapback_3_%E7%8C%B4%E5%AD%90%E6%91%98%E6%A4%B0%E5%AD%90.png)

- **怎麼玩**：猴子從低到高依序碰椰子，下來時要倒著摘。
- **元件**：圓椰子、發亮椰子、小猴子、竹籃
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：熱帶樹叢，九顆圓椰子散在棕櫚葉間，小猴子抱著其中一顆發亮的；下方竹籃。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A tropical canopy with nine round coconuts scattered among palm leaves, a little monkey hugging one glowing coconut; a basket below.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓椰子、發亮椰子、小猴子、竹籃——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round coconut, glowing coconut, little monkey, bamboo basket — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓椰子、發亮椰子、小猴子、竹籃。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round coconut, glowing coconut, little monkey, bamboo basket. No text.
```

## 主題 4　阿公收毛巾

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tapback/tapback_4_%E9%98%BF%E5%85%AC%E6%94%B6%E6%AF%9B%E5%B7%BE.png)

- **怎麼玩**：阿公依序掛上九顆洗衣夾，太陽下山要從最後一顆開始收。
- **元件**：圓毛巾環（多色）、被照亮的一個、曬衣繩、洗衣籃
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陽台多條曬衣繩，九個圓形彩色毛巾環散掛，其中一個被陽光照亮；手在收。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A balcony with several clotheslines, nine round coloured towel rings hanging scattered, one lit by sunlight; a hand collecting.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓毛巾環（多色）、被照亮的一個、曬衣繩、洗衣籃——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round towel ring, sunlit one, clothesline, laundry basket — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓毛巾環（多色）、被照亮的一個、曬衣繩、洗衣籃。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round towel ring, sunlit one, clothesline, laundry basket. No text.
```

## 主題 5　巫師收回泡泡咒語

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tapback/tapback_5_%E5%B7%AB%E5%B8%AB%E6%94%B6%E5%9B%9E%E6%B3%A1%E6%B3%A1%E5%92%92%E8%AA%9E.png)

- **怎麼玩**：咒語泡泡依序吹出，要從最後一個戳回去，順序對了貓才會變回來。
- **元件**：彩虹泡泡、最亮泡泡、巫師帽貓、魔法閣樓
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫暖魔法閣樓，九顆彩虹肥皂泡飄在空中各含一個小符號，最後一顆最亮，戴帽黑貓仰望。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cosy magic attic with nine rainbow soap bubbles floating, each holding a tiny shape, the last glowing brightest, a cat in a wizard hat looking up.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩虹泡泡、最亮泡泡、巫師帽貓、魔法閣樓——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — rainbow soap bubble, glowing bubble, cat in wizard hat, cosy magic attic — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩虹泡泡、最亮泡泡、巫師帽貓、魔法閣樓。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: rainbow soap bubble, glowing bubble, cat in wizard hat, cosy magic attic. No text.
```
