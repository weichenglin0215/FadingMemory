# 分藥盒（pillbox）— 五個新主題

分類：記憶　·　現況畫面：[pillbox.png](../現況/pillbox.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 吃藥單、藥丸圖示、下方藥盒格子。 |
| 為什麼生硬 | 藥丸像圓點，藥盒像表格，拖進格子沒有落下聲。 |
| 真實生活的行為 | 幫阿嬤分藥、幫小孩配便當、替同事分信件。 |
| 換皮時不能犧牲 | 單子收起後才分；形狀＋顏色＋顆數都要記；干擾物混在一起；格子有早中晚睡前圖示位置；虛構藥丸不涉醫療建議。 |

## 主題 1　幫阿嬤分藥

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pillbox/pillbox_1_%E5%B9%AB%E9%98%BF%E5%AC%A4%E5%88%86%E8%97%A5.png)

- **怎麼玩**：看一眼便條就收進抽屜，把藥丸一顆顆拖進藥盒，喀啦落下。
- **元件**：膠囊與圓片（程式上色）、分格藥盒、老花眼鏡、水杯
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：餐桌上透明分格藥盒四格，上方散落彩色膠囊與圓片，旁邊老花眼鏡與水杯；太陽月亮小圖。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dining table with a clear four-compartment pill box, scattered colourful capsules and tablets above, reading glasses and water glass; sun and moon icons.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——膠囊與圓片、分格藥盒、老花眼鏡、水杯——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — capsules and tablets, compartment pill box, reading glasses, glass of water — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：膠囊與圓片、分格藥盒、老花眼鏡、水杯。其中「膠囊與圓片」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: capsules and tablets, compartment pill box, reading glasses, glass of water. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: capsules and tablets. No text.
```

## 主題 2　動物保母餵點心

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pillbox/pillbox_2_%E5%8B%95%E7%89%A9%E4%BF%9D%E6%AF%8D%E9%A4%B5%E9%BB%9E%E5%BF%83.png)

- **怎麼玩**：記住四隻寵物各吃什麼，把餅乾、魚、蘿蔔拖進正確的碗。
- **元件**：各式點心（程式上色）、四隻寵物、彩色碗、點心盤
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮寵物房，上方點心盤混著小魚、蘿蔔、骨頭、瓜子，下方四隻動物各一個碗。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright pet room with a mixed snack tray above of little fish, carrots, cookies and seeds, four animals with a bowl each below.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——各式點心、四隻寵物、彩色碗、點心盤——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — assorted pet snacks, four pets, coloured bowl, snack tray — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：各式點心、四隻寵物、彩色碗、點心盤。其中「各式點心」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: assorted pet snacks, four pets, coloured bowl, snack tray. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: assorted pet snacks. No text.
```

## 主題 3　幫花店配花束

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pillbox/pillbox_3_%E5%B9%AB%E8%8A%B1%E5%BA%97%E9%85%8D%E8%8A%B1%E6%9D%9F.png)

- **怎麼玩**：記住四張訂單，把花插進對應的花瓶，綁好蝴蝶結送出。
- **元件**：各式花頭（程式上色）、花瓶（4 個）、空白訂單牌、緞帶
- **會用到的技術**：彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：花店桌面，上方鋪滿各色各形花頭，下方四個不同標籤花瓶，緞帶。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A flower shop table strewn with flower heads of different colours and shapes, four vases with blank tags below, ribbons beside.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——各式花頭、花瓶（4 個）、空白訂單牌、緞帶——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — assorted flower heads, vase, blank order tag, ribbon — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：各式花頭、花瓶（4 個）、空白訂單牌、緞帶。其中「各式花頭」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: assorted flower heads, vase, blank order tag, ribbon. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: assorted flower heads. No text.
```

## 主題 4　巫婆的藥草罐

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pillbox/pillbox_4_%E5%B7%AB%E5%A9%86%E7%9A%84%E8%97%A5%E8%8D%89%E7%BD%90.png)

- **怎麼玩**：記住四道咒語的材料，把水晶、蘑菇、葉子丟進坩堝。
- **元件**：魔法材料（程式上色）、小坩堝（4 個）、彩色泡泡、咒語卷軸
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：溫暖魔法廚房，木桌散落蘑菇、水晶、葉子、羽毛，下方四個小坩堝冒不同色泡泡。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A warm magic kitchen, a wooden table strewn with mushrooms, crystals, leaves and star fruits, four small cauldrons bubbling in different colours below.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——魔法材料、小坩堝（4 個）、彩色泡泡、咒語卷軸——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — magic ingredients, small cauldron, coloured bubbles, blank spell scroll — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：魔法材料、小坩堝（4 個）、彩色泡泡、咒語卷軸。其中「魔法材料」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: magic ingredients, small cauldron, coloured bubbles, blank spell scroll. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: magic ingredients. No text.
```

## 主題 5　郵局分信口

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pillbox/pillbox_5_%E9%83%B5%E5%B1%80%E5%88%86%E4%BF%A1%E5%8F%A3.png)

- **怎麼玩**：記住四戶人家收什麼，把信、包裹、明信片投進正確信箱。
- **元件**：信封包裹捲筒（程式上色）、彩色投遞口（4 個）、輸送帶、小郵差
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木製分信櫃四個彩色投遞口，上方輸送帶混著大小信封、包裹、捲筒。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A wooden sorting cabinet with four coloured slots below, a belt above with mixed envelopes, parcels and tubes.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——信封包裹捲筒、彩色投遞口（4 個）、輸送帶、小郵差——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — envelopes, parcels and tubes, coloured mail slot, sorting belt, little postman — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：信封包裹捲筒、彩色投遞口（4 個）、輸送帶、小郵差。其中「信封包裹捲筒」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: envelopes, parcels and tubes, coloured mail slot, sorting belt, little postman. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: envelopes, parcels and tubes. No text.
```
