# 倒到八分滿（pour）— 五個新主題

分類：目測　·　現況畫面：[pour.png](../現況/pour.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一個只有三條線的方杯、一個平面壺圖示，按住水面上升。 |
| 為什麼生硬 | 杯子像「U」字形線框，水沒有重量與聲光，停手的瞬間沒有張力。 |
| 真實生活的行為 | 傾斜茶壺看水流變粗變細、在水面晃動中抓時機收手；「茶倒八分滿」本來就是待客禮貌。 |
| 換皮時不能犧牲 | 容器不能有刻度或暗示八分的花紋；水面要晃動；一個動作（按住）就能玩。 |

## 主題 1　功夫茶席

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pour/pour_1_%E5%8A%9F%E5%A4%AB%E8%8C%B6%E5%B8%AD.png)

- **怎麼玩**：按住紫砂壺，壺身傾斜出湯；倒到八分滿就放手——倒太滿客人會燙手，倒太少顯得小氣。
- **元件**：透明茶杯、琥珀色茶湯（程式上色）、紫砂壺、木茶盤、茶寵、梅枝
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：雅緻的茶席，深木茶盤上一只放大的透明聞香杯居中，琥珀色茶湯注入到一半，紫砂壺從右上傾斜倒出細長茶流，熱氣裊裊；旁邊有竹茶則、茶寵與一枝梅。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An elegant gongfu tea setting. A large clear tea cup stands at the centre of a dark wooden tray, half filled with amber tea; a purple-clay teapot tilts from the upper right with a thin stream and rising steam. A bamboo scoop, a tea pet and a plum branch beside it.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——透明茶杯、琥珀色茶湯、紫砂壺、木茶盤、茶寵、梅枝——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — clear tea cup, amber tea, purple-clay teapot, wooden tea tray, clay tea pet, plum branch — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：透明茶杯、琥珀色茶湯、紫砂壺、木茶盤、茶寵、梅枝。其中「琥珀色茶湯」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: clear tea cup, amber tea, purple-clay teapot, wooden tea tray, clay tea pet, plum branch. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: amber tea. No text.
```

## 主題 2　檜木泡湯桶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pour/pour_2_%E6%AA%9C%E6%9C%A8%E6%B3%A1%E6%B9%AF%E6%A1%B6.png)

- **怎麼玩**：轉開竹管閥門，溫泉嘩啦啦流進檜木桶；水面浮著小鴨，小鴨升到剛好的高度就關水。
- **元件**：檜木桶（剖面）、溫泉水面（程式上色）、竹管出水口、黃色小鴨、柚子
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：露天溫泉小院，一只大大的半透視檜木桶（正面切開看得到水位），竹管流出溫泉水，水上漂著黃色小鴨與柚子；遠山與楓葉。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An open-air hot-spring yard. A big cypress tub with a cutaway front shows the water level; hot water flows from a bamboo spout, a yellow rubber duck and yuzu float on it. Distant mountains and maple leaves.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——檜木桶（剖面）、溫泉水面、竹管出水口、黃色小鴨、柚子——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — cypress tub with cutaway front, hot-spring water, bamboo spout, rubber duck, floating yuzu — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：檜木桶（剖面）、溫泉水面、竹管出水口、黃色小鴨、柚子。其中「溫泉水面」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: cypress tub with cutaway front, hot-spring water, bamboo spout, rubber duck, floating yuzu. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: hot-spring water. No text.
```

## 主題 3　金魚搬新家

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pour/pour_3_%E9%87%91%E9%AD%9A%E6%90%AC%E6%96%B0%E5%AE%B6.png)

- **怎麼玩**：提著水袋往魚缸慢慢倒，水和金魚一起滑進去；太滿金魚會跳出來，太少牠游不開。
- **元件**：玻璃魚缸、水位（程式上色）、裝金魚的水袋、金魚、彩石與水草
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮客廳矮櫃上的大玻璃魚缸，水位上升到一半，彩石與水草在缸底；一只裝著金魚的透明水袋從右上傾斜倒水。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright living-room sideboard with a big glass fish tank, water risen halfway, coloured pebbles and water plants at the bottom. A clear plastic bag with a goldfish tilts from the upper right, pouring water in.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——玻璃魚缸、水位、裝金魚的水袋、金魚、彩石與水草——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glass fish tank, tank water, clear bag with goldfish, goldfish, pebbles and water plants — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：玻璃魚缸、水位、裝金魚的水袋、金魚、彩石與水草。其中「水位」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glass fish tank, tank water, clear bag with goldfish, goldfish, pebbles and water plants. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: tank water. No text.
```

## 主題 4　爆米花電影院

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pour/pour_4_%E7%88%86%E7%B1%B3%E8%8A%B1%E9%9B%BB%E5%BD%B1%E9%99%A2.png)

- **怎麼玩**：按住銅鍋把手，爆米花一顆顆蹦出來往桶裡堆；堆到八分滿放手，滿出來會掉一地。
- **元件**：紅白條紋透明桶、爆米花、銅鍋、燈泡邊框、空白電影票
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：復古電影院小吃車，紅白條紋的透明爆米花桶在中間，金黃爆米花堆到一半並不斷從上方銅鍋蹦下；玻璃罩、燈泡邊框、電影票散在檯面。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A vintage cinema popcorn cart. A clear bucket with red-and-white striped sides stands in the centre, golden popcorn piled halfway and tumbling down from a copper kettle above. Glass cabinet, bulb-lined frame, blank movie tickets on the counter.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——紅白條紋透明桶、爆米花、銅鍋、燈泡邊框、空白電影票——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — clear red-striped bucket, popcorn kernels, copper popcorn kettle, bulb-lined frame, blank movie tickets — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：紅白條紋透明桶、爆米花、銅鍋、燈泡邊框、空白電影票。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: clear red-striped bucket, popcorn kernels, copper popcorn kettle, bulb-lined frame, blank movie tickets. No text.
```

## 主題 5　沙漠綠洲水甕

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pour/pour_5_%E6%B2%99%E6%BC%A0%E7%B6%A0%E6%B4%B2%E6%B0%B4%E7%94%95.png)

- **怎麼玩**：拉動轆轤把井水倒進陶甕，駱駝在旁邊等著喝；水面映著藍天，升到八分時牠會搖尾巴。
- **元件**：剖面陶甕、清水（程式上色）、轆轤水桶、駱駝、椰棗樹
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：沙漠綠洲，一只剖面陶甕立在井邊，清水注到一半，木轆轤吊著水桶正在傾倒；旁邊一隻駱駝與兩棵椰棗樹，沙丘連綿。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A desert oasis. A clay urn with a cutaway front stands by a well, clear water at half height; a wooden windlass tips a bucket over it. A camel waits beside two date palms, rolling dunes behind.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——剖面陶甕、清水、轆轤水桶、駱駝、椰棗樹——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — clay urn with cutaway front, clear water, windlass bucket, camel, date palm — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：剖面陶甕、清水、轆轤水桶、駱駝、椰棗樹。其中「清水」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: clay urn with cutaway front, clear water, windlass bucket, camel, date palm. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: clear water. No text.
```
