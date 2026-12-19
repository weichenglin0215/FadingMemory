# 色票排隊（huesort）— 五個新主題

分類：視覺　·　現況畫面：[huesort.png](../現況/huesort.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 九個圓角長方色塊左右交錯往下排。 |
| 為什麼生硬 | 懸浮的長方塊沒有身分，看不出為什麼要左右錯開。 |
| 真實生活的行為 | 整理毛巾、線軸、色鉛筆時，一眼看出「這個插錯位置」。 |
| 換皮時不能犧牲 | 九塊上下漸層、左右交錯且彼此不相鄰；每塊要有平整色面；揭曉時能往中間靠攏貼在一起。 |

## 主題 1　一枝春竹九片葉

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/huesort/huesort_1_%E4%B8%80%E6%9E%9D%E6%98%A5%E7%AB%B9%E4%B9%9D%E7%89%87%E8%91%89.png)

- **怎麼玩**：竹竿左右長出九片葉，由嫩綠到深青，有一片接錯了；點它，葉子落下，對的葉子重新長出來。
- **元件**：竹葉（9 片同款）（程式上色）、竹竿、遠山
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：一根筆直的翠竹從下往上立在畫面中央，左右交錯長出九片大葉，葉色由上到下從嫩黃綠漸變到深青；背景是宣紙與淡淡遠山。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: One straight bamboo stalk stands in the centre with nine large leaves growing alternately left and right, shifting from yellow-green at the top to deep teal at the bottom. Rice-paper background with faint distant hills.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——竹葉（9 片同款）、竹竿、遠山——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical large bamboo leaf, bamboo stalk, distant misty hills — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：竹葉（9 片同款）、竹竿、遠山。其中「竹葉（9 片同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical large bamboo leaf, bamboo stalk, distant misty hills. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical large bamboo leaf. No text.
```

## 主題 2　繡坊線軸架

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/huesort/huesort_2_%E7%B9%A1%E5%9D%8A%E7%B7%9A%E8%BB%B8%E6%9E%B6.png)

- **怎麼玩**：繡娘的木架左右插著九軸絲線，順著顏色排，有一軸放錯；點它，線軸轉一圈抽走。
- **元件**：絲線軸（9 軸同款）（程式上色）、直立木架、繡繃牡丹
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：繡坊牆上的直立木架，左右交錯橫插九軸絲線，由粉到紫漸層；旁邊繡繃上有一朵繡到一半的牡丹。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A vertical wooden rack on an embroidery studio wall with nine horizontal silk spools pegged alternately left and right, grading from pink to violet. An embroidery hoop with a half-finished peony beside it.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——絲線軸（9 軸同款）、直立木架、繡繃牡丹——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical silk thread spool, vertical wooden rack, embroidery hoop with peony — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：絲線軸（9 軸同款）、直立木架、繡繃牡丹。其中「絲線軸（9 軸同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical silk thread spool, vertical wooden rack, embroidery hoop with peony. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical silk thread spool. No text.
```

## 主題 3　雲海石階

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/huesort/huesort_3_%E9%9B%B2%E6%B5%B7%E7%9F%B3%E9%9A%8E.png)

- **怎麼玩**：九塊浮石左右錯落通往山頂小亭，石頭的顏色是晨光漸層；點出顏色突兀的那塊，它沉下去、小人才走得上去。
- **元件**：浮石（9 塊同款）（程式上色）、山頂涼亭、旅人、雲海
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：清晨雲海上，九塊扁平浮石左右交錯往上延伸，由下方的藍漸變到上方的暖橘；山頂有一座小涼亭，下方站著一個旅人。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sea of morning clouds with nine flat floating stones zigzagging upward, grading from blue at the bottom to warm orange at the top. A tiny pavilion at the summit, a traveller at the bottom.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——浮石（9 塊同款）、山頂涼亭、旅人、雲海——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical flat floating stone, small pavilion, traveller, sea of clouds — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：浮石（9 塊同款）、山頂涼亭、旅人、雲海。其中「浮石（9 塊同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical flat floating stone, small pavilion, traveller, sea of clouds. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical flat floating stone. No text.
```

## 主題 4　染坊晾毛巾

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/huesort/huesort_4_%E6%9F%93%E5%9D%8A%E6%99%BE%E6%AF%9B%E5%B7%BE.png)

- **怎麼玩**：溫泉旅館後院，九條毛巾左右晾在繩梯上，漸層排好；有一條洗壞了，點它就被風吹走換新。
- **元件**：毛巾（9 條同款）（程式上色）、梯形晾架、木盆熱水、竹籬
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫泉旅館後院的木梯形晾架，左右交錯掛著九條小毛巾，由黃到紅漸層，下方木盆冒著熱氣，背景是竹籬與山。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Backyard of a hot-spring inn: a ladder-like drying rack with nine small towels hung alternately left and right, grading yellow to red. A steaming wooden tub below, bamboo fence and hills behind.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——毛巾（9 條同款）、梯形晾架、木盆熱水、竹籬——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical hanging towel, ladder drying rack, steaming wooden tub, bamboo fence — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：毛巾（9 條同款）、梯形晾架、木盆熱水、竹籬。其中「毛巾（9 條同款）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical hanging towel, ladder drying rack, steaming wooden tub, bamboo fence. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: identical hanging towel. No text.
```

## 主題 5　彩虹抽屜藥櫃

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/huesort/huesort_5_%E5%BD%A9%E8%99%B9%E6%8A%BD%E5%B1%9C%E8%97%A5%E6%AB%83.png)

- **怎麼玩**：老中藥鋪的九格抽屜左右拉開，裡面鋪著漸層色紙；哪一格的紙放錯了？點它，抽屜咻地關上。
- **元件**：抽屜裡的色紙（程式上色）、拉開的抽屜、藥櫃、小瓷罐
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：中藥鋪風格的木櫃正面，九個抽屜左右交錯拉出一半，露出裡面平鋪的漸層色紙，由青綠到靛藍；櫃頂擺著小瓷罐。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Front of an apothecary cabinet, nine drawers pulled half open alternately left and right, each lined with flat coloured paper grading from teal to indigo. Small porcelain jars on top.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——抽屜裡的色紙、拉開的抽屜、藥櫃、小瓷罐——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — flat coloured drawer lining, pulled-out drawer, apothecary cabinet, small porcelain jars — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：抽屜裡的色紙、拉開的抽屜、藥櫃、小瓷罐。其中「抽屜裡的色紙」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: flat coloured drawer lining, pulled-out drawer, apothecary cabinet, small porcelain jars. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: flat coloured drawer lining. No text.
```
