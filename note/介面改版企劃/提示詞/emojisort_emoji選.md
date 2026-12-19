# emoji選（emojisort）— 五個新主題

分類：視覺　·　現況畫面：[emojisort.png](../現況/emojisort.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 方格排滿 emoji，上方一條橘框文字說明要點哪一類。 |
| 為什麼生硬 | 像試算表，emoji 風格各裝置不一；題目只有一行字。 |
| 真實生活的行為 | 分垃圾、收拾玩具、買菜挑蔬果、整理衣服：看到就往對的地方丟。 |
| 換皮時不能犧牲 | 格子會從 2×2 長到 10×15，所以物件要小到 40px 仍認得；五大類要一看就懂；題目用圖示表示種類；點錯就結束。 |

## 主題 1　幫阿嬤收菜攤

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/emojisort/emojisort_1_%E5%B9%AB%E9%98%BF%E5%AC%A4%E6%94%B6%E8%8F%9C%E6%94%A4.png)

- **怎麼玩**：收攤了！照籃子上的圖把蔬果全撿起來，點到玩具車阿嬤會搖頭。
- **元件**：混雜小物（多類）、木格攤盤、有圖牌的菜籃、遮陽棚
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：菜市場木攤，4×4 淺木格裡混放蔬果、動物玩偶、小車；上方有一個掛著胡蘿蔔圖牌的大菜籃。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A market stall with a 4x4 shallow wooden tray mixing vegetables, animal toys and toy cars; above, a big basket with a carrot picture tag.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——混雜小物（多類）、木格攤盤、有圖牌的菜籃、遮陽棚——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — mixed small items of several categories, shallow wooden divided tray, basket with picture tag, striped awning — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：混雜小物（多類）、木格攤盤、有圖牌的菜籃、遮陽棚。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: mixed small items of several categories, shallow wooden divided tray, basket with picture tag, striped awning. No text.
```

## 主題 2　海關行李掃描員

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/emojisort/emojisort_2_%E6%B5%B7%E9%97%9C%E8%A1%8C%E6%9D%8E%E6%8E%83%E6%8F%8F%E5%93%A1.png)

- **怎麼玩**：X 光輸送帶上看見行李內容；把寫明不能帶的種類全點掉，其餘放行。
- **元件**：X光物品剪影（程式上色）、半透明行李箱、種類燈牌、輸送帶滾輪
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：機場掃描機螢幕呈淡藍半透明行李箱，裡面 4×4 排著各種剪影物品；上方小燈牌顯示種類圖示。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An airport scanner screen showing a pale-blue translucent suitcase with a 4x4 arrangement of varied objects in X-ray colours; a small light box above shows a category icon.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——X光物品剪影、半透明行李箱、種類燈牌、輸送帶滾輪——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — x-ray style objects, translucent suitcase, category light box, conveyor rollers — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：X光物品剪影、半透明行李箱、種類燈牌、輸送帶滾輪。其中「X光物品剪影」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: x-ray style objects, translucent suitcase, category light box, conveyor rollers. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: x-ray style objects. No text.
```

## 主題 3　天上掉下來的寶貝

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/emojisort/emojisort_3_%E5%A4%A9%E4%B8%8A%E6%8E%89%E4%B8%8B%E4%BE%86%E7%9A%84%E5%AF%B6%E8%B2%9D.png)

- **怎麼玩**：雲朵格子裡坐滿各種小東西；把屬於太陽的那類撥下去，降落傘帶它們回家。
- **元件**：小雲座、動物水果玩具（多類）、太陽臉、圖牌
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：藍天裡 4×4 朵小雲，每朵雲上坐著一個動物、水果或玩具；上方太陽臉旁有種類圖牌。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A blue sky with 4x4 small clouds, each holding one animal, fruit or toy; a smiling sun beside a category picture sign at the top.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小雲座、動物水果玩具（多類）、太陽臉、圖牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — small cloud seat, animals, fruits and toys, smiling sun, picture sign — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小雲座、動物水果玩具（多類）、太陽臉、圖牌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: small cloud seat, animals, fruits and toys, smiling sun, picture sign. No text.
```

## 主題 4　垃圾分類小卡車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/emojisort/emojisort_4_%E5%9E%83%E5%9C%BE%E5%88%86%E9%A1%9E%E5%B0%8F%E5%8D%A1%E8%BB%8A.png)

- **怎麼玩**：回收日！對的種類點一下就跳進卡車；丟錯了卡車會打嗝。
- **元件**：回收車、回收物與雜物（多類）、回收格籃
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：社區街道，綠色回收車在上方打開車斗，車身有圖示；下方藍色回收籃 4×4 排著瓶、罐、紙、玩具。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A neighbourhood street with a green recycling truck at the top, tailgate open with a picture sign; below, a 4x4 crate of bottles, cans, paper and toys.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——回收車、回收物與雜物（多類）、回收格籃——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — green recycling truck, recyclables and odds and ends, divided crate — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：回收車、回收物與雜物（多類）、回收格籃。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: green recycling truck, recyclables and odds and ends, divided crate. No text.
```

## 主題 5　點心櫃抽獎窗

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/emojisort/emojisort_5_%E9%BB%9E%E5%BF%83%E6%AB%83%E6%8A%BD%E7%8D%8E%E7%AA%97.png)

- **怎麼玩**：懷舊抽獎櫃一格一格玻璃窗；照老闆舉的圖牌，把同類的窗全打開。
- **元件**：小玻璃窗格、懷舊小物（多類）、圖牌、木櫃
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：懷舊雜貨店的木製小窗櫃，4×4 小玻璃窗，每格放著糖果、動物、交通玩具；櫃頂立著圖牌。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A nostalgic general-store wooden cabinet with 4x4 tiny glass windows, each holding candy, animals or vehicles; a picture sign stands on top.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——小玻璃窗格、懷舊小物（多類）、圖牌、木櫃——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — tiny glass window compartment, nostalgic trinkets of several categories, picture sign, wooden cabinet — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：小玻璃窗格、懷舊小物（多類）、圖牌、木櫃。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: tiny glass window compartment, nostalgic trinkets of several categories, picture sign, wooden cabinet. No text.
```
