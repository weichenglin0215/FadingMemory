# 吹氣球（balloon）— 五個新主題

分類：手感　·　現況畫面：[balloon.png](../現況/balloon.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 一顆橘紅氣球、下方打氣按鈕與說明。 |
| 為什麼生硬 | 氣球只是放大縮小；快爆時沒有緊繃、變薄、發亮的真實警訊。 |
| 真實生活的行為 | 吹氣球時臉鼓鼓、耳朵聽到橡皮繃緊聲、眼睛半瞇準備它爆掉。 |
| 換皮時不能犧牲 | 絕對不能顯示數字或刻度；要晃動干擾；每局灌氣快慢不同；放手就結算；視覺警訊不可精準到能讀值。 |

## 主題 1　生日派對打氣筒

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/balloon/balloon_1_%E7%94%9F%E6%97%A5%E6%B4%BE%E5%B0%8D%E6%89%93%E6%B0%A3%E7%AD%92.png)

- **怎麼玩**：按住壓打氣筒，氣球越來越透明發亮；放手綁上繩子飄上天花板。
- **元件**：繃緊的大氣球、打氣筒、三角彩旗、生日蛋糕
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：生日派對房間，中央一顆繃緊半透明的大紅氣球接在腳踏打氣筒上；背後彩旗與蛋糕。
畫風：寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A birthday party room, a big taut semi-translucent red balloon attached to a foot pump in the centre; bunting and cake behind.
Style: photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——繃緊的大氣球、打氣筒、三角彩旗、生日蛋糕——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — taut big balloon, foot pump, bunting, birthday cake — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：繃緊的大氣球、打氣筒、三角彩旗、生日蛋糕。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: taut big balloon, foot pump, bunting, birthday cake. No text.
```

## 主題 2　玻璃吹製師

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/balloon/balloon_2_%E7%8E%BB%E7%92%83%E5%90%B9%E8%A3%BD%E5%B8%AB.png)

- **怎麼玩**：按住往管子裡吹氣，熾熱的玻璃泡慢慢鼓起；放手成了花瓶，太久就裂。
- **元件**：熾熱玻璃泡、鐵吹管、爐火、成品花瓶
- **會用到的技術**：玻璃折射（把背景取樣後偏移，加上菲涅耳邊光）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：玻璃工坊，鐵吹管末端一顆橙紅半透明玻璃泡發著熱光，背後爐火與成品花瓶架。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A glass studio, a glowing orange translucent glass bubble on the end of an iron blowpipe, furnace and finished vases behind.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——熾熱玻璃泡、鐵吹管、爐火、成品花瓶——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — glowing glass bubble, iron blowpipe, furnace, finished glass vases — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：熾熱玻璃泡、鐵吹管、爐火、成品花瓶。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: glowing glass bubble, iron blowpipe, furnace, finished glass vases. No text.
```

## 主題 3　河豚大作戰

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/balloon/balloon_3_%E6%B2%B3%E8%B1%9A%E5%A4%A7%E4%BD%9C%E6%88%B0.png)

- **怎麼玩**：按住河豚就鼓起來嚇跑鯊魚；鼓過頭自己會「噗」地飛走。
- **元件**：鼓起的河豚、小刺、嚇到的鯊魚、珊瑚
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：彩色珊瑚海，中央一隻圓鼓鼓的黃色河豚，臉頰漲紅，小刺豎起；遠處一條嚇到的鯊魚。
畫風：黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A colourful coral sea, a round inflated yellow pufferfish in the centre with flushed cheeks and spikes out; a startled shark in the distance.
Style: stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——鼓起的河豚、小刺、嚇到的鯊魚、珊瑚——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — inflated pufferfish, little spikes, startled shark, coral — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：鼓起的河豚、小刺、嚇到的鯊魚、珊瑚。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: inflated pufferfish, little spikes, startled shark, coral. No text.
```

## 主題 4　烤箱裡的麵包

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/balloon/balloon_4_%E7%83%A4%E7%AE%B1%E8%A3%A1%E7%9A%84%E9%BA%B5%E5%8C%85.png)

- **怎麼玩**：按住加熱，吐司一直膨脹頂到烤箱頂；在最蓬鬆時放手，太久就燒焦塌掉。
- **元件**：膨脹麵包、烤模、復古烤箱、暖橘燈光
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：復古烤箱大玻璃門，裡面一個圓滾滾的麵包膨脹得快滿出模具，暖橘燈光；計時旋鈕。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A retro oven with a big glass door, inside a plump round loaf swelling over its tin under warm orange light; knobs on top.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——膨脹麵包、烤模、復古烤箱、暖橘燈光——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — swelling bread loaf, loaf tin, retro oven, warm oven light — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：膨脹麵包、烤模、復古烤箱、暖橘燈光。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: swelling bread loaf, loaf tin, retro oven, warm oven light. No text.
```

## 主題 5　泡泡糖女孩

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/balloon/balloon_5_%E6%B3%A1%E6%B3%A1%E7%B3%96%E5%A5%B3%E5%AD%A9.png)

- **怎麼玩**：按住吹泡泡糖，泡泡快遮住整張臉；放手剛剛好，太貪心就糊滿臉。
- **元件**：粉紅泡泡糖、女孩的臉、圓墨鏡、糖果機
- **會用到的技術**：軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：普普風背景，一位戴墨鏡的女孩吹著巨大半透明粉紅泡泡糖，髮絲飄動；旁邊扭蛋糖果機。
畫風：復古版畫海報：少色套印、紙張顆粒。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A pop-art style background, a girl with round sunglasses blowing a huge translucent pink bubble-gum bubble; a gumball machine beside.
Style: retro screen-print poster, limited palette, paper grain, slight misregistration.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——粉紅泡泡糖、女孩的臉、圓墨鏡、糖果機——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — pink gum bubble, girl face, round sunglasses, gumball machine — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：粉紅泡泡糖、女孩的臉、圓墨鏡、糖果機。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: pink gum bubble, girl face, round sunglasses, gumball machine. No text.
```
