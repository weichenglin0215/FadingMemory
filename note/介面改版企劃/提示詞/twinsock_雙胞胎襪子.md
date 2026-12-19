# 雙胞胎襪子（twinsock）— 五個新主題

分類：視覺　·　現況畫面：[twinsock.png](../現況/twinsock.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 左上角一格藍底目標襪子，其餘方格各一隻慢慢轉動的襪子。 |
| 為什麼生硬 | 襪子在方格裡自轉沒有道理，目標只靠一格藍底區別。 |
| 真實生活的行為 | 拿著一隻襪子在晾衣場、洗衣機裡找另一隻。 |
| 換皮時不能犧牲 | 目標固定不動、其他都在轉；差別在底色、條紋數、圓點數；格子 2×3 到 4×6。 |

## 主題 1　滾筒洗衣機

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twinsock/twinsock_1_%E6%BB%BE%E7%AD%92%E6%B4%97%E8%A1%A3%E6%A9%9F.png)

- **怎麼玩**：隔著玻璃門看襪子在泡泡裡翻滾，找出跟手上這隻一樣的，點它就撈出來。
- **元件**：花襪（程式上色）、圓玻璃門、泡泡水、洗衣夾
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：滾筒洗衣機的大圓玻璃門佔滿中央，裡面五隻花襪在泡泡水中翻轉；左上角洗衣夾夾著目標襪。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A big round front-loader washing machine door fills the centre, five patterned socks tumbling in soapy water; the target sock is pegged at the upper left.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——花襪、圓玻璃門、泡泡水、洗衣夾——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — patterned sock, round washer glass door, soapy water, clothes peg — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：花襪、圓玻璃門、泡泡水、洗衣夾。其中「花襪」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: patterned sock, round washer glass door, soapy water, clothes peg. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: patterned sock. No text.
```

## 主題 2　旋轉陶輪彩陶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twinsock/twinsock_2_%E6%97%8B%E8%BD%89%E9%99%B6%E8%BC%AA%E5%BD%A9%E9%99%B6.png)

- **怎麼玩**：六個轉盤上的陶罐都在轉，找出跟師父手上那只花紋一樣的，拍停轉盤。
- **元件**：彩繪陶罐（程式上色）、陶輪轉盤、木架
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陶藝教室，左上木架立著目標彩陶罐，其餘五個轉盤各放一只花紋相近的陶罐，方向各異。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A pottery classroom: the target painted pot on a wooden stand upper left, five turntables each with a similar painted pot facing different ways.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩繪陶罐、陶輪轉盤、木架——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — painted clay pot, pottery turntable, wooden stand — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩繪陶罐、陶輪轉盤、木架。其中「彩繪陶罐」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: painted clay pot, pottery turntable, wooden stand. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: painted clay pot. No text.
```

## 主題 3　溜冰場的圍巾企鵝

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twinsock/twinsock_3_%E6%BA%9C%E5%86%B0%E5%A0%B4%E7%9A%84%E5%9C%8D%E5%B7%BE%E4%BC%81%E9%B5%9D.png)

- **怎麼玩**：企鵝在冰上旋轉，圍巾條紋跟牌子上一樣的只有一隻；點牠，牠滑過來鞠躬。
- **元件**：戴圍巾的企鵝（程式上色）、冰面刮痕、木牌
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視藍白溜冰場，五隻企鵝轉著圈，圍巾花紋不同；左上角木牌上畫著目標企鵝。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An ice rink with five spinning penguins wearing differently striped scarves; a wooden board at the upper left shows the target penguin.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——戴圍巾的企鵝、冰面刮痕、木牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — penguin with scarf, skated ice surface, wooden sign board — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：戴圍巾的企鵝、冰面刮痕、木牌。其中「戴圍巾的企鵝」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: penguin with scarf, skated ice surface, wooden sign board. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: penguin with scarf. No text.
```

## 主題 4　摩天輪裡的小熊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twinsock/twinsock_4_%E6%91%A9%E5%A4%A9%E8%BC%AA%E8%A3%A1%E7%9A%84%E5%B0%8F%E7%86%8A.png)

- **怎麼玩**：車廂一直轉，小熊的衣服花紋跟票根上一樣的是哪一隻？點牠，摩天輪停下來。
- **元件**：穿花衣小熊（程式上色）、摩天輪、圓車廂、票根
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：大摩天輪五個圓形車廂，各坐一隻穿條紋圓點上衣的小熊；左上角一張票根畫著目標熊。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A big Ferris wheel with five round cabins, each with a teddy bear in a striped-dotted shirt; a ticket stub at upper left pictures the target bear.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——穿花衣小熊、摩天輪、圓車廂、票根——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — teddy bear in patterned shirt, Ferris wheel, round cabin, ticket stub — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：穿花衣小熊、摩天輪、圓車廂、票根。其中「穿花衣小熊」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: teddy bear in patterned shirt, Ferris wheel, round cabin, ticket stub. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: teddy bear in patterned shirt. No text.
```

## 主題 5　風中的和傘隊

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/twinsock/twinsock_5_%E9%A2%A8%E4%B8%AD%E7%9A%84%E5%92%8C%E5%82%98%E9%9A%8A.png)

- **怎麼玩**：五把和傘在風裡打轉，傘面圈數與斑點和手上這把一樣的只有一把；點它，雨就停了。
- **元件**：和紙傘（程式上色）、石板路、雨絲
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：下著細雨的石板街俯視，五把藍紫色和傘旋轉，傘面有不同圈數與圓點；左上角是目標和傘。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A rainy stone street from above, five spinning blue-violet paper umbrellas with differing rings and dots; the target umbrella at upper left.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——和紙傘、石板路、雨絲——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — paper umbrella, stone-paved street, fine rain — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：和紙傘、石板路、雨絲。其中「和紙傘」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: paper umbrella, stone-paved street, fine rain. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: paper umbrella. No text.
```
