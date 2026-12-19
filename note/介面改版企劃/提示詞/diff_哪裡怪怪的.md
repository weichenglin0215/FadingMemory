# 哪裡怪怪的（diff）— 五個新主題

分類：視覺　·　現況畫面：[diff.png](../現況/diff.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 上下兩個白框，各散佈 10 個彩色幾何圖形。 |
| 為什麼生硬 | 純幾何圖形沒有「應該長怎樣」的常識，只能死比；框與框之間沒有關係。 |
| 真實生活的行為 | 比對兩張照片、鏡子裡外、出門前後的房間。 |
| 換皮時不能犧牲 | 上下兩區各 10 個物件、相對位置一致；差異是大小、顏色、位置；兩區都能點；物件彼此不重疊。 |

## 主題 1　窗台與倒影

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/diff/diff_1_%E7%AA%97%E5%8F%B0%E8%88%87%E5%80%92%E5%BD%B1.png)

- **怎麼玩**：上面是窗台，下面是水面倒影；找出五個倒影對不上的地方，點下去漣漪把它改正。
- **元件**：窗台小物（10 樣）（程式上色）、湖面倒影、木窗台
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：湖邊小屋的窗台擺著十樣小物（盆花、茶杯、書、燈籠等），下半部是湖面裡同樣排列的倒影。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A lakeside windowsill with ten small objects (flower pot, tea cup, book, lantern and so on); the lower half shows the same arrangement reflected in the water.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——窗台小物（10 樣）、湖面倒影、木窗台——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — assorted windowsill objects, lake reflection, wooden windowsill — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：窗台小物（10 樣）、湖面倒影、木窗台。其中「窗台小物（10 樣）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: assorted windowsill objects, lake reflection, wooden windowsill. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: assorted windowsill objects. No text.
```

## 主題 2　雙胞胎的生日照

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/diff/diff_2_%E9%9B%99%E8%83%9E%E8%83%8E%E7%9A%84%E7%94%9F%E6%97%A5%E7%85%A7.png)

- **怎麼玩**：兩張拍立得隔了一年，派對上有五樣東西不同；找到就用圓珠筆圈起來。
- **元件**：拍立得照片（2 張）、派對物件（10 樣）（程式上色）、軟木板、圖釘
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：軟木板上釘著上下兩張大拍立得，照片裡是同一張派對桌：蛋糕、氣球、禮物、帽子等十樣東西。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A corkboard with two large instant photos one above the other, both showing the same party table with ten items: cake, balloons, gifts, hats.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——拍立得照片（2 張）、派對物件（10 樣）、軟木板、圖釘——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large instant photo, party items, corkboard, push pins — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：拍立得照片（2 張）、派對物件（10 樣）、軟木板、圖釘。其中「派對物件（10 樣）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large instant photo, party items, corkboard, push pins. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: party items. No text.
```

## 主題 3　公寓樓上樓下

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/diff/diff_3_%E5%85%AC%E5%AF%93%E6%A8%93%E4%B8%8A%E6%A8%93%E4%B8%8B.png)

- **怎麼玩**：上下兩戶客廳格局一樣，樓下抄樓上的擺設卻抄錯五處；點出錯的地方。
- **元件**：家具擺設（10 樣）（程式上色）、兩層娃娃屋剖面、屋頂
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：娃娃屋剖面的兩層樓客廳，各有沙發、檯燈、畫、鐘、貓、植物等十樣家具，位置相同。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dollhouse cross-section with two identical living rooms stacked, each with sofa, lamp, picture, clock, cat, plant and other items — ten in total.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——家具擺設（10 樣）、兩層娃娃屋剖面、屋頂——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — living-room furnishings, two-storey dollhouse cross-section, roof — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：家具擺設（10 樣）、兩層娃娃屋剖面、屋頂。其中「家具擺設（10 樣）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: living-room furnishings, two-storey dollhouse cross-section, roof. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: living-room furnishings. No text.
```

## 主題 4　沙灘寶藏對照

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/diff/diff_4_%E6%B2%99%E7%81%98%E5%AF%B6%E8%97%8F%E5%B0%8D%E7%85%A7.png)

- **怎麼玩**：潮水退了又漲，同一片沙灘少了對稱；點出五樣變了的寶貝，海浪把它送回原樣。
- **元件**：海洋小物（10 樣）（程式上色）、沙灘、浪花帶
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：上下兩塊沙灘中間隔著一道浪花，各散著十樣海洋小物：貝殼、海星、螺、石頭、瓶子。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Two patches of beach separated by a band of foam, each scattered with the same ten sea treasures: shells, starfish, stones, a bottle.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——海洋小物（10 樣）、沙灘、浪花帶——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sea treasures, sandy beach, band of sea foam — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：海洋小物（10 樣）、沙灘、浪花帶。其中「海洋小物（10 樣）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sea treasures, sandy beach, band of sea foam. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: sea treasures. No text.
```

## 主題 5　戲台與後台鏡

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/diff/diff_5_%E6%88%B2%E5%8F%B0%E8%88%87%E5%BE%8C%E5%8F%B0%E9%8F%A1.png)

- **怎麼玩**：上面是戲台布景，下面是排練用的微縮模型；道具師放錯五樣，點出來敲一聲鑼。
- **元件**：舞台道具（10 樣）（程式上色）、紙模型舞台、紅布幕
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：上半是小戲台與十件道具（燈籠、傘、鼓、椅、樹），下半是桌上一座同樣布置的紙模型舞台。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: The upper half is a small stage with ten props (lantern, umbrella, drum, chair, tree); the lower half is a paper model of the same stage on a table.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——舞台道具（10 樣）、紙模型舞台、紅布幕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — stage props, paper model stage, red curtains — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：舞台道具（10 樣）、紙模型舞台、紅布幕。其中「舞台道具（10 樣）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: stage props, paper model stage, red curtains. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: stage props. No text.
```
