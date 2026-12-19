# 分蛋糕（cake）— 五個新主題

分類：目測　·　現況畫面：[cake.png](../現況/cake.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 灰底中央一個圓蛋糕、藍色與橘色切線。 |
| 為什麼生硬 | 蛋糕只有平面圓與線，分完沒有人吃到，少了公平的張力。 |
| 真實生活的行為 | 生日會切蛋糕，每個小孩都盯著自己那塊。 |
| 換皮時不能犧牲 | 固定線與可動線要分得出（不只靠顏色）；圓心清楚；裝飾要均勻不能當分割提示；切完逐塊比大小。 |

## 主題 1　生日派對切蛋糕

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cake/cake_1_%E7%94%9F%E6%97%A5%E6%B4%BE%E5%B0%8D%E5%88%87%E8%9B%8B%E7%B3%95.png)

- **怎麼玩**：拖動蛋糕刀讓每塊一樣大，切完端給桌邊小朋友，最小塊的會嘟嘴。
- **元件**：圓蛋糕、可動蛋糕刀、固定切線竹籤、圍坐小朋友
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視圓蛋糕佔滿中央，草莓鮮奶油隨意點綴，數條刀痕，一把蛋糕刀；周圍坐著一圈小朋友。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a large round cream cake, strawberries scattered, several cut lines, one cake knife; children seated around.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓蛋糕、可動蛋糕刀、固定切線竹籤、圍坐小朋友——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round cream cake, movable cake knife, fixed cut marker, children around — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓蛋糕、可動蛋糕刀、固定切線竹籤、圍坐小朋友。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round cream cake, movable cake knife, fixed cut marker, children around. No text.
```

## 主題 2　披薩店分切師

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cake/cake_2_%E6%8A%AB%E8%96%A9%E5%BA%97%E5%88%86%E5%88%87%E5%B8%AB.png)

- **怎麼玩**：滾輪刀在披薩上留下線，拖到每人一樣大；外送盒自動裝走。
- **元件**：大圓披薩、滾輪刀、固定木釘、紙盤
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：紅白格紋桌上一張大圓披薩，起司牽絲，滾輪刀與木柄固定釘；旁邊紙盤。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A red-checked table with a large round pizza, melted cheese strings, a wheel cutter and a fixed wooden peg; paper plates beside.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大圓披薩、滾輪刀、固定木釘、紙盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large round pizza, wheel cutter, fixed wooden peg, paper plates — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大圓披薩、滾輪刀、固定木釘、紙盤。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large round pizza, wheel cutter, fixed wooden peg, paper plates. No text.
```

## 主題 3　西瓜消暑會

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cake/cake_3_%E8%A5%BF%E7%93%9C%E6%B6%88%E6%9A%91%E6%9C%83.png)

- **怎麼玩**：大西瓜切片分給全家，扇子搧風的奶奶會說「這塊比較大」。
- **元件**：西瓜切面、菜刀、團扇、風鈴
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：夏日緣側俯視大西瓜切面，黑籽隨意，切線與菜刀；蚊香、團扇、風鈴。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Summer porch, top view of a giant watermelon cut face with random seeds, cut lines and a kitchen knife; fan, mosquito coil and wind chime.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——西瓜切面、菜刀、團扇、風鈴——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — watermelon cut face, kitchen knife, round fan, wind chime — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：西瓜切面、菜刀、團扇、風鈴。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: watermelon cut face, kitchen knife, round fan, wind chime. No text.
```

## 主題 4　海盜分寶藏島

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cake/cake_4_%E6%B5%B7%E7%9B%9C%E5%88%86%E5%AF%B6%E8%97%8F%E5%B3%B6.png)

- **怎麼玩**：用繩子把圓形小島分成等份，鸚鵡監督誰都不能多佔。
- **元件**：圓形沙島、分界繩索、固定木樁、小海盜船
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視海上圓形沙島，椰子樹散佈，繩索從島心拉到岸邊木樁，各色小旗與海盜船。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a round sandy island in the sea, palm trees scattered, ropes from the centre to shore stakes, coloured flags and small pirate ships.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓形沙島、分界繩索、固定木樁、小海盜船——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round sandy island, boundary rope, fixed stake, little pirate ship — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓形沙島、分界繩索、固定木樁、小海盜船。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round sandy island, boundary rope, fixed stake, little pirate ship. No text.
```

## 主題 5　花圃設計師

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cake/cake_5_%E8%8A%B1%E5%9C%83%E8%A8%AD%E8%A8%88%E5%B8%AB.png)

- **怎麼玩**：用矮籬笆把圓花圃分給同學種花，分得剛好花就一起開。
- **元件**：圓形花圃、白矮籬笆、固定花拱、噴泉
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視圓形花圃，白色矮籬笆從中心噴泉分區，每區不同色小花；小鏟子與澆水壺。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a round flower bed, white low fences radiating from a central fountain, different flowers in each section; trowel and watering can.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓形花圃、白矮籬笆、固定花拱、噴泉——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round flower bed, white low fence, fixed flower arch, fountain — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓形花圃、白矮籬笆、固定花拱、噴泉。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round flower bed, white low fence, fixed flower arch, fountain. No text.
```
