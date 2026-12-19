# 記色調色（colorrecall）— 五個新主題

分類：視覺　·　現況畫面：[colorrecall.png](../現況/colorrecall.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 灰底、左右兩個色塊、一條橫桿、◀ ▶ 微調鈕、綠色「確定」長條。 |
| 為什麼生硬 | 滑桿只是抽象的數值，玩家不知道自己在「做什麼」；記住一個方塊的顏色也沒有情感連結。 |
| 真實生活的行為 | 記住一面牆、一片晚霞、一條圍巾的顏色，回家再憑印象找一樣的；轉旋鈕、拉線、換濾色片都是熟悉的動作。 |
| 換皮時不能犧牲 | 記憶 3 秒後要完全收走；調整只有一個方向（明度、彩度或色相）；比色區平整、周圍中性灰或米白；手指慢移要能微調。 |

## 主題 1　巷口油漆行

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/colorrecall/colorrecall_1_%E5%B7%B7%E5%8F%A3%E6%B2%B9%E6%BC%86%E8%A1%8C.png)

- **怎麼玩**：師傅先亮出舊牆的漆片再收走；轉動調漆機的大轉盤，漆桶裡的漆跟著變，滾筒一刷把顏色刷上牆比對。
- **元件**：大轉盤調漆機、漆桶與漆面（程式上色）、滾筒、牆上色塊（程式上色）、翻面的漆片
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫馨的老油漆行，中間是一台圓形大轉盤的調漆機，下方漆桶裝滿藍綠色漆，旁邊滾筒剛在灰白牆上刷出一大片平整色塊；左上掛著一張翻過去的漆片。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cosy old paint shop. A tinting machine with one big round dial stands in the middle, a can of teal paint below it, a roller has just laid a wide flat patch of colour on a pale grey wall. A face-down paint chip hangs at upper left.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大轉盤調漆機、漆桶與漆面、滾筒、牆上色塊、翻面的漆片——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — tinting machine with big dial, open paint can, paint roller, flat painted wall patch, face-down paint chip — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大轉盤調漆機、漆桶與漆面、滾筒、牆上色塊、翻面的漆片。其中「漆桶與漆面、牆上色塊」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: tinting machine with big dial, open paint can, paint roller, flat painted wall patch, face-down paint chip. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: open paint can, flat painted wall patch. No text.
```

## 主題 2　晚霞明信片

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/colorrecall/colorrecall_2_%E6%99%9A%E9%9C%9E%E6%98%8E%E4%BF%A1%E7%89%87.png)

- **怎麼玩**：先看一眼明信片上的晚霞，收進口袋；手指拖著太陽沿弧線升降，整片天空的顏色跟著變，停在記憶中的那一刻。
- **元件**：大片天空（程式上色）、太陽、海面反光（程式上色）、木欄杆、翻面的明信片
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：海邊木棧道的黃昏，整片天空是一大塊均勻的珊瑚色，太陽在一道淡淡的弧形軌跡上；海面映著光，前景木欄杆上放著一張背面朝上的明信片與望遠鏡。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Dusk on a seaside boardwalk. The whole sky is one even sheet of coral colour, the sun rides a faint arc path; the sea reflects it. On the wooden railing lie a face-down postcard and binoculars.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大片天空、太陽、海面反光、木欄杆、翻面的明信片——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wide even sky, setting sun, sea reflection, wooden railing, face-down postcard — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大片天空、太陽、海面反光、木欄杆、翻面的明信片。其中「大片天空、海面反光」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wide even sky, setting sun, sea reflection, wooden railing, face-down postcard. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: wide even sky, sea reflection. No text.
```

## 主題 3　變色龍躲貓貓

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/colorrecall/colorrecall_3_%E8%AE%8A%E8%89%B2%E9%BE%8D%E8%BA%B2%E8%B2%93%E8%B2%93.png)

- **怎麼玩**：變色龍曬太陽時是什麼色？牠躲一下再出來，顏色不對了；順著背脊來回摸，牠就慢慢變色，摸到跟剛才一樣就能安心隱身。
- **元件**：變色龍身體（程式上色）、捲尾巴（程式上色）、大眼睛、橫樹枝、遮住的大葉子
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮熱帶溫室裡，一隻大大的變色龍趴在橫枝上，身體是一大塊乾淨的黃綠色，捲尾巴、圓眼睛；旁邊一片大葉子遮住牠剛才的位置。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright tropical greenhouse. One big chameleon rests on a horizontal branch, its body a clean area of yellow-green, curled tail and round eye. A large leaf beside it covers the spot where it sat before.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——變色龍身體、捲尾巴、大眼睛、橫樹枝、遮住的大葉子——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — chameleon body, curled tail, round turret eye, horizontal branch, large covering leaf — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：變色龍身體、捲尾巴、大眼睛、橫樹枝、遮住的大葉子。其中「變色龍身體、捲尾巴」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: chameleon body, curled tail, round turret eye, horizontal branch, large covering leaf. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: chameleon body, curled tail. No text.
```

## 主題 4　舞台燈光師

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/colorrecall/colorrecall_4_%E8%88%9E%E5%8F%B0%E7%87%88%E5%85%89%E5%B8%AB.png)

- **怎麼玩**：記住剛才那首歌的燈光；扳動色片轉輪，白色天幕被照成不同顏色，轉到一樣就按下場記鈴。
- **元件**：被照亮的天幕（程式上色）、舞台燈與光束（程式上色）、色片轉輪、紅絨布幕、場記鈴
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：小劇場的側台，正中是一整面被照成淡紫色的白色天幕，上方一排舞台燈打出光束，下方是一個木製轉輪，輪上鑲著漸層的彩色透明色片；紅絨布幕收在兩邊。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: The wings of a small theatre. A white backdrop is evenly washed in soft purple by a row of stage lights. Below stands a wooden wheel set with translucent colour gels in gradient order. Red velvet curtains are drawn to both sides.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——被照亮的天幕、舞台燈與光束、色片轉輪、紅絨布幕、場記鈴——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — evenly lit backdrop, stage lights with beams, wheel of colour gels, red velvet curtains, brass call bell — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：被照亮的天幕、舞台燈與光束、色片轉輪、紅絨布幕、場記鈴。其中「被照亮的天幕、舞台燈與光束」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: evenly lit backdrop, stage lights with beams, wheel of colour gels, red velvet curtains, brass call bell. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: evenly lit backdrop, stage lights with beams. No text.
```

## 主題 5　外婆的毛線抽屜

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/colorrecall/colorrecall_5_%E5%A4%96%E5%A9%86%E7%9A%84%E6%AF%9B%E7%B7%9A%E6%8A%BD%E5%B1%9C.png)

- **怎麼玩**：外婆給你看一眼毛衣破洞的顏色；左右拉動長長的線材抽屜，一團團漸層毛線滑過補丁框，停在能補得看不出來的那一團。
- **元件**：米灰毛衣、方形補丁框（程式上色）、漸層毛線球（程式上色）、長木抽屜、毛線針、貓
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：暖和的針織角落：一件米灰色毛衣攤開，胸口有一塊方形補丁框，裡面露出一團磚紅毛線；下方是一條可左右拉動的長木抽屜，漸層毛線球排成一列；旁邊有毛線針與貓。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A warm knitting nook. An oatmeal sweater is laid out with a square patch frame on the chest showing brick-red yarn. Below, a long wooden drawer slides sideways, holding a row of yarn balls in gradient order. Knitting needles and a cat nearby.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——米灰毛衣、方形補丁框、漸層毛線球、長木抽屜、毛線針、貓——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — oatmeal knitted sweater, square patch area, row of gradient yarn balls, long sliding wooden drawer, knitting needles, cat — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：米灰毛衣、方形補丁框、漸層毛線球、長木抽屜、毛線針、貓。其中「方形補丁框、漸層毛線球」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: oatmeal knitted sweater, square patch area, row of gradient yarn balls, long sliding wooden drawer, knitting needles, cat. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: square patch area, row of gradient yarn balls. No text.
```
