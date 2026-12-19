# 奶茶調色（milktea）— 五個新主題

分類：目測　·　現況畫面：[milktea.png](../現況/milktea.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 左右兩個平面杯子卡片、一個白色小壺圖示、藍色「按住倒牛奶」長條按鈕。 |
| 為什麼生硬 | 方向對了（倒牛奶是真的行為），但牛奶只是半透明白圈加上整杯變色，沒有水流、沒有翻滾、沒有液面，看起來像換底色。 |
| 真實生活的行為 | 提壺、傾斜、細細地倒、看著牛奶沉下去再翻上來的雲霧、攪兩下再看顏色。 |
| 換皮時不能犧牲 | 樣品杯與你的杯子要並排、同光線；液體要有一塊乾淨的正面讓顏色可比；保留「倒完還要一點時間才勻」的延遲。 |

## 主題 1　手搖飲料吧

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/milktea/milktea_1_%E6%89%8B%E6%90%96%E9%A3%B2%E6%96%99%E5%90%A7.png)

- **怎麼玩**：按住並往左拖傾斜雪克壺，倒越斜流越快；牛奶衝進茶裡翻出雲朵，放手壺就擺正。手指在杯中劃一下可以攪拌。
- **元件**：大透明杯、紅茶與牛奶雲霧（程式上色）、不鏽鋼鋼杯、樣品奶茶杯（程式上色）、吸管筒、冰塊
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：台灣手搖飲店明亮吧台，正前方一只大透明杯裝著紅茶，一道牛奶從上方的不鏽鋼鋼杯倒下，在茶裡炸開一朵朵白色雲霧往下沉；左邊小立架上是封好膜的樣品奶茶。背景是木頭層架與綠植，檯面有冰塊、吸管筒。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright Taiwanese bubble-tea bar. Front and centre a large clear cup of black tea; a ribbon of milk pours from a steel shaker above and blooms into billowing white clouds sinking through the tea. On the left a small stand holds the sealed sample milk tea. Wooden shelves and green plants behind, ice cubes and a straw holder on the counter.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大透明杯、紅茶與牛奶雲霧、不鏽鋼鋼杯、樣品奶茶杯、吸管筒、冰塊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large clear cup, tea with blooming milk clouds, steel milk shaker, sealed sample milk tea, straw holder, ice cubes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大透明杯、紅茶與牛奶雲霧、不鏽鋼鋼杯、樣品奶茶杯、吸管筒、冰塊。其中「紅茶與牛奶雲霧、樣品奶茶杯」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large clear cup, tea with blooming milk clouds, steel milk shaker, sealed sample milk tea, straw holder, ice cubes. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: tea with blooming milk clouds, sealed sample milk tea. No text.
```

## 主題 2　港式絲襪奶茶檔

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/milktea/milktea_2_%E6%B8%AF%E5%BC%8F%E7%B5%B2%E8%A5%AA%E5%A5%B6%E8%8C%B6%E6%AA%94.png)

- **怎麼玩**：拖著長柄茶壺上下「拉茶」，拉得越高奶沖得越快；左右兩個鋼壺來回倒，顏色越拉越勻。
- **元件**：長嘴銅壺、拉長的奶柱、玻璃茶杯（程式上色）、棉布茶袋、樣品杯（程式上色）、淡奶鐵罐
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：香港街坊茶檔，綠白小花磚牆，一隻長嘴銅壺從高處拉出長長一道淡奶注入玻璃杯，杯中深褐色絲襪奶茶捲起奶絲；旁邊掛著長長的棉布茶袋，檯上有樣品奶茶杯與淡奶罐。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A Hong Kong street tea stall with green and white patterned tiles. A long-spout copper pot held high pulls a long stream of evaporated milk into a glass cup of dark tea, silky milk threads curling inside. A long cotton tea sock hangs beside it; on the counter a sample cup and a milk tin.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——長嘴銅壺、拉長的奶柱、玻璃茶杯、棉布茶袋、樣品杯、淡奶鐵罐——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — long-spout copper pot, long pulled stream of milk, glass tea cup, cotton tea sock, sample cup, evaporated milk tin — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：長嘴銅壺、拉長的奶柱、玻璃茶杯、棉布茶袋、樣品杯、淡奶鐵罐。其中「玻璃茶杯、樣品杯」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: long-spout copper pot, long pulled stream of milk, glass tea cup, cotton tea sock, sample cup, evaporated milk tin. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: glass tea cup, sample cup. No text.
```

## 主題 3　拉花咖啡工作檯

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/milktea/milktea_3_%E6%8B%89%E8%8A%B1%E5%92%96%E5%95%A1%E5%B7%A5%E4%BD%9C%E6%AA%AF.png)

- **怎麼玩**：拖動奶缸靠近杯面就拉出花紋、拉高就只變淡；最後用牙籤一攪變成均勻的奶茶色，跟色卡杯比。
- **元件**：圓口杯俯視（程式上色）、拉花紋路（程式上色）、不鏽鋼尖嘴奶缸、樣品杯俯視（程式上色）、木攪拌棒、麻布杯墊
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視的咖啡工作檯：一只大大的圓口杯佔畫面中央，深茶色液面上正拉出白色葉片紋；不鏽鋼尖嘴奶缸從右上角伸進來倒奶。左上是一杯俯視的樣品奶茶，旁邊有木牙籤、可可粉罐與麻布杯墊。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Overhead view of a latte-art bench. A large round cup dominates the centre, a white rosetta pattern forming on the dark tea surface while a steel pitcher enters from the upper right. Upper left an overhead sample cup of milk tea, with a wooden stirrer, a cocoa shaker and linen coasters around.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓口杯俯視、拉花紋路、不鏽鋼尖嘴奶缸、樣品杯俯視、木攪拌棒、麻布杯墊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round cup seen from above, white rosetta pattern, steel milk pitcher, sample cup from above, wooden stirrer, linen coaster — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓口杯俯視、拉花紋路、不鏽鋼尖嘴奶缸、樣品杯俯視、木攪拌棒、麻布杯墊。其中「圓口杯俯視、拉花紋路、樣品杯俯視」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round cup seen from above, white rosetta pattern, steel milk pitcher, sample cup from above, wooden stirrer, linen coaster. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: round cup seen from above, white rosetta pattern, sample cup from above. No text.
```

## 主題 4　雲朵牧場牛奶瓶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/milktea/milktea_4_%E9%9B%B2%E6%9C%B5%E7%89%A7%E5%A0%B4%E7%89%9B%E5%A5%B6%E7%93%B6.png)

- **怎麼玩**：把小乳牛雲朵拖到茶湖上方，按住擠牛奶雨；湖面翻出白色漣漪，顏色慢慢變成奶茶湖，跟旁邊的樣品池塘比。
- **元件**：乳牛花紋的雲、牛奶雨、茶色湖面（程式上色）、樣品池塘（程式上色）、湖邊圓石、木柵欄
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；粒子（粉塵、水花、碎屑、羽毛、火星）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：童話山谷裡一座茶色的小湖，湖邊圍著圓石，一朵長得像乳牛的雲飄在湖上正下著牛奶雨，雨落處湖水翻出白色雲霧；左邊有一個小小的樣品奶茶池塘。遠方是綠色山丘與木柵欄。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A storybook valley with a tea-brown lake ringed by round pebbles. A cloud patterned like a dairy cow floats above, raining milk that blooms white in the water. On the left a little sample pond of finished milk tea. Green hills and a wooden fence in the distance.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——乳牛花紋的雲、牛奶雨、茶色湖面、樣品池塘、湖邊圓石、木柵欄——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — cow-patterned cloud, milk rain, tea-coloured lake surface, sample pond, lakeside pebbles, wooden fence — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：乳牛花紋的雲、牛奶雨、茶色湖面、樣品池塘、湖邊圓石、木柵欄。其中「茶色湖面、樣品池塘」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: cow-patterned cloud, milk rain, tea-coloured lake surface, sample pond, lakeside pebbles, wooden fence. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: tea-coloured lake surface, sample pond. No text.
```

## 主題 5　復古藥劑牛奶實驗室

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/milktea/milktea_5_%E5%BE%A9%E5%8F%A4%E8%97%A5%E5%8A%91%E7%89%9B%E5%A5%B6%E5%AF%A6%E9%A9%97%E5%AE%A4.png)

- **怎麼玩**：轉開玻璃滴漏的銅閥，轉多少流多少；牛奶順著彎管滴進燒瓶，用小火讓液體自己對流攪勻。
- **元件**：牛奶玻璃球、黃銅閥門、螺旋玻璃管、圓底燒瓶（程式上色）、試管樣品（程式上色）、小酒精燈
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：蒸氣龐克風的明亮實驗桌：上方玻璃球裝著牛奶，接黃銅閥門與螺旋玻璃管，滴進下方一只大圓底燒瓶，燒瓶裡的茶因小火加熱而翻滾出白色煙雲；旁邊試管架插著一支目標色樣品，背景是米色牆與植物標本圖。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright steampunk lab bench. A glass globe of milk above connects through a brass valve and a coiled glass tube to a large round-bottom flask; the tea inside rolls with white smoky clouds above a tiny burner. A test-tube rack holds the target sample. Cream wall with botanical prints behind.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——牛奶玻璃球、黃銅閥門、螺旋玻璃管、圓底燒瓶、試管樣品、小酒精燈——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glass globe of milk, brass valve, coiled glass tube, round-bottom flask, sample test tube, small spirit burner — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：牛奶玻璃球、黃銅閥門、螺旋玻璃管、圓底燒瓶、試管樣品、小酒精燈。其中「圓底燒瓶、試管樣品」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glass globe of milk, brass valve, coiled glass tube, round-bottom flask, sample test tube, small spirit burner. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: round-bottom flask, sample test tube. No text.
```
