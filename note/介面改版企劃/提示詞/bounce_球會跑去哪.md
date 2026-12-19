# 球會跑去哪（bounce）— 五個新主題

分類：目測　·　現況畫面：[bounce.png](../現況/bounce.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 釘子板、彈珠、最下方簾子、七個號碼格。 |
| 為什麼生硬 | 釘子是小灰點，簾子是色塊，缺少彈跳的聲音與材質。 |
| 真實生活的行為 | 夜市彈珠台、帕青哥、看水滴順著窗花滑落。 |
| 換皮時不能犧牲 | 釘子位置即物理位置；珠子軌跡要看得清楚；簾子只遮最下段；7 個收集口可點。 |

## 主題 1　夜市彈珠檯

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/bounce/bounce_1_%E5%A4%9C%E5%B8%82%E5%BD%88%E7%8F%A0%E6%AA%AF.png)

- **怎麼玩**：彈珠叮叮咚咚往下掉，簾子後面會掉進哪個口？點一格押注。
- **元件**：玻璃彈珠、銅釘、紅絨布簾、七個木格
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：復古木製彈珠檯，銅釘排成陣列，玻璃彈珠正彈起，下方紅絨布簾，最底七個木格小獎品。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A vintage wooden pinball board with brass pins, a glass marble mid-bounce, a red velvet curtain near the bottom, seven wooden slots with small prizes.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——玻璃彈珠、銅釘、紅絨布簾、七個木格——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glass marble, brass pin, red velvet curtain, seven wooden slots — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：玻璃彈珠、銅釘、紅絨布簾、七個木格。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glass marble, brass pin, red velvet curtain, seven wooden slots. No text.
```

## 主題 2　森林雨滴

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/bounce/bounce_2_%E6%A3%AE%E6%9E%97%E9%9B%A8%E6%BB%B4.png)

- **怎麼玩**：雨滴在葉子間跳躍，霧後面會落進哪朵花？點那朵。
- **元件**：大雨滴、葉片、白霧帶、七朵杯形花
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：剪紙森林，葉片交錯當釘子，大水滴從上方落下，下段白霧遮住，最底七朵朝上小花杯。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A paper-cut forest with staggered leaves as pegs, a large raindrop bouncing down, white mist covering the lower part, seven cup-shaped flowers at the bottom.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大雨滴、葉片、白霧帶、七朵杯形花——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — big raindrop, staggered leaves, band of mist, seven cup flowers — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大雨滴、葉片、白霧帶、七朵杯形花。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: big raindrop, staggered leaves, band of mist, seven cup flowers. No text.
```

## 主題 3　太空郵件分揀

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/bounce/bounce_3_%E5%A4%AA%E7%A9%BA%E9%83%B5%E4%BB%B6%E5%88%86%E6%8F%80.png)

- **怎麼玩**：包裹膠囊在小行星間彈跳，穿過星雲後會掉進哪個信箱？
- **元件**：發光膠囊、小行星、星雲帶、七色郵筒
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮太空，圓形小行星交錯排列，發光膠囊彈跳，下段彩色星雲遮住，底部七個不同色郵筒。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Bright space with staggered round asteroids, a glowing capsule bouncing, colourful nebula covering the lower part, seven coloured mail chutes at the bottom.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——發光膠囊、小行星、星雲帶、七色郵筒——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glowing capsule, round asteroids, nebula band, seven coloured mail chutes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：發光膠囊、小行星、星雲帶、七色郵筒。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glowing capsule, round asteroids, nebula band, seven coloured mail chutes. No text.
```

## 主題 4　鍋蓋牆乒乓球

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/bounce/bounce_4_%E9%8D%8B%E8%93%8B%E7%89%86%E4%B9%92%E4%B9%93%E7%90%83.png)

- **怎麼玩**：乒乓球在鍋蓋與碗盤牆上彈跳，桌布後面會落進哪個杯子？
- **元件**：乒乓球、鍋蓋與盤子、格紋桌布、七只杯子
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：廚房牆面掛滿圓形鍋蓋與盤子當釘子，白色乒乓球彈跳，格紋桌布遮住下段，底部七只杯子。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A kitchen wall with round pot lids and plates as pegs, a ping-pong ball bouncing, a checked tablecloth covering the lower part, seven cups below.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——乒乓球、鍋蓋與盤子、格紋桌布、七只杯子——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ping-pong ball, pot lids and plates, checked tablecloth, seven cups — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：乒乓球、鍋蓋與盤子、格紋桌布、七只杯子。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ping-pong ball, pot lids and plates, checked tablecloth, seven cups. No text.
```

## 主題 5　種子掉進貝殼家

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/bounce/bounce_5_%E7%A8%AE%E5%AD%90%E6%8E%89%E9%80%B2%E8%B2%9D%E6%AE%BC%E5%AE%B6.png)

- **怎麼玩**：種子在珊瑚間彈跳，海草後面會落進哪隻寄居蟹的殼？
- **元件**：亮黃種子、珊瑚圓球、海草叢、七個貝殼
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陽光海底，珊瑚枝圓球交錯，亮黃種子往下彈，海草叢遮住下段，底部七個彩色貝殼家。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Sunny seabed with staggered coral knobs, a bright yellow seed bouncing down, seaweed hiding the lower part, seven colourful shell homes at the bottom.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——亮黃種子、珊瑚圓球、海草叢、七個貝殼——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — bright yellow seed, coral knobs, seaweed curtain, seven shell homes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：亮黃種子、珊瑚圓球、海草叢、七個貝殼。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: bright yellow seed, coral knobs, seaweed curtain, seven shell homes. No text.
```
