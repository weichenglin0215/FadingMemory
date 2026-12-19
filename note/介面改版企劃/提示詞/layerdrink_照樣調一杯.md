# 照樣調一杯（layerdrink）— 五個新主題

分類：記憶　·　現況畫面：[layerdrink.png](../現況/layerdrink.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 兩個平面杯子、五個寫著顏色名的平面瓶子，按住瓶子色塊就升高。 |
| 為什麼生硬 | 液體只是色塊往上長，沒有倒的動作、沒有分層的表面張力；瓶子像按鈕。 |
| 真實生活的行為 | 斜拿瓶子慢慢倒、看液面上升、小心不要攪混，一層一層疊出漂亮的分層。 |
| 換皮時不能犧牲 | 示範看完要收走；杯子上寬下窄；每一層邊界要清楚可量；瓶子 5～6 支都要點得到；放手即停。 |

## 主題 1　沙灘彩沙瓶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/layerdrink/layerdrink_1_%E6%B2%99%E7%81%98%E5%BD%A9%E6%B2%99%E7%93%B6.png)

- **怎麼玩**：按住彩沙袋，細沙從漏斗流進瓶子堆成一層；放手就停。疊好後跟攤位老闆的樣品瓶比。
- **元件**：上寬下窄玻璃瓶、彩沙層（程式上色）、漏斗、六袋彩沙（程式上色）、遮陽傘
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：海邊小攤木桌上，一只上寬下窄的大玻璃瓶插著漏斗，裡面已疊了三層彩沙，細細沙流正落下；前方六只布袋裝滿不同顏色的細沙；背景是海與遮陽傘。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A beach stall table. A large glass vessel, wider at the top, holds a funnel and three neat layers of coloured sand with a thin stream falling. Six cloth sacks of coloured sand in front; sea and parasols behind.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——上寬下窄玻璃瓶、彩沙層、漏斗、六袋彩沙、遮陽傘——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glass vessel wider at top, layers of coloured sand, funnel, six sacks of coloured sand, beach parasol — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：上寬下窄玻璃瓶、彩沙層、漏斗、六袋彩沙、遮陽傘。其中「彩沙層、六袋彩沙」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glass vessel wider at top, layers of coloured sand, funnel, six sacks of coloured sand, beach parasol. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: layers of coloured sand, six sacks of coloured sand. No text.
```

## 主題 2　手作香氛蠟燭

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/layerdrink/layerdrink_2_%E6%89%8B%E4%BD%9C%E9%A6%99%E6%B0%9B%E8%A0%9F%E7%87%AD.png)

- **怎麼玩**：按住融蠟鍋倒進玻璃杯，蠟液邊倒邊凝固成一層；輪流倒不同顏色，最後點上燭火看透光比對。
- **元件**：玻璃燭杯、蠟層（程式上色）、燭芯、傾倒的小壺（程式上色）、五只琺瑯壺（程式上色）、乾燥花
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫暖的手作工作室，中央玻璃燭杯裡有三層柔和的彩色蠟，燭芯立在中間；一只小銅壺正傾倒紫色融蠟。下方加熱台上排著五只小琺瑯壺。旁邊有乾燥花。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A warm craft studio. A glass candle cup in the centre shows three soft coloured wax layers with a standing wick; a small copper jug pours violet molten wax. Five little enamel jugs line a warming stove below; dried flowers beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——玻璃燭杯、蠟層、燭芯、傾倒的小壺、五只琺瑯壺、乾燥花——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glass candle cup, soft wax layers, candle wick, pouring jug of wax, five enamel wax jugs, dried flowers — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：玻璃燭杯、蠟層、燭芯、傾倒的小壺、五只琺瑯壺、乾燥花。其中「蠟層、傾倒的小壺、五只琺瑯壺」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glass candle cup, soft wax layers, candle wick, pouring jug of wax, five enamel wax jugs, dried flowers. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: soft wax layers, pouring jug of wax, five enamel wax jugs. No text.
```

## 主題 3　千層果凍屋

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/layerdrink/layerdrink_3_%E5%8D%83%E5%B1%A4%E6%9E%9C%E5%87%8D%E5%B1%8B.png)

- **怎麼玩**：擠一下果凍汁瓶，流進梯形模具，馬上凝成透明的一層；全部疊完倒扣，Q 彈晃兩下。
- **元件**：上寬下窄透明杯、半透明果凍層（程式上色）、五支擠醬瓶（程式上色）、倒扣的樣品果凍（程式上色）
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：糖果色甜點店，中央是一只上寬下窄的透明杯，三層半透明果凍閃著光，最上層正在注入；下方五支胖胖的醬汁瓶，旁邊有一塊倒扣好的樣品果凍。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A candy-coloured dessert shop. A clear cup, wider at the top, holds three translucent glowing jelly layers while the top one is being filled. Five chubby squeeze bottles below; an unmoulded sample jelly wobbles on a plate.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——上寬下窄透明杯、半透明果凍層、五支擠醬瓶、倒扣的樣品果凍——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — clear cup wider at top, translucent jelly layers, five chubby squeeze bottles, unmoulded sample jelly — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：上寬下窄透明杯、半透明果凍層、五支擠醬瓶、倒扣的樣品果凍。其中「半透明果凍層、五支擠醬瓶、倒扣的樣品果凍」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: clear cup wider at top, translucent jelly layers, five chubby squeeze bottles, unmoulded sample jelly. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: translucent jelly layers, five chubby squeeze bottles, unmoulded sample jelly. No text.
```

## 主題 4　微景觀生態瓶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/layerdrink/layerdrink_4_%E5%BE%AE%E6%99%AF%E8%A7%80%E7%94%9F%E6%85%8B%E7%93%B6.png)

- **怎麼玩**：依序按住各種土：碎石、黑土、白沙、苔蘚……一層層鋪進玻璃球，疊對了小鹿就走進來。
- **元件**：玻璃生態瓶、介質層（程式上色）、五碗介質（程式上色）、小鏟子、迷你鹿、小蕨類
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陽光窗台上的大玻璃生態瓶，裡面依序鋪了白石、黑土、金沙三層，頂端插著小蕨類與迷你鹿；前方五只木碗裝著不同顏色的介質，一支小鏟子。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A large glass terrarium on a sunny windowsill with three clear strata of white gravel, dark soil and golden sand, a tiny fern and miniature deer on top. Five wooden bowls of coloured substrate and a little scoop in front.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——玻璃生態瓶、介質層、五碗介質、小鏟子、迷你鹿、小蕨類——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glass terrarium, substrate layers, five bowls of substrate, little scoop, miniature deer, small fern — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：玻璃生態瓶、介質層、五碗介質、小鏟子、迷你鹿、小蕨類。其中「介質層、五碗介質」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glass terrarium, substrate layers, five bowls of substrate, little scoop, miniature deer, small fern. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: substrate layers, five bowls of substrate. No text.
```

## 主題 5　雪山彩虹刨冰

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/layerdrink/layerdrink_5_%E9%9B%AA%E5%B1%B1%E5%BD%A9%E8%99%B9%E5%88%A8%E5%86%B0.png)

- **怎麼玩**：拉一下糖漿龍頭淋上刨冰，顏色一層層滲進雪裡；照老闆的樣品，由下往上淋出同樣的彩虹。
- **元件**：喇叭高腳杯、滲色刨冰層（程式上色）、五個糖漿龍頭（程式上色）、樣品刨冰（程式上色）、長柄匙
- **會用到的技術**：暈染擴散（顏色沿紙纖維滲開，邊緣有深色水痕）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；粒子（粉塵、水花、碎屑、羽毛、火星）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：夏日剉冰店，一只喇叭形高腳玻璃杯裝滿雪白刨冰，由下往上滲出紅、黃、綠三層糖漿；上方木架有五個彩色糖漿龍頭；右後方是樣品刨冰。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A summer shaved-ice shop. A trumpet-shaped footed glass is packed with white snow ice, syrup soaked in red, yellow and green bands from the bottom up. Five coloured syrup taps on a wooden rail above; a sample serving behind at right.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——喇叭高腳杯、滲色刨冰層、五個糖漿龍頭、樣品刨冰、長柄匙——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — trumpet footed glass, syrup-soaked ice bands, five syrup taps, sample shaved ice, long spoon — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：喇叭高腳杯、滲色刨冰層、五個糖漿龍頭、樣品刨冰、長柄匙。其中「滲色刨冰層、五個糖漿龍頭、樣品刨冰」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: trumpet footed glass, syrup-soaked ice bands, five syrup taps, sample shaved ice, long spoon. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: syrup-soaked ice bands, five syrup taps, sample shaved ice. No text.
```
