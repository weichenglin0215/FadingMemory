# 手電筒猜圖（flashlight）— 五個新主題

分類：視覺　·　現況畫面：[flashlight.png](../現況/flashlight.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 全黑方塊、一圈光、下方四個選項方格。 |
| 為什麼生硬 | 黑幕只是遮罩，光圈邊緣很假；手指與光沒有「拿著手電筒」的關係。 |
| 真實生活的行為 | 停電找東西、刮開霧玻璃、撥開沙子：一點一點露出來，在腦中拼全貌。 |
| 換皮時不能犧牲 | 光圈跟著手指、露出範圍要小；圖案由程式放入，底板要空白乾淨；四個選項在最下面。 |

## 主題 1　閣樓停電尋寶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/flashlight/flashlight_1_%E9%96%A3%E6%A8%93%E5%81%9C%E9%9B%BB%E5%B0%8B%E5%AF%B6.png)

- **怎麼玩**：拖著手電筒照閣樓的牆，光圈裡看得到老海報的一角；猜出是什麼，點下面的木牌。
- **元件**：大空白畫布、手電筒與光束、四塊木牌、舊皮箱
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：昏暗但溫暖的閣樓，一束手電筒光照在中央大畫布上露出一圈明亮；前方木箱、皮箱剪影，下方四塊空白木牌。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dim but warm attic, a flashlight beam lights one bright circle on a big blank canvas; silhouettes of trunks in front, four blank wooden plaques at the bottom.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大空白畫布、手電筒與光束、四塊木牌、舊皮箱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large blank canvas, flashlight with beam, four blank wooden plaques, old trunks — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大空白畫布、手電筒與光束、四塊木牌、舊皮箱。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large blank canvas, flashlight with beam, four blank wooden plaques, old trunks. No text.
```

## 主題 2　起霧的浴室鏡

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/flashlight/flashlight_2_%E8%B5%B7%E9%9C%A7%E7%9A%84%E6%B5%B4%E5%AE%A4%E9%8F%A1.png)

- **怎麼玩**：用手掌擦霧氣，擦到哪裡看到哪裡，過幾秒又起霧；猜出鏡子裡的圖。
- **元件**：起霧大圓鏡、擦開的痕跡、四塊空白香皂、水珠
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮浴室，大圓鏡蒙著白霧，中間擦出一塊清楚的痕跡；下方洗手台上四塊空白香皂。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright bathroom with a large round fogged mirror, one clear wiped streak in the middle; four blank soap bars on the washbasin below.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——起霧大圓鏡、擦開的痕跡、四塊空白香皂、水珠——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large fogged round mirror, clear wiped streak, four blank soap bars, water droplets — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：起霧大圓鏡、擦開的痕跡、四塊空白香皂、水珠。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large fogged round mirror, clear wiped streak, four blank soap bars, water droplets. No text.
```

## 主題 3　考古刷沙

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/flashlight/flashlight_3_%E8%80%83%E5%8F%A4%E5%88%B7%E6%B2%99.png)

- **怎麼玩**：拿刷子刷開細沙，底下的石刻一塊塊露出；猜出圖案就蓋上考古章。
- **元件**：細沙覆蓋面、石板、大毛刷、四張拓片紙
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視沙坑，木框內平鋪細沙，刷開一片露出灰石板的一角；旁邊大毛刷，下方四張空白拓片紙。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of an excavation pit: fine sand in a wooden frame, brushed aside to reveal part of a grey stone slab; a wide brush, four blank rubbing papers below.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——細沙覆蓋面、石板、大毛刷、四張拓片紙——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — fine sand layer, grey stone slab, wide soft brush, four blank rubbing papers — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：細沙覆蓋面、石板、大毛刷、四張拓片紙。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: fine sand layer, grey stone slab, wide soft brush, four blank rubbing papers. No text.
```

## 主題 4　鑰匙孔看派對

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/flashlight/flashlight_4_%E9%91%B0%E5%8C%99%E5%AD%94%E7%9C%8B%E6%B4%BE%E5%B0%8D.png)

- **怎麼玩**：把眼睛湊近門板移動鑰匙孔，孔裡有光有影；猜門後面是什麼。
- **元件**：藍色木門、發光鑰匙孔、四個空白門牌、黃銅門把
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；視差景深（前中後景分層，跟著手指微微位移）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：一扇厚重的藍色木門佔滿畫面，一個放大的鑰匙孔透出暖黃光與彩色片段；門下方掛著四個空白門牌。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A heavy blue wooden door fills the screen, one enlarged keyhole glows with warm light and colourful fragments; four blank door tags hang below.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——藍色木門、發光鑰匙孔、四個空白門牌、黃銅門把——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — heavy blue wooden door, glowing enlarged keyhole, four blank door tags, brass door knob — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：藍色木門、發光鑰匙孔、四個空白門牌、黃銅門把。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: heavy blue wooden door, glowing enlarged keyhole, four blank door tags, brass door knob. No text.
```

## 主題 5　深海探照燈

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/flashlight/flashlight_5_%E6%B7%B1%E6%B5%B7%E6%8E%A2%E7%85%A7%E7%87%88.png)

- **怎麼玩**：潛水艇的探照燈掃過海床，照到沉船的一部分；猜出沉了什麼，按下聲納鈕。
- **元件**：小潛艇、探照燈光圈、海床、四個空白圓儀表
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：深青海底，小潛艇從右上射出一圈光照在沙床上露出部分物件；下方四個空白圓形儀表。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A deep-teal seabed; a small submarine at the upper right throws a circle of light on the sand revealing part of an object. Four blank round gauges at the bottom.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小潛艇、探照燈光圈、海床、四個空白圓儀表——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — small submarine, searchlight circle, sandy seabed, four blank round gauges — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小潛艇、探照燈光圈、海床、四個空白圓儀表。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: small submarine, searchlight circle, sandy seabed, four blank round gauges. No text.
```
