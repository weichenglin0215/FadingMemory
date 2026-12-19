# 洗盤子（dishes）— 五個新主題

分類：視覺　·　現況畫面：[dishes.png](../現況/dishes.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白底中央一個歪斜的盤子，上面有半透明色塊當污漬。 |
| 為什麼生硬 | 污漬像色塊貼片，刷了只是變淡；沒有水、泡沫、海綿。 |
| 真實生活的行為 | 擠洗碗精、海綿畫圈、泡沫推開油膩、沖水後亮晶晶「吱——」一聲。 |
| 換皮時不能犧牲 | 盤子形狀、角度、花紋會變；污漬與花紋要能分辨；來回刷的次數決定清潔度；30 秒內換盤要快。 |

## 主題 1　泡泡水槽

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dishes/dishes_1_%E6%B3%A1%E6%B3%A1%E6%B0%B4%E6%A7%BD.png)

- **怎麼玩**：手指就是海綿，畫圈刷出泡泡；污漬化開流走，盤子一閃就滑進瀝水架。
- **元件**：藍花邊盤、醬汁污漬（程式上色）、黃海綿、泡沫、瀝水架
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視不鏽鋼水槽，盛滿泡泡水，中央一只藍花邊大盤沾著醬汁與蛋黃，黃色海綿刷出泡沫；右邊瀝水架。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a stainless sink full of suds, one large blue-patterned plate with sauce and egg stains in the centre, a yellow sponge making foam; drying rack on the side.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——藍花邊盤、醬汁污漬、黃海綿、泡沫、瀝水架——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — blue-patterned plate, food sauce stains, yellow sponge, soap foam, dish rack — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：藍花邊盤、醬汁污漬、黃海綿、泡沫、瀝水架。其中「醬汁污漬」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: blue-patterned plate, food sauce stains, yellow sponge, soap foam, dish rack. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: food sauce stains. No text.
```

## 主題 2　河邊洗菜阿嬤

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dishes/dishes_2_%E6%B2%B3%E9%82%8A%E6%B4%97%E8%8F%9C%E9%98%BF%E5%AC%A4.png)

- **怎麼玩**：拿絲瓜絡在溪水裡刷瓷盤，髒東西順流漂走；小魚來吃掉殘渣。
- **元件**：橢圓花盤、污漬（程式上色）、絲瓜絡、溪水與小魚
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；暈染擴散（顏色沿紙纖維滲開，邊緣有深色水痕）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：清澈溪邊石板上浸著一只橢圓花盤，水流由左往右，絲瓜絡正刷著污漬；小魚圍繞。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A clear stream with an oval floral plate half submerged on a flat stone, a loofah scrubbing stains, little fish around, current flowing.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——橢圓花盤、污漬、絲瓜絡、溪水與小魚——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — oval floral plate, stains, loofah sponge, stream with little fish — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：橢圓花盤、污漬、絲瓜絡、溪水與小魚。其中「污漬」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: oval floral plate, stains, loofah sponge, stream with little fish. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: stains. No text.
```

## 主題 3　古董店的銀盤

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dishes/dishes_3_%E5%8F%A4%E8%91%A3%E5%BA%97%E7%9A%84%E9%8A%80%E7%9B%A4.png)

- **怎麼玩**：用絨布擦掉銀盤上發黑的氧化，擦到發亮時照出你的小鴨公仔。
- **元件**：銀托盤、氧化污斑（程式上色）、拋光絨布、拋光膏罐
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：古董店絨布桌上一只方形銀托盤，表面有深色鏽斑，擦過的地方亮如鏡；旁邊有絨布與拋光膏。
畫風：厚塗油畫：看得到筆觸與顏料厚度、暖色光。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An antique shop table with a rectangular silver tray dulled by dark tarnish, polished areas mirror-bright; a soft cloth and polish jar beside.
Style: thick impasto oil painting, visible brush strokes and paint relief, warm light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——銀托盤、氧化污斑、拋光絨布、拋光膏罐——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — silver tray, dark tarnish spots, polishing cloth, polish jar — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：銀托盤、氧化污斑、拋光絨布、拋光膏罐。其中「氧化污斑」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: silver tray, dark tarnish spots, polishing cloth, polish jar. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: dark tarnish spots. No text.
```

## 主題 4　小恐龍刷牙

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dishes/dishes_4_%E5%B0%8F%E6%81%90%E9%BE%8D%E5%88%B7%E7%89%99.png)

- **怎麼玩**：幫恐龍把大白牙上的菜渣刷掉；刷乾淨牠會哈你一口薄荷氣。
- **元件**：超大白牙、食物漬（程式上色）、牙刷、恐龍大嘴
- **會用到的技術**：遮罩揭露（擦掉、掀開、照亮才看得到底下）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：一隻綠色恐龍張大嘴佔滿畫面，一顆超大白牙居中沾著彩色食物漬，牙刷帶著泡沫伸入。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A green dinosaur opens its mouth wide, one huge white tooth in the centre with colourful food stains, a toothbrush with foam reaching in.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——超大白牙、食物漬、牙刷、恐龍大嘴——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — huge white tooth, food stains, toothbrush, wide open dinosaur mouth — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：超大白牙、食物漬、牙刷、恐龍大嘴。其中「食物漬」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: huge white tooth, food stains, toothbrush, wide open dinosaur mouth. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: food stains. No text.
```

## 主題 5　洗車場小汽車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/dishes/dishes_5_%E6%B4%97%E8%BB%8A%E5%A0%B4%E5%B0%8F%E6%B1%BD%E8%BB%8A.png)

- **怎麼玩**：海綿手套擦掉泥巴，高壓水沖下去露出亮亮車漆；貼紙圖案洗不掉別白費力氣。
- **元件**：天藍小車、泥巴（程式上色）、星星貼紙、海綿手套、水管
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；遮罩揭露（擦掉、掀開、照亮才看得到底下）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視洗車場，一台圓潤的天藍小車沾著泥巴，泡沫覆蓋一角；旁邊水管、水桶，車頂有星星貼紙。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a car wash with a rounded sky-blue car splashed with mud, foam over one corner, star decals on the roof; hose and bucket beside.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——天藍小車、泥巴、星星貼紙、海綿手套、水管——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — rounded sky-blue car, mud splashes, star decals, sponge mitt, water hose — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：天藍小車、泥巴、星星貼紙、海綿手套、水管。其中「泥巴」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: rounded sky-blue car, mud splashes, star decals, sponge mitt, water hose. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: mud splashes. No text.
```
