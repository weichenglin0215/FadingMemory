# 球在哪杯（cups）— 五個新主題

分類：視覺　·　現況畫面：[cups.png](../現況/cups.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白底上三個紅色杯子剪影，球是一個橘圓。 |
| 為什麼生硬 | 杯子飄在白紙上滑動，沒有桌面、沒有手、沒有魔術師。 |
| 真實生活的行為 | 街頭魔術三仙歸洞：蓋上、推移、交錯、掀開。 |
| 換皮時不能犧牲 | 杯子圍成圓圈、成對穿過中間；杯子外觀必須完全相同；最多 12 個；掀開要看得到底下的球。 |

## 主題 1　街頭魔術師三仙歸洞

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cups/cups_1_%E8%A1%97%E9%A0%AD%E9%AD%94%E8%A1%93%E5%B8%AB%E4%B8%89%E4%BB%99%E6%AD%B8%E6%B4%9E.png)

- **怎麼玩**：絨布小桌上三只杯子滑來滑去；點一下把杯子掀開，鴿子飛出來就是你贏。
- **元件**：黃銅杯（同款）、紅球、絨布圓桌、魔術帽
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：酒紅絨布圓桌俯視，三只一樣的黃銅杯圍成圈，其中一只微微掀起露出紅球；桌邊有魔術帽與撲克牌。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a burgundy velvet round table with three identical brass cups in a ring, one tilted to reveal a red ball; a top hat and playing-card backs at the edge.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——黃銅杯（同款）、紅球、絨布圓桌、魔術帽——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical brass cup, red ball, velvet round table, magician top hat — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：黃銅杯（同款）、紅球、絨布圓桌、魔術帽。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical brass cup, red ball, velvet round table, magician top hat. No text.
```

## 主題 2　松鼠藏橡實

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cups/cups_2_%E6%9D%BE%E9%BC%A0%E8%97%8F%E6%A9%A1%E5%AF%A6.png)

- **怎麼玩**：松鼠把橡實藏進樹洞蓋上葉帽，葉帽繞圈換位；點開對的那頂，松鼠抱著橡實跳舞。
- **元件**：蘑菇帽（同款）、橡實、松鼠、苔蘚空地
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：森林空地上四頂一樣的蘑菇帽圍成圈，一頂掀開露出橡實；一隻松鼠在旁邊探頭。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A forest clearing with four identical mushroom caps in a ring, one lifted to show an acorn; a squirrel peeks from the side.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——蘑菇帽（同款）、橡實、松鼠、苔蘚空地——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical mushroom cap, acorn, squirrel, mossy clearing — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：蘑菇帽（同款）、橡實、松鼠、苔蘚空地。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical mushroom cap, acorn, squirrel, mossy clearing. No text.
```

## 主題 3　蒸籠裡的豆沙包

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cups/cups_3_%E8%92%B8%E7%B1%A0%E8%A3%A1%E7%9A%84%E8%B1%86%E6%B2%99%E5%8C%85.png)

- **怎麼玩**：點心師傅把豆沙包蓋進其中一籠，籠子換位；掀對了熱氣一衝，香噴噴。
- **元件**：小蒸籠（同款）、豆沙包、圓桌、茶壺
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：茶樓圓桌上五個一樣的小蒸籠圍成圈，一籠半開露出一顆點紅點的包子，熱氣冒出。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dim-sum round table with five identical small bamboo steamers in a ring, one half open showing a bun with a red dot, steam rising.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小蒸籠（同款）、豆沙包、圓桌、茶壺——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical bamboo steamer, steamed bun with red dot, round table, teapot — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小蒸籠（同款）、豆沙包、圓桌、茶壺。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical bamboo steamer, steamed bun with red dot, round table, teapot. No text.
```

## 主題 4　太空艙外星寶寶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cups/cups_4_%E5%A4%AA%E7%A9%BA%E8%89%99%E5%A4%96%E6%98%9F%E5%AF%B6%E5%AF%B6.png)

- **怎麼玩**：外星寶寶躲進逃生艙，飛碟罩繞著小行星換位；點開艙罩，牠比個耶。
- **元件**：圓頂飛碟（同款）、外星寶寶、小行星、星空
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：星空中六個一樣的圓頂小飛碟繞著小行星排成圈，一個罩子打開露出綠色外星寶寶。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Six identical dome saucers orbit a small asteroid in a ring in a soft purple sky, one dome open with a green baby alien.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓頂飛碟（同款）、外星寶寶、小行星、星空——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical dome saucer, green baby alien, small asteroid, starry sky — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓頂飛碟（同款）、外星寶寶、小行星、星空。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical dome saucer, green baby alien, small asteroid, starry sky. No text.
```

## 主題 5　魔法帽兔子洞

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/cups/cups_5_%E9%AD%94%E6%B3%95%E5%B8%BD%E5%85%94%E5%AD%90%E6%B4%9E.png)

- **怎麼玩**：兔子跳進帽子，帽子們跳起圓舞曲；點帽子，兔耳朵彈出來。
- **元件**：尖頂巫師帽（同款）、兔子、舞台地板、紙星星
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：舞台木地板上四頂一樣的藍色尖頂巫師帽圍成圈，一頂帽口露出兔耳；四周紙星星吊飾。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A stage floor with four identical blue pointed wizard hats in a ring, rabbit ears popping out of one; paper stars hanging around.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——尖頂巫師帽（同款）、兔子、舞台地板、紙星星——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — identical pointed wizard hat, white rabbit, stage floor, hanging paper stars — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：尖頂巫師帽（同款）、兔子、舞台地板、紙星星。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: identical pointed wizard hat, white rabbit, stage floor, hanging paper stars. No text.
```
