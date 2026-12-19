# 挑豆子（beans）— 五個新主題

分類：視覺　·　現況畫面：[beans.png](../現況/beans.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一個圓形棕色盤子、散佈的紅豆與雜物小圖。 |
| 為什麼生硬 | 豆子不會滾、不會互相推擠，拖出去就消失，少了「嘩啦」的手感。 |
| 真實生活的行為 | 在竹篩裡撥動豆子、晃一晃讓小石頭跑出來、用指尖捻起來丟掉。 |
| 換皮時不能犧牲 | 主體數量多、雜物少且越來越像；拖出邊緣才算；拖錯扣時間；物件要夠大好點。 |

## 主題 1　阿嬤的竹篩

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/beans/beans_1_%E9%98%BF%E5%AC%A4%E7%9A%84%E7%AB%B9%E7%AF%A9.png)

- **怎麼玩**：撥開紅豆堆找小石頭，捏起來往竹篩外丟；豆子會滾動相撞沙沙響。
- **元件**：紅豆、小石頭與雜豆、竹篩、棉布袋
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：俯視木桌上的大竹篩，鋪滿光滑紅豆，混著幾顆灰石、綠豆；旁邊小碗與棉布袋。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Top view of a big woven bamboo sieve on a wooden table filled with glossy red beans, a few grey pebbles and green beans mixed in; small bowl and cotton sack beside.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——紅豆、小石頭與雜豆、竹篩、棉布袋——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glossy red beans, pebbles and odd beans, woven bamboo sieve, cotton sack — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：紅豆、小石頭與雜豆、竹篩、棉布袋。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glossy red beans, pebbles and odd beans, woven bamboo sieve, cotton sack. No text.
```

## 主題 2　咖啡師挑瑕疵豆

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/beans/beans_2_%E5%92%96%E5%95%A1%E5%B8%AB%E6%8C%91%E7%91%95%E7%96%B5%E8%B1%86.png)

- **怎麼玩**：烘好的咖啡豆裡挑出焦豆與破豆，撥到檯邊；挑完磨豆機開始轉。
- **元件**：咖啡豆、瑕疵豆與樹枝、淺銅盤、手搖磨豆機
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：咖啡館木檯上的淺銅盤裝滿咖啡豆，混著發白的破豆與小樹枝；旁邊手搖磨豆機。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cafe counter with a shallow copper tray of roasted coffee beans, a few pale broken beans and twigs mixed in; hand grinder beside.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——咖啡豆、瑕疵豆與樹枝、淺銅盤、手搖磨豆機——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — roasted coffee beans, defective beans and twigs, shallow copper tray, hand coffee grinder — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：咖啡豆、瑕疵豆與樹枝、淺銅盤、手搖磨豆機。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: roasted coffee beans, defective beans and twigs, shallow copper tray, hand coffee grinder. No text.
```

## 主題 3　沙灘淨灘日

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/beans/beans_3_%E6%B2%99%E7%81%98%E6%B7%A8%E7%81%98%E6%97%A5.png)

- **怎麼玩**：把貝殼沙灘裡的瓶蓋、吸管撿出來丟到沙灘外，海浪捲來新貝殼。
- **元件**：貝殼、瓶蓋與吸管、沙灣、海水
- **會用到的技術**：流體混色（低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：圓形淺水灣裡鋪滿白色與粉色貝殼，混著彩色瓶蓋與吸管段；四周是海水。
畫風：透明水彩：紙紋、暈染邊緣、留白。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A round sandy cove covered with white and pink shells, a few coloured bottle caps and straw pieces among them, sea water around.
Style: transparent watercolour on cold-press paper, soft bleeding edges, generous white space.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——貝殼、瓶蓋與吸管、沙灣、海水——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — white and pink shells, bottle caps and straw bits, round sandy cove, sea water — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：貝殼、瓶蓋與吸管、沙灣、海水。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: white and pink shells, bottle caps and straw bits, round sandy cove, sea water. No text.
```

## 主題 4　龍蝦媽媽的珍珠

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/beans/beans_4_%E9%BE%8D%E8%9D%A6%E5%AA%BD%E5%AA%BD%E7%9A%84%E7%8F%8D%E7%8F%A0.png)

- **怎麼玩**：從一盤珍珠裡挑出假珠；真珠會發暈光，假的沉甸甸。
- **元件**：白珍珠、假珠與石子、大蚌殼、海草
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：海底宮殿的大蚌殼打開，裡面裝滿圓潤白珍珠，混著幾顆灰石子與玻璃珠。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An undersea palace with a giant open clam full of round white pearls, a few grey pebbles and glass beads among them.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——白珍珠、假珠與石子、大蚌殼、海草——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — round white pearls, fake beads and pebbles, giant open clam, seaweed — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：白珍珠、假珠與石子、大蚌殼、海草。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: round white pearls, fake beads and pebbles, giant open clam, seaweed. No text.
```

## 主題 5　鈕扣盒大整理

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/beans/beans_5_%E9%88%95%E6%89%A3%E7%9B%92%E5%A4%A7%E6%95%B4%E7%90%86.png)

- **怎麼玩**：外婆的鈕扣鐵盒裡混進錢幣、迴紋針；把不是鈕扣的往外撥，叮叮噹噹。
- **元件**：彩色鈕扣、迴紋針與硬幣、圓餅乾鐵盒、線軸
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：打開的圓形餅乾鐵盒裝滿彩色鈕扣，混著迴紋針、硬幣；旁邊蓋子與線軸。
畫風：復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: An open round biscuit tin filled with colourful buttons, with a few paper clips and coins mixed in; the lid and thread spool beside.
Style: vintage tin-toy look, lithographed metal, rivets, light wear.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——彩色鈕扣、迴紋針與硬幣、圓餅乾鐵盒、線軸——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — colourful buttons, paper clips and coins, round biscuit tin, thread spool — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：彩色鈕扣、迴紋針與硬幣、圓餅乾鐵盒、線軸。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: colourful buttons, paper clips and coins, round biscuit tin, thread spool. No text.
```
