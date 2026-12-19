# 掛畫（hangpic）— 五個新主題

分類：手感　·　現況畫面：[hangpic.png](../現況/hangpic.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 灰褐牆上一個相近顏色的歪斜相框，下方微調鍵。 |
| 為什麼生硬 | 畫框和牆都灰暗無特色，牆上空空的，掛好也沒有成就感。 |
| 真實生活的行為 | 退一步瞇眼看畫歪不歪，轉一點點，再退一步。 |
| 換皮時不能犧牲 | 牆上與畫面都不能出現任何水平、垂直線索；畫框與牆顏色相近；手指繞著轉＋微調；畫的內容不能透露水平。 |

## 主題 1　美術館布展日

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/hangpic/hangpic_1_%E7%BE%8E%E8%A1%93%E9%A4%A8%E5%B8%83%E5%B1%95%E6%97%A5.png)

- **怎麼玩**：轉動畫框到水平，按好了就打上投射燈，觀眾鼓掌。
- **元件**：素雅木畫框、抽象漩渦畫、灰泥牆、投射燈光
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：灰泥牆面的美術館，一幅抽象漩渦畫裱在素雅木框裡微微歪斜；沒有地板線，只有柔和斑駁光影。
畫風：厚塗油畫：看得到筆觸與顏料厚度、暖色光。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A plaster gallery wall with one abstract swirl painting in a plain wooden frame hanging slightly tilted; no floor line, only soft dappled light.
Style: thick impasto oil painting, visible brush strokes and paint relief, warm light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——素雅木畫框、抽象漩渦畫、灰泥牆、投射燈光——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — plain wooden frame, abstract swirl painting, plaster wall, soft spotlight — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：素雅木畫框、抽象漩渦畫、灰泥牆、投射燈光。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: plain wooden frame, abstract swirl painting, plaster wall, soft spotlight. No text.
```

## 主題 2　婚紗照牆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/hangpic/hangpic_2_%E5%A9%9A%E7%B4%97%E7%85%A7%E7%89%86.png)

- **怎麼玩**：幫新人把橢圓婚照轉正，照片裡的花瓣會灑出來。
- **元件**：花環橢圓框、擁抱的小熊、花瓣、粉色牆面
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：淡粉壁紙牆，一個橢圓花環相框微歪，裡面是抱著花束的一對愛心熊；周圍散落花瓣。
畫風：刺繡與布藝：絲線光澤、布紋、立體針腳。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Pale pink textured wall, one oval floral wreath frame tilted, inside a couple of hugging bears with a bouquet; scattered petals.
Style: embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——花環橢圓框、擁抱的小熊、花瓣、粉色牆面——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — oval floral wreath frame, hugging bear couple, loose petals, pale pink wall — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：花環橢圓框、擁抱的小熊、花瓣、粉色牆面。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: oval floral wreath frame, hugging bear couple, loose petals, pale pink wall. No text.
```

## 主題 3　船長室的航海圖

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/hangpic/hangpic_3_%E8%88%B9%E9%95%B7%E5%AE%A4%E7%9A%84%E8%88%AA%E6%B5%B7%E5%9C%96.png)

- **怎麼玩**：船一直晃，把航海圖釘正；掛好了燈塔亮起。
- **元件**：羅盤航海圖、麻繩外框、旋轉木紋、銅釘
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；視差景深（前中後景分層，跟著手指微微位移）；材質紋理（木紋、布紋、紙紋、細粉的程式化疊層）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：弧形船艙木壁，一張捲邊羅盤航海圖裝在粗麻繩框裡歪斜掛著；四周只有不規則木紋。
畫風：宣紙水墨淡彩：濃淡墨韻、清雅設色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A curved ship-cabin wall with irregular swirling wood grain, a curled compass chart in a rope frame hanging tilted.
Style: Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——羅盤航海圖、麻繩外框、旋轉木紋、銅釘——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — compass sea chart, rope frame, swirling wood grain, brass tacks — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：羅盤航海圖、麻繩外框、旋轉木紋、銅釘。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: compass sea chart, rope frame, swirling wood grain, brass tacks. No text.
```

## 主題 4　孩子的太空壁貼

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/hangpic/hangpic_4_%E5%AD%A9%E5%AD%90%E7%9A%84%E5%A4%AA%E7%A9%BA%E5%A3%81%E8%B2%BC.png)

- **怎麼玩**：幫孩子把星球海報貼正，貼好後火箭繞著房間飛。
- **元件**：星球海報、彩色膠帶、星點牆、小火箭貼紙
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：兒童房深藍星空塗鴉牆，一張大星球海報歪斜貼著，四角彩色膠帶；牆上散落大小星點。
畫風：層層紙雕：厚紙切邊、層次陰影、淺浮雕。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A kid room with a blue starry doodle wall, a big planet poster stuck at a tilt with coloured tape on corners; random star dots around.
Style: layered paper-cut diorama, crisp card edges, stacked depth shadows.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——星球海報、彩色膠帶、星點牆、小火箭貼紙——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — planet poster, coloured tape, starry wall, rocket sticker — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：星球海報、彩色膠帶、星點牆、小火箭貼紙。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: planet poster, coloured tape, starry wall, rocket sticker. No text.
```

## 主題 5　復古鏡子理髮廳

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/hangpic/hangpic_5_%E5%BE%A9%E5%8F%A4%E9%8F%A1%E5%AD%90%E7%90%86%E9%AB%AE%E5%BB%B3.png)

- **怎麼玩**：把理髮廳的舊圓角鏡轉正，鏡裡的客人就把頭擺正微笑。
- **元件**：圓角舊鏡、鏡中客人、梳子剪刀、薄荷綠牆
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：薄荷綠斑駁牆，一面歪斜的長方圓角鏡，鏡中一位捲髮客人也跟著歪頭；旁邊散落梳子剪刀。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A mint green mottled wall with a tilted rounded-rectangle mirror, a curly-haired customer in it tilting along; comb and scissors loosely around.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——圓角舊鏡、鏡中客人、梳子剪刀、薄荷綠牆——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — old rounded mirror, customer reflection, comb and scissors, mint green wall — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：圓角舊鏡、鏡中客人、梳子剪刀、薄荷綠牆。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: old rounded mirror, customer reflection, comb and scissors, mint green wall. No text.
```
