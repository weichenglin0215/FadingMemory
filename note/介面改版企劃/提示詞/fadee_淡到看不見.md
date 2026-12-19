# 淡到看不見（fadee）— 五個新主題

分類：視覺　·　現況畫面：[fadee.png](../現況/fadee.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 黑底灰色大 E，越來越暗，往開口滑。 |
| 為什麼生硬 | 長時間看純黑畫面有壓力，變暗沒有理由。 |
| 真實生活的行為 | 入夜後認路、看霧裡的招牌、等眼睛適應黑暗。 |
| 換皮時不能犧牲 | 灰階必須精準由程式控制；背景要均勻、不能有雜訊或光暈干擾 E 的對比；周邊裝飾亮度要低、離中央遠。 |

## 主題 1　夜空煙火殘影

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/fadee/fadee_1_%E5%A4%9C%E7%A9%BA%E7%85%99%E7%81%AB%E6%AE%98%E5%BD%B1.png)

- **怎麼玩**：煙火炸成一個梳形，慢慢暗掉；在消失前往開口方向一滑，接著放下一發。
- **元件**：梳形光（程式上色）、均勻夜空、河岸人群剪影
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：深藍均勻夜空，中央一個由光組成的粗 E 形；最下方是淡淡的河岸與人群剪影。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An even deep-blue night sky with a chunky comb-shaped glow in the centre; a faint riverside and crowd silhouette only at the very bottom.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——梳形光、均勻夜空、河岸人群剪影——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — comb-shaped glow, even night sky, riverside crowd silhouette — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：梳形光、均勻夜空、河岸人群剪影。其中「梳形光」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: comb-shaped glow, even night sky, riverside crowd silhouette. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: comb-shaped glow. No text.
```

## 主題 2　霧中燈塔訊號

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/fadee/fadee_2_%E9%9C%A7%E4%B8%AD%E7%87%88%E5%A1%94%E8%A8%8A%E8%99%9F.png)

- **怎麼玩**：燈塔用梳形光打訊號，霧越來越濃；看出方向就把船往那邊開。
- **元件**：梳形剪影（程式上色）、均勻濃霧、小船
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：均勻的淺灰藍濃霧，中央一個比霧稍深的粗 E 形剪影；下方一艘小船與微弱浪線。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Uniform pale grey-blue fog with a chunky comb-shaped silhouette only slightly darker than the fog; a tiny boat and faint wave lines at the bottom.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——梳形剪影、均勻濃霧、小船——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — comb-shaped silhouette, uniform fog, tiny boat — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：梳形剪影、均勻濃霧、小船。其中「梳形剪影」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: comb-shaped silhouette, uniform fog, tiny boat. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: comb-shaped silhouette. No text.
```

## 主題 3　雪地足跡

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/fadee/fadee_3_%E9%9B%AA%E5%9C%B0%E8%B6%B3%E8%B7%A1.png)

- **怎麼玩**：剛下雪，地上有一個淺淺的梳形車轍；雪一直下把它蓋掉，趁還看得見往開口滑雪橇。
- **元件**：梳形雪痕（程式上色）、雪地、小雪橇、雪松
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：均勻雪白地面，中央一個很淺的 E 形凹痕；角落有小雪橇與一棵雪松。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An even white snowfield with a very shallow comb-shaped imprint in the centre; a little sled and one snowy fir in the corner.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——梳形雪痕、雪地、小雪橇、雪松——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — shallow comb-shaped snow imprint, even snowfield, little sled, snowy fir — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：梳形雪痕、雪地、小雪橇、雪松。其中「梳形雪痕」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: shallow comb-shaped snow imprint, even snowfield, little sled, snowy fir. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: shallow comb-shaped snow imprint. No text.
```

## 主題 4　老師的黑板擦

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/fadee/fadee_4_%E8%80%81%E5%B8%AB%E7%9A%84%E9%BB%91%E6%9D%BF%E6%93%A6.png)

- **怎麼玩**：值日生擦黑板，粉筆印越擦越淡；在看不見之前指出開口方向。
- **元件**：粉筆梳形印（程式上色）、墨綠黑板、板擦、粉筆
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）；遮罩揭露（擦掉、掀開、照亮才看得到底下）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：墨綠色均勻黑板，中央一個淡淡的粉筆 E 形印；木框邊放著板擦與三支粉筆。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An even dark-green chalkboard with a faint chalk comb shape in the centre; an eraser and three chalks on the wooden ledge.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——粉筆梳形印、墨綠黑板、板擦、粉筆——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — faint chalk comb shape, dark-green chalkboard, felt eraser, chalk sticks — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：粉筆梳形印、墨綠黑板、板擦、粉筆。其中「粉筆梳形印」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: faint chalk comb shape, dark-green chalkboard, felt eraser, chalk sticks. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: faint chalk comb shape. No text.
```

## 主題 5　深海發光貝

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/fadee/fadee_5_%E6%B7%B1%E6%B5%B7%E7%99%BC%E5%85%89%E8%B2%9D.png)

- **怎麼玩**：潛水艇關掉大燈，海底貝殼排成梳形微微發光；越深越暗，往開口方向划。
- **元件**：梳形微光（程式上色）、深青海水、小潛艇、珊瑚剪影
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：均勻的深青色海水，中央一個低亮度 E 形微光；底部兩側有珊瑚剪影與小潛艇。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Even deep-teal water with a low-luminance comb-shaped glow in the centre, coral silhouettes and a tiny submarine near the bottom corners.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——梳形微光、深青海水、小潛艇、珊瑚剪影——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — low-luminance comb-shaped glow, even deep-teal water, tiny submarine, coral silhouettes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：梳形微光、深青海水、小潛艇、珊瑚剪影。其中「梳形微光」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: low-luminance comb-shaped glow, even deep-teal water, tiny submarine, coral silhouettes. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: low-luminance comb-shaped glow. No text.
```
