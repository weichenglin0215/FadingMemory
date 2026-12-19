# 照抄曲線（copycurve）— 五個新主題

分類：手感　·　現況畫面：[copycurve.png](../現況/copycurve.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 左右兩個長方格，左邊綠色曲線、右邊空格加端點。 |
| 為什麼生硬 | 像考卷的描圖題，線條沒有粗細、質地，畫完也沒有成品。 |
| 真實生活的行為 | 臨摹書法、照著圖樣繡花、擠奶油花邊、彎鐵絲。 |
| 換皮時不能犧牲 | 左右兩格等大、端點位置一致；線條要連續；放開才判定；疊合比對時兩條線要分得出來。 |

## 主題 1　蛋糕師傅的奶油花邊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/copycurve/copycurve_1_%E8%9B%8B%E7%B3%95%E5%B8%AB%E5%82%85%E7%9A%84%E5%A5%B6%E6%B2%B9%E8%8A%B1%E9%82%8A.png)

- **怎麼玩**：左邊是師傅擠好的花邊，右邊換你拿擠花袋一筆擠完；疊上去比像不像。
- **元件**：奶油曲線（程式上色）、擠花袋、長方蛋糕、端點水果
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：兩個長方形蛋糕並排，左邊有一條粉紅奶油曲線，右邊擠花袋正擠出一半；兩端各有草莓與藍莓。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Two rectangular cakes side by side, the left with a pink piped cream curve, the right being piped halfway with a piping bag; strawberry and blueberry at the ends.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——奶油曲線、擠花袋、長方蛋糕、端點水果——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — piped cream curve, piping bag, rectangular cake, fruit end markers — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：奶油曲線、擠花袋、長方蛋糕、端點水果。其中「奶油曲線」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: piped cream curve, piping bag, rectangular cake, fruit end markers. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: piped cream curve. No text.
```

## 主題 2　刺繡圖樣

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/copycurve/copycurve_2_%E5%88%BA%E7%B9%A1%E5%9C%96%E6%A8%A3.png)

- **怎麼玩**：照著左邊圖樣，右邊一針一針把絲線繡過去。
- **元件**：綠藤繡線（程式上色）、繡花針與線、木框亞麻布、線軸
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木繡繃夾著兩塊並排亞麻布，左邊已繡好綠藤曲線與小葉，右邊針正牽著線；線軸在旁。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Two linen panels side by side in wooden frames, the left embroidered with a green vine curve and leaves, the right with a needle mid-stitch; thread spools beside.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——綠藤繡線、繡花針與線、木框亞麻布、線軸——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — embroidered green vine, needle and thread, framed linen, thread spool — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：綠藤繡線、繡花針與線、木框亞麻布、線軸。其中「綠藤繡線」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: embroidered green vine, needle and thread, framed linen, thread spool. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: embroidered green vine. No text.
```

## 主題 3　雲霄飛車軌道

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/copycurve/copycurve_3_%E9%9B%B2%E9%9C%84%E9%A3%9B%E8%BB%8A%E8%BB%8C%E9%81%93.png)

- **怎麼玩**：照設計圖把鐵軌彎出來，完成後小車轟隆衝過去。
- **元件**：設計藍圖、彩色鋼軌（程式上色）、雲霄飛車、支柱
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：遊樂園，左邊藍圖板上畫著雲霄飛車曲線，右邊空地已有一半彩色鋼軌與支柱，小車等在起點。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An amusement park, a blueprint board on the left showing a coaster curve, on the right half-built colourful rails with supports, a little coaster car waiting at the start.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——設計藍圖、彩色鋼軌、雲霄飛車、支柱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — blueprint board, colourful rail track, coaster car, support posts — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：設計藍圖、彩色鋼軌、雲霄飛車、支柱。其中「彩色鋼軌」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: blueprint board, colourful rail track, coaster car, support posts. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: colourful rail track. No text.
```

## 主題 4　沙畫瓶的流沙線

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/copycurve/copycurve_4_%E6%B2%99%E7%95%AB%E7%93%B6%E7%9A%84%E6%B5%81%E6%B2%99%E7%B7%9A.png)

- **怎麼玩**：左瓶是範本，用細嘴漏斗在右瓶玻璃上流出一樣的沙線。
- **元件**：流沙曲線（程式上色）、玻璃沙瓶、細嘴漏斗、彩沙碗
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：兩只長方玻璃瓶並排裝著淺沙，左瓶有一道靛藍流沙曲線，右瓶細漏斗正流下藍沙；旁邊彩沙碗。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Two rectangular glass panels of pale sand side by side, left with an indigo sand curve, right with a fine funnel pouring blue sand; bowls of coloured sand below.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——流沙曲線、玻璃沙瓶、細嘴漏斗、彩沙碗——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — flowing sand curve, glass sand panel, fine funnel, bowls of coloured sand — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：流沙曲線、玻璃沙瓶、細嘴漏斗、彩沙碗。其中「流沙曲線」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: flowing sand curve, glass sand panel, fine funnel, bowls of coloured sand. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: flowing sand curve. No text.
```

## 主題 5　追蝴蝶的小狗腳印

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/copycurve/copycurve_5_%E8%BF%BD%E8%9D%B4%E8%9D%B6%E7%9A%84%E5%B0%8F%E7%8B%97%E8%85%B3%E5%8D%B0.png)

- **怎麼玩**：左邊是狗狗昨天走的路線，右邊帶牠在雪地上踩出一樣的腳印。
- **元件**：腳印路線（程式上色）、小狗、狗屋、骨頭
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：兩塊並排的方形雪地，左邊一串彎曲腳印從狗屋到骨頭，右邊小狗走到一半回頭看。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Two square snowy yards side by side, the left with a curvy trail of paw prints from kennel to bone, the right with a puppy halfway looking back.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——腳印路線、小狗、狗屋、骨頭——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — paw print trail, puppy, kennel, bone — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：腳印路線、小狗、狗屋、骨頭。其中「腳印路線」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: paw print trail, puppy, kennel, bone. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: paw print trail. No text.
```
