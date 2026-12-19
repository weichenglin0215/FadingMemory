# 這個看過嗎（seenit）— 五個新主題

分類：記憶　·　現況畫面：[seenit.png](../現況/seenit.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白卡中央一個食物圖案與名稱，兩個按鈕。 |
| 為什麼生硬 | 一張張白卡輪播，像測驗；沒有累積感。 |
| 真實生活的行為 | 集郵、逛市場「這攤剛才走過了」、相簿比對。 |
| 換皮時不能犧牲 | 一次只看一個；圖案大而清楚並留名稱位置；「新的／看過」兩鍵不同形；不能露出已收集清單。 |

## 主題 1　旅行貼紙收藏家

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/seenit/seenit_1_%E6%97%85%E8%A1%8C%E8%B2%BC%E7%B4%99%E6%94%B6%E8%97%8F%E5%AE%B6.png)

- **怎麼玩**：新的就貼進行李箱，看過的就送朋友；滿關後行李箱貼滿回憶。
- **元件**：大貼紙圖案（程式上色）、復古皮箱、行李箱按鈕、禮物按鈕
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：打開的復古皮箱襯裡，中央一張大貼紙是熱氣蛋糕，下方左邊行李箱鈕、右邊禮物鈕。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An open vintage suitcase lining with one big sticker of a cupcake in the centre, a suitcase button lower left and a gift button lower right.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大貼紙圖案、復古皮箱、行李箱按鈕、禮物按鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large sticker image, vintage suitcase, suitcase button, gift button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大貼紙圖案、復古皮箱、行李箱按鈕、禮物按鈕。其中「大貼紙圖案」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large sticker image, vintage suitcase, suitcase button, gift button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: large sticker image. No text.
```

## 主題 2　老奶奶的點心餐車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/seenit/seenit_2_%E8%80%81%E5%A5%B6%E5%A5%B6%E7%9A%84%E9%BB%9E%E5%BF%83%E9%A4%90%E8%BB%8A.png)

- **怎麼玩**：餐車推來一道點心，沒吃過就張嘴，吃過就搖手。
- **元件**：蒸籠、籠中點心（程式上色）、張嘴臉按鈕、搖手按鈕
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：港式飲茶推車特寫，蒸籠裡一顆大包子冒煙，底下兩個圓鈕：張嘴臉與搖手。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dim-sum trolley close-up with one big bun in a bamboo steamer, steam rising; two round buttons below, an open-mouth face and a waving hand.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——蒸籠、籠中點心、張嘴臉按鈕、搖手按鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — bamboo steamer, snack in steamer, open-mouth face button, waving hand button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：蒸籠、籠中點心、張嘴臉按鈕、搖手按鈕。其中「籠中點心」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: bamboo steamer, snack in steamer, open-mouth face button, waving hand button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: snack in steamer. No text.
```

## 主題 3　博物館展品編號

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/seenit/seenit_3_%E5%8D%9A%E7%89%A9%E9%A4%A8%E5%B1%95%E5%93%81%E7%B7%A8%E8%99%9F.png)

- **怎麼玩**：燈光打在一件展品上，沒見過就收進展間，見過就請保全搬走。
- **元件**：展品（程式上色）、拱形壁龕、星星石鈕、眼睛石鈕
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮博物館，拱形壁龕裡台座上一只花瓶被聚光，底下兩塊石牌鈕：新星與眼睛。
畫風：厚塗油畫：看得到筆觸與顏料厚度、暖色光。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright museum with a vase on a pedestal in an arched niche under a spotlight; two stone buttons below with a star and an eye.
Style: thick impasto oil painting, visible brush strokes and paint relief, warm light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——展品、拱形壁龕、星星石鈕、眼睛石鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — exhibit object, arched niche, star stone button, eye stone button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：展品、拱形壁龕、星星石鈕、眼睛石鈕。其中「展品」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: exhibit object, arched niche, star stone button, eye stone button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: exhibit object. No text.
```

## 主題 4　松鼠囤糧記

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/seenit/seenit_4_%E6%9D%BE%E9%BC%A0%E5%9B%A4%E7%B3%A7%E8%A8%98.png)

- **怎麼玩**：撿到的這顆果實是新口味就塞進樹洞，囤過的就丟給小鳥。
- **元件**：松鼠捧物、手中食物（程式上色）、樹洞按鈕、小鳥按鈕
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：秋天森林，大松鼠雙手捧著一顆大南瓜色橡實，左邊樹洞鈕、右邊小鳥鈕。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An autumn forest, a big squirrel holding up one large nut toward the viewer, a tree-hollow button on the left and a bird button on the right.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——松鼠捧物、手中食物、樹洞按鈕、小鳥按鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — squirrel holding item, held food, tree-hollow button, little bird button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：松鼠捧物、手中食物、樹洞按鈕、小鳥按鈕。其中「手中食物」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: squirrel holding item, held food, tree-hollow button, little bird button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: held food. No text.
```

## 主題 5　復古電視購物台

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/seenit/seenit_5_%E5%BE%A9%E5%8F%A4%E9%9B%BB%E8%A6%96%E8%B3%BC%E7%89%A9%E5%8F%B0.png)

- **怎麼玩**：螢幕閃出一樣商品，沒看過就打電話訂，重播的就轉台。
- **元件**：老電視、螢幕商品（程式上色）、電話鈕、轉台旋鈕
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：普普風客廳，圓角老電視螢幕顯示一支冰棒，旁邊天線；下方電話筒鈕與轉台旋鈕。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A pop-art living room with a rounded vintage TV showing a popsicle, antennae on top; a telephone button and a channel-knob button below.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——老電視、螢幕商品、電話鈕、轉台旋鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — vintage TV, product on screen, telephone button, channel knob button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：老電視、螢幕商品、電話鈕、轉台旋鈕。其中「螢幕商品」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: vintage TV, product on screen, telephone button, channel knob button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: product on screen. No text.
```
