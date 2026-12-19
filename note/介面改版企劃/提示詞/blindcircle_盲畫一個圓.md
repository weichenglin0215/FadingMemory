# 盲畫一個圓（blindcircle）— 五個新主題

分類：手感　·　現況畫面：[blindcircle.png](../現況/blindcircle.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 圓心十字、右下角起點、消失的虛線。 |
| 為什麼生硬 | 空白畫面加十字，像座標紙；筆跡消失沒有原因。 |
| 真實生活的行為 | 圓規沾水畫圈、指尖在起霧玻璃畫圓、溜冰繞圈。 |
| 換皮時不能犧牲 | 只能看到圓心與起點；不可出現任何圓形參考物（會作弊）；筆跡會消失；起點圓心距離固定。 |

## 主題 1　起霧的玻璃窗

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/blindcircle/blindcircle_1_%E8%B5%B7%E9%9C%A7%E7%9A%84%E7%8E%BB%E7%92%83%E7%AA%97.png)

- **怎麼玩**：手指在霧氣上畫圓，霧氣很快又補上；畫完整圈窗戶會露出彩虹。
- **元件**：起霧玻璃、圓心水珠、指印起點、擦痕
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：起霧的玻璃窗充滿畫面，中央一顆水珠當圓心，右下方一枚指印起點，後面拖一小段清楚的擦痕；窗外模糊街景。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A fogged window fills the frame, one droplet as centre, a fingerprint start at lower right, a short clear wiped trail behind the finger; blurred city outside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——起霧玻璃、圓心水珠、指印起點、擦痕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — fogged glass, centre droplet, fingerprint start, wiped trail — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：起霧玻璃、圓心水珠、指印起點、擦痕。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: fogged glass, centre droplet, fingerprint start, wiped trail. No text.
```

## 主題 2　溜冰場燈光秀

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/blindcircle/blindcircle_2_%E6%BA%9C%E5%86%B0%E5%A0%B4%E7%87%88%E5%85%89%E7%A7%80.png)

- **怎麼玩**：溜冰選手繞著燈柱滑一圈，冰痕馬上被雪花蓋掉；評審給圓度分。
- **元件**：溜冰選手、中央小旗、短冰痕、雪花
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：夜藍冰面俯視，中央一支小旗，右下方一位溜冰女孩身後留一段發亮冰痕，聚光燈斜照。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a pale blue ice rink, a small flag at the centre, a skating girl at lower right leaving a short glowing trail, spotlight from the side.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——溜冰選手、中央小旗、短冰痕、雪花——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ice skater, centre flag, short ice trail, snowflakes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：溜冰選手、中央小旗、短冰痕、雪花。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ice skater, centre flag, short ice trail, snowflakes. No text.
```

## 主題 3　沙漠裡的駱駝繞井

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/blindcircle/blindcircle_3_%E6%B2%99%E6%BC%A0%E8%A3%A1%E7%9A%84%E9%A7%B1%E9%A7%9D%E7%B9%9E%E4%BA%95.png)

- **怎麼玩**：駱駝繞著水井走一圈，風沙把腳印吹掉；走得圓，綠洲就開花。
- **元件**：駱駝、石井、腳印、沙紋
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：沙丘俯視，中央小石井，右下一隻駱駝與身後幾個腳印，風紋橫過沙面。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of desert sand, a small stone well in the centre, a camel at lower right with only a few footprints behind, wind ripples across the sand.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——駱駝、石井、腳印、沙紋——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — camel, stone well, footprints, wind-rippled sand — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：駱駝、石井、腳印、沙紋。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: camel, stone well, footprints, wind-rippled sand. No text.
```

## 主題 4　太空人繞星球

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/blindcircle/blindcircle_4_%E5%A4%AA%E7%A9%BA%E4%BA%BA%E7%B9%9E%E6%98%9F%E7%90%83.png)

- **怎麼玩**：推著太空人繞行星走一圈軌道，尾焰一下就散掉；軌道越圓星球越亮。
- **元件**：太空人、小星球、短尾焰、星點
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫暖星空，中央一顆小星球，右下方太空人背包噴著短短尾焰；其餘只有散落星點。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Warm starry space, one tiny planet at the centre, an astronaut at lower right with a short jet trail, only scattered stars elsewhere.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——太空人、小星球、短尾焰、星點——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — astronaut, tiny planet, short jet trail, scattered stars — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：太空人、小星球、短尾焰、星點。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: astronaut, tiny planet, short jet trail, scattered stars. No text.
```

## 主題 5　醬汁畫盤

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/blindcircle/blindcircle_5_%E9%86%AC%E6%B1%81%E7%95%AB%E7%9B%A4.png)

- **怎麼玩**：拿醬汁瓶沿著主菜畫一圈，醬汁會滲進盤子看不見；端上桌主廚試吃打分。
- **元件**：醬汁瓶、中央主菜、短醬痕、方石板盤
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：方形黑石板盤充滿畫面，中央一小塊主菜，右下方醬汁瓶嘴拖著一小段紅醬；旁邊香草葉。
畫風：厚塗油畫：看得到筆觸與顏料厚度、暖色光。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A square dark slate plate fills the frame, a small bite in the centre, a sauce bottle tip at lower right leaving a short red trail; herb leaves.
Style: thick impasto oil painting, visible brush strokes and paint relief, warm light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——醬汁瓶、中央主菜、短醬痕、方石板盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sauce bottle, small centre bite, short sauce trail, square slate plate — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：醬汁瓶、中央主菜、短醬痕、方石板盤。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sauce bottle, small centre bite, short sauce trail, square slate plate. No text.
```
