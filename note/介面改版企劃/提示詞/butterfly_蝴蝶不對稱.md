# 蝴蝶不對稱（butterfly）— 五個新主題

分類：視覺　·　現況畫面：[butterfly.png](../現況/butterfly.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 白底中央一隻平面橘色蝴蝶，左右各幾個圓點與線條。 |
| 為什麼生硬 | 蝴蝶像貼紙，沒有翅膀的厚度與擺動，找到也沒有修補的動作。 |
| 真實生活的行為 | 照鏡子整理衣領、比對剪紙左右、標本師修補翅膀。 |
| 換皮時不能犧牲 | 一條清楚的對稱軸（可歪斜）；左右各有可逐一比較的小花紋；花紋大小顏色方向由程式決定；點左右都算。 |

## 主題 1　標本師修蝶翼

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/butterfly/butterfly_1_%E6%A8%99%E6%9C%AC%E5%B8%AB%E4%BF%AE%E8%9D%B6%E7%BF%BC.png)

- **怎麼玩**：蝴蝶停在標本師手套上拍翅；點出不對稱的斑紋，細筆沾鱗粉補好，牠振翅飛走。
- **元件**：大蝴蝶翅膀（程式上色）、翼上斑紋（程式上色）、細毛筆、鱗粉小碟
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：標本工作桌中央停著一隻大大的帝王蝶，翅膀展開，斑點左右對稱只有一處不同；旁有細筆與鱗粉碟。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A naturalist desk with one large monarch-like butterfly, wings open, symmetric spots except one; fine brush and little dishes of pigment beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——大蝴蝶翅膀、翼上斑紋、細毛筆、鱗粉小碟——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — large butterfly wings, wing spots, fine brush, pigment dishes — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：大蝴蝶翅膀、翼上斑紋、細毛筆、鱗粉小碟。其中「大蝴蝶翅膀、翼上斑紋」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: large butterfly wings, wing spots, fine brush, pigment dishes. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: large butterfly wings, wing spots. No text.
```

## 主題 2　京劇臉譜上妝

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/butterfly/butterfly_2_%E4%BA%AC%E5%8A%87%E8%87%89%E8%AD%9C%E4%B8%8A%E5%A6%9D.png)

- **怎麼玩**：臉譜左右該一模一樣，有一筆畫錯；點它，濕棉花擦掉重描。
- **元件**：對稱臉譜（程式上色）、臉部紋樣（程式上色）、油彩盒、紅木鏡框
- **會用到的技術**：厚顏料引擎（高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；遮罩揭露（擦掉、掀開、照亮才看得到底下）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：紅木鏡台前一張對稱的京劇臉譜佔滿畫面，眉、眼、頰紋左右相對，一處形狀不同；下方油彩盒。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A symmetric Peking-opera painted face fills the screen before a redwood mirror, brows, eyes and cheek patterns mirrored except one; greasepaint tins below.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——對稱臉譜、臉部紋樣、油彩盒、紅木鏡框——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — symmetric opera face, painted face patterns, greasepaint tins, redwood mirror frame — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：對稱臉譜、臉部紋樣、油彩盒、紅木鏡框。其中「對稱臉譜、臉部紋樣」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: symmetric opera face, painted face patterns, greasepaint tins, redwood mirror frame. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: symmetric opera face, painted face patterns. No text.
```

## 主題 3　雪花剪紙

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/butterfly/butterfly_3_%E9%9B%AA%E8%8A%B1%E5%89%AA%E7%B4%99.png)

- **怎麼玩**：剛剪好的窗花攤開，有一刀剪錯；點它，剪刀補一刀，紙花飄到窗上結成霜。
- **元件**：對稱剪紙（程式上色）、鏤空花紋（程式上色）、剪刀、碎紙
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：藍色桌面上一張左右對稱的白色大剪紙雪花，折線清楚，一側少了一個菱形洞；旁邊剪刀與碎紙。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A large left-right symmetric white paper-cut snowflake with a visible fold line on a blue table, one side missing a diamond hole; scissors and paper scraps beside.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——對稱剪紙、鏤空花紋、剪刀、碎紙——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — symmetric paper-cut, cut-out holes, scissors, paper scraps — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：對稱剪紙、鏤空花紋、剪刀、碎紙。其中「對稱剪紙、鏤空花紋」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: symmetric paper-cut, cut-out holes, scissors, paper scraps. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: symmetric paper-cut, cut-out holes. No text.
```

## 主題 4　貴婦人的珠寶胸針

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/butterfly/butterfly_4_%E8%B2%B4%E5%A9%A6%E4%BA%BA%E7%9A%84%E7%8F%A0%E5%AF%B6%E8%83%B8%E9%87%9D.png)

- **怎麼玩**：胸針左右的寶石該成對，有一顆配錯；點它，鑷子夾起換上對的。
- **元件**：金色胸針底座、成對寶石（程式上色）、鑷子、寶石盒
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：深藍絲絨上一枚左右對稱的孔雀造型大胸針，鑲滿彩色寶石，其中一顆顏色不同；旁邊有鑷子與寶石盒。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A large symmetric peacock-shaped brooch on midnight-blue velvet, set with coloured gems, one gem mismatched; tweezers and a gem box beside.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——金色胸針底座、成對寶石、鑷子、寶石盒——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — golden brooch setting, paired coloured gems, jeweller tweezers, gem box — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：金色胸針底座、成對寶石、鑷子、寶石盒。其中「成對寶石」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: golden brooch setting, paired coloured gems, jeweller tweezers, gem box. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: paired coloured gems. No text.
```

## 主題 5　機器人出廠檢查

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/butterfly/butterfly_5_%E6%A9%9F%E5%99%A8%E4%BA%BA%E5%87%BA%E5%BB%A0%E6%AA%A2%E6%9F%A5.png)

- **怎麼玩**：小機器人左右手腳與燈號要對稱，點出裝錯的零件，扳手轉一轉就修好。
- **元件**：對稱機器人、左右零件與燈號（程式上色）、工具箱、扳手
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮工廠裡正面站立的圓頭機器人佔滿畫面，左右燈號、鉚釘、手臂對稱，一處顏色不同；下方工具箱。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright factory with a round-headed robot standing front-on, filling the screen, lights, rivets and arms mirrored except one part; toolbox below.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——對稱機器人、左右零件與燈號、工具箱、扳手——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — symmetric friendly robot, paired parts and lights, toolbox, wrench — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：對稱機器人、左右零件與燈號、工具箱、扳手。其中「左右零件與燈號」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: symmetric friendly robot, paired parts and lights, toolbox, wrench. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: paired parts and lights. No text.
```
