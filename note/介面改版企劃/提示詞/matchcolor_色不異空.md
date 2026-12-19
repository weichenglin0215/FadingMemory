# 色不異空（matchcolor）— 五個新主題

分類：視覺　·　現況畫面：[matchcolor.png](../現況/matchcolor.png)

| 項目 | 內容 |
|---|---|
| 現在的介面元件 | 黑色畫面、左右兩塊純色長條、一行說明，點任何地方判定。 |
| 為什麼生硬 | 右邊色塊「自己在變」沒有理由，點擊也沒有動作意義，像在做視覺實驗。 |
| 真實生活的行為 | 等食物烤到剛好的顏色、看鐵燒紅到對的火候、看窯裡釉色轉變，抓準瞬間出手。 |
| 換皮時不能犧牲 | 兩塊色面都要大、平整、等亮，中間隔開；變化是連續的；出手只要一個動作；光影特效不能改到計分的顏色。 |

## 主題 1　打鐵鋪淬火

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/matchcolor/matchcolor_1_%E6%89%93%E9%90%B5%E9%8B%AA%E6%B7%AC%E7%81%AB.png)

- **怎麼玩**：鐵條在爐火裡慢慢變色；跟師傅掛在牆上的樣條一樣時，點一下夾起來丟進水桶，嗤——冒出大片白煙。
- **元件**：樣鐵條（程式上色）、加熱中的鐵條（程式上色）、鐵砧、火鉗、淬火水桶、爐口火光
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：明亮的傳統打鐵鋪，左邊石牆上掛著一塊寬扁的樣鐵，右邊鐵砧上橫放一塊同樣寬大的發燙鐵條，火鉗夾著；前方有一桶水，旁邊爐口火光。
畫風：溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A bright traditional smithy. On the left a wide flat sample bar hangs on the stone wall; on the right an equally wide glowing iron bar rests on an anvil held by tongs. A water bucket stands in front, the forge mouth glows beside it.
Style: warm gouache picture-book illustration, rich flat shapes with hand-painted texture.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——樣鐵條、加熱中的鐵條、鐵砧、火鉗、淬火水桶、爐口火光——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — wide sample iron bar, glowing heated iron bar, anvil, blacksmith tongs, quenching water bucket, forge fire — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：樣鐵條、加熱中的鐵條、鐵砧、火鉗、淬火水桶、爐口火光。其中「樣鐵條、加熱中的鐵條」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: wide sample iron bar, glowing heated iron bar, anvil, blacksmith tongs, quenching water bucket, forge fire. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: wide sample iron bar, glowing heated iron bar. No text.
```

## 主題 2　早餐店烤吐司

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/matchcolor/matchcolor_2_%E6%97%A9%E9%A4%90%E5%BA%97%E7%83%A4%E5%90%90%E5%8F%B8.png)

- **怎麼玩**：左邊是客人要的焦度，右邊吐司在玻璃烤箱裡慢慢變色；一樣時拍下彈跳桿，吐司「咚」地跳出來。
- **元件**：樣品吐司（程式上色）、烤箱裡的吐司（程式上色）、玻璃面烤吐司機、彈跳桿、奶油與果醬
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；彈簧回饋（按下、放手、命中時的擠壓與回彈）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：可愛早餐店檯面，左邊盤子立著一片大吐司當樣品，右邊復古玻璃面烤吐司機裡有一片一樣大的吐司正在變色，側面有彈跳桿；前方奶油、果醬罐。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A cute breakfast bar. On the left a plate holds one big sample slice of toast upright; on the right a retro toaster with a glass front shows an equally large slice changing colour, a pop-up lever on its side. Butter and jam jars in front.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——樣品吐司、烤箱裡的吐司、玻璃面烤吐司機、彈跳桿、奶油與果醬——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sample slice of toast, toast inside glass toaster, retro glass-front toaster, pop-up lever, butter and jam jar — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：樣品吐司、烤箱裡的吐司、玻璃面烤吐司機、彈跳桿、奶油與果醬。其中「樣品吐司、烤箱裡的吐司」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sample slice of toast, toast inside glass toaster, retro glass-front toaster, pop-up lever, butter and jam jar. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: sample slice of toast, toast inside glass toaster. No text.
```

## 主題 3　深海水母成雙

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/matchcolor/matchcolor_3_%E6%B7%B1%E6%B5%B7%E6%B0%B4%E6%AF%8D%E6%88%90%E9%9B%99.png)

- **怎麼玩**：左邊水母孤單地亮著一種光，右邊那隻一直變色求偶；顏色一樣的瞬間點一下，牠們就牽起觸手一起游走。
- **元件**：左水母傘面（程式上色）、右水母傘面（程式上色）、飄動的觸手、珊瑚、氣泡
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；布與紙模擬（Verlet 布料，會垂、會皺、會被扯動）；粒子（粉塵、水花、碎屑、羽毛、火星）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：清透的藍色海水中，左右各一隻大大的圓傘水母，傘面是平整的半透明粉色，長長觸手飄動；上方光束灑下，下方有珊瑚與小氣泡。
畫風：琉璃與玻璃工藝：折射、透光、彩色投影。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: Clear blue ocean. Two large round-bell jellyfish face each other, left and right, each bell a smooth even pink area, long tentacles drifting. Sunbeams from above, coral and tiny bubbles below.
Style: art-glass craftsmanship, refraction, translucency and coloured caustic light.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——左水母傘面、右水母傘面、飄動的觸手、珊瑚、氣泡——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — left jellyfish bell, right jellyfish bell, drifting tentacles, coral, bubbles — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：左水母傘面、右水母傘面、飄動的觸手、珊瑚、氣泡。其中「左水母傘面、右水母傘面」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: left jellyfish bell, right jellyfish bell, drifting tentacles, coral, bubbles. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: left jellyfish bell, right jellyfish bell. No text.
```

## 主題 4　窯火釉色

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/matchcolor/matchcolor_4_%E7%AA%AF%E7%81%AB%E9%87%89%E8%89%B2.png)

- **怎麼玩**：從窯口小窗看釉色一路轉變；跟架上那只名瓶一樣時，拉下風門停火，釉色就永遠留在瓶身上。
- **元件**：名瓶（樣品）（程式上色）、窯中的瓶子（程式上色）、拱形磚窯、鐵拉桿、柴堆
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；即時打光（法線貼圖＋移動光源，轉動物件時高光會跟著跑）；粒子（粉塵、水花、碎屑、羽毛、火星）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：陶藝工坊，左邊木架上立著一只素雅的青綠釉大瓶，右邊磚窯的拱形窯口裡是同一個造型、顏色正在變化的瓶子；窯旁有鐵拉桿與柴堆。
畫風：東方工藝：青花瓷、漆器、描金的精緻質感。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A potter's studio. On a wooden stand at left is a large celadon-glazed vase; at right, inside the arched mouth of a brick kiln, stands an identical vase whose glaze is changing. An iron damper lever and stacked firewood beside the kiln.
Style: refined East-Asian craft look, porcelain, lacquer and gilt details.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——名瓶（樣品）、窯中的瓶子、拱形磚窯、鐵拉桿、柴堆——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sample glazed vase, vase inside the kiln, arched brick kiln, iron damper lever, stack of firewood — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：名瓶（樣品）、窯中的瓶子、拱形磚窯、鐵拉桿、柴堆。其中「名瓶（樣品）、窯中的瓶子」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sample glazed vase, vase inside the kiln, arched brick kiln, iron damper lever, stack of firewood. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: sample glazed vase, vase inside the kiln. No text.
```

## 主題 5　情人節冰淇淋機

![參考圖](../%E5%8F%83%E8%80%83%E5%9C%96/matchcolor/matchcolor_5_%E6%83%85%E4%BA%BA%E7%AF%80%E5%86%B0%E6%B7%87%E6%B7%8B%E6%A9%9F.png)

- **怎麼玩**：兩支甜筒要一模一樣；機器流出的霜淇淋顏色一直換，剛好跟左邊同色時按下把手接住。
- **元件**：樣品霜淇淋（程式上色）、機器流出的霜淇淋（程式上色）、甜筒、霜淇淋機、圓頭把手
- **會用到的技術**：中性圖上色（素材做成白灰色，由程式乘上精準的題目顏色）；軟體變形（彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈）；彈簧回饋（按下、放手、命中時的擠壓與回彈）

### A　完成圖（連同參考圖一起上傳）

```text
以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。
場景：粉嫩冰品店，左邊支架上一支樣品霜淇淋，右邊霜淇淋機的出口正流出一大坨同樣大小、顏色漸變的霜淇淋到甜筒上；機器有一支圓頭把手。
畫風：高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色。
畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。
不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。
```

```text
Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.
Scene: A pastel ice-cream parlour. A sample soft-serve cone stands in a holder at left; at right a soft-serve machine dispenses an equally large swirl, slowly shifting in colour, onto a cone. The machine has one round-knob lever.
Style: premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours.
Format: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.
Avoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.
```

### B　純背景（接在 A 之後，用同一個對話）

```text
沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——樣品霜淇淋、機器流出的霜淇淋、甜筒、霜淇淋機、圓頭把手——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。
```

```text
Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — sample soft-serve swirl, dispensed soft-serve swirl, waffle cones, soft-serve machine, round-knob lever — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.
```

### C　元件分解圖（接在 A 之後，用同一個對話）

```text
沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：樣品霜淇淋、機器流出的霜淇淋、甜筒、霜淇淋機、圓頭把手。其中「樣品霜淇淋、機器流出的霜淇淋」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。不要文字。
```

```text
Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: sample soft-serve swirl, dispensed soft-serve swirl, waffle cones, soft-serve machine, round-knob lever. Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: sample soft-serve swirl, dispensed soft-serve swirl. No text.
```
