# 相同嗎？（same）— 五個新主題

分類：記憶　·　現況畫面：[same.png](../現況/same.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 上下兩個方框、相同／不相同兩個按鈕。 |
| 為什麼生硬 | 框框像表單，「出現再消失」沒有原因。 |
| 真實生活的行為 | 翻照片比對、餐廳送餐核對點單、找雙胞胎。 |
| 換皮時不能犧牲 | 第一個先出現再蓋住，第二個才出現；兩物同大小同位置感；兩個答案鍵要有明顯圖示差別。 |

## 主題 1　拍立得比對員

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/same/same_1_%E6%8B%8D%E7%AB%8B%E5%BE%97%E6%AF%94%E5%B0%8D%E5%93%A1.png)

- **怎麼玩**：第一張照片翻面蓋起來，第二張剛洗出來，一樣就按勾章，不一樣按叉章。
- **元件**：背面拍立得、照片內容物（程式上色）、勾印章、叉印章
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；遮罩揭露（擦掉、掀開、照亮才看得到底下）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木桌上上方一張背面朝上的拍立得，下方一張拍到草莓蛋糕的照片；最底兩顆木章勾與叉。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A wooden table with one polaroid face-down above and one showing a strawberry cupcake below; two wooden stamps with check and cross at the bottom.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——背面拍立得、照片內容物、勾印章、叉印章——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — face-down polaroid, photo subject, check stamp, cross stamp — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：背面拍立得、照片內容物、勾印章、叉印章。其中「照片內容物」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: face-down polaroid, photo subject, check stamp, cross stamp. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: photo subject. No text.
```

## 主題 2　餐廳出餐檢查

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/same/same_2_%E9%A4%90%E5%BB%B3%E5%87%BA%E9%A4%90%E6%AA%A2%E6%9F%A5.png)

- **怎麼玩**：客人點的菜蓋上銀蓋，廚房送來的這盤一樣嗎？對就搖鈴，錯就退回。
- **元件**：銀餐蓋、盤中餐點（程式上色）、綠鈴、紅退回牌
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：出餐窗口上層一個蓋著銀蓋的盤子，下層一盤歐姆蛋；左邊綠色鈴、右邊紅色退回箭頭牌。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A kitchen pass with a silver cloche on the upper shelf and a plated dish below; a green bell on the left and a red return-arrow sign on the right.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——銀餐蓋、盤中餐點、綠鈴、紅退回牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — silver cloche, plated dish, green bell button, red return sign — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：銀餐蓋、盤中餐點、綠鈴、紅退回牌。其中「盤中餐點」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: silver cloche, plated dish, green bell button, red return sign. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: plated dish. No text.
```

## 主題 3　森林雙胞胎偵探

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/same/same_3_%E6%A3%AE%E6%9E%97%E9%9B%99%E8%83%9E%E8%83%8E%E5%81%B5%E6%8E%A2.png)

- **怎麼玩**：小動物躲進樹洞，另一隻探頭出來；是同一隻嗎？點頭或搖頭。
- **元件**：圓樹洞、葉片門簾、探頭動物（程式上色）、葉形按鈕
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：大樹幹上下兩個圓樹洞，上洞被葉子遮住，下洞探出一隻戴帽小貓；底下兩片葉牌笑臉與搖頭。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A big tree trunk with two round hollows, the upper covered by leaves, a kitten peeking from the lower; two leaf signs with check and cross below.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓樹洞、葉片門簾、探頭動物、葉形按鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round tree hollow, leaf curtain, peeking animal, leaf-shaped buttons — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓樹洞、葉片門簾、探頭動物、葉形按鈕。其中「探頭動物」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round tree hollow, leaf curtain, peeking animal, leaf-shaped buttons. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: peeking animal. No text.
```

## 主題 4　海關行李掃描

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/same/same_4_%E6%B5%B7%E9%97%9C%E8%A1%8C%E6%9D%8E%E6%8E%83%E6%8F%8F.png)

- **怎麼玩**：第一件行李掃完關燈，第二件通過輸送帶，內容一樣就放行。
- **元件**：掃描螢幕、行李內物輪廓（程式上色）、輸送帶、紅綠大鈕
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：機場輸送帶上下兩台圓角掃描螢幕，上面關著，下面顯示行李內的小鴨輪廓；綠燈與紅燈大鈕。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An airport scanner with two rounded screens, the upper one off, the lower showing a duck silhouette inside a suitcase; big green and red light buttons.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——掃描螢幕、行李內物輪廓、輸送帶、紅綠大鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — rounded scanner screen, item silhouette in suitcase, conveyor belt, big green and red buttons — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：掃描螢幕、行李內物輪廓、輸送帶、紅綠大鈕。其中「行李內物輪廓」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: rounded scanner screen, item silhouette in suitcase, conveyor belt, big green and red buttons. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: item silhouette in suitcase. No text.
```

## 主題 5　魔術帽變變變

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/same/same_5_%E9%AD%94%E8%A1%93%E5%B8%BD%E8%AE%8A%E8%AE%8A%E8%AE%8A.png)

- **怎麼玩**：第一頂帽子吞了東西，第二頂冒出東西；是同一個就鼓掌，不是就丟番茄。
- **元件**：魔術帽、冒出的物件（程式上色）、拍手按鈕、番茄按鈕
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：舞台紅幕前兩頂魔術帽，上方帽口朝下，下方帽子冒出一隻彩色風箏魚；拍手與番茄圖示鈕。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A stage with two magician hats, the upper turned down, the lower with a colourful fish popping out amid sparkles; clapping-hands and tomato buttons.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——魔術帽、冒出的物件、拍手按鈕、番茄按鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — magician hat, object popping out, clapping button, tomato button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：魔術帽、冒出的物件、拍手按鈕、番茄按鈕。其中「冒出的物件」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: magician hat, object popping out, clapping button, tomato button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: object popping out. No text.
```
