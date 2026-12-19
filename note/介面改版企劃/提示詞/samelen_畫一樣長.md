# 畫一樣長（samelen）— 五個新主題

分類：手感　·　現況畫面：[samelen.png](../現況/samelen.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 上方一條斜線、下方起點與手指拉出的橫線。 |
| 為什麼生硬 | 只是兩條線，長度沒有意義。 |
| 真實生活的行為 | 裁一段一樣長的緞帶、拉麵、量身高、遛狗牽繩。 |
| 換皮時不能犧牲 | 題目線角度與位置會變；橫線由左下往右拉；不能有刻度、格線或重複花紋；兩端點必須清楚。 |

## 主題 1　裁縫剪緞帶

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/samelen/samelen_1_%E8%A3%81%E7%B8%AB%E5%89%AA%E7%B7%9E%E5%B8%B6.png)

- **怎麼玩**：照著上面那條緞帶的長度，從下方線軸拉出一樣長的一段。
- **元件**：斜放紅緞帶、藍緞帶線軸、剪刀、素色桌布
- **會用到的技術**：布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：裁縫桌素布上斜放一條兩端平整的紅緞帶，左下線軸拉出藍緞帶水平往右；旁有剪刀。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A tailor table with plain cloth, a red ribbon with clean ends lying diagonally, a blue ribbon pulled horizontally from a spool at lower left; scissors beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——斜放紅緞帶、藍緞帶線軸、剪刀、素色桌布——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — diagonal red ribbon, blue ribbon spool, scissors, plain cloth — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：斜放紅緞帶、藍緞帶線軸、剪刀、素色桌布。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: diagonal red ribbon, blue ribbon spool, scissors, plain cloth. No text.
```

## 主題 2　長頸鹿量身高

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/samelen/samelen_2_%E9%95%B7%E9%A0%B8%E9%B9%BF%E9%87%8F%E8%BA%AB%E9%AB%98.png)

- **怎麼玩**：讓下面的小長頸鹿把脖子伸得跟上面那隻一樣長。
- **元件**：斜伸長脖子、水平長脖子、樹葉、草原
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：草原上方一隻斜躺的長頸鹿脖子伸直，下方另一隻趴著的長頸鹿脖子水平往右伸；樹葉在右邊。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Savannah with one giraffe above whose neck stretches diagonally, another lying below with its neck stretching horizontally right toward leaves.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——斜伸長脖子、水平長脖子、樹葉、草原——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — diagonal giraffe neck, horizontal giraffe neck, tasty leaves, savannah — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：斜伸長脖子、水平長脖子、樹葉、草原。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: diagonal giraffe neck, horizontal giraffe neck, tasty leaves, savannah. No text.
```

## 主題 3　磁浮小火車

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/samelen/samelen_3_%E7%A3%81%E6%B5%AE%E5%B0%8F%E7%81%AB%E8%BB%8A.png)

- **怎麼玩**：車庫要跟上方火車一樣長，從左拉出車廂，剛好就合體出發。
- **元件**：子彈列車、伸長車身、隧道口、地毯
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：兒童房地毯上斜停著一列無分節的亮面子彈列車，下方左側隧道口伸出另一列車身往右延伸。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A kid rug with a smooth one-piece bullet train parked diagonally, below a second train body extending right from a tunnel mouth at left.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——子彈列車、伸長車身、隧道口、地毯——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — smooth bullet train, extending train body, tunnel mouth, soft rug — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：子彈列車、伸長車身、隧道口、地毯。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: smooth bullet train, extending train body, tunnel mouth, soft rug. No text.
```

## 主題 4　麵包師搓法國麵包

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/samelen/samelen_4_%E9%BA%B5%E5%8C%85%E5%B8%AB%E6%90%93%E6%B3%95%E5%9C%8B%E9%BA%B5%E5%8C%85.png)

- **怎麼玩**：把麵糰搓到跟架上那條一樣長，進烤箱才會剛好。
- **元件**：法國長棍、生麵糰長條、手掌、麵粉
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木檯上斜放一條烤好的法國長棍，下方一條生麵糰由手掌往右搓長；灑麵粉。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A wooden table with a baked baguette lying diagonally, below a raw dough roll being rolled longer to the right by a hand; flour dusting.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——法國長棍、生麵糰長條、手掌、麵粉——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — baked baguette, raw dough roll, hand, flour dust — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：法國長棍、生麵糰長條、手掌、麵粉。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: baked baguette, raw dough roll, hand, flour dust. No text.
```

## 主題 5　煙火引線

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/samelen/samelen_5_%E7%85%99%E7%81%AB%E5%BC%95%E7%B7%9A.png)

- **怎麼玩**：把地上的引線拉得跟夜空那條流星尾巴一樣長，兩朵煙火就同時綻放。
- **元件**：流星光尾、引線火花、煙火筒、花朵煙火
- **會用到的技術**：粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；筆跡（依速度變粗細的筆觸、刻痕、光軌）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：暮色河岸，天上一顆流星拖著斜斜光尾，河岸左下火柴點著引線往右燃燒到煙火筒；花朵煙火。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A dusk riverside, a meteor with a diagonal light tail, below a fuse line running right from a match at lower left to a firework tube; flower fireworks.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——流星光尾、引線火花、煙火筒、花朵煙火——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — meteor light tail, sparkling fuse, firework tube, flower-shaped firework — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：流星光尾、引線火花、煙火筒、花朵煙火。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: meteor light tail, sparkling fuse, firework tube, flower-shaped firework. No text.
```
