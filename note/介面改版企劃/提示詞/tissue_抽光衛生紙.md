# 抽光衛生紙（tissue）— 五個新主題

分類：手感　·　現況畫面：[tissue.png](../現況/tissue.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一捲衛生紙圖案與往下延伸的白色長條。 |
| 為什麼生硬 | 紙是一塊白色矩形，沒有皺褶、飄動與捲筒越轉越小的變化。 |
| 真實生活的行為 | 貓咪扒衛生紙、拉布簾、收風箏線、拉麵條，越拉越順的痛快感。 |
| 換皮時不能犧牲 | 只有往下滑有效；放手有慣性；要看得出剩多少；長條的節線提供速度感。 |

## 主題 1　貓咪闖禍

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tissue/tissue_1_%E8%B2%93%E5%92%AA%E9%97%96%E7%A6%8D.png)

- **怎麼玩**：你就是那隻貓掌，一直往下扒；紙堆滿地板，抽光那刻飼主正好開門。
- **元件**：衛生紙捲、垂下的紙帶、貓掌、地上紙堆
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮浴室牆上一捲衛生紙被拉出長長一條垂到地上堆成波浪，一隻橘貓的前掌從下方伸來；地上紙堆。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright bathroom, a toilet roll on the wall with a long strip pulled down into wavy piles on the floor, an orange cat paw reaching up from below.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——衛生紙捲、垂下的紙帶、貓掌、地上紙堆——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — toilet paper roll, hanging paper strip, orange cat paw, paper pile — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：衛生紙捲、垂下的紙帶、貓掌、地上紙堆。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: toilet paper roll, hanging paper strip, orange cat paw, paper pile. No text.
```

## 主題 2　手工拉麵師傅

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tissue/tissue_2_%E6%89%8B%E5%B7%A5%E6%8B%89%E9%BA%B5%E5%B8%AB%E5%82%85.png)

- **怎麼玩**：一直往下拉，麵糰變成越來越多條的麵；拉完唰地落進湯鍋。
- **元件**：長麵條、麵糰、師傅的手、大湯鍋
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：拉麵店木檯，上方一雙手握著麵糰，許多條長麵直直垂下，底下大湯鍋冒著熱氣。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A ramen shop, hands at the top hold a dough lump with many long noodles hanging straight down into a big steaming pot below.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——長麵條、麵糰、師傅的手、大湯鍋——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — long hand-pulled noodles, dough lump, chef hands, big steaming pot — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：長麵條、麵糰、師傅的手、大湯鍋。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: long hand-pulled noodles, dough lump, chef hands, big steaming pot. No text.
```

## 主題 3　打開清晨窗簾

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tissue/tissue_3_%E6%89%93%E9%96%8B%E6%B8%85%E6%99%A8%E7%AA%97%E7%B0%BE.png)

- **怎麼玩**：把百葉簾一節節拉下來……不，往下拉繩子，陽光就一格格進來。
- **元件**：捲簾、木珠拉繩、花園窗景、窗台植物
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：臥室一扇大窗，捲簾已捲起大半，陽光灑進花園景色；右側垂著一條帶木珠的拉繩。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bedroom with a large window, roller blind mostly raised, morning garden beyond; a beaded pull cord hanging on the right.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——捲簾、木珠拉繩、花園窗景、窗台植物——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — roller blind, beaded pull cord, morning garden view, windowsill plant — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：捲簾、木珠拉繩、花園窗景、窗台植物。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: roller blind, beaded pull cord, morning garden view, windowsill plant. No text.
```

## 主題 4　古井打水

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tissue/tissue_4_%E5%8F%A4%E4%BA%95%E6%89%93%E6%B0%B4.png)

- **怎麼玩**：往下拉麻繩，木桶從井底咕嚕嚕升上來；拉滿就倒出一條小溪。
- **元件**：木轆轤、粗麻繩、木水桶、石砌古井
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：石砌古井上架著木轆轤，麻繩由上往下拉，滿水的木桶正升到井口；周圍是青草與野花。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A stone well with a wooden pulley, a thick hemp rope being pulled down, a bucket full of water rising at the rim; grass and wildflowers around.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——木轆轤、粗麻繩、木水桶、石砌古井——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wooden pulley, thick hemp rope, wooden water bucket, stone well — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：木轆轤、粗麻繩、木水桶、石砌古井。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wooden pulley, thick hemp rope, wooden water bucket, stone well. No text.
```

## 主題 5　魔術師的絲巾

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/tissue/tissue_5_%E9%AD%94%E8%A1%93%E5%B8%AB%E7%9A%84%E7%B5%B2%E5%B7%BE.png)

- **怎麼玩**：從高帽裡一直往下抽出打結的彩色絲巾，抽完最後一條飛出鴿子。
- **元件**：彩色絲巾串、魔術高帽、白手套、布幕
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：舞台上倒掛的黑色高帽，一長串打結的彩色絲巾垂下來直到地板；背景是紅色布幕與星光。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: On a stage an upside-down black top hat with a long chain of knotted colourful silk scarves pouring down to the floor; red curtain and stars.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩色絲巾串、魔術高帽、白手套、布幕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — knotted colourful silk scarves, magician top hat, white glove, stage curtain — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩色絲巾串、魔術高帽、白手套、布幕。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: knotted colourful silk scarves, magician top hat, white glove, stage curtain. No text.
```
