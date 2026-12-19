# 照著走（followme）— 五個新主題

分類：記憶　·　現況畫面：[followme.png](../現況/followme.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 灰白格子盤、小人、旗子、陷阱圖示、方向鈕。 |
| 為什麼生硬 | 像棋盤座標，走路沒有腳步，踩到陷阱沒有代價感。 |
| 真實生活的行為 | 記住回家的路、踩石頭過河、夜裡摸黑走走廊。 |
| 換皮時不能犧牲 | 格線要能分辨相鄰格；3 秒倒數後旗與陷阱消失；手指拖曳路線；起點終點；主角腳下留虛線足跡。 |

## 主題 1　踩石頭過河

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/followme/followme_1_%E8%B8%A9%E7%9F%B3%E9%A0%AD%E9%81%8E%E6%B2%B3.png)

- **怎麼玩**：看完小熊示範，石頭就沉一半；照記憶拖出路線過河，踩錯就撲通。
- **元件**：踏腳石、小熊、紅旗、漩渦與鱷魚陷阱
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視溪流，五乘七的石頭陣，小熊在下方岸邊，對岸插紅旗，漩渦與鱷魚藏在石縫。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a stream with a 5 by 7 grid of stepping stones, a bear on the near bank, a red flag on the far bank, whirlpools and little crocodiles among the stones.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——踏腳石、小熊、紅旗、漩渦與鱷魚陷阱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — stepping stone, little bear, red flag, whirlpool and crocodile traps — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：踏腳石、小熊、紅旗、漩渦與鱷魚陷阱。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: stepping stone, little bear, red flag, whirlpool and crocodile traps. No text.
```

## 主題 2　夜裡摸黑去冰箱

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/followme/followme_2_%E5%A4%9C%E8%A3%A1%E6%91%B8%E9%BB%91%E5%8E%BB%E5%86%B0%E7%AE%B1.png)

- **怎麼玩**：停電前看一眼客廳，燈熄後別踩到玩具和貓，走到冰箱。
- **元件**：地毯格、睡衣小孩、積木與貓（陷阱）、發光冰箱
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視夜晚客廳地毯五乘七方塊，穿睡衣的小孩，積木、睡貓散落，盡頭冰箱透光。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a night living-room carpet in 5 by 7 tiles, a kid in pyjamas, toy bricks and a sleeping cat as hazards, a glowing fridge at the end.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——地毯格、睡衣小孩、積木與貓（陷阱）、發光冰箱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — carpet tile, kid in pyjamas, toy bricks and sleeping cat traps, glowing fridge — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：地毯格、睡衣小孩、積木與貓（陷阱）、發光冰箱。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: carpet tile, kid in pyjamas, toy bricks and sleeping cat traps, glowing fridge. No text.
```

## 主題 3　蜂巢迷宮採蜜

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/followme/followme_3_%E8%9C%82%E5%B7%A2%E8%BF%B7%E5%AE%AE%E6%8E%A1%E8%9C%9C.png)

- **怎麼玩**：蜜蜂跳過示範路線，等花謝了照樣飛一次；踩到捕蠅草就被黏住。
- **元件**：方格花朵、蜜蜂、捕蠅草陷阱、蜂蜜罐終點
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視花田方格，每格一朵花，路線上的花正盛開，蜜蜂帶虛線飛行；食蟲草陷阱，終點蜂蜜罐。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a flower field grid with one flower per cell, blooming ones along the path, a bee with a dashed flight trail, flytrap hazards, a honey jar goal.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——方格花朵、蜜蜂、捕蠅草陷阱、蜂蜜罐終點——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — grid flower, bee, flytrap hazard, honey jar goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：方格花朵、蜜蜂、捕蠅草陷阱、蜂蜜罐終點。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: grid flower, bee, flytrap hazard, honey jar goal. No text.
```

## 主題 4　法老王的密室

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/followme/followme_4_%E6%B3%95%E8%80%81%E7%8E%8B%E7%9A%84%E5%AF%86%E5%AE%A4.png)

- **怎麼玩**：火光照亮地磚密碼，火熄後憑記憶走；踩錯地磚會落沙。
- **元件**：刻紋地磚、探險家、尖刺與蛇陷阱、寶箱終點
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視金色密室地磚，路線磚刻有發光聖甲蟲，探險家帽小人，尖刺與毒蛇陷阱，盡頭寶箱。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a golden tomb floor, path tiles with glowing scarabs, an explorer with a hat, spike and snake traps, a treasure chest at the end.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——刻紋地磚、探險家、尖刺與蛇陷阱、寶箱終點——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — carved floor tile, little explorer, spike and snake traps, treasure chest goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：刻紋地磚、探險家、尖刺與蛇陷阱、寶箱終點。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: carved floor tile, little explorer, spike and snake traps, treasure chest goal. No text.
```

## 主題 5　月球漫步

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/followme/followme_5_%E6%9C%88%E7%90%83%E6%BC%AB%E6%AD%A5.png)

- **怎麼玩**：太空人留下的腳印被風吹掉了，重走一次回到登月艇。
- **元件**：月面格、太空人、隕石坑與觸手陷阱、登月艇
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視灰白月面淺坑格子，太空人與腳印，隕石坑與外星觸手陷阱，盡頭登月艇。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a pale moon surface in shallow grid pads, an astronaut with footprints, craters and alien tentacles as traps, a lunar lander goal.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——月面格、太空人、隕石坑與觸手陷阱、登月艇——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — moon surface pad, little astronaut, crater and tentacle traps, lunar lander goal — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：月面格、太空人、隕石坑與觸手陷阱、登月艇。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: moon surface pad, little astronaut, crater and tentacle traps, lunar lander goal. No text.
```
