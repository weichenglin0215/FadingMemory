# 轉風車（pinwheel）— 五個新主題

分類：手感　·　現況畫面：[pinwheel.png](../現況/pinwheel.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 中央紙風車、上方速度表、進度條。 |
| 為什麼生硬 | 風車浮在空白上，速度只能看表，沒有風聲、風景或出力感。 |
| 真實生活的行為 | 搖手搖冰淇淋機、轉棉花糖、騎腳踏車發電、捲釣魚線。 |
| 換皮時不能犧牲 | 繞圈手勢順逆都可；綠色目標區與紅色危險區要顯眼；有慣性與陣風；進度累積要看得到。 |

## 主題 1　棉花糖攤車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pinwheel/pinwheel_1_%E6%A3%89%E8%8A%B1%E7%B3%96%E6%94%A4%E8%BB%8A.png)

- **怎麼玩**：手指繞圈捲糖絲，速度剛好棉花糖越捲越蓬；太快會飛散。
- **元件**：棉花糖、旋轉糖鍋、弧形速度表、攤車棚
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；粒子（粉塵、水花、碎屑、羽毛、火星）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：夜市攤車，俯視圓形銅鍋裡糖絲旋轉，竹籤上粉紅棉花糖越來越大；上方一道綠紅分區的火力弧表。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A night-market cart, a round copper pan of spinning sugar threads, a pink cotton candy growing on a stick; an arc gauge with green and red zones above.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——棉花糖、旋轉糖鍋、弧形速度表、攤車棚——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — cotton candy, spinning sugar pan, arc speed gauge, cart awning — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：棉花糖、旋轉糖鍋、弧形速度表、攤車棚。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: cotton candy, spinning sugar pan, arc speed gauge, cart awning. No text.
```

## 主題 2　手搖冰淇淋機

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pinwheel/pinwheel_2_%E6%89%8B%E6%90%96%E5%86%B0%E6%B7%87%E6%B7%8B%E6%A9%9F.png)

- **怎麼玩**：握著把手畫圈，奶漿慢慢結成冰淇淋；太快機器會冒煙。
- **元件**：木桶冰淇淋機、鑄鐵把手、漩渦奶漿、柱狀速度表
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：復古木桶冰淇淋機俯視與側面混合，鑄鐵把手，冰塊堆，桶內漩渦奶油；右側直立溫度柱表。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A vintage wooden-bucket ice cream maker with cast-iron crank, ice cubes around, swirling cream inside; a vertical thermometer-like gauge on the right.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——木桶冰淇淋機、鑄鐵把手、漩渦奶漿、柱狀速度表——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wooden ice cream maker, cast-iron crank, swirling cream, column gauge — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：木桶冰淇淋機、鑄鐵把手、漩渦奶漿、柱狀速度表。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wooden ice cream maker, cast-iron crank, swirling cream, column gauge. No text.
```

## 主題 3　踩著風的單車燈

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pinwheel/pinwheel_3_%E8%B8%A9%E8%91%97%E9%A2%A8%E7%9A%84%E5%96%AE%E8%BB%8A%E7%87%88.png)

- **怎麼玩**：轉動踏板發電，路燈一盞盞亮起來；太猛鏈條會脫落。
- **元件**：齒盤與踏板、路燈列、鏈條、弧形儀表
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：夕陽海堤，一台腳踏車側面特寫，大齒盤與踏板在中央，後方一排路燈有些亮有些暗；上方弧形儀表。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A sunset seawall, close side view of a bicycle chainring and pedals at the centre, a row of street lamps behind, some lit; an arc dial above.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——齒盤與踏板、路燈列、鏈條、弧形儀表——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — chainring and pedals, row of street lamps, bicycle chain, arc dial — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：齒盤與踏板、路燈列、鏈條、弧形儀表。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: chainring and pedals, row of street lamps, bicycle chain, arc dial. No text.
```

## 主題 4　花田大風車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pinwheel/pinwheel_4_%E8%8A%B1%E7%94%B0%E5%A4%A7%E9%A2%A8%E8%BB%8A.png)

- **怎麼玩**：繞圈轉動風車葉片磨麵粉，麵粉袋慢慢裝滿；陣風吹來要穩住。
- **元件**：風車葉片、磚造風車、鬱金香田、麵粉袋
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：荷蘭花田與藍天，磚造大風車四片帆布葉在中央，前方鬱金香條田；旁邊麵粉袋與風標儀表。
畫風：厚塗油畫：看得到筆觸與顏料厚度、暖色光。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Dutch tulip fields under blue sky, a big brick windmill with four canvas sails centred, flour sacks and a wind-vane dial in front.
Style: thick impasto oil painting, visible brush strokes and paint relief, warm light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——風車葉片、磚造風車、鬱金香田、麵粉袋——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — windmill sails, brick windmill, tulip field, flour sack — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：風車葉片、磚造風車、鬱金香田、麵粉袋。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: windmill sails, brick windmill, tulip field, flour sack. No text.
```

## 主題 5　黑膠派對打碟

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/pinwheel/pinwheel_5_%E9%BB%91%E8%86%A0%E6%B4%BE%E5%B0%8D%E6%89%93%E7%A2%9F.png)

- **怎麼玩**：轉動黑膠唱盤讓拍子落在綠區，動物觀眾就一起跳。
- **元件**：黑膠唱片、唱臂、橫向燈條、跳舞動物
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：彩色派對台，俯視一張大黑膠唱片與唱臂，旁邊橫向音量燈由黃綠紅組成；下方一排跳舞小動物剪影。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A colourful party booth, top view of a big vinyl record and tonearm, horizontal light bar yellow-green-red, dancing little animals below.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——黑膠唱片、唱臂、橫向燈條、跳舞動物——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — vinyl record, tonearm, horizontal light bar, dancing animals — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：黑膠唱片、唱臂、橫向燈條、跳舞動物。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: vinyl record, tonearm, horizontal light bar, dancing animals. No text.
```
