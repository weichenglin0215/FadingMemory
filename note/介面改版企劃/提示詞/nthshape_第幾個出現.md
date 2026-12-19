# 第幾個出現（nthshape）— 五個新主題

分類：記憶　·　現況畫面：[nthshape.png](../現況/nthshape.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 中央方框閃現圖形，下方答案按鈕。 |
| 為什麼生硬 | 圖形閃一下像投影片，順序沒有畫面依據。 |
| 真實生活的行為 | 數火車車廂、看伸展台模特兒、迴轉壽司依序經過。 |
| 換皮時不能犧牲 | 一次一個在中央；間隔節奏固定；問題要留數字位置；答案 4～6 個同大小；同形不同色要分得清。 |

## 主題 1　山洞出來的小火車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/nthshape/nthshape_1_%E5%B1%B1%E6%B4%9E%E5%87%BA%E4%BE%86%E7%9A%84%E5%B0%8F%E7%81%AB%E8%BB%8A.png)

- **怎麼玩**：車廂一節節開出山洞，再問你第幾節載什麼。
- **元件**：車廂與貨物圖形（程式上色）、隧道口、站牌答案鈕、鐵軌
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；筆跡（依速度變粗細的筆觸、刻痕、光軌）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：綠色山坡隧道口，一節車廂剛出來載著大星星，前面車廂已駛遠；下方四塊空白站牌圖案。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A green hillside tunnel with one open wagon just out carrying a big star, earlier wagons gone; four station signs with shapes below.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——車廂與貨物圖形、隧道口、站牌答案鈕、鐵軌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wagon with cargo shape, tunnel mouth, station sign answer button, rails — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：車廂與貨物圖形、隧道口、站牌答案鈕、鐵軌。其中「車廂與貨物圖形」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wagon with cargo shape, tunnel mouth, station sign answer button, rails. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: wagon with cargo shape. No text.
```

## 主題 2　伸展台帽子秀

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/nthshape/nthshape_2_%E4%BC%B8%E5%B1%95%E5%8F%B0%E5%B8%BD%E5%AD%90%E7%A7%80.png)

- **怎麼玩**：模特兒一位位轉身離場，再問第幾位戴哪頂帽子。
- **元件**：模特兒與帽子（程式上色）、伸展台、帽子答案鈕、聚光燈
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮伸展台，中央小動物模特兒戴著大羽毛帽走來，兩側觀眾；下方四頂帽子圖。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright catwalk with a cat model wearing a big feathered hat in the centre, audience on both sides; four hats as answers below.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——模特兒與帽子、伸展台、帽子答案鈕、聚光燈——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — model with hat, catwalk, hat answer button, spotlight — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：模特兒與帽子、伸展台、帽子答案鈕、聚光燈。其中「模特兒與帽子」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: model with hat, catwalk, hat answer button, spotlight. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: model with hat. No text.
```

## 主題 3　迴轉壽司點點名

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/nthshape/nthshape_3_%E8%BF%B4%E8%BD%89%E5%A3%BD%E5%8F%B8%E9%BB%9E%E9%BB%9E%E5%90%8D.png)

- **怎麼玩**：一盤盤從眼前經過，師傅問：第三盤是什麼？
- **元件**：壽司盤（程式上色）、輸送帶、遮簾、木牌答案鈕
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：壽司吧檯，輸送帶中央一盤鮭魚壽司在燈下，左右盤子被布簾遮住；下方四塊木牌圖。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sushi bar conveyor with one plate of salmon sushi under a lamp in the centre, other plates hidden by side curtains; four wooden tag answers below.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——壽司盤、輸送帶、遮簾、木牌答案鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sushi plate, conveyor belt, side noren curtains, wooden tag answer button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：壽司盤、輸送帶、遮簾、木牌答案鈕。其中「壽司盤」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sushi plate, conveyor belt, side noren curtains, wooden tag answer button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: sushi plate. No text.
```

## 主題 4　天空的煙火順序

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/nthshape/nthshape_4_%E5%A4%A9%E7%A9%BA%E7%9A%84%E7%85%99%E7%81%AB%E9%A0%86%E5%BA%8F.png)

- **怎麼玩**：一朵煙火開完才放下一朵，問你第幾朵是什麼形狀。
- **元件**：圖形煙火（程式上色）、海港倒影、小船、圓形答案鈕
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：水墨暮色海港，中央一朵大愛心煙火，遠處船與倒影；下方四顆煙火圖案圓鈕。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An ink-wash dusk harbour with one large heart-shaped firework in the centre, boats and reflections; four round firework-shape answer buttons below.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圖形煙火、海港倒影、小船、圓形答案鈕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — shape firework, harbour reflections, little boat, round answer button — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圖形煙火、海港倒影、小船、圓形答案鈕。其中「圖形煙火」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: shape firework, harbour reflections, little boat, round answer button. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: shape firework. No text.
```

## 主題 5　信箱彈出的明信片

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/nthshape/nthshape_5_%E4%BF%A1%E7%AE%B1%E5%BD%88%E5%87%BA%E7%9A%84%E6%98%8E%E4%BF%A1%E7%89%87.png)

- **怎麼玩**：郵差一張張投進信箱，問你第幾張蓋了什麼圖章。
- **元件**：明信片圖案（程式上色）、紅信箱、圖章答案鈕、郵戳
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；暈染擴散（顏色沿紙纖維滲開，邊緣有深色水痕）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：紅色大信箱投信口前一張印著藍色葉子圖案的明信片，後面一疊；下方四枚圖章。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A big red mailbox with a postcard bearing a blue leaf motif at the slot, a stack behind; four rubber stamps as answers below.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——明信片圖案、紅信箱、圖章答案鈕、郵戳——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — postcard motif, red mailbox, rubber stamp answer button, postmark — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：明信片圖案、紅信箱、圖章答案鈕、郵戳。其中「明信片圖案」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: postcard motif, red mailbox, rubber stamp answer button, postmark. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: postcard motif. No text.
```
