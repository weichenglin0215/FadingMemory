# 路人走過（passersby）— 五個新主題

分類：記憶　·　現況畫面：[passersby.png](../現況/passersby.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 灰衣人從右走到左，某幾件有顏色。 |
| 為什麼生硬 | 人像拼圖般平移，街道空白，走路沒有節奏。 |
| 真實生活的行為 | 咖啡館窗邊看人、等公車時記住剛剛那位戴紅圍巾的人。 |
| 換皮時不能犧牲 | 右邊進左邊出；灰色是重點（只有特定衣物有色）；帽、圍巾、上衣、褲、鞋、包各自可換色；背景低彩度不搶色。 |

## 主題 1　雨天咖啡館窗邊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/passersby/passersby_1_%E9%9B%A8%E5%A4%A9%E5%92%96%E5%95%A1%E9%A4%A8%E7%AA%97%E9%82%8A.png)

- **怎麼玩**：隔著窗看路人撐傘走過，咖啡喝完被問：第二個人的圍巾什麼顏色？
- **元件**：灰衣路人（各件可換色）（程式上色）、大窗、咖啡杯、雨絲
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：灰調雨天街景，從咖啡館大窗看出去，三位灰衣路人走過各有一件彩色衣物；窗台一杯咖啡。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A muted grey rainy street seen through a cafe window, three passers-by in grey clothes each with one coloured item; a coffee cup on the sill.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——灰衣路人（各件可換色）、大窗、咖啡杯、雨絲——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — grey-clothed pedestrian with separable items, large window, coffee cup, rain streaks — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：灰衣路人（各件可換色）、大窗、咖啡杯、雨絲。其中「灰衣路人（各件可換色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: grey-clothed pedestrian with separable items, large window, coffee cup, rain streaks. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: grey-clothed pedestrian with separable items. No text.
```

## 主題 2　剪紙皮影街

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/passersby/passersby_2_%E5%89%AA%E7%B4%99%E7%9A%AE%E5%BD%B1%E8%A1%97.png)

- **怎麼玩**：光幕後人影走過，只有一件衣物透出顏色；記住再回答。
- **元件**：灰剪紙人（各件可換色）（程式上色）、光幕、木框、流蘇
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：奶油色光幕，三位灰影剪紙人側走，帽、衣或鞋透出鮮豔色；木框與流蘇。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cream backlit screen with three grey cut-paper figures walking, a hat, shirt or shoes glowing in vivid colour; wooden frame and tassels.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——灰剪紙人（各件可換色）、光幕、木框、流蘇——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — grey paper-cut figure with separable items, backlit screen, wooden frame, tassels — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：灰剪紙人（各件可換色）、光幕、木框、流蘇。其中「灰剪紙人（各件可換色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: grey paper-cut figure with separable items, backlit screen, wooden frame, tassels. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: grey paper-cut figure with separable items. No text.
```

## 主題 3　機場行李大廳

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/passersby/passersby_3_%E6%A9%9F%E5%A0%B4%E8%A1%8C%E6%9D%8E%E5%A4%A7%E5%BB%B3.png)

- **怎麼玩**：旅客推著箱子走過鏡頭，海關問：第三位的箱子是什麼色？
- **元件**：灰衣旅客（各件可換色）（程式上色）、空白航班板、大玻璃窗、地面反光
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：灰白機場大廳，三位灰衣旅客拖行李，某件衣物有色；上方空白航班板。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A grey-white airport hall with three travellers in grey pulling luggage, one coloured item each; a blank flight board above.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——灰衣旅客（各件可換色）、空白航班板、大玻璃窗、地面反光——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — grey traveller with separable items, blank flight board, big glass wall, reflective floor — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：灰衣旅客（各件可換色）、空白航班板、大玻璃窗、地面反光。其中「灰衣旅客（各件可換色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: grey traveller with separable items, blank flight board, big glass wall, reflective floor. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: grey traveller with separable items. No text.
```

## 主題 4　雪地聖誕遊行

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/passersby/passersby_4_%E9%9B%AA%E5%9C%B0%E8%81%96%E8%AA%95%E9%81%8A%E8%A1%8C.png)

- **怎麼玩**：灰濛濛飄雪中走過幾位路人，只有他們的毛帽圍巾有顏色。
- **元件**：灰衣路人（帽圍巾可換色）（程式上色）、飄雪、路燈花圈、雪地腳印
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：柔灰雪景街道，三位灰衣路人走在雪地留下腳印，帽子或圍巾彩色；路燈掛花圈。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A soft grey snowy street, three passers-by in grey leaving footprints, hats or scarves in vivid colour; lamp posts with wreaths.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——灰衣路人（帽圍巾可換色）、飄雪、路燈花圈、雪地腳印——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — grey pedestrian with coloured hat or scarf, falling snow, lamp post with wreath, footprints — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：灰衣路人（帽圍巾可換色）、飄雪、路燈花圈、雪地腳印。其中「灰衣路人（帽圍巾可換色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: grey pedestrian with coloured hat or scarf, falling snow, lamp post with wreath, footprints. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: grey pedestrian with coloured hat or scarf. No text.
```

## 主題 5　黑白老電影

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/passersby/passersby_5_%E9%BB%91%E7%99%BD%E8%80%81%E9%9B%BB%E5%BD%B1.png)

- **怎麼玩**：放映機播著黑白默片，演員身上某件衣物被手工上色；燈亮要回答。
- **元件**：灰階演員（各件可換色）（程式上色）、銀幕、觀眾剪影、放映光束
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：老戲院銀幕播放灰階街道，三位演員走過，其中衣物手工上色；前排觀眾剪影與放映光。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An old cinema screen showing a greyscale street with three actors walking, one item each hand-tinted; front-row audience silhouettes and projector beam.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——灰階演員（各件可換色）、銀幕、觀眾剪影、放映光束——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — greyscale actor with separable items, cinema screen, audience silhouettes, projector beam — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：灰階演員（各件可換色）、銀幕、觀眾剪影、放映光束。其中「灰階演員（各件可換色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: greyscale actor with separable items, cinema screen, audience silhouettes, projector beam. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: greyscale actor with separable items. No text.
```
