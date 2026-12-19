# 錯覺大師（illusion）— 五個新主題

分類：視覺　·　現況畫面：[illusion.png](../現況/illusion.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白卡片上兩條黑線（或兩個圓、兩塊灰），點比較長的那個。 |
| 為什麼生硬 | 像心理學課本插圖，沒有生活情境，答錯只覺得被考倒。 |
| 真實生活的行為 | 選比較長的法國麵包、比較大塊的披薩、比較高的帽子——日常挑東西本來就常被騙。 |
| 換皮時不能犧牲 | 十一種錯覺的幾何關係要精準（箭羽、包圍圓、透視線），主圖必須由程式畫；情境只能當外框與材質，不能改到長度和亮度。 |

## 主題 1　市集老闆的障眼法

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/illusion/illusion_1_%E5%B8%82%E9%9B%86%E8%80%81%E9%97%86%E7%9A%84%E9%9A%9C%E7%9C%BC%E6%B3%95.png)

- **怎麼玩**：老闆把兩條麵包擺在不同花紋的布上，哪條比較長？點它，拉出布尺當場量給你看。
- **元件**：長棍麵包（2 條）、尖角花布、布捲尺、麵包籃
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：麵包店木檯上下兩塊不同花邊的布，各放一條一樣粗細的長棍麵包，一邊布角向外、一邊向內；旁邊有捲尺。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bakery counter with two patterned cloths one above the other, each with one baguette of similar length; one cloth has outward arrow-like corners and the other inward. A tape measure beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——長棍麵包（2 條）、尖角花布、布捲尺、麵包籃——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — baguette, arrow-cornered cloths, cloth tape measure, bread basket — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：長棍麵包（2 條）、尖角花布、布捲尺、麵包籃。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: baguette, arrow-cornered cloths, cloth tape measure, bread basket. No text.
```

## 主題 2　糖果圈圈夥伴

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/illusion/illusion_2_%E7%B3%96%E6%9E%9C%E5%9C%88%E5%9C%88%E5%A4%A5%E4%BC%B4.png)

- **怎麼玩**：兩顆糖一樣嗎？一顆被大棒棒糖圍著、一顆被小糖珠圍著；點大的那顆，糖紙打開。
- **元件**：中央圓糖（2 顆）、大圓糖、小糖珠、白瓷圓盤
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：糖果店櫃檯左右兩個圓盤：左盤中央圓糖被六顆大糖圍繞，右盤中央圓糖被八顆小糖圍繞。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A candy counter with two round dishes: the left central sweet is surrounded by six large sweets, the right by eight tiny ones.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——中央圓糖（2 顆）、大圓糖、小糖珠、白瓷圓盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — central round sweet, large sweets, tiny sweets, white round dish — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：中央圓糖（2 顆）、大圓糖、小糖珠、白瓷圓盤。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: central round sweet, large sweets, tiny sweets, white round dish. No text.
```

## 主題 3　大廚的高帽

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/illusion/illusion_3_%E5%A4%A7%E5%BB%9A%E7%9A%84%E9%AB%98%E5%B8%BD.png)

- **怎麼玩**：哪頂廚師帽的高度和寬度一樣？點它，大廚鞠躬，帽子掉下來露出小老鼠。
- **元件**：白色高廚師帽（2 頂）、胖廚師、銅鍋、廚房磁磚
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：廚房裡兩位胖胖廚師並肩站著，戴著高度不同的白色高帽，寬帽簷明顯；後方掛銅鍋。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Two chubby chefs side by side in a kitchen wearing white toques of different heights with wide brims; copper pans hang behind.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——白色高廚師帽（2 頂）、胖廚師、銅鍋、廚房磁磚——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — tall white chef hat, chubby chef, copper pans, kitchen tiles — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：白色高廚師帽（2 頂）、胖廚師、銅鍋、廚房磁磚。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: tall white chef hat, chubby chef, copper pans, kitchen tiles. No text.
```

## 主題 4　棋盤上的影子

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/illusion/illusion_4_%E6%A3%8B%E7%9B%A4%E4%B8%8A%E7%9A%84%E5%BD%B1%E5%AD%90.png)

- **怎麼玩**：兩塊石板哪塊比較亮？光影會騙人；點你認為亮的那塊，影子移開就真相大白。
- **元件**：灰石板（2 塊）（程式上色）、圓柱、棋盤石地、斜影
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陽光庭院的棋盤石板地，一根圓柱投下斜影，影內影外各有一塊被框起的灰石板。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sunny courtyard with a checkerboard stone floor; a round column casts a soft diagonal shadow, one grey slab inside the shadow and one outside are outlined.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——灰石板（2 塊）、圓柱、棋盤石地、斜影——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — grey stone slab, round column, checkerboard stone floor, soft diagonal shadow — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：灰石板（2 塊）、圓柱、棋盤石地、斜影。其中「灰石板（2 塊）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: grey stone slab, round column, checkerboard stone floor, soft diagonal shadow. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: grey stone slab. No text.
```

## 主題 5　遊樂園鐵軌

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/illusion/illusion_5_%E9%81%8A%E6%A8%82%E5%9C%92%E9%90%B5%E8%BB%8C.png)

- **怎麼玩**：兩輛小車在往遠方延伸的鐵軌上，哪輛比較寬？點它，車子開到一起比一比。
- **元件**：小軌道車（2 輛）、收攏的鐵軌、摩天輪、彩旗
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：兩條向遠方收攏的木枕鐵軌，遠處與近處各停一輛紅色與藍色小車；兩旁是彩旗與摩天輪。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Converging rails with wooden sleepers running to the horizon; one small car sits far, another near. Flags and a Ferris wheel on the sides.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小軌道車（2 輛）、收攏的鐵軌、摩天輪、彩旗——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — little rail cart, converging railway track, Ferris wheel, bunting flags — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小軌道車（2 輛）、收攏的鐵軌、摩天輪、彩旗。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: little rail cart, converging railway track, Ferris wheel, bunting flags. No text.
```
