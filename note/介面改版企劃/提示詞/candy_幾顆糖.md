# 幾顆糖（candy）— 五個新主題

分類：目測　·　現況畫面：[candy.png](../現況/candy.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 盤子上一堆點心水果閃現後蓋起來，下方六個數字按鈕。 |
| 為什麼生硬 | 圖案散在白底，「蓋起來」只是消失，沒有猜罐子裡幾顆的期待感。 |
| 真實生活的行為 | 園遊會猜糖果罐、抓一把糖猜幾顆、瞄一眼菜籃。 |
| 換皮時不能犧牲 | 每個物件都要看得到一部分；目標種類先講清楚；蓋起來要快而乾淨；六個答案好點。 |

## 主題 1　園遊會糖果罐

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/candy/candy_1_%E5%9C%92%E9%81%8A%E6%9C%83%E7%B3%96%E6%9E%9C%E7%BD%90.png)

- **怎麼玩**：布簾一掀，罐子裡的糖露臉一下又蓋上；選數字牌，猜中就倒出來真的數一次。
- **元件**：包裝糖果、混入的點心、大玻璃罐、空白木牌
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：園遊會木攤位上一只超大透明糖果罐裝滿糖果、甜甜圈與草莓，紅白布簾半掀；下方六塊空白木牌。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A fair stall with a giant clear candy jar full of wrapped candies, donuts and strawberries, red-white curtain half lifted; six blank wooden tags below.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——包裝糖果、混入的點心、大玻璃罐、空白木牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wrapped candy, mixed sweets, giant glass jar, blank wooden tag — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：包裝糖果、混入的點心、大玻璃罐、空白木牌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wrapped candy, mixed sweets, giant glass jar, blank wooden tag. No text.
```

## 主題 2　阿公的抓豆攤

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/candy/candy_2_%E9%98%BF%E5%85%AC%E7%9A%84%E6%8A%93%E8%B1%86%E6%94%A4.png)

- **怎麼玩**：阿公一把抓起來攤在手心，馬上握拳；你猜幾顆花生。
- **元件**：花生、瓜子與龍眼、攤開的大手、竹籤牌
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：大大的手掌攤開在竹匾上，掌中堆著花生、瓜子與龍眼，旁邊藤籃；下方六張空白竹籤牌。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A big open palm over a bamboo tray holding a pile of peanuts, seeds and longans, rattan basket beside; six blank bamboo tags below.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——花生、瓜子與龍眼、攤開的大手、竹籤牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — peanut, seeds and longans, big open palm, blank bamboo tag — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：花生、瓜子與龍眼、攤開的大手、竹籤牌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: peanut, seeds and longans, big open palm, blank bamboo tag. No text.
```

## 主題 3　飄過窗前的氣球

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/candy/candy_3_%E9%A3%84%E9%81%8E%E7%AA%97%E5%89%8D%E7%9A%84%E6%B0%A3%E7%90%83.png)

- **怎麼玩**：一大團氣球從窗前飄過，眨眼就不見；選出紅氣球的數量。
- **元件**：紅氣球、其他氣球風箏、窗框窗簾、空白明信片
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：閣樓窗外藍天，一大團各色氣球、風箏緊密重疊飄過，窗簾揚起；下方六格空白明信片。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An attic window with blue sky, a dense overlapping cluster of balloons and kites floating past, curtains blowing; six blank postcards below.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——紅氣球、其他氣球風箏、窗框窗簾、空白明信片——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — red balloon, other balloons and kites, window with curtains, blank postcard — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：紅氣球、其他氣球風箏、窗框窗簾、空白明信片。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: red balloon, other balloons and kites, window with curtains, blank postcard. No text.
```

## 主題 4　夜市撈金魚

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/candy/candy_4_%E5%A4%9C%E5%B8%82%E6%92%88%E9%87%91%E9%AD%9A.png)

- **怎麼玩**：燈一亮看見滿池金魚，燈一滅水花遮住；猜紅金魚幾條。
- **元件**：紅金魚、黑與花色金魚、藍水盆、紙網
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：夜市藍色大水盆俯視，紅、黑、花色金魚密集游動重疊，紙網與燈籠；下方六個空白小水袋。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Night-market blue basin from above, red, black and calico goldfish swimming densely, paper scoop and lantern; six blank water bags below.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——紅金魚、黑與花色金魚、藍水盆、紙網——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — red goldfish, black and calico goldfish, blue basin, paper scoop — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：紅金魚、黑與花色金魚、藍水盆、紙網。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: red goldfish, black and calico goldfish, blue basin, paper scoop. No text.
```

## 主題 5　企鵝遊行點名

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/candy/candy_5_%E4%BC%81%E9%B5%9D%E9%81%8A%E8%A1%8C%E9%BB%9E%E5%90%8D.png)

- **怎麼玩**：探照燈掃過冰山上擠在一起的企鵝，燈滅後回答有幾隻；牠們會自己舉手報數。
- **元件**：企鵝、海豹、冰山、空白冰牌
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：冰山斜坡上一大群企鵝與海豹擠在一起，探照燈照亮；下方六塊空白冰牌。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An iceberg slope with a crowd of penguins and a few seals huddled together, lit by a searchlight; six blank ice plaques below.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——企鵝、海豹、冰山、空白冰牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — penguin, seal, iceberg, blank ice plaque — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：企鵝、海豹、冰山、空白冰牌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: penguin, seal, iceberg, blank ice plaque. No text.
```
