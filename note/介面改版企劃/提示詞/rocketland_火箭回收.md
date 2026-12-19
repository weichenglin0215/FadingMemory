# 火箭回收（rocketland）— 五個新主題

分類：手感　·　現況畫面：[rocketland.png](../現況/rocketland.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 小小一枚火箭、灰色標靶方塊、左右推力提示。 |
| 為什麼生硬 | 火箭和標靶都很小，噴火沒有煙塵，落地沒有重量感。 |
| 真實生活的行為 | 把很重的東西輕輕放下：熱氣球降落、貓頭鷹停枝、放下易碎花瓶。 |
| 換皮時不能犧牲 | 按住＝往上推、越靠邊左右力道越大；推力越慢才出來；標靶寬度、落地速度是勝負條件；畫面不可遮住落點。 |

## 主題 1　海上平台

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/rocketland/rocketland_1_%E6%B5%B7%E4%B8%8A%E5%B9%B3%E5%8F%B0.png)

- **怎麼玩**：按住噴火減速，按左按右微調，讓火箭腳全落在平台上。
- **元件**：銀色火箭、噴火、海上平台、煙霧水花
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：海上回收平台畫著大圓靶，銀色火箭正在降落，底部噴火並激起煙霧水花；晴空白雲。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sea landing platform with a round target, a silver rocket descending with landing legs out, flame and smoke spreading, sunny sky.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——銀色火箭、噴火、海上平台、煙霧水花——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — silver rocket with landing legs, engine flame, sea landing platform, smoke and spray — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：銀色火箭、噴火、海上平台、煙霧水花。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: silver rocket with landing legs, engine flame, sea landing platform, smoke and spray. No text.
```

## 主題 2　熱氣球鄉村降落

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/rocketland/rocketland_2_%E7%86%B1%E6%B0%A3%E7%90%83%E9%84%89%E6%9D%91%E9%99%8D%E8%90%BD.png)

- **怎麼玩**：按住點火上升，按左右順風飄，把籃子停進稻草圈。
- **元件**：彩紋熱氣球、藤籃、燃燒器火焰、稻草圈
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：金黃麥田空中，一顆彩色直紋熱氣球載著藤籃下降，地面有稻草捆圍成的圓圈。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Golden wheat fields, a colourful striped hot-air balloon with wicker basket descending toward a circle of hay bales.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩紋熱氣球、藤籃、燃燒器火焰、稻草圈——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — striped hot-air balloon, wicker basket, burner flame, circle of hay bales — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩紋熱氣球、藤籃、燃燒器火焰、稻草圈。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: striped hot-air balloon, wicker basket, burner flame, circle of hay bales. No text.
```

## 主題 3　貓頭鷹停樹枝

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/rocketland/rocketland_3_%E8%B2%93%E9%A0%AD%E9%B7%B9%E5%81%9C%E6%A8%B9%E6%9E%9D.png)

- **怎麼玩**：按住拍翅膀減速，讓牠穩穩站上細樹枝，太快會踉蹌。
- **元件**：張翅貓頭鷹、水平樹枝、羽毛、層疊樹林
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：剪紙森林，一隻張開翅膀的圓滾滾貓頭鷹正要降落在一段水平樹枝上，樹枝上有鳥巢。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A paper-cut forest, a plump owl with spread wings about to land on a horizontal branch with a small nest.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——張翅貓頭鷹、水平樹枝、羽毛、層疊樹林——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — owl with spread wings, horizontal branch, feathers, layered trees — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：張翅貓頭鷹、水平樹枝、羽毛、層疊樹林。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: owl with spread wings, horizontal branch, feathers, layered trees. No text.
```

## 主題 4　飛碟送蛋糕

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/rocketland/rocketland_4_%E9%A3%9B%E7%A2%9F%E9%80%81%E8%9B%8B%E7%B3%95.png)

- **怎麼玩**：按住啟動反重力光束，把蛋糕輕輕放在餐桌正中央，震太大奶油會塌。
- **元件**：小飛碟、草莓蛋糕、光束、野餐桌
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：郊外野餐桌上方，一架圓盤小飛碟用光束吊著草莓蛋糕慢慢下降；外星人探頭。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A picnic table outdoors, a small round flying saucer lowering a strawberry cake with a soft beam; a friendly alien peeking out.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小飛碟、草莓蛋糕、光束、野餐桌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — little flying saucer, strawberry cake, soft light beam, picnic table — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小飛碟、草莓蛋糕、光束、野餐桌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: little flying saucer, strawberry cake, soft light beam, picnic table. No text.
```

## 主題 5　消防員接小貓

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/rocketland/rocketland_5_%E6%B6%88%E9%98%B2%E5%93%A1%E6%8E%A5%E5%B0%8F%E8%B2%93.png)

- **怎麼玩**：按住吊車馬達減慢，左右移動，讓小貓坐的籃子剛好落進彈跳墊。
- **元件**：小貓與吊籃、救生墊、消防員、大樓
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：城市街道，大樓旁吊籃載著一隻緊張小貓降下，下方圓形消防充氣墊與兩位消防員。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A city street, a basket with a nervous kitten lowered on a rope, below a round rescue cushion held by two firefighters.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小貓與吊籃、救生墊、消防員、大樓——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — kitten in hanging basket, round rescue cushion, firefighter, apartment building — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小貓與吊籃、救生墊、消防員、大樓。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: kitten in hanging basket, round rescue cushion, firefighter, apartment building. No text.
```
