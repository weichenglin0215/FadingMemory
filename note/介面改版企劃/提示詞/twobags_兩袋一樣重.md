# 兩袋一樣重（twobags）— 五個新主題

分類：目測　·　現況畫面：[twobags.png](../現況/twobags.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 上方幾顆菱形鑽石、下方扁平天秤。 |
| 為什麼生硬 | 鑽石是平面菱形，天秤像圖示；搬來搬去沒有重量。 |
| 真實生活的行為 | 把行李平均分到兩邊驢背、兩個購物袋拎起來一樣重。 |
| 換皮時不能犧牲 | 物件正面輪廓面積＝重量，不可用厚度誤導；未確認前不能傾斜；拖曳可在兩邊互換。 |

## 主題 1　珠寶商老天平

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twobags/twobags_1_%E7%8F%A0%E5%AF%B6%E5%95%86%E8%80%81%E5%A4%A9%E5%B9%B3.png)

- **怎麼玩**：把寶石放上左右秤盤，按確認天平慢慢擺動，平了指針指正中。
- **元件**：切面寶石（大小不同）（程式上色）、黃銅天平、秤盤、絨墊
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：絨布桌上黃銅老天平，兩個大圓盤；上方絨墊散著大小顏色不同的切面寶石。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A velvet table with a brass balance scale and two large pans, faceted gems of different sizes and colours on a cushion above.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——切面寶石（大小不同）、黃銅天平、秤盤、絨墊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — faceted gem of varied size, brass balance scale, scale pan, velvet cushion — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：切面寶石（大小不同）、黃銅天平、秤盤、絨墊。其中「切面寶石（大小不同）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: faceted gem of varied size, brass balance scale, scale pan, velvet cushion. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: faceted gem of varied size. No text.
```

## 主題 2　驢子馱貨

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twobags/twobags_2_%E9%A9%A2%E5%AD%90%E9%A6%B1%E8%B2%A8.png)

- **怎麼玩**：把瓜果放進左右竹簍，兩邊一樣重驢子才肯走。
- **元件**：瓜果（大小不同）、竹簍（2 個）、驢子、地墊
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：鄉間小路上一隻驢正面站立，兩側掛著大竹簍；上方地墊擺著大小不同的南瓜、西瓜、蘿蔔。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A country lane with a donkey facing front, big wicker panniers on both sides; a mat above with pumpkins, melons and carrots of different sizes.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——瓜果（大小不同）、竹簍（2 個）、驢子、地墊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — farm produce of varied size, wicker pannier, donkey, woven mat — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：瓜果（大小不同）、竹簍（2 個）、驢子、地墊。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: farm produce of varied size, wicker pannier, donkey, woven mat. No text.
```

## 主題 3　空中兩台纜車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twobags/twobags_3_%E7%A9%BA%E4%B8%AD%E5%85%A9%E5%8F%B0%E7%BA%9C%E8%BB%8A.png)

- **怎麼玩**：把動物分到兩台纜車，一樣重才能同時升空。
- **元件**：圓滾滾動物（大小不同）、纜車（2 台）、滑輪、候車平台
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：紙藝高山，一條纜繩中央滑輪，左右各一台圓窗纜車，上方平台等著大小不同的動物圓球。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Paper-craft mountains with a cable over a central pulley, a round-window gondola on each side, ball-shaped animals of different sizes waiting on a platform above.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓滾滾動物（大小不同）、纜車（2 台）、滑輪、候車平台——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ball-shaped animal of varied size, round-window gondola, central pulley, platform — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓滾滾動物（大小不同）、纜車（2 台）、滑輪、候車平台。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ball-shaped animal of varied size, round-window gondola, central pulley, platform. No text.
```

## 主題 4　媽媽的兩個購物袋

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twobags/twobags_4_%E5%AA%BD%E5%AA%BD%E7%9A%84%E5%85%A9%E5%80%8B%E8%B3%BC%E7%89%A9%E8%A2%8B.png)

- **怎麼玩**：把菜分進兩個購物袋，拎起來一樣重手才不痠。
- **元件**：食材（大小不同）、帆布袋（2 個）、拎袋的人、流理台
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：廚房流理台上散著大小不同的蔬果麵包，下方一位媽媽正面張開雙臂拎著兩個帆布袋。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A kitchen counter with groceries of different sizes, below a person facing front with arms out holding two canvas bags.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——食材（大小不同）、帆布袋（2 個）、拎袋的人、流理台——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — groceries of varied size, canvas tote bag, person carrying, kitchen counter — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：食材（大小不同）、帆布袋（2 個）、拎袋的人、流理台。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: groceries of varied size, canvas tote bag, person carrying, kitchen counter. No text.
```

## 主題 5　恐龍蛋蹺蹺板

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twobags/twobags_5_%E6%81%90%E9%BE%8D%E8%9B%8B%E8%B9%BA%E8%B9%BA%E6%9D%BF.png)

- **怎麼玩**：把大小恐龍蛋分給兩位恐龍媽媽，蹺蹺板平了蛋就一起孵。
- **元件**：花紋恐龍蛋（大小不同）（程式上色）、鳥巢秤盤、蹺蹺板、長頸龍媽媽
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：遠古草地蹺蹺板兩端是鳥巢，巢裡裝花紋蛋，兩隻長頸龍媽媽看著；上方沙坑有待分的蛋。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A prehistoric meadow with a seesaw whose ends are nests holding patterned eggs, two long-necked dinosaur mothers watching; a sandpit above with eggs to share.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——花紋恐龍蛋（大小不同）、鳥巢秤盤、蹺蹺板、長頸龍媽媽——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — patterned dinosaur egg of varied size, nest pan, seesaw, long-necked dinosaur mother — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：花紋恐龍蛋（大小不同）、鳥巢秤盤、蹺蹺板、長頸龍媽媽。其中「花紋恐龍蛋（大小不同）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: patterned dinosaur egg of varied size, nest pan, seesaw, long-necked dinosaur mother. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: patterned dinosaur egg of varied size. No text.
```
