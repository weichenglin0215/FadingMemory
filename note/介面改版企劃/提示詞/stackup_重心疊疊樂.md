# 重心疊疊樂（stackup）— 五個新主題

分類：手感　·　現況畫面：[stackup.png](../現況/stackup.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 色塊堆在地面、上方預覽、下方橫桿與放下鍵。 |
| 為什麼生硬 | 方塊都是色塊，分不出重量、材質，倒下也不心疼。 |
| 真實生活的行為 | 疊石頭祈福、疊盤子、疊行李上車、疊家具搬家。 |
| 換皮時不能犧牲 | 碰撞外形必須與物理形狀一致（方、長方、梯形、三角）；預覽位置、天花板線、橫桿與放下鍵清楚。 |

## 主題 1　河邊祈福石堆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stackup/stackup_1_%E6%B2%B3%E9%82%8A%E7%A5%88%E7%A6%8F%E7%9F%B3%E5%A0%86.png)

- **怎麼玩**：選好位置放下石頭，聽到喀一聲；疊得越高越平靜。
- **元件**：各形石塊、石塔、河灘水霧、手
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：清澈河灘，幾塊扁圓、方、梯形石頭疊成高塔，上方手捏著下一塊；背景遠山與水霧。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A clear riverbank, a tower of flat, squarish and trapezoid stones, a hand holding the next above; distant hills and mist.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——各形石塊、石塔、河灘水霧、手——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — stones of various shapes, stone tower, misty riverbank, hand — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：各形石塊、石塔、河灘水霧、手。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: stones of various shapes, stone tower, misty riverbank, hand. No text.
```

## 主題 2　搬家卡車疊行李

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stackup/stackup_2_%E6%90%AC%E5%AE%B6%E5%8D%A1%E8%BB%8A%E7%96%8A%E8%A1%8C%E6%9D%8E.png)

- **怎麼玩**：把皮箱、書櫃、三角帳篷疊上卡車，別讓它滑下去。
- **元件**：皮箱與木櫃、三角帳篷包、貨車車斗、吊繩
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：敞開的小貨車車斗上疊著皮箱、木櫃、三角露營包與梯形燈罩，吊繩吊著下一件。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An open pickup truck bed stacked with suitcases, a wooden cabinet, a triangular tent bag and a trapezoid lampshade, a rope lowering the next.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——皮箱與木櫃、三角帳篷包、貨車車斗、吊繩——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — suitcases and cabinet, triangular tent bag, truck bed, lowering rope — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：皮箱與木櫃、三角帳篷包、貨車車斗、吊繩。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: suitcases and cabinet, triangular tent bag, truck bed, lowering rope. No text.
```

## 主題 3　馬戲團動物塔

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stackup/stackup_3_%E9%A6%AC%E6%88%B2%E5%9C%98%E5%8B%95%E7%89%A9%E5%A1%94.png)

- **怎麼玩**：把大象、河馬、貓一隻隻疊起來，牠們會發抖保持平衡。
- **元件**：方形小象、長方鱷魚、三角狐狸、圓台
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：馬戲團圓台上方形小象、長方鱷魚、梯形河馬、三角狐狸互相疊高，上方等待的小豬。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: On a circus podium, blocky elephant, long crocodile, trapezoid hippo and triangular fox stacked into a tower, a piglet waiting above.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——方形小象、長方鱷魚、三角狐狸、圓台——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — blocky elephant, long crocodile block, triangular fox, circus podium — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：方形小象、長方鱷魚、三角狐狸、圓台。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: blocky elephant, long crocodile block, triangular fox, circus podium. No text.
```

## 主題 4　冰淇淋高塔

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stackup/stackup_4_%E5%86%B0%E6%B7%87%E6%B7%8B%E9%AB%98%E5%A1%94.png)

- **怎麼玩**：把方塊冰磚、餅乾、三角巧克力疊上甜筒，太陽正在慢慢曬。
- **元件**：冰磚與威化餅、梯形布丁、三角巧克力、巨大甜筒杯
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：巨大甜筒杯口上疊著方形冰磚、威化餅、梯形布丁與三角巧克力，糖漿往下滴；海灘背景。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A giant waffle cup with square ice-cream bricks, wafers, trapezoid pudding and triangular chocolate stacked, syrup dripping; beach behind.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——冰磚與威化餅、梯形布丁、三角巧克力、巨大甜筒杯——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ice-cream bricks and wafers, trapezoid pudding, triangular chocolate, giant waffle cup — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：冰磚與威化餅、梯形布丁、三角巧克力、巨大甜筒杯。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ice-cream bricks and wafers, trapezoid pudding, triangular chocolate, giant waffle cup. No text.
```

## 主題 5　古埃及工地

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/stackup/stackup_5_%E5%8F%A4%E5%9F%83%E5%8F%8A%E5%B7%A5%E5%9C%B0.png)

- **怎麼玩**：用滑輪把石磚一塊塊放下去，疊成自己的歪歪金字塔。
- **元件**：石磚、三角頂石、木滑輪架、小工人
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：沙漠工地，方石、長石、梯形石與三角頂石堆疊，木滑輪架吊著下一塊，小工人揮手。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A desert building site with square, long, trapezoid and capstone blocks stacked, a wooden pulley crane holding the next, little workers waving.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——石磚、三角頂石、木滑輪架、小工人——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — carved stone blocks, triangular capstone, wooden pulley crane, little worker — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：石磚、三角頂石、木滑輪架、小工人。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: carved stone blocks, triangular capstone, wooden pulley crane, little worker. No text.
```
