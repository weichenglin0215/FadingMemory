# 找正方形（findsquare）— 五個新主題

分類：視覺　·　現況畫面：[findsquare.png](../現況/findsquare.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 深藍圓角方塊裡散著小黃星，點四顆連成正方形。 |
| 為什麼生硬 | 星星太小太像圖示，連線只是細線，找到後沒有成就感。 |
| 真實生活的行為 | 在星空畫星座、釘木樁圍地、四個人拉起一張毯子。 |
| 換皮時不能犧牲 | 四個點必須能精準定位成正方形的角；候選點長得一樣；背景不可有水平垂直線暗示角度。 |

## 主題 1　拉野餐毯的四隻狗

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/findsquare/findsquare_1_%E6%8B%89%E9%87%8E%E9%A4%90%E6%AF%AF%E7%9A%84%E5%9B%9B%E9%9A%BB%E7%8B%97.png)

- **怎麼玩**：草地上一群小狗各咬住毯子一角；點四隻剛好圍成正方形的，毯子「啪」地攤開。
- **元件**：小狗（同款多色）、格子野餐毯、草地與小花
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視起伏草地，十隻小狗散坐各處，其中四隻之間拉起一張格子野餐毯。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a rolling meadow with ten little dogs sitting scattered; four of them stretch a checked picnic blanket between them.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小狗（同款多色）、格子野餐毯、草地與小花——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — little sitting dog, checked picnic blanket, meadow with tiny flowers — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小狗（同款多色）、格子野餐毯、草地與小花。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: little sitting dog, checked picnic blanket, meadow with tiny flowers. No text.
```

## 主題 2　夜空風箏星座

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/findsquare/findsquare_2_%E5%A4%9C%E7%A9%BA%E9%A2%A8%E7%AE%8F%E6%98%9F%E5%BA%A7.png)

- **怎麼玩**：用手指從星星拉出銀線，四顆圍成正方形就變成一只大風箏飛起來。
- **元件**：金色星星（同款）、銀線、放風箏的小孩、山丘
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：柔和的靛藍夜空散著九顆大小一致的金星，四顆間拉著銀線；下方是山丘與放風箏的小孩。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A soft indigo sky with nine equal golden stars, silver threads linking four of them; below, a hill with a child holding a kite string.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——金色星星（同款）、銀線、放風箏的小孩、山丘——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical golden star, silver thread, child with kite string, hill — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：金色星星（同款）、銀線、放風箏的小孩、山丘。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical golden star, silver thread, child with kite string, hill. No text.
```

## 主題 3　考古隊圍繩

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/findsquare/findsquare_3_%E8%80%83%E5%8F%A4%E9%9A%8A%E5%9C%8D%E7%B9%A9.png)

- **怎麼玩**：沙地露出好多木樁，哪四根圍起來是方正的遺跡？點四根，繩子自動拉緊，沙子滑下露出馬賽克。
- **元件**：木樁（同款）、白繩、馬賽克遺跡、刷子
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視沙漠考古現場，十根一樣的木樁散插沙中，四根之間圍著白繩，裡面露出一點馬賽克。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a desert dig with ten identical wooden stakes in the sand, white rope around four of them, a hint of mosaic inside. Brushes and trowel beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——木樁（同款）、白繩、馬賽克遺跡、刷子——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical wooden stake, white rope, ancient mosaic, excavation brush — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：木樁（同款）、白繩、馬賽克遺跡、刷子。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical wooden stake, white rope, ancient mosaic, excavation brush. No text.
```

## 主題 4　池塘四腳蓮亭

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/findsquare/findsquare_4_%E6%B1%A0%E5%A1%98%E5%9B%9B%E8%85%B3%E8%93%AE%E4%BA%AD.png)

- **怎麼玩**：荷葉上坐著小青蛙；點四隻排成方形的，牠們合唱，中間升起一座亭子。
- **元件**：坐在荷葉上的青蛙、小亭、水面漣漪
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視綠色池塘，九片荷葉各坐一隻小青蛙，四隻圍成斜方形，中央水面映著小亭。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a green pond, nine lily pads each with a tiny frog, four forming a tilted square, a small pavilion reflection in the middle.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——坐在荷葉上的青蛙、小亭、水面漣漪——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — frog on lily pad, small pavilion, pond ripples — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：坐在荷葉上的青蛙、小亭、水面漣漪。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: frog on lily pad, small pavilion, pond ripples. No text.
```

## 主題 5　裁縫師的粉片記號

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/findsquare/findsquare_5_%E8%A3%81%E7%B8%AB%E5%B8%AB%E7%9A%84%E7%B2%89%E7%89%87%E8%A8%98%E8%99%9F.png)

- **怎麼玩**：布上散著珠針，哪四根圍出正方口袋？點四根，縫紉線繞一圈把口袋縫上。
- **元件**：珠針（同款）、丹寧布、剪刀、粉片
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：深藍丹寧布上散著十支彩頭珠針，四支間用粉片畫出斜方形虛線；旁邊有剪刀、粉片與布尺。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Deep-blue denim fabric with ten pearl-headed pins, chalk dashes linking four into a tilted square; scissors, tailor chalk and tape beside.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——珠針（同款）、丹寧布、剪刀、粉片——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — pearl-headed sewing pin, denim fabric, fabric scissors, tailor chalk — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：珠針（同款）、丹寧布、剪刀、粉片。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: pearl-headed sewing pin, denim fabric, fabric scissors, tailor chalk. No text.
```
