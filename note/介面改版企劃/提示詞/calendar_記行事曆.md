# 記行事曆（calendar）— 五個新主題

分類：記憶　·　現況畫面：[calendar.png](../現況/calendar.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一個月的格子與小貼紙圖示。 |
| 為什麼生硬 | 像 App 行事曆，貼紙太小，干擾圖案亂閃沒有原因。 |
| 真實生活的行為 | 冰箱上的月曆、媽媽口述提醒、小孩把貼紙撕下來玩。 |
| 換皮時不能犧牲 | 七欄五到六列、日期數字要有位置；貼紙會消失；干擾兩秒；點日期作答；長得像的貼紙要可辨識。 |

## 主題 1　冰箱門上的月曆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/calendar/calendar_1_%E5%86%B0%E7%AE%B1%E9%96%80%E4%B8%8A%E7%9A%84%E6%9C%88%E6%9B%86.png)

- **怎麼玩**：看 3 秒貼紙，小孩就撕光拿來亂丟；媽媽問：牙醫是哪天？
- **元件**：月曆空白格、小貼紙（程式上色）、磁鐵、亂丟的貼紙
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：奶油色冰箱門上磁鐵固定的紙月曆，三十多個空白格，幾格有貼紙；下方散落貼紙與小孩手。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cream fridge door with a paper calendar held by magnets, about thirty blank cells, stickers on a few; loose stickers and a child hand below.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——月曆空白格、小貼紙、磁鐵、亂丟的貼紙——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — blank calendar grid, small sticker, fridge magnets, scattered stickers — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：月曆空白格、小貼紙、磁鐵、亂丟的貼紙。其中「小貼紙」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: blank calendar grid, small sticker, fridge magnets, scattered stickers. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: small sticker. No text.
```

## 主題 2　森林降臨曆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/calendar/calendar_2_%E6%A3%AE%E6%9E%97%E9%99%8D%E8%87%A8%E6%9B%86.png)

- **怎麼玩**：三十多扇小木門，記住哪扇門後有什麼，門關上後動物來搗蛋。
- **元件**：小木門格、門後小物（程式上色）、樹屋外框、搗蛋小鳥
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木製降臨曆像一棟樹屋，七欄小門，幾扇打開露出小物；松鼠與小鳥亂飛。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A wooden advent calendar shaped like a tree house with seven columns of tiny doors, a few open showing objects; a squirrel and birds causing chaos.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小木門格、門後小物、樹屋外框、搗蛋小鳥——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — tiny wooden door cell, object behind door, tree-house frame, mischievous birds — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小木門格、門後小物、樹屋外框、搗蛋小鳥。其中「門後小物」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: tiny wooden door cell, object behind door, tree-house frame, mischievous birds. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: object behind door. No text.
```

## 主題 3　農夫的菜園日誌

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/calendar/calendar_3_%E8%BE%B2%E5%A4%AB%E7%9A%84%E8%8F%9C%E5%9C%92%E6%97%A5%E8%AA%8C.png)

- **怎麼玩**：一格一天的菜圃，哪天種什麼？烏鴉飛過把牌子叼走。
- **元件**：小菜圃格、圖案木牌（程式上色）、烏鴉、稻草人
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視七欄五列小菜圃，幾格插著圖案小木牌，其餘是泥土格；烏鴉與稻草人。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a garden in seven columns by five rows of tiny soil plots, a few with picture signs, the rest bare; crows and a scarecrow.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小菜圃格、圖案木牌、烏鴉、稻草人——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — tiny soil plot, picture sign, crow, scarecrow — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小菜圃格、圖案木牌、烏鴉、稻草人。其中「圖案木牌」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: tiny soil plot, picture sign, crow, scarecrow. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: picture sign. No text.
```

## 主題 4　太空船排班表

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/calendar/calendar_4_%E5%A4%AA%E7%A9%BA%E8%88%B9%E6%8E%92%E7%8F%AD%E8%A1%A8.png)

- **怎麼玩**：艦長的艙窗月曆，哪天有什麼任務？隕石雨晃過後回答。
- **元件**：圓角艙窗格、窗內圖案（程式上色）、漂浮物、艙壁
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：圓角艙窗牆七欄五列，幾扇窗內有小圖案，其他窗是星空；漂浮物亂飛。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A spaceship wall of small rounded windows in seven columns by five rows, some showing icons, the rest starry; loose objects floating by.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓角艙窗格、窗內圖案、漂浮物、艙壁——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — rounded window cell, icon in window, floating objects, ship wall — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓角艙窗格、窗內圖案、漂浮物、艙壁。其中「窗內圖案」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: rounded window cell, icon in window, floating objects, ship wall. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: icon in window. No text.
```

## 主題 5　裁縫阿姨的取件牆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/calendar/calendar_5_%E8%A3%81%E7%B8%AB%E9%98%BF%E5%A7%A8%E7%9A%84%E5%8F%96%E4%BB%B6%E7%89%86.png)

- **怎麼玩**：哪天要交哪件？布標一收走，線軸滾滿地。
- **元件**：小口袋格、繡圖布標（程式上色）、線軸、鈕扣
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：亞麻布牆七欄五列小口袋，幾個口袋露出繡圖布標；下方滾動的線軸與鈕扣。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A linen wall organiser with seven columns by five rows of small pockets, a few with embroidered tags peeking; rolling thread spools and buttons below.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小口袋格、繡圖布標、線軸、鈕扣——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — small fabric pocket, embroidered tag, thread spool, buttons — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小口袋格、繡圖布標、線軸、鈕扣。其中「繡圖布標」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: small fabric pocket, embroidered tag, thread spool, buttons. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: embroidered tag. No text.
```
