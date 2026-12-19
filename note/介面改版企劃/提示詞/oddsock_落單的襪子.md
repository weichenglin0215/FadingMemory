# 落單的襪子（oddsock）— 五個新主題

分類：視覺　·　現況畫面：[oddsock.png](../現況/oddsock.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 九宮格白卡，每格一隻轉了角度的襪子。 |
| 為什麼生硬 | 方格把襪子關起來，找配對的動作（抓起來對折）完全沒了。 |
| 真實生活的行為 | 洗完衣服坐在床上配襪子、找手套的另一半。 |
| 換皮時不能犧牲 | 九件、四對加一件；各自轉不同角度；靠底色、條紋、圓點分辨；轉角度後仍要看得清花紋。 |

## 主題 1　晾衣繩上的襪子

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/oddsock/oddsock_1_%E6%99%BE%E8%A1%A3%E7%B9%A9%E4%B8%8A%E7%9A%84%E8%A5%AA%E5%AD%90.png)

- **怎麼玩**：三條晾衣繩夾著九隻襪子；落單那隻點下去，風把它吹進洗衣籃。
- **元件**：條紋圓點襪（程式上色）、晾衣繩與木夾、藤編洗衣籃
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陽光後院三條晾衣繩，每條夾著三隻彩色條紋圓點襪，角度隨風不同；下方藤編洗衣籃。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sunny back yard with three clotheslines, each pegging three striped and dotted colourful socks blown to different angles; a wicker laundry basket below.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——條紋圓點襪、晾衣繩與木夾、藤編洗衣籃——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — striped and dotted sock, clothesline with wooden pegs, wicker laundry basket — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：條紋圓點襪、晾衣繩與木夾、藤編洗衣籃。其中「條紋圓點襪」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: striped and dotted sock, clothesline with wooden pegs, wicker laundry basket. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: striped and dotted sock. No text.
```

## 主題 2　幼兒園室內鞋櫃

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/oddsock/oddsock_2_%E5%B9%BC%E5%85%92%E5%9C%92%E5%AE%A4%E5%85%A7%E9%9E%8B%E6%AB%83.png)

- **怎麼玩**：下課了，鞋櫃只剩一隻沒有伴的小鞋；點牠，另一隻從天花板掉下來。
- **元件**：小布鞋（程式上色）、九格鞋櫃、小椅子
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：九格開放鞋櫃，每格一隻花色不同的小布鞋，有的歪放；四對相同、一隻落單；前方有小椅。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An open nine-compartment shoe cubby with one small patterned cloth shoe in each, some tilted; four matching pairs and one odd. A tiny chair in front.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小布鞋、九格鞋櫃、小椅子——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — small patterned cloth shoe, nine-compartment shoe cubby, tiny chair — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小布鞋、九格鞋櫃、小椅子。其中「小布鞋」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: small patterned cloth shoe, nine-compartment shoe cubby, tiny chair. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: small patterned cloth shoe. No text.
```

## 主題 3　冬日暖爐手套

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/oddsock/oddsock_3_%E5%86%AC%E6%97%A5%E6%9A%96%E7%88%90%E6%89%8B%E5%A5%97.png)

- **怎麼玩**：壁爐前烤著九隻濕手套，有一隻沒有伴；點它，毛線自己織出另一隻。
- **元件**：毛線手套（程式上色）、木製烘架、石砌壁爐、毛線球
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：石砌壁爐前的木架繩上掛著九隻花紋毛線手套，三排各三隻，角度不一；爐火溫暖。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A stone fireplace with a wooden drying rack of nine patterned knitted mittens in three rows of three at different angles, warm fire glowing below.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——毛線手套、木製烘架、石砌壁爐、毛線球——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — knitted mitten, wooden drying rack, stone fireplace, yarn ball — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：毛線手套、木製烘架、石砌壁爐、毛線球。其中「毛線手套」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: knitted mitten, wooden drying rack, stone fireplace, yarn ball. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: knitted mitten. No text.
```

## 主題 4　鸚鵡相親會

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/oddsock/oddsock_4_%E9%B8%9A%E9%B5%A1%E7%9B%B8%E8%A6%AA%E6%9C%83.png)

- **怎麼玩**：九隻鸚鵡站枝頭，同花色的會互相唱歌；點那隻沒有伴的，牠飛到你肩上。
- **元件**：圓胖鸚鵡（程式上色）、熱帶樹枝、大葉子
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：熱帶樹枝三層，各站三隻花色不同的圓胖鸚鵡，姿勢角度各異；四對同色、一隻落單。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Three tropical branches each with three plump parrots of different plumage in varied poses; four matching pairs and one alone.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓胖鸚鵡、熱帶樹枝、大葉子——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — plump parrot, tropical branches, large tropical leaves — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓胖鸚鵡、熱帶樹枝、大葉子。其中「圓胖鸚鵡」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: plump parrot, tropical branches, large tropical leaves. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: plump parrot. No text.
```

## 主題 5　茶館找杯蓋

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/oddsock/oddsock_5_%E8%8C%B6%E9%A4%A8%E6%89%BE%E6%9D%AF%E8%93%8B.png)

- **怎麼玩**：九只蓋碗花色各異，有一只沒有成對；點它，茶博士替你補上另一只。
- **元件**：花紋蓋碗（程式上色）、茶館木桌、竹茶巾
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：茶館木桌俯視，九只青花或彩釉蓋碗散放成三排，花紋有條紋與圓點、杯把朝不同方向。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a teahouse table with nine lidded porcelain cups in three loose rows, stripes and dots in different glazes, handles pointing different ways.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——花紋蓋碗、茶館木桌、竹茶巾——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — patterned lidded porcelain cup, teahouse wooden table, tea cloth — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：花紋蓋碗、茶館木桌、竹茶巾。其中「花紋蓋碗」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: patterned lidded porcelain cup, teahouse wooden table, tea cloth. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: patterned lidded porcelain cup. No text.
```
