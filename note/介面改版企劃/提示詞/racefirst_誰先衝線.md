# 誰先衝線（racefirst）— 五個新主題

分類：視覺　·　現況畫面：[racefirst.png](../現況/racefirst.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 五條圓角跑道、線條小人、虛線終點。 |
| 為什麼生硬 | 跑道像表格，小人是火柴棒，1 秒衝刺沒有風與重量。 |
| 真實生活的行為 | 看賽跑、賽馬、划龍舟時盯著終點線，靠「哪個頭先過」判斷。 |
| 換皮時不能犧牲 | 五條水平賽道、左到右、約 1 秒；顏色要一眼分得出；終點線要細而清楚；揭曉要能慢動作重播。 |

## 主題 1　端午龍舟奪標

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/racefirst/racefirst_1_%E7%AB%AF%E5%8D%88%E9%BE%8D%E8%88%9F%E5%A5%AA%E6%A8%99.png)

- **怎麼玩**：五艘龍舟加速衝向終點的錦旗；看完點最先奪旗的那艘，慢動作重播船頭搶旗。
- **元件**：龍舟（五色）（程式上色）、終點錦旗、河面水花、觀眾傘
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；粒子（粉塵、水花、碎屑、羽毛、火星）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視河面五條水道，五艘不同顏色的龍舟往右衝，右側一排錦旗終點；河岸有粽子與觀眾傘。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top-down river with five lanes, five dragon boats in different colours racing right toward a finish line of small silk flags; parasols of spectators on the bank.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——龍舟（五色）、終點錦旗、河面水花、觀眾傘——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — dragon boat, silk finish flags, river spray, spectator parasols — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：龍舟（五色）、終點錦旗、河面水花、觀眾傘。其中「龍舟（五色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: dragon boat, silk finish flags, river spray, spectator parasols. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: dragon boat. No text.
```

## 主題 2　玩具發條車大賽

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/racefirst/racefirst_2_%E7%8E%A9%E5%85%B7%E7%99%BC%E6%A2%9D%E8%BB%8A%E5%A4%A7%E8%B3%BD.png)

- **怎麼玩**：五台發條鐵皮車同時放手，齒輪嗒嗒響衝過積木拱門；點最先穿過的車。
- **元件**：發條鐵皮車（五色）（程式上色）、紙膠帶跑道、積木拱門、發條鑰匙
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木地板上五條紙膠帶跑道，五台不同顏色的鐵皮發條車，右邊積木搭的拱門終點。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Five masking-tape lanes on a wooden floor, five wind-up tin cars in different colours, a toy-block arch finish on the right.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——發條鐵皮車（五色）、紙膠帶跑道、積木拱門、發條鑰匙——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wind-up tin car, masking-tape lanes, toy-block arch, wind-up key — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：發條鐵皮車（五色）、紙膠帶跑道、積木拱門、發條鑰匙。其中「發條鐵皮車（五色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wind-up tin car, masking-tape lanes, toy-block arch, wind-up key. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: wind-up tin car. No text.
```

## 主題 3　蝸牛不慢賽

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/racefirst/racefirst_3_%E8%9D%B8%E7%89%9B%E4%B8%8D%E6%85%A2%E8%B3%BD.png)

- **怎麼玩**：五隻蝸牛其實是火箭蝸牛，屁股噴泡泡衝過草莓線；點冠軍蝸牛，牠先吃草莓。
- **元件**：蝸牛（五色殼）（程式上色）、泡泡尾流、草莓終點、苗畦
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：菜園泥土上五道苗畦，五隻不同殼色的蝸牛往右衝，尾端噴泡泡，右側一排草莓終點。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A vegetable garden with five furrows, five snails with differently coloured shells zooming right with bubble jets, a row of strawberries as the finish.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——蝸牛（五色殼）、泡泡尾流、草莓終點、苗畦——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — snail with coloured shell, bubble jet, row of strawberries, garden furrows — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：蝸牛（五色殼）、泡泡尾流、草莓終點、苗畦。其中「蝸牛（五色殼）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: snail with coloured shell, bubble jet, row of strawberries, garden furrows. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: snail with coloured shell. No text.
```

## 主題 4　熱氣球追日

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/racefirst/racefirst_4_%E7%86%B1%E6%B0%A3%E7%90%83%E8%BF%BD%E6%97%A5.png)

- **怎麼玩**：側風一吹，五顆熱氣球由左飄到右，誰的籃子先越過燈塔光束就贏。
- **元件**：熱氣球（五色）（程式上色）、垂直光束終點、燈塔、晨雲
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：清晨天空分成五個高度，五顆不同顏色的熱氣球往右飛，右側燈塔打出一道垂直光束當終點。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dawn sky with five altitudes, five differently coloured hot-air balloons drifting right, a lighthouse casting one vertical beam of light at the right as the finish.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——熱氣球（五色）、垂直光束終點、燈塔、晨雲——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — hot-air balloon, vertical light beam, lighthouse, morning clouds — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：熱氣球（五色）、垂直光束終點、燈塔、晨雲。其中「熱氣球（五色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: hot-air balloon, vertical light beam, lighthouse, morning clouds. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: hot-air balloon. No text.
```

## 主題 5　掃地機器人派對

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/racefirst/racefirst_5_%E6%8E%83%E5%9C%B0%E6%A9%9F%E5%99%A8%E4%BA%BA%E6%B4%BE%E5%B0%8D.png)

- **怎麼玩**：五台掃地機器人搶著回家充電，誰先碰到充電座？點它，它會開心轉圈。
- **元件**：掃地機器人（五色）（程式上色）、充電座、地毯、灰塵小球
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視客廳地毯五條直線軌跡，五台不同顏色的圓形掃地機器人往右跑，右邊一排充電座。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a living-room floor with five straight swept tracks, five round robot vacuums in different colours heading right to a row of charging docks.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——掃地機器人（五色）、充電座、地毯、灰塵小球——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round robot vacuum, charging dock, rug, dust bunnies — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：掃地機器人（五色）、充電座、地毯、灰塵小球。其中「掃地機器人（五色）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round robot vacuum, charging dock, rug, dust bunnies. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: round robot vacuum. No text.
```
