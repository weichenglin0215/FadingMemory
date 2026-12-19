# 動態視力（kinetic）— 五個新主題

分類：視覺　·　現況畫面：[kinetic.png](../現況/kinetic.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一列平面火車、窗上的黃底號碼貼紙、下方四個方形數字按鈕。 |
| 為什麼生硬 | 場景只有一條線，火車憑空出現；作答是跳回去按方格。 |
| 真實生活的行為 | 月台上看列車呼嘯而過、數迴轉台上轉過去的盤子——眼睛追著一個目標跑。 |
| 換皮時不能犧牲 | 目標貼在移動物上、一次掃過；號碼牌要高對比而且留空給程式印字；四個選項在下半部。 |

## 主題 1　平交道的老火車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/kinetic/kinetic_1_%E5%B9%B3%E4%BA%A4%E9%81%93%E7%9A%84%E8%80%81%E7%81%AB%E8%BB%8A.png)

- **怎麼玩**：柵欄放下，蒸汽火車轟隆開過；看清掛在車窗的黃色號牌，再從站務員的四張車票中抽出一樣的。
- **元件**：老火車車廂、空白黃色號牌（程式上色）、平交道柵欄、四張空白車票
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：鄉間平交道，一列綠色老火車由右往左開過，一扇窗掛著空白黃色牌子；下方木票台擺四張空白硬紙車票。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A country level crossing with a green vintage train rushing left; one window carries a blank yellow plate. A wooden ticket counter below with four blank card tickets.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——老火車車廂、空白黃色號牌、平交道柵欄、四張空白車票——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — vintage train carriage, blank yellow plate, crossing barrier, four blank card tickets — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：老火車車廂、空白黃色號牌、平交道柵欄、四張空白車票。其中「空白黃色號牌」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: vintage train carriage, blank yellow plate, crossing barrier, four blank card tickets. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: blank yellow plate. No text.
```

## 主題 2　迴轉壽司快手

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/kinetic/kinetic_2_%E8%BF%B4%E8%BD%89%E5%A3%BD%E5%8F%B8%E5%BF%AB%E6%89%8B.png)

- **怎麼玩**：盤子咻地轉過眼前，其中一盤插著小旗；看清旗上的記號，從四個湯杯中選出同樣的。
- **元件**：壽司盤、空白小旗（程式上色）、輸送帶、四只湯杯
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：壽司店木吧台的輸送帶上一盤盤壽司高速通過，一盤插著空白黃色小旗；下方四只湯杯。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sushi counter with plates speeding by on a conveyor belt; one plate carries a small blank yellow flag. Four tea cups in a row below.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——壽司盤、空白小旗、輸送帶、四只湯杯——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sushi plate, small blank yellow flag, conveyor belt, four tea cups — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：壽司盤、空白小旗、輸送帶、四只湯杯。其中「空白小旗」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sushi plate, small blank yellow flag, conveyor belt, four tea cups. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: small blank yellow flag. No text.
```

## 主題 3　鯉魚列隊過橋洞

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/kinetic/kinetic_3_%E9%AF%89%E9%AD%9A%E5%88%97%E9%9A%8A%E9%81%8E%E6%A9%8B%E6%B4%9E.png)

- **怎麼玩**：一群錦鯉從橋洞游過，有一條背上有特殊花紋；記住它，從四塊石碑中指出來。
- **元件**：錦鯉、帶黃斑的錦鯉（程式上色）、石拱橋、四塊石碑
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：日式石拱橋下的溪水，錦鯉群由右往左快速游過，一條背上有空白亮黃斑塊；岸邊四塊石碑。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A stream under an arched stone bridge, a school of koi darting left, one with a blank bright-yellow patch on its back. Four stone tablets on the bank.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——錦鯉、帶黃斑的錦鯉、石拱橋、四塊石碑——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — koi fish, koi with blank yellow patch, arched stone bridge, four stone tablets — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：錦鯉、帶黃斑的錦鯉、石拱橋、四塊石碑。其中「帶黃斑的錦鯉」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: koi fish, koi with blank yellow patch, arched stone bridge, four stone tablets. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: koi with blank yellow patch. No text.
```

## 主題 4　快遞無人機

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/kinetic/kinetic_4_%E5%BF%AB%E9%81%9E%E7%84%A1%E4%BA%BA%E6%A9%9F.png)

- **怎麼玩**：無人機提著包裹衝過街口，看清包裹標籤；從四個信箱挑出要送的那戶。
- **元件**：無人機、有空白標籤的紙箱（程式上色）、小鎮房屋、四個信箱
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：彩色小鎮上空，一台白色無人機提著紙箱往左飛，箱上有空白黃標籤；下方四個不同顏色的信箱。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Over a colourful little town a white drone flies left carrying a cardboard box with a blank yellow label. Four differently coloured mailboxes below.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——無人機、有空白標籤的紙箱、小鎮房屋、四個信箱——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — white delivery drone, cardboard box with blank yellow label, little town houses, four mailboxes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：無人機、有空白標籤的紙箱、小鎮房屋、四個信箱。其中「有空白標籤的紙箱」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: white delivery drone, cardboard box with blank yellow label, little town houses, four mailboxes. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: cardboard box with blank yellow label. No text.
```

## 主題 5　旋轉木馬的緞帶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/kinetic/kinetic_5_%E6%97%8B%E8%BD%89%E6%9C%A8%E9%A6%AC%E7%9A%84%E7%B7%9E%E5%B8%B6.png)

- **怎麼玩**：旋轉木馬飛快轉過，有一匹馬鞍上繫著號碼緞帶；看清後從四支彩帶捲中挑出來。
- **元件**：木馬、空白黃布牌（程式上色）、旋轉木馬頂棚、四捲彩帶
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：遊樂園旋轉木馬側面，白馬一匹匹往左轉過，一匹馬鞍上有空白黃色布牌；下方木櫃有四捲彩帶。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Side view of a carousel, white horses sweeping left; one saddle bears a blank yellow cloth badge. Four ribbon rolls on a wooden counter below.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——木馬、空白黃布牌、旋轉木馬頂棚、四捲彩帶——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — carousel horse, blank yellow cloth badge, carousel canopy, four ribbon rolls — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：木馬、空白黃布牌、旋轉木馬頂棚、四捲彩帶。其中「空白黃布牌」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: carousel horse, blank yellow cloth badge, carousel canopy, four ribbon rolls. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: blank yellow cloth badge. No text.
```
