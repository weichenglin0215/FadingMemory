# 面積一樣大（area）— 五個新主題

分類：目測　·　現況畫面：[area.png](../現況/area.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 黃色題目圖形與綠色圖形，左下角十字箭頭縮放。 |
| 為什麼生硬 | 兩個純幾何圖形，像數學課，沒有想要「一樣多」的理由。 |
| 真實生活的行為 | 兩人分披薩與蛋餅、吹一樣大的影子、攤兩張一樣大的蛋皮。 |
| 換皮時不能犧牲 | 只靠外輪廓判斷，表面花紋要稀疏均勻；形狀不同；以中心縮放；把手在左下角。 |

## 主題 1　鐵板攤蛋餅

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/area/area_1_%E9%90%B5%E6%9D%BF%E6%94%A4%E8%9B%8B%E9%A4%85.png)

- **怎麼玩**：上面是客人那張，拖把手把下面的蛋餅攤到一樣大，鍋鏟一翻送出去。
- **元件**：方形蛋餅、可縮放圓蛋餅、鐵板、木把手
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：黑色大鐵板俯視，上方一張方形蛋餅，下方一張圓形蛋餅，左下木把手；油光與蔥花稀疏。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a black griddle, a squarish egg crepe above and a round crepe below with a wooden handle at lower left, sparse chives.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——方形蛋餅、可縮放圓蛋餅、鐵板、木把手——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — squarish egg crepe, resizable round crepe, black griddle, wooden handle — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：方形蛋餅、可縮放圓蛋餅、鐵板、木把手。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: squarish egg crepe, resizable round crepe, black griddle, wooden handle. No text.
```

## 主題 2　兩群一樣多的羊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/area/area_2_%E5%85%A9%E7%BE%A4%E4%B8%80%E6%A8%A3%E5%A4%9A%E7%9A%84%E7%BE%8A.png)

- **怎麼玩**：太陽底下兩片草原，拉大你的羊群讓影子跟上面那群一樣大。
- **元件**：三角羊群、愛心羊群、牧羊杖把手、草原
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視嫩綠草原，上方一團三角形白色羊群，下方一團愛心形羊群，左下牧羊杖。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of soft green meadow, a triangular flock of white sheep above and a heart-shaped flock below, a shepherd crook handle at lower left.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——三角羊群、愛心羊群、牧羊杖把手、草原——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — triangular flock of sheep, heart-shaped flock, shepherd crook handle, meadow — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：三角羊群、愛心羊群、牧羊杖把手、草原。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: triangular flock of sheep, heart-shaped flock, shepherd crook handle, meadow. No text.
```

## 主題 3　拼布師傅裁布

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/area/area_3_%E6%8B%BC%E5%B8%83%E5%B8%AB%E5%82%85%E8%A3%81%E5%B8%83.png)

- **怎麼玩**：把下面的布塊放大到跟上面一樣多布料，縫紉機噠噠縫成一塊。
- **元件**：星形布塊、六角布塊、縫線邊、木鈕扣把手
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：淺木桌上一塊星形黃布與一塊六角綠布，邊緣縫線，量尺捲成圈；左下木鈕扣把手。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A pale wooden table with a star-shaped yellow fabric piece and a hexagonal green piece, stitched edges, coiled tape; a wooden button handle at lower left.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——星形布塊、六角布塊、縫線邊、木鈕扣把手——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — star-shaped fabric piece, hexagonal fabric piece, stitched edge, wooden button handle — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：星形布塊、六角布塊、縫線邊、木鈕扣把手。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: star-shaped fabric piece, hexagonal fabric piece, stitched edge, wooden button handle. No text.
```

## 主題 4　史前壁畫地盤

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/area/area_4_%E5%8F%B2%E5%89%8D%E5%A3%81%E7%95%AB%E5%9C%B0%E7%9B%A4.png)

- **怎麼玩**：兩族部落要一樣大的地盤，拖火把把下面的洞穴光圈放大。
- **元件**：獸皮、火光亮區、火把把手、古老手印
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：赭石岩壁，上方一塊不規則獸皮，下方一圈橢圓火光照亮區，左下火把；古樸手印。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An ochre rock wall with an irregular animal hide above and an oval pool of torchlight below, a torch handle at lower left, ancient handprints.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——獸皮、火光亮區、火把把手、古老手印——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — animal hide, oval pool of torchlight, torch handle, ancient handprints — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：獸皮、火光亮區、火把把手、古老手印。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: animal hide, oval pool of torchlight, torch handle, ancient handprints. No text.
```

## 主題 5　果凍雙胞胎

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/area/area_5_%E6%9E%9C%E5%87%8D%E9%9B%99%E8%83%9E%E8%83%8E.png)

- **怎麼玩**：下面的果凍吹大到跟上面的一樣多，兩個小孩才不會吵。
- **元件**：黃色梯形果凍、綠色三角果凍、小湯匙把手、盤子
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：粉色餐桌俯視，上方一塊黃色梯形果凍，下方綠色圓角三角果凍，都亮晶晶；左下小湯匙把手。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a pink table, a yellow trapezoid jelly above and a green rounded-triangle jelly below, both glossy; a little spoon handle at lower left.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——黃色梯形果凍、綠色三角果凍、小湯匙把手、盤子——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — yellow trapezoid jelly, green rounded-triangle jelly, small spoon handle, serving plate — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：黃色梯形果凍、綠色三角果凍、小湯匙把手、盤子。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: yellow trapezoid jelly, green rounded-triangle jelly, small spoon handle, serving plate. No text.
```
