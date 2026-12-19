# 撥時鐘（setclock）— 五個新主題

分類：手感　·　現況畫面：[setclock.png](../現況/setclock.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 上方數字時間、下方扁平圓形時鐘與「好了」按鈕。 |
| 為什麼生硬 | 指針像兩條線，沒有發條、齒輪的阻力；時間也和生活無關。 |
| 真實生活的行為 | 校正老爺鐘、幫公車站、太陽下山對時；撥針時聽到喀喀聲。 |
| 換皮時不能犧牲 | 時針必須跟著分針走；要能連續轉好幾圈；誤差一分鐘內才算對；一定要有數字目標時間。 |

## 主題 1　老爺鐘修復師

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/setclock/setclock_1_%E8%80%81%E7%88%BA%E9%90%98%E4%BF%AE%E5%BE%A9%E5%B8%AB.png)

- **怎麼玩**：撥動雕花分針，齒輪喀喀帶著時針走；對準後鐘擺啟動、噹噹報時。
- **元件**：雕花錶盤、黃銅分針時針、鐘擺、空白立牌
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木造老爺鐘正面特寫，羅馬式雕花錶盤、黃銅指針，下方玻璃門後有鐘擺；旁邊空白立牌放數字時間。
畫風：厚塗油畫：看得到筆觸與顏料厚度、暖色光。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Front close-up of a wooden grandfather clock with an ornate dial and brass hands, pendulum behind glass below; a blank standing sign above for the digital time.
Style: thick impasto oil painting, visible brush strokes and paint relief, warm light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——雕花錶盤、黃銅分針時針、鐘擺、空白立牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ornate clock dial, brass clock hands, pendulum, blank sign — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：雕花錶盤、黃銅分針時針、鐘擺、空白立牌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ornate clock dial, brass clock hands, pendulum, blank sign. No text.
```

## 主題 2　小鎮火車站

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/setclock/setclock_2_%E5%B0%8F%E9%8E%AE%E7%81%AB%E8%BB%8A%E7%AB%99.png)

- **怎麼玩**：把月台大鐘撥到時刻牌上的時間，火車就準時進站。
- **元件**：吊掛大圓鐘、空白時刻牌、火車頭、旅客
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；視差景深（前中後景分層，跟著手指微微位移）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮月台，屋簷下吊著雙面大圓鐘，旁邊空白時刻牌；遠處火車頭等待，旅客提行李。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright station platform, a large round clock hanging from the canopy, a blank timetable board, a train waiting and a traveller with a suitcase.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——吊掛大圓鐘、空白時刻牌、火車頭、旅客——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — hanging platform clock, blank timetable board, train engine, traveller — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：吊掛大圓鐘、空白時刻牌、火車頭、旅客。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: hanging platform clock, blank timetable board, train engine, traveller. No text.
```

## 主題 3　向日葵日晷

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/setclock/setclock_3_%E5%90%91%E6%97%A5%E8%91%B5%E6%97%A5%E6%99%B7.png)

- **怎麼玩**：轉動葉片做成的指針，太陽跟著在天上移動，花園從早晨變成黃昏。
- **元件**：向日葵鐘面、葉片指針、太陽、空白木牌
- **會用到的技術**：即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：花園裡一朵巨大向日葵的花心就是鐘面，十二片標示花瓣，兩片葉子當長短指針；天上有太陽。
畫風：羊毛氈手作：毛絨纖維、縫線、柔焦。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A garden with a giant sunflower whose centre is the clock face, twelve marked petals, two leaves as hour and minute hands; the sun in the sky.
Style: needle-felted wool craft, fuzzy fibres, visible stitching, soft focus.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——向日葵鐘面、葉片指針、太陽、空白木牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sunflower clock face, leaf clock hands, sun, blank wooden sign — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：向日葵鐘面、葉片指針、太陽、空白木牌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sunflower clock face, leaf clock hands, sun, blank wooden sign. No text.
```

## 主題 4　太空站轉艙門

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/setclock/setclock_4_%E5%A4%AA%E7%A9%BA%E7%AB%99%E8%BD%89%E8%89%99%E9%96%80.png)

- **怎麼玩**：轉動大艙門轉盤到指定刻度，氣閥嘶一聲、門打開看到地球。
- **元件**：艙門轉盤、長短把手、空白螢幕、圓窗地球
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：乾淨太空站艙門，中央圓形大轉盤有十二格刻度與長短把手，上方空白螢幕；圓窗外是地球。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A clean space-station hatch with a large round wheel dial of twelve ticks and long and short handles, blank screen above; Earth through a porthole.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——艙門轉盤、長短把手、空白螢幕、圓窗地球——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — hatch wheel dial, long and short handles, blank screen, Earth through porthole — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：艙門轉盤、長短把手、空白螢幕、圓窗地球。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: hatch wheel dial, long and short handles, blank screen, Earth through porthole. No text.
```

## 主題 5　咕咕鐘森林

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/setclock/setclock_5_%E5%92%95%E5%92%95%E9%90%98%E6%A3%AE%E6%9E%97.png)

- **怎麼玩**：撥指針到牌子上的時間，小門打開，咕咕鳥跳出來唱歌。
- **元件**：木雕咕咕鐘、咕咕鳥、松果重錘、空白木牌
- **會用到的技術**：剛體物理（真的會滾、會撞、會疊（專案已有 planck））；彈簧回饋（按下、放手、命中時的擠壓與回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：木牆上一座精緻木雕咕咕鐘，葉子與松鼠雕刻，小門打開探出藍鳥，下方垂著松果重錘。
畫風：木製玩具：圓角原木、淡彩漆、木紋。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A carved wooden cuckoo clock on a wall with leaves and a squirrel, a little door open with a blue bird, pine-cone weights hanging below.
Style: handmade wooden toy look, rounded beech wood, pastel paint, visible grain.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——木雕咕咕鐘、咕咕鳥、松果重錘、空白木牌——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — carved cuckoo clock, cuckoo bird, pine-cone weights, blank wooden plaque — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：木雕咕咕鐘、咕咕鳥、松果重錘、空白木牌。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: carved cuckoo clock, cuckoo bird, pine-cone weights, blank wooden plaque. No text.
```
