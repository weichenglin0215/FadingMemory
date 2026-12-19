# 貓咪走山路（catroad）— 五個新主題

分類：手感　·　現況畫面：[catroad.png](../現況/catroad.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 灰色山路、橘紅岩漿、小貓圖示、下方橫桿。 |
| 為什麼生硬 | 岩漿與路是平塗色帶，貓不會看路也不會害怕。 |
| 真實生活的行為 | 小心走窄路：走鋼索、走獨木橋、貓走圍牆。 |
| 換皮時不能犧牲 | 畫面一直往前捲；路寬漸縮、突然窄巷；橫桿左右控制；主角腳下位置要看得清楚；路與危險區明度差大。 |

## 主題 1　屋頂圍牆夜巡

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/catroad/catroad_1_%E5%B1%8B%E9%A0%82%E5%9C%8D%E7%89%86%E5%A4%9C%E5%B7%A1.png)

- **怎麼玩**：貓走在城市圍牆上，左右是掉下去會濺起水花的水溝與垃圾桶；窄牆時尾巴平衡。
- **元件**：橘貓、磚牆頂、院子與水窪、花盆
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視暖色磚牆頂面蜿蜒往上，一隻橘貓走在正中，牆兩側是有花盆與水溝的院子。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a winding warm brick wall top, an orange cat walking on it, gardens with flower pots and puddles on both sides.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——橘貓、磚牆頂、院子與水窪、花盆——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — orange cat from above, brick wall top, yard with puddles, flower pots — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：橘貓、磚牆頂、院子與水窪、花盆。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: orange cat from above, brick wall top, yard with puddles, flower pots. No text.
```

## 主題 2　雲端走鋼索

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/catroad/catroad_2_%E9%9B%B2%E7%AB%AF%E8%B5%B0%E9%8B%BC%E7%B4%A2.png)

- **怎麼玩**：走鋼索的小象拿著長桿，拖動橫桿保持平衡；窄處觀眾屏息。
- **元件**：小象與平衡桿、彩布橋、安全網、觀眾席
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：馬戲團帳篷高空俯視，一條寬窄變化的彩色布橋，小象拿平衡桿走在上面，下方是彈力網與觀眾。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: High view inside a circus tent, a colourful ribbon bridge of varying width, a little elephant with a balancing pole walking, safety net and audience far below.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小象與平衡桿、彩布橋、安全網、觀眾席——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — little elephant with pole, ribbon bridge, safety net, audience dots — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小象與平衡桿、彩布橋、安全網、觀眾席。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: little elephant with pole, ribbon bridge, safety net, audience dots. No text.
```

## 主題 3　果凍海上的螞蟻搬糖

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/catroad/catroad_3_%E6%9E%9C%E5%87%8D%E6%B5%B7%E4%B8%8A%E7%9A%84%E8%9E%9E%E8%9F%BB%E6%90%AC%E7%B3%96.png)

- **怎麼玩**：螞蟻扛著方糖走在餅乾棒小路，兩旁是黏黏的果凍海。
- **元件**：扛方糖的螞蟻、餅乾小路、果凍海、糖霜邊
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視甜點世界，餅乾與糖霜鋪成彎曲小路，四周是半透明紅色果凍，一隻螞蟻扛方糖前進。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a dessert world, a winding cookie and icing path across translucent red jelly, an ant carrying a sugar cube.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——扛方糖的螞蟻、餅乾小路、果凍海、糖霜邊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ant carrying sugar cube, cookie path, translucent jelly sea, icing edge — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：扛方糖的螞蟻、餅乾小路、果凍海、糖霜邊。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ant carrying sugar cube, cookie path, translucent jelly sea, icing edge. No text.
```

## 主題 4　雪山滑雪道

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/catroad/catroad_4_%E9%9B%AA%E5%B1%B1%E6%BB%91%E9%9B%AA%E9%81%93.png)

- **怎麼玩**：滑雪的狐狸往下溜，左右是松樹和深雪；窄谷前路旗會變密。
- **元件**：滑雪狐狸、雪道、松樹、雙線雪痕
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視白色雪山，藍白滑雪道蜿蜒，紅圍巾狐狸滑雪留下兩條雪痕，兩旁松樹。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a snowy mountain, a pale blue ski run winding between pines, a fox with a red scarf skiing and leaving two tracks.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——滑雪狐狸、雪道、松樹、雙線雪痕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — skiing fox, ski run, pine trees, ski tracks — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：滑雪狐狸、雪道、松樹、雙線雪痕。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: skiing fox, ski run, pine trees, ski tracks. No text.
```

## 主題 5　古書頁上的小僧侶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/catroad/catroad_5_%E5%8F%A4%E6%9B%B8%E9%A0%81%E4%B8%8A%E7%9A%84%E5%B0%8F%E5%83%A7%E4%BE%B6.png)

- **怎麼玩**：小僧侶走在古卷的山路上，路外是墨海，碰到就暈開。
- **元件**：撐傘小僧侶、留白山路、水墨群山、遠方寺廟
- **會用到的技術**：暈染擴散（顏色沿紙纖維滲開，邊緣有深色水痕）；視差景深（前中後景分層，跟著手指微微位移）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：水墨山水長卷，蜿蜒留白山路通往寺廟，撐傘小僧侶走在上面，兩旁是濃淡墨山與松樹。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An ink-wash landscape scroll, a winding blank path to a temple, a little monk with an umbrella walking, dark and light ink mountains with pines on both sides.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——撐傘小僧侶、留白山路、水墨群山、遠方寺廟——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — little monk with umbrella, blank paper path, ink-wash mountains, distant temple — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：撐傘小僧侶、留白山路、水墨群山、遠方寺廟。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: little monk with umbrella, blank paper path, ink-wash mountains, distant temple. No text.
```
