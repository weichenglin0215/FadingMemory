# 誰先到？（curves）— 五個新主題

分類：目測　·　現況畫面：[curves.png](../現況/curves.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 黑底兩條彎曲線、下方左右兩個按鈕。 |
| 為什麼生硬 | 黑底線條冷冰冰，球沿線滑像示意動畫。 |
| 真實生活的行為 | 兩條滑水道比賽、兩隻蝸牛爬行、兩條登山步道哪條近。 |
| 換皮時不能犧牲 | 左右路線同粗細同底色，長度是唯一線索；不能有坡度、障礙暗示速度；球速相同；可直接點路線作答。 |

## 主題 1　水上樂園雙滑道

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/curves/curves_1_%E6%B0%B4%E4%B8%8A%E6%A8%82%E5%9C%92%E9%9B%99%E6%BB%91%E9%81%93.png)

- **怎麼玩**：哪條滑水道比較短？點它，兩隻鴨鴨同時出發比快。
- **元件**：滑水道（2 條）（程式上色）、黃色小鴨、終點水池、出發平台
- **會用到的技術**：容器液面（液面彈簧波、傾倒水柱、掛壁與氣泡）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：水上樂園，左右兩條同粗彎曲滑水道從同一平台高度往下到各自水池，上端兩隻黃色小鴨。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A water park with two equally wide winding slides going down from the same height into pools, two rubber ducks waiting at the top.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——滑水道（2 條）、黃色小鴨、終點水池、出發平台——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — winding water slide, rubber duck, splash pool, start platform — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：滑水道（2 條）、黃色小鴨、終點水池、出發平台。其中「滑水道（2 條）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: winding water slide, rubber duck, splash pool, start platform. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: winding water slide. No text.
```

## 主題 2　蝸牛回家

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/curves/curves_2_%E8%9D%B8%E7%89%9B%E5%9B%9E%E5%AE%B6.png)

- **怎麼玩**：兩片葉子上兩條黏液小路，哪條先到家？點牠幫牠加油。
- **元件**：蝸牛（2 隻）、發亮路徑、蘑菇小屋、大菜葉
- **會用到的技術**：筆跡（依速度變粗細的筆觸、刻痕、光軌）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視菜園，左右兩片巨大菜葉，各一條發亮黏液路徑通往蘑菇小屋，起點各一隻蝸牛。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Garden view from above, two huge leaves with a shiny winding slime path each leading to a mushroom house, a snail at each start.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——蝸牛（2 隻）、發亮路徑、蘑菇小屋、大菜葉——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — snail, shiny winding path, mushroom house, huge leaf — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：蝸牛（2 隻）、發亮路徑、蘑菇小屋、大菜葉。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: snail, shiny winding path, mushroom house, huge leaf. No text.
```

## 主題 3　毛線球散步

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/curves/curves_3_%E6%AF%9B%E7%B7%9A%E7%90%83%E6%95%A3%E6%AD%A5.png)

- **怎麼玩**：貓把兩顆毛線球推下樓，哪條毛線比較短？拉直就知道。
- **元件**：毛線（2 條）（程式上色）、毛線球、貓掌、木地板
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木地板上兩條同色毛線彎曲散開，上端各連著毛線球，下端各一隻貓掌按著。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A wooden floor with two yarn strands of the same colour meandering down from yarn balls, a cat paw holding each end.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——毛線（2 條）、毛線球、貓掌、木地板——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — meandering yarn strand, yarn ball, cat paw, wooden floor — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：毛線（2 條）、毛線球、貓掌、木地板。其中「毛線（2 條）」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: meandering yarn strand, yarn ball, cat paw, wooden floor. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: meandering yarn strand. No text.
```

## 主題 4　山村纜車線

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/curves/curves_4_%E5%B1%B1%E6%9D%91%E7%BA%9C%E8%BB%8A%E7%B7%9A.png)

- **怎麼玩**：兩條山路都通到溫泉旅館，哪條近？點它，兩位爺爺同時出發散步。
- **元件**：蜿蜒山路（2 條）、溫泉小屋、散步爺爺、層疊山巒
- **會用到的技術**：視差景深（前中後景分層，跟著手指微微位移）；筆跡（依速度變粗細的筆觸、刻痕、光軌）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：摺紙風層疊山景，左右各一條白色蜿蜒山路，起點山頂涼亭，終點溫泉小屋冒煙。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Layered paper mountains with a white winding trail on each side, from a summit pavilion down to a steaming hot-spring lodge.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——蜿蜒山路（2 條）、溫泉小屋、散步爺爺、層疊山巒——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — winding mountain trail, hot-spring lodge, strolling grandpa, layered mountains — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：蜿蜒山路（2 條）、溫泉小屋、散步爺爺、層疊山巒。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: winding mountain trail, hot-spring lodge, strolling grandpa, layered mountains. No text.
```

## 主題 5　彈珠鐵軌店

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/curves/curves_5_%E5%BD%88%E7%8F%A0%E9%90%B5%E8%BB%8C%E5%BA%97.png)

- **怎麼玩**：同一顆鐵珠、兩條軌道，哪邊先叮咚敲到鈴？點鈴鐺作答。
- **元件**：金屬軌道（2 條）、彩珠、銅鈴、木板牆
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：玩具店木板牆上釘著兩條彎曲金屬軌道，頂端各一顆彩珠，底端各一個銅鈴。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A toy-shop wooden board with two winding metal tracks nailed on, a marble at each top and a brass bell at each bottom.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——金屬軌道（2 條）、彩珠、銅鈴、木板牆——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — winding metal track, glass marble, brass bell, wooden board — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：金屬軌道（2 條）、彩珠、銅鈴、木板牆。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: winding metal track, glass marble, brass bell, wooden board. No text.
```
