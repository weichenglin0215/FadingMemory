# 形形色色（shapes）— 五個新主題

分類：視覺　·　現況畫面：[shapes.png](../現況/shapes.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 黑底方格，每格一個單色符號或字，只有一格不同。 |
| 為什麼生硬 | 像字型測試表，黑底刺眼，找到了也沒有「揪出來」的快感。 |
| 真實生活的行為 | 在一群長得一樣的東西裡揪出冒牌貨：餅乾瑕疵品、混進來的動物。 |
| 換皮時不能犧牲 | 格子數會一路增加、圖案會縮小；同款圖案必須完全相同；後期改成黑白只剩形狀差；點擊範圍至少一格。 |

## 主題 1　餅乾工廠品管員

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/shapes/shapes_1_%E9%A4%85%E4%B9%BE%E5%B7%A5%E5%BB%A0%E5%93%81%E7%AE%A1%E5%93%A1.png)

- **怎麼玩**：輸送帶送來一盤餅乾，有一片壓錯模；點它，機械小手把它夾走，好餅乾繼續裝盒。
- **元件**：星形餅乾（同款）（程式上色）、壓錯模的餅乾（程式上色）、烤盤、機械小手
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：烤盤上 3×4 整齊排著糖霜星星餅乾，其中一片是花朵形；下方輸送帶與紅色小機械手。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A baking tray with a neat 3x4 grid of iced star cookies, one of them flower-shaped. A conveyor belt and a small red robot claw below.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——星形餅乾（同款）、壓錯模的餅乾、烤盤、機械小手——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical iced star cookie, odd flower-shaped cookie, baking tray, small robot claw — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：星形餅乾（同款）、壓錯模的餅乾、烤盤、機械小手。其中「星形餅乾（同款）、壓錯模的餅乾」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical iced star cookie, odd flower-shaped cookie, baking tray, small robot claw. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical iced star cookie, odd flower-shaped cookie. No text.
```

## 主題 2　混進羊群的羊駝

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/shapes/shapes_2_%E6%B7%B7%E9%80%B2%E7%BE%8A%E7%BE%A4%E7%9A%84%E7%BE%8A%E9%A7%9D.png)

- **怎麼玩**：牧場數羊，有一隻不是羊；點牠，牠吐舌頭跑出柵欄。
- **元件**：綿羊（同款）、羊駝、木柵欄、青草地
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視青草地，十二隻一樣的白綿羊排排站，其中一隻是脖子長長的羊駝；木柵欄圍一圈。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A green pasture with twelve identical white sheep in rows; one is a long-necked alpaca. Wooden fence around.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——綿羊（同款）、羊駝、木柵欄、青草地——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical white sheep, alpaca, wooden fence, green pasture — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：綿羊（同款）、羊駝、木柵欄、青草地。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical white sheep, alpaca, wooden fence, green pasture. No text.
```

## 主題 3　拼布被的錯花

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/shapes/shapes_3_%E6%8B%BC%E5%B8%83%E8%A2%AB%E7%9A%84%E9%8C%AF%E8%8A%B1.png)

- **怎麼玩**：阿嬤縫的拼布被有一塊繡錯了；點它，針線拆掉重縫。
- **元件**：葉子布塊（同款）（程式上色）、繡錯的布塊（程式上色）、針插、線軸
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：一床拼布被攤平，4×4 布塊繡著一樣的藍色葉子，一塊繡成三瓣；旁邊插著針的針插與線。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A patchwork quilt laid flat, 4x4 fabric squares each embroidered with the same blue leaf; one has a three-petal motif. A pincushion with needles and thread beside.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——葉子布塊（同款）、繡錯的布塊、針插、線軸——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical embroidered leaf patch, odd three-petal patch, pincushion, thread spool — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：葉子布塊（同款）、繡錯的布塊、針插、線軸。其中「葉子布塊（同款）、繡錯的布塊」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical embroidered leaf patch, odd three-petal patch, pincushion, thread spool. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical embroidered leaf patch, odd three-petal patch. No text.
```

## 主題 4　博物館贗品

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/shapes/shapes_4_%E5%8D%9A%E7%89%A9%E9%A4%A8%E8%B4%97%E5%93%81.png)

- **怎麼玩**：展示櫃一整排青銅小獸，有一隻是仿的；拿放大鏡點它，警鈴輕響。
- **元件**：青銅小鳥（同款）、仿品、玻璃展示櫃、放大鏡
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：博物館玻璃展示櫃三層架上擺著十二件一樣的青銅鳥形小擺件，其中一件尾巴不同；前方有放大鏡。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A museum glass case with three shelves of twelve identical small bronze bird figures, one with a different tail. A magnifying glass in front.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——青銅小鳥（同款）、仿品、玻璃展示櫃、放大鏡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical bronze bird figure, odd bronze bird with different tail, glass display case, magnifying glass — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：青銅小鳥（同款）、仿品、玻璃展示櫃、放大鏡。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical bronze bird figure, odd bronze bird with different tail, glass display case, magnifying glass. No text.
```

## 主題 5　夜市打靶氣球牆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/shapes/shapes_5_%E5%A4%9C%E5%B8%82%E6%89%93%E9%9D%B6%E6%B0%A3%E7%90%83%E7%89%86.png)

- **怎麼玩**：整面氣球都一樣，只有一顆形狀不同；射中它，彩帶噴出來。
- **元件**：圓氣球（同款）（程式上色）、愛心氣球（程式上色）、木板牆、玩具木槍、獎品小熊
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：夜市攤的木板牆上綁滿 4×4 水藍色圓氣球，一顆是愛心形；下方擺著玩具木槍與獎品小熊。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A night-market stall: a wooden board with a 4x4 wall of sky-blue round balloons, one heart-shaped. A toy cork gun and prize teddy below.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓氣球（同款）、愛心氣球、木板牆、玩具木槍、獎品小熊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical round balloon, odd heart-shaped balloon, wooden board, toy cork gun, prize teddy bear — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓氣球（同款）、愛心氣球、木板牆、玩具木槍、獎品小熊。其中「圓氣球（同款）、愛心氣球」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical round balloon, odd heart-shaped balloon, wooden board, toy cork gun, prize teddy bear. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical round balloon, odd heart-shaped balloon. No text.
```
