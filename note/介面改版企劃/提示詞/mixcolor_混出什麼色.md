# 混出什麼色（mixcolor）— 五個新主題

分類：視覺　·　現況畫面：[mixcolor.png](../現況/mixcolor.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 左右兩塊純色長方形、黑色背景、紅綠藍各一組「＋／－」按鈕、綠色「確定」長條。 |
| 為什麼生硬 | 紅綠藍是螢幕發光的原理，不是人認識顏色的方式；按鈕按住不放沒有任何手感，也看不到「顏色混在一起」的過程。 |
| 真實生活的行為 | 擠一坨顏料、用畫刀來回刮、加一點白提亮、覺得太多就刮掉一半——人是靠「加料」和「攪拌」在調色。 |
| 換皮時不能犧牲 | 目標色與成品色要能緊貼著比；成品色塊要有一塊夠大、不受高光影響的平整區讓程式計分；背景要中性，不能偏色。 |

## 主題 1　畫室油畫調色盤

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mixcolor/mixcolor_1_%E7%95%AB%E5%AE%A4%E6%B2%B9%E7%95%AB%E8%AA%BF%E8%89%B2%E7%9B%A4.png)

- **怎麼玩**：點顏料堆，畫刀就挖一坨到調色盤；手指拖著畫刀來回刮，顏料先出現條紋再慢慢均勻，外緣會被推開。太多就往盤外刮掉。攪勻後把目標色票夾貼過去比對。
- **元件**：橄欖木調色盤、九坨油畫顏料（程式上色）、混合中的厚顏料（程式上色）、木柄畫刀、空白色票夾（程式上色）、沾色抹布
- **會用到的技術**：厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視的畫室木桌，中央是一塊大大的橄欖木調色盤，盤緣排著九坨厚厚的油畫顏料（檸檬黃、赭黃、朱紅、桃紅、紫、群青、翠綠、鈦白、象牙黑），盤中央是一灘正在混合、帶著刮痕條紋的綠色厚顏料，一把木柄畫刀斜斜壓在顏料上。左上角夾著一張目標色票。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top-down view of a painter's wooden desk. A large olive-wood palette fills the centre, nine thick dollops of oil paint sit along its rim (lemon yellow, ochre, vermilion, magenta, violet, ultramarine, emerald, titanium white, ivory black). In the middle a thick puddle of half-mixed green impasto paint shows ridged knife streaks; a palette knife with a wooden handle presses into it. A blank colour swatch card is clipped at the upper left.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——橄欖木調色盤、九坨油畫顏料、混合中的厚顏料、木柄畫刀、空白色票夾、沾色抹布——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — olive-wood palette, nine dollops of oil paint, puddle of half-mixed impasto paint, palette knife with wooden handle, blank swatch card with a clip, paint-stained rag — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：橄欖木調色盤、九坨油畫顏料、混合中的厚顏料、木柄畫刀、空白色票夾、沾色抹布。其中「九坨油畫顏料、混合中的厚顏料、空白色票夾」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: olive-wood palette, nine dollops of oil paint, puddle of half-mixed impasto paint, palette knife with wooden handle, blank swatch card with a clip, paint-stained rag. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: nine dollops of oil paint, puddle of half-mixed impasto paint, blank swatch card with a clip. No text.
```

## 主題 2　天然染布坊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mixcolor/mixcolor_2_%E5%A4%A9%E7%84%B6%E6%9F%93%E5%B8%83%E5%9D%8A.png)

- **怎麼玩**：從藤籃拿一把染草丟進染缸，草的種類決定顏色、放越多越濃；手指畫圈攪動染液，再把白布浸下去提起來看顏色，跟晾在竿上的樣布比。
- **元件**：陶染缸、染液液面（程式上色）、半浸的布（程式上色）、竹竿樣布（程式上色）、攪拌木棍、六籃天然染料
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮的院子染布坊，前方一口大陶染缸裝著藍綠色染液，液面有攪動的漩渦，一根木棍插在裡面；缸口掛著半浸染液的白布。上方竹竿晾著目標色的樣布。下方一排小藤籃各裝一種天然染料：黃梔子、紅茜草、藍靛葉、紫草根、黑豆、石灰白。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sunny courtyard dye workshop. A big clay vat full of teal dye with a swirling surface and a wooden stirring pole; a white cotton cloth hangs half-dipped over the rim. Above, a bamboo pole carries the target sample cloth. At the bottom a row of six small rattan baskets each holds one natural dye: yellow gardenia, red madder, indigo leaves, purple gromwell root, black beans, white lime.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——陶染缸、染液液面、半浸的布、竹竿樣布、攪拌木棍、六籃天然染料——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large clay dye vat, swirling dye surface, half-dipped cotton cloth, sample cloth on bamboo pole, wooden stirring pole, six baskets of natural dye plants — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：陶染缸、染液液面、半浸的布、竹竿樣布、攪拌木棍、六籃天然染料。其中「染液液面、半浸的布、竹竿樣布」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large clay dye vat, swirling dye surface, half-dipped cotton cloth, sample cloth on bamboo pole, wooden stirring pole, six baskets of natural dye plants. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: swirling dye surface, half-dipped cotton cloth, sample cloth on bamboo pole. No text.
```

## 主題 3　胭脂水粉鋪

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mixcolor/mixcolor_3_%E8%83%AD%E8%84%82%E6%B0%B4%E7%B2%89%E9%8B%AA.png)

- **怎麼玩**：用小瓷勺從粉盒舀一勺色粉到研缽，拿磁杵畫圈研磨；色粉邊磨邊融合，磨勻後抹一道在宣紙上，跟客人的舊妝盒對色。
- **元件**：白瓷研缽與杵、研磨中的色粉（程式上色）、六只描金粉盒（程式上色）、目標妝盒（程式上色）、試色宣紙、小瓷勺
- **會用到的技術**：材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）；厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：古典脂粉鋪的紅木檯面，中央一只白瓷研缽，裡面是兩三種還沒磨勻的粉色與橘色色粉，白瓷磁杵斜放；四周圍著六只打開的描金小粉盒，裝著胭脂、藤黃、黛藍、竹青、鉛白、墨色。左上是客人帶來的圓形舊妝盒，裡面是目標色；右上是一張抹了幾道試色的宣紙。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A rosewood counter in an antique Chinese rouge shop. A white porcelain mortar holds two or three not-yet-blended pink and orange powders, a porcelain pestle rests inside. Six opened gilt round powder boxes surround it: rouge, gamboge yellow, indigo, bamboo green, lead white, ink black. Upper left a round antique compact shows the target colour; upper right a sheet of rice paper with swiped colour tests.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——白瓷研缽與杵、研磨中的色粉、六只描金粉盒、目標妝盒、試色宣紙、小瓷勺——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — porcelain mortar and pestle, half-blended powder, six gilt powder boxes, antique compact with target colour, rice paper with colour swipes, small porcelain spoon — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：白瓷研缽與杵、研磨中的色粉、六只描金粉盒、目標妝盒、試色宣紙、小瓷勺。其中「研磨中的色粉、六只描金粉盒、目標妝盒」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: porcelain mortar and pestle, half-blended powder, six gilt powder boxes, antique compact with target colour, rice paper with colour swipes, small porcelain spoon. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: half-blended powder, six gilt powder boxes, antique compact with target colour. No text.
```

## 主題 4　彩糖漿攪拌鍋

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mixcolor/mixcolor_4_%E5%BD%A9%E7%B3%96%E6%BC%BF%E6%94%AA%E6%8B%8C%E9%8D%8B.png)

- **怎麼玩**：壓一下糖漿瓶，擠進銅鍋；握著木勺畫圈，糖漿拉出彩色絲紋後融成一色，舀一勺滴在白盤上對色。
- **元件**：銅鍋、濃稠糖漿（程式上色）、木勺、六支按壓糖漿瓶（程式上色）、目標色棒棒糖（程式上色）、滴樣白盤
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：歐洲糖果店廚房，中央一口亮亮的銅鍋俯視圖，鍋裡是濃稠發亮的紫紅糖漿，還看得到藍色與白色的螺旋絲紋，木勺正在攪。下方大理石檯面排著六支按壓式糖漿瓶。上方小黑板架夾著一支目標色的棒棒糖。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A European candy kitchen. Seen from above, a shiny copper pan holds thick glossy magenta sugar syrup with blue and white spiral ribbons still visible, a wooden spoon stirring. On the marble counter below stand six pump-top syrup bottles. At the top a small stand holds a round lollipop in the target colour.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——銅鍋、濃稠糖漿、木勺、六支按壓糖漿瓶、目標色棒棒糖、滴樣白盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — copper pan, thick glossy syrup, wooden spoon, six pump syrup bottles, target-colour lollipop, white drip-test plate — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：銅鍋、濃稠糖漿、木勺、六支按壓糖漿瓶、目標色棒棒糖、滴樣白盤。其中「濃稠糖漿、六支按壓糖漿瓶、目標色棒棒糖」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: copper pan, thick glossy syrup, wooden spoon, six pump syrup bottles, target-colour lollipop, white drip-test plate. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: thick glossy syrup, six pump syrup bottles, target-colour lollipop. No text.
```

## 主題 5　雨林吹氣彩膠池

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/mixcolor/mixcolor_5_%E9%9B%A8%E6%9E%97%E5%90%B9%E6%B0%A3%E5%BD%A9%E8%86%A0%E6%B1%A0.png)

- **怎麼玩**：捏住水滴瓶往水盤滴一滴色膠，用手指在水面上吹開、推開；色膠一圈圈擴散交融，整盤變成同一色時蓋上白紙印下來。
- **元件**：圓形水盤、浮在水面的色膠（程式上色）、六支滴管瓶（程式上色）、木針、目標色紙（程式上色）、白紙疊
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；暈染擴散（顏色沿紙纖維滲開，邊緣有深色水痕）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視淺水盤的大理石紋浮水畫工坊：圓形水盤裡漂著一圈圈黃、藍、綠的色膠，邊緣互相暈開成大理石紋；旁邊六支滴管瓶、一支細木針。上方夾著目標色的浮水印花紙，右下是一疊等著印的白紙。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top-down paper-marbling studio. A round shallow water tray where rings of yellow, blue and green ink float and bleed into marbled veins. Beside it six dropper bottles and a thin wooden stylus. A printed sheet in the target colour is pegged at the top, a stack of blank paper waits at the lower right.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓形水盤、浮在水面的色膠、六支滴管瓶、木針、目標色紙、白紙疊——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round water tray, floating marbled ink, six dropper bottles, wooden stylus, target printed paper, stack of blank paper — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓形水盤、浮在水面的色膠、六支滴管瓶、木針、目標色紙、白紙疊。其中「浮在水面的色膠、六支滴管瓶、目標色紙」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round water tray, floating marbled ink, six dropper bottles, wooden stylus, target printed paper, stack of blank paper. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: floating marbled ink, six dropper bottles, target printed paper. No text.
```
