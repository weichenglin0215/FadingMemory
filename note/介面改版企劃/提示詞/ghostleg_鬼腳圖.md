# 鬼腳圖（ghostleg）— 五個新主題

分類：目測　·　現況畫面：[ghostleg.png](../現況/ghostleg.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 直線與橫線的梯子圖，綠色起點與終點。 |
| 為什麼生硬 | 像電路圖，走線沒有角色；加一條橫線沒有實體感。 |
| 真實生活的行為 | 在兩根竹竿間架木板、幫螞蟻搭橋、接水管。 |
| 換皮時不能犧牲 | 直線橫線的交叉要一眼看清；起點與終點要最顯眼；按住一條直線往旁邊拖就架橋；走線動畫沿路前進。 |

## 主題 1　竹林架木板

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/ghostleg/ghostleg_1_%E7%AB%B9%E6%9E%97%E6%9E%B6%E6%9C%A8%E6%9D%BF.png)

- **怎麼玩**：拖出一片木板架在兩根竹竿間，讓熊貓沿路滑到竹筍。
- **元件**：竹竿、木板橋、熊貓起點、竹筍終點
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮竹林五根粗竹竿，竹竿間架著短木板；上方熊貓在其中一根頂端，下方一顆發光竹筍。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright bamboo grove with five thick poles and short planks bridging neighbours; a panda atop one pole, a glowing bamboo shoot at the bottom of another.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——竹竿、木板橋、熊貓起點、竹筍終點——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — bamboo pole, wooden plank bridge, panda start, bamboo shoot goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：竹竿、木板橋、熊貓起點、竹筍終點。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: bamboo pole, wooden plank bridge, panda start, bamboo shoot goal. No text.
```

## 主題 2　消防管線接水

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/ghostleg/ghostleg_2_%E6%B6%88%E9%98%B2%E7%AE%A1%E7%B7%9A%E6%8E%A5%E6%B0%B4.png)

- **怎麼玩**：接一段水管，讓水從綠閥流到枯萎的向日葵。
- **元件**：銅管、橫接頭、綠水閥起點、等水的向日葵
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：磚牆上五條直立銅管與橫接頭，上方一個打開的綠色水閥，下方五盆花，其中一盆等水。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A brick wall with five vertical copper pipes and horizontal connectors, one open green valve at the top, five potted plants below with one waiting for water.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——銅管、橫接頭、綠水閥起點、等水的向日葵——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — copper pipe, horizontal connector, green valve start, thirsty sunflower goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：銅管、橫接頭、綠水閥起點、等水的向日葵。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: copper pipe, horizontal connector, green valve start, thirsty sunflower goal. No text.
```

## 主題 3　織布機穿梭

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/ghostleg/ghostleg_3_%E7%B9%94%E5%B8%83%E6%A9%9F%E7%A9%BF%E6%A2%AD.png)

- **怎麼玩**：在兩條經線間拉一條緯線，帶小梭子走到正確的流蘇。
- **元件**：彩色經線、緯線結、木梭起點、流蘇終點
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木織布機上五條彩色經線，短短的緯線結橋，上方木梭起點，下方五個流蘇其中一個閃亮。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A wooden loom with five colourful warp threads and short knotted weft bridges, a shuttle at the top start, five tassels below with one shining.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩色經線、緯線結、木梭起點、流蘇終點——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — coloured warp thread, knotted weft bridge, shuttle start, shining tassel goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩色經線、緯線結、木梭起點、流蘇終點。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: coloured warp thread, knotted weft bridge, shuttle start, shining tassel goal. No text.
```

## 主題 4　摩天大樓電梯天橋

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/ghostleg/ghostleg_4_%E6%91%A9%E5%A4%A9%E5%A4%A7%E6%A8%93%E9%9B%BB%E6%A2%AF%E5%A4%A9%E6%A9%8B.png)

- **怎麼玩**：在兩棟樓間搭一座天橋，讓外送員走到亮燈的餐廳。
- **元件**：細長大樓、空中天橋、外送員起點、綠燈餐廳終點
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：版畫風城市，五棟細長大樓之間有空中天橋，屋頂外送員，底層一家亮著綠燈的餐廳。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A print-style city with five slender towers joined by sky bridges, a delivery person on one roof, one restaurant with a green light at street level.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——細長大樓、空中天橋、外送員起點、綠燈餐廳終點——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — slender tower, sky bridge, delivery person start, green-lit restaurant goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：細長大樓、空中天橋、外送員起點、綠燈餐廳終點。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: slender tower, sky bridge, delivery person start, green-lit restaurant goal. No text.
```

## 主題 5　葡萄藤上的毛毛蟲

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/ghostleg/ghostleg_5_%E8%91%A1%E8%90%84%E8%97%A4%E4%B8%8A%E7%9A%84%E6%AF%9B%E6%AF%9B%E8%9F%B2.png)

- **怎麼玩**：拉一根嫩藤接過去，毛毛蟲就能爬到熟葡萄。
- **元件**：垂藤、橫向嫩藤、毛毛蟲起點、發光葡萄終點
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：棚架上五條垂藤與彎彎橫藤，上方綠色毛毛蟲，下方五串葡萄，其中一串閃紫光。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A trellis with five hanging vines linked by curly side shoots, a green caterpillar at the top, five grape bunches below with one glowing.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——垂藤、橫向嫩藤、毛毛蟲起點、發光葡萄終點——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — hanging vine, side shoot, caterpillar start, glowing grapes goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：垂藤、橫向嫩藤、毛毛蟲起點、發光葡萄終點。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: hanging vine, side shoot, caterpillar start, glowing grapes goal. No text.
```
