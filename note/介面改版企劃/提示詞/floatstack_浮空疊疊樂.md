# 浮空疊疊樂（floatstack）— 五個新主題

分類：手感　·　現況畫面：[floatstack.png](../現況/floatstack.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 色塊、浮空圓形（寫著＋數字）、角落「終」圓圈、橫桿。 |
| 為什麼生硬 | 圓形憑空浮著沒理由；「終」只是文字；整體像物理課示意圖。 |
| 真實生活的行為 | 在樹屋、雲朵、星球之間搭路，幫小動物爬到終點。 |
| 換皮時不能犧牲 | 浮空圓可站立且會給額外塊數（數字要留位置）；終點在天花板下左或右；碰撞形狀一致。 |

## 主題 1　小松鼠的樹屋路

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/floatstack/floatstack_1_%E5%B0%8F%E6%9D%BE%E9%BC%A0%E7%9A%84%E6%A8%B9%E5%B1%8B%E8%B7%AF.png)

- **怎麼玩**：疊木塊讓松鼠爬到樹頂的橡實；樹瘤可以踩，踩到送更多木塊。
- **元件**：木積木、圓樹瘤平台、金橡實終點、松鼠
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：大樹旁邊堆木積木，樹幹上幾個圓樹瘤平台，右上角樹枝掛著金橡實，小松鼠在下面等。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Wooden blocks stacked beside a big tree, round burl platforms floating on branches, a golden acorn at the top right, a squirrel waiting below.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——木積木、圓樹瘤平台、金橡實終點、松鼠——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wooden block, round burl platform, golden acorn goal, squirrel — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：木積木、圓樹瘤平台、金橡實終點、松鼠。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wooden block, round burl platform, golden acorn goal, squirrel. No text.
```

## 主題 2　雲上的送信小鳥

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/floatstack/floatstack_2_%E9%9B%B2%E4%B8%8A%E7%9A%84%E9%80%81%E4%BF%A1%E5%B0%8F%E9%B3%A5.png)

- **怎麼玩**：用包裹箱疊上雲端信箱，經過的雲朵會送你更多包裹。
- **元件**：包裹箱、圓雲平台、紅信箱終點、郵差鳥
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；視差景深（前中後景分層，跟著手指微微位移）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：藍天中幾團圓圓的雲平台，郵差鳥看著包裹塔，左上角一個紅色信箱在雲上。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A blue sky with round puffy cloud platforms, a postbird watching a tower of parcels, a red mailbox on a cloud at the upper left.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——包裹箱、圓雲平台、紅信箱終點、郵差鳥——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — parcel box, round cloud platform, red mailbox goal, postbird — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：包裹箱、圓雲平台、紅信箱終點、郵差鳥。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: parcel box, round cloud platform, red mailbox goal, postbird. No text.
```

## 主題 3　海底沉船寶箱

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/floatstack/floatstack_3_%E6%B5%B7%E5%BA%95%E6%B2%89%E8%88%B9%E5%AF%B6%E7%AE%B1.png)

- **怎麼玩**：堆貝殼箱到海面陽光洞口，氣泡可以當墊腳石還會送你箱子。
- **元件**：木箱與珊瑚磚、大氣泡平台、陽光洞口、海龜
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮海底，圓形大氣泡懸浮，木箱與珊瑚磚堆疊，右上有陽光照進的圓洞與海龜。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright seabed with big round bubbles suspended, crates and coral bricks stacked, a sunlit round opening with a turtle at the upper right.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——木箱與珊瑚磚、大氣泡平台、陽光洞口、海龜——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — crates and coral bricks, big bubble platform, sunlit opening goal, sea turtle — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：木箱與珊瑚磚、大氣泡平台、陽光洞口、海龜。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: crates and coral bricks, big bubble platform, sunlit opening goal, sea turtle. No text.
```

## 主題 4　星球搭橋隊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/floatstack/floatstack_4_%E6%98%9F%E7%90%83%E6%90%AD%E6%A9%8B%E9%9A%8A.png)

- **怎麼玩**：把太空艙塊疊到月亮門口，小星球可以借踩一腳。
- **元件**：太空艙積木、小星球平台、月亮門終點、小太空人
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫柔紫色星空，幾顆小圓星球漂浮，太空艙積木堆疊，左上一彎月亮上有小門。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A gentle violet starry sky, small round planets floating, space-module blocks stacked, a crescent moon with a small door at the upper left.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——太空艙積木、小星球平台、月亮門終點、小太空人——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — space module block, tiny planet platform, moon door goal, little astronaut — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：太空艙積木、小星球平台、月亮門終點、小太空人。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: space module block, tiny planet platform, moon door goal, little astronaut. No text.
```

## 主題 5　點心架上的老鼠

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/floatstack/floatstack_5_%E9%BB%9E%E5%BF%83%E6%9E%B6%E4%B8%8A%E7%9A%84%E8%80%81%E9%BC%A0.png)

- **怎麼玩**：小老鼠用起司和餅乾疊高高，搆到最上層的蛋糕櫻桃；圓盤掛架可以踩。
- **元件**：起司與餅乾塊、圓杯墊平台、櫻桃終點、小老鼠
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫馨廚房櫥櫃，吊著幾個圓形小杯墊平台，起司塊與餅乾堆疊，右上蛋糕架有一顆櫻桃。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cosy kitchen cupboard with round hanging coaster platforms, cheese wedges and crackers stacked, a cherry on a cake stand at the upper right.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——起司與餅乾塊、圓杯墊平台、櫻桃終點、小老鼠——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — cheese and cracker blocks, round coaster platform, cherry goal, little mouse — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：起司與餅乾塊、圓杯墊平台、櫻桃終點、小老鼠。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: cheese and cracker blocks, round coaster platform, cherry goal, little mouse. No text.
```
