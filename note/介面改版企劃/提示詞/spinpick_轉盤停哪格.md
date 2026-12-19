# 轉盤停哪格（spinpick）— 五個新主題

分類：目測　·　現況畫面：[spinpick.png](../現況/spinpick.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 彩色圓盤、中央指針、格子數字。 |
| 為什麼生硬 | 指針變透明沒理由，圓盤像圓餅圖。 |
| 真實生活的行為 | 抽獎輪盤、轉酒瓶、轉陀螺、風向雞被風吹。 |
| 換皮時不能犧牲 | 指針角速度自然衰減、會漸漸看不見；各格等大；點格子作答；不可有多餘提示停點。 |

## 主題 1　園遊會抽獎輪

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spinpick/spinpick_1_%E5%9C%92%E9%81%8A%E6%9C%83%E6%8A%BD%E7%8D%8E%E8%BC%AA.png)

- **怎麼玩**：指針被乾冰煙霧吞掉，聽著越來越慢的「搭搭」聲，猜它停在哪一格。
- **元件**：彩色輪盤格、金色指針、小獎品、乾冰煙霧
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：園遊會大木輪平放俯視，八格鮮豔扇形各有小獎品，中央金色指針半透明，煙霧繚繞。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A large wooden prize wheel with eight vivid sectors each holding a small prize, a golden pointer half-transparent in swirling mist.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩色輪盤格、金色指針、小獎品、乾冰煙霧——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — colourful wheel sectors, golden pointer, small prizes, dry-ice mist — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩色輪盤格、金色指針、小獎品、乾冰煙霧。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: colourful wheel sectors, golden pointer, small prizes, dry-ice mist. No text.
```

## 主題 2　池塘蓮花漂流

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spinpick/spinpick_2_%E6%B1%A0%E5%A1%98%E8%93%AE%E8%8A%B1%E6%BC%82%E6%B5%81.png)

- **怎麼玩**：小紙船繞著蓮葉圈漂，鑽進蓮葉下；猜它最後停在哪片葉子。
- **元件**：大荷葉（8 片同大）、紙船、水痕、噴泉
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；遮罩揭露（擦掉、掀開、照亮才看得到底下）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視圓形水池，八片大荷葉圍成圈，半沉的紙船繞圈留下水痕，中央噴泉。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a round pond with eight big lily pads in a ring, a paper boat circling with a fading wake, a small fountain in the centre.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大荷葉（8 片同大）、紙船、水痕、噴泉——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — big lily pad, paper boat, fading wake, small fountain — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大荷葉（8 片同大）、紙船、水痕、噴泉。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: big lily pad, paper boat, fading wake, small fountain. No text.
```

## 主題 3　風向雞的預言

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spinpick/spinpick_3_%E9%A2%A8%E5%90%91%E9%9B%9E%E7%9A%84%E9%A0%90%E8%A8%80.png)

- **怎麼玩**：陣風停了，雲霧遮住風向雞，猜牠最後望向哪座村莊。
- **元件**：風向雞、八座小村莊、雲霧、穀倉屋頂
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；視差景深（前中後景分層，跟著手指微微位移）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視穀倉屋頂中央的風向雞，八個方位是八座不同顏色小村莊，雲霧飄過。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a weathercock on a barn roof at the centre, eight small villages of different colours at eight directions, mist drifting.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——風向雞、八座小村莊、雲霧、穀倉屋頂——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — weathercock, eight tiny villages, drifting mist, barn roof — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：風向雞、八座小村莊、雲霧、穀倉屋頂。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: weathercock, eight tiny villages, drifting mist, barn roof. No text.
```

## 主題 4　壽司迴轉圓桌

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spinpick/spinpick_4_%E5%A3%BD%E5%8F%B8%E8%BF%B4%E8%BD%89%E5%9C%93%E6%A1%8C.png)

- **怎麼玩**：最後一盤鮪魚在蓋子下轉，桌子慢慢停，猜它停在誰面前。
- **元件**：迴轉圓桌、銀蓋餐盤、八位客人、小碟
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：圓形迴轉桌俯視，八位客人圍坐，桌面八格各有小碟，一個銀蓋半透明正在轉。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a round revolving table with eight diners around, eight place settings, one silver cloche turning half-transparent.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——迴轉圓桌、銀蓋餐盤、八位客人、小碟——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round revolving table, silver cloche, eight diners, small dish — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：迴轉圓桌、銀蓋餐盤、八位客人、小碟。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round revolving table, silver cloche, eight diners, small dish. No text.
```

## 主題 5　陀螺戰隊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/spinpick/spinpick_5_%E9%99%80%E8%9E%BA%E6%88%B0%E9%9A%8A.png)

- **怎麼玩**：陀螺繞著擂台轉，鑽進隧道圈，猜它最後倒在哪一隊的地盤。
- **元件**：旋轉陀螺、八隊扇形地盤、動物徽章、殘影
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；筆跡（依速度變粗細的筆觸、刻痕、光軌）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：彩色塑膠擂台，八個隊伍扇形地盤各有動物徽章，陀螺帶著殘影在內圈繞。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A colourful plastic arena with eight team sectors each bearing an animal badge, a spinning top with motion blur circling the inner ring.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——旋轉陀螺、八隊扇形地盤、動物徽章、殘影——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — spinning top, eight team sectors, animal badges, motion trail — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：旋轉陀螺、八隊扇形地盤、動物徽章、殘影。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: spinning top, eight team sectors, animal badges, motion trail. No text.
```
