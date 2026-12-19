# 目擊證人（witness）— 五個新主題

分類：記憶　·　現況畫面：[witness.png](../現況/witness.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一張嫌疑人臉，之後一排臉供挑選。 |
| 為什麼生硬 | 臉像圖示組合，沒有警局、紙張、光線的情境。 |
| 真實生活的行為 | 認人、接機、在照片裡找失散的朋友。 |
| 換皮時不能犧牲 | 每張臉由髮型、眼鏡、鬍子、膚色、帽子組合（程式拼）；候選臉大小相同、正面；第一張要收起來。 |

## 主題 1　偵探素描簿

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/witness/witness_1_%E5%81%B5%E6%8E%A2%E7%B4%A0%E6%8F%8F%E7%B0%BF.png)

- **怎麼玩**：看過嫌疑人的素描後蓋上本子，從排隊的六位裡指認。
- **元件**：可拼組的臉（髮、鏡、鬍、帽）、素描本、夾著的照片、放大鏡
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；遮罩揭露（擦掉、掀開、照亮才看得到底下）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：偵探桌上翻開素描本一張臉的畫像，下方六個大頭照夾在線上；放大鏡、咖啡杯。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A detective desk with a sketchbook portrait at the top, six same-size mugshot photos clipped below; magnifier and coffee mug.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——可拼組的臉（髮、鏡、鬍、帽）、素描本、夾著的照片、放大鏡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — modular face with hair, glasses, beard, hat, sketchbook, clipped photo, magnifier — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：可拼組的臉（髮、鏡、鬍、帽）、素描本、夾著的照片、放大鏡。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: modular face with hair, glasses, beard, hat, sketchbook, clipped photo, magnifier. No text.
```

## 主題 2　機場接機牌

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/witness/witness_2_%E6%A9%9F%E5%A0%B4%E6%8E%A5%E6%A9%9F%E7%89%8C.png)

- **怎麼玩**：記住照片上的人，出口門一開，從旅客裡找到他並揮手。
- **元件**：旅客半身（可拼組）、照片牌、玻璃門、行李箱
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：機場入境口，上方手持照片牌，玻璃門前六位拖行李旅客半身；明亮地板。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An airport arrivals gate, a hand-held photo sign at the top, six travellers half-length with suitcases before glass doors, bright floor.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——旅客半身（可拼組）、照片牌、玻璃門、行李箱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — modular traveller bust, photo sign, glass doors, suitcase — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：旅客半身（可拼組）、照片牌、玻璃門、行李箱。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: modular traveller bust, photo sign, glass doors, suitcase. No text.
```

## 主題 3　怪獸幼兒園點名

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/witness/witness_3_%E6%80%AA%E7%8D%B8%E5%B9%BC%E5%85%92%E5%9C%92%E9%BB%9E%E5%90%8D.png)

- **怎麼玩**：老師給你看小怪獸的學生證，等大家排隊你要認出牠。
- **元件**：可拼組小怪獸（眼、角、牙、斑）（程式上色）、學生證、小椅子、黑板
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：彩色教室，上方大學生證上一隻獨特小怪獸，下方六隻顏色、角、眼睛數不同的小怪獸坐在小椅。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A colourful classroom with a big ID card showing one little monster at the top, six little monsters with differing horns, eyes and spots seated below.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——可拼組小怪獸（眼、角、牙、斑）、學生證、小椅子、黑板——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — modular little monster, student ID card, little chair, chalkboard — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：可拼組小怪獸（眼、角、牙、斑）、學生證、小椅子、黑板。其中「可拼組小怪獸（眼、角、牙、斑）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: modular little monster, student ID card, little chair, chalkboard. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: modular little monster. No text.
```

## 主題 4　京劇後台找角兒

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/witness/witness_4_%E4%BA%AC%E5%8A%87%E5%BE%8C%E5%8F%B0%E6%89%BE%E8%A7%92%E5%85%92.png)

- **怎麼玩**：看過臉譜一眼，從架上六張面具挑出剛才那張。
- **元件**：可拼組臉譜面具（程式上色）、絲巾、木架、流蘇
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：戲班後台木架，上方絲巾半遮的臉譜，下方六張色塊不同的臉譜面具掛在牆上。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A backstage wooden rack with one painted opera mask half covered by silk at the top, six opera masks with differing patterns hanging below.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——可拼組臉譜面具、絲巾、木架、流蘇——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — modular opera mask, silk scarf, wooden rack, tassels — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：可拼組臉譜面具、絲巾、木架、流蘇。其中「可拼組臉譜面具」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: modular opera mask, silk scarf, wooden rack, tassels. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: modular opera mask. No text.
```

## 主題 5　寵物認養日

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/witness/witness_5_%E5%AF%B5%E7%89%A9%E8%AA%8D%E9%A4%8A%E6%97%A5.png)

- **怎麼玩**：剛剛抱過的那隻狗在哪？記住耳朵、斑點、項圈，從六個窩裡找出來。
- **元件**：可拼組狗狗（耳、斑、項圈）（程式上色）、圓窩、相框、骨頭玩具
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陽光認養會場，上方相框一隻狗狗，下方六個圓窩各坐一隻耳朵斑點項圈不同的狗。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sunny pet adoption fair, one dog in a photo frame at the top, six round beds below each with a dog of differing ears, spots and collar.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——可拼組狗狗（耳、斑、項圈）、圓窩、相框、骨頭玩具——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — modular dog, round pet bed, photo frame, bone toy — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：可拼組狗狗（耳、斑、項圈）、圓窩、相框、骨頭玩具。其中「可拼組狗狗（耳、斑、項圈）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: modular dog, round pet bed, photo frame, bone toy. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: modular dog. No text.
```
