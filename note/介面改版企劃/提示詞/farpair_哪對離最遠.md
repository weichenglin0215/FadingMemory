# 哪對離最遠（farpair）— 五個新主題

分類：目測　·　現況畫面：[farpair.png](../現況/farpair.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白底上幾對同色圓點。 |
| 為什麼生硬 | 純色點散佈，沒有「一對」的故事。 |
| 真實生活的行為 | 找出離最遠的情侶、走散的母子、放風箏的人與風箏。 |
| 換皮時不能犧牲 | 同對同色同形、所有物件同大小；距離以物件中心計；背景不可有透視、格線；中心清楚。 |

## 主題 1　走散的手套

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/farpair/farpair_1_%E8%B5%B0%E6%95%A3%E7%9A%84%E6%89%8B%E5%A5%97.png)

- **怎麼玩**：雪地裡每雙手套都散了，哪一雙離最遠？點牠們，毛線會拉起來量給你看。
- **元件**：毛線手套（每色一對）（程式上色）、雪地、量距毛線
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：柔白雪地上五雙不同色毛線手套散落四處，沒有腳印與線條；少許雪花。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Soft white snow with five pairs of knitted mittens in different colours scattered, no lines or tracks; a few snowflakes.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——毛線手套（每色一對）、雪地、量距毛線——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — knitted mitten pair, soft snow, measuring yarn — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：毛線手套（每色一對）、雪地、量距毛線。其中「毛線手套（每色一對）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: knitted mitten pair, soft snow, measuring yarn. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: knitted mitten pair. No text.
```

## 主題 2　池塘裡的戀人青蛙

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/farpair/farpair_2_%E6%B1%A0%E5%A1%98%E8%A3%A1%E7%9A%84%E6%88%80%E4%BA%BA%E9%9D%92%E8%9B%99.png)

- **怎麼玩**：每對青蛙同色，哪對相隔最遠？點牠，牠倆會跳向對方擁抱。
- **元件**：青蛙（每色一對）（程式上色）、圓荷葉、平靜水面
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視藍綠池塘，五對不同色青蛙各坐在圓荷葉上，水面平靜。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A calm teal pond from above, five pairs of frogs in matching colours each sitting on round lily pads.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——青蛙（每色一對）、圓荷葉、平靜水面——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — frog pair, round lily pad, calm water — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：青蛙（每色一對）、圓荷葉、平靜水面。其中「青蛙（每色一對）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: frog pair, round lily pad, calm water. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: frog pair. No text.
```

## 主題 3　夜空成對孔明燈

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/farpair/farpair_3_%E5%A4%9C%E7%A9%BA%E6%88%90%E5%B0%8D%E5%AD%94%E6%98%8E%E7%87%88.png)

- **怎麼玩**：同花色的兩盞燈是一對許願的人，哪對離最遠？點了牽起光帶。
- **元件**：圓孔明燈（每色一對）（程式上色）、光帶、小鎮屋頂
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：暮紫天空，五對不同顏色圓形孔明燈同大小漂浮，底部低矮小鎮屋頂。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dusk violet sky with five pairs of same-size round sky lanterns in matching colours, low town rooftops at the bottom.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓孔明燈（每色一對）、光帶、小鎮屋頂——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round sky lantern pair, ribbon of light, town rooftops — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓孔明燈（每色一對）、光帶、小鎮屋頂。其中「圓孔明燈（每色一對）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round sky lantern pair, ribbon of light, town rooftops. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: round sky lantern pair. No text.
```

## 主題 4　公園狗狗與主人

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/farpair/farpair_4_%E5%85%AC%E5%9C%92%E7%8B%97%E7%8B%97%E8%88%87%E4%B8%BB%E4%BA%BA.png)

- **怎麼玩**：狗狗跟主人同色項圈，哪對走最散？點牠們，狗會飛奔過去。
- **元件**：狗狗與主人（同色一對）（程式上色）、大草坪、會飛奔的軌跡
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視大草坪，五隻戴彩色項圈的狗與五位同色衣服主人散開，同樣大小圓形構圖。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a big plain lawn, five dogs with coloured collars and five owners in matching shirts spread out, equal sizes.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——狗狗與主人（同色一對）、大草坪、會飛奔的軌跡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — dog and owner in matching colour, plain lawn, running trail — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：狗狗與主人（同色一對）、大草坪、會飛奔的軌跡。其中「狗狗與主人（同色一對）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: dog and owner in matching colour, plain lawn, running trail. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: dog and owner in matching colour. No text.
```

## 主題 5　星座牽紅線

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/farpair/farpair_5_%E6%98%9F%E5%BA%A7%E7%89%BD%E7%B4%85%E7%B7%9A.png)

- **怎麼玩**：同色的兩顆是一個星座的頭和尾，哪條線最長？點亮它月老會打勾。
- **元件**：寶石星星（每色一對）（程式上色）、微笑彎月、絲絨底
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：深藍絲絨星圖，五對不同色立體寶石星星同大小；角落小月亮微笑。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A deep-blue velvet star map with five pairs of same-size faceted gem stars in matching colours; a smiling crescent moon in the corner.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——寶石星星（每色一對）、微笑彎月、絲絨底——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — faceted gem star pair, smiling crescent moon, velvet background — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：寶石星星（每色一對）、微笑彎月、絲絨底。其中「寶石星星（每色一對）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: faceted gem star pair, smiling crescent moon, velvet background. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: faceted gem star pair. No text.
```
