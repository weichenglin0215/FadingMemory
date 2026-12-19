# E視力檢查（landolt）— 五個新主題

分類：視覺　·　現況畫面：[landolt.png](../現況/landolt.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白卡片上一個黑色大 E，往開口方向滑。 |
| 為什麼生硬 | 就是視力表，滑動沒有對象；縮小也只是變小。 |
| 真實生活的行為 | 朝有開口的方向把東西推進去、把人帶出去：「往出口走」。 |
| 換皮時不能犧牲 | 三支平行缺口、筆畫與間隙等寬的比例不能變；黑白高對比；會縮到極小所以造型必須簡潔；四方向滑動。 |

## 主題 1　叉子餵小怪獸

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/landolt/landolt_1_%E5%8F%89%E5%AD%90%E9%A4%B5%E5%B0%8F%E6%80%AA%E7%8D%B8.png)

- **怎麼玩**：叉子尖端朝哪邊，小怪獸就在哪邊張嘴；往叉尖方向一滑，肉丸飛過去。
- **元件**：三齒粗叉、四隻張嘴小怪獸、肉丸、餐桌布
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：餐桌布中央一支粗短的深色三齒叉（E 形），四個方向各有一隻圓滾滾張嘴的小怪獸。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A tablecloth with a chunky dark three-tine fork shaped like a block letter comb in the centre; a round open-mouthed little monster waits on each of the four sides.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——三齒粗叉、四隻張嘴小怪獸、肉丸、餐桌布——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — chunky dark three-tine fork, four open-mouthed round monsters, meatball, tablecloth — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：三齒粗叉、四隻張嘴小怪獸、肉丸、餐桌布。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: chunky dark three-tine fork, four open-mouthed round monsters, meatball, tablecloth. No text.
```

## 主題 2　梳子與綿羊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/landolt/landolt_2_%E6%A2%B3%E5%AD%90%E8%88%87%E7%B6%BF%E7%BE%8A.png)

- **怎麼玩**：梳子的齒朝哪邊，就往哪邊梳；滑對了，羊毛一下變得蓬蓬的。
- **元件**：三齒寬梳、蓬鬆羊毛、四顆羊頭、毛毯
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：一把深色短齒寬梳擺在中央毛毯上，周圍是一圈蓬鬆羊毛，四個方向露出四顆羊頭。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dark wide three-tooth comb in the centre of a blanket, ringed by fluffy wool, four sheep heads peeking from the four sides.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——三齒寬梳、蓬鬆羊毛、四顆羊頭、毛毯——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — dark wide three-tooth comb, fluffy wool, four sheep heads, blanket — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：三齒寬梳、蓬鬆羊毛、四顆羊頭、毛毯。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: dark wide three-tooth comb, fluffy wool, four sheep heads, blanket. No text.
```

## 主題 3　地下停車場出口

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/landolt/landolt_3_%E5%9C%B0%E4%B8%8B%E5%81%9C%E8%BB%8A%E5%A0%B4%E5%87%BA%E5%8F%A3.png)

- **怎麼玩**：車庫剖面像梳子，車位開口朝哪邊，就把車往哪邊開出去。
- **元件**：梳形隔牆、小車、車道箭頭、路樹
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視停車場，中央是 E 形的深色隔牆，缺口裡停著兩輛小車；四周是車道與樹。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a parking lot: a dark comb-shaped wall in the centre with two bays, a small car parked in each; driving lanes and trees around.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——梳形隔牆、小車、車道箭頭、路樹——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — dark comb-shaped wall, small cars, lane markings, street trees — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：梳形隔牆、小車、車道箭頭、路樹。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: dark comb-shaped wall, small cars, lane markings, street trees. No text.
```

## 主題 4　鯨魚梳牙

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/landolt/landolt_4_%E9%AF%A8%E9%AD%9A%E6%A2%B3%E7%89%99.png)

- **怎麼玩**：鯨魚牙縫朝哪邊，小丑魚就往那邊游出去；滑一下送牠回家。
- **元件**：三支梳形岩、小丑魚、海草、氣泡
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮海底，中央一塊深色珊瑚梳形岩（三支平行），縫裡躲著小丑魚；四周海草。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright seabed with a dark comb-shaped rock of three parallel prongs in the centre, clownfish hiding in the gaps, seaweed all around.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——三支梳形岩、小丑魚、海草、氣泡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — dark three-pronged rock, clownfish, seaweed, bubbles — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：三支梳形岩、小丑魚、海草、氣泡。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: dark three-pronged rock, clownfish, seaweed, bubbles. No text.
```

## 主題 5　剪紙窗花小門

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/landolt/landolt_5_%E5%89%AA%E7%B4%99%E7%AA%97%E8%8A%B1%E5%B0%8F%E9%96%80.png)

- **怎麼玩**：紅色窗花只有一邊有門縫，光就往那邊透；往透光的方向滑，門就打開。
- **元件**：三叉剪紙、窗格、透光紙面
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；遮罩揭露（擦掉、掀開、照亮才看得到底下）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：米白窗紙中央貼著一個粗獷的深紅三叉形剪紙，四邊是雲紋窗框，其中一側透出暖光。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Cream window paper with a bold dark-red three-pronged paper-cut in the centre, cloud-pattern lattice on four sides, warm light leaking from one side.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——三叉剪紙、窗格、透光紙面——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — bold three-pronged paper-cut, lattice window frame, glowing window paper — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：三叉剪紙、窗格、透光紙面。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: bold three-pronged paper-cut, lattice window frame, glowing window paper. No text.
```
