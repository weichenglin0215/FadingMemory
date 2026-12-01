# 宣傳影片錄影工具（試錄版）

讓電腦自己玩遊戲、自己錄影，照劇本剪成一支直式影片。遊戲本身的檔案完全沒有改。

## 目前有劇本的遊戲

把下面指令裡的 `sumten` 換成要錄的代號。

| 代號 | 遊戲 | 影片結構（秒數會隨完整表演略有增減） |
|---|---|---|
| `sumten` | 拖曳湊十 | 精彩回顧 → 片頭 → 第 1 關教學 → 連續消除 →「換你試試看」→ 故意拖錯＋字幕（約 23.6 秒） |
| `cups` | 球在哪杯 | 初級示範 → 片頭 → 高級找出答案 →「換你試試看」→ 中級只猶豫不公布（約 21 秒） |
| `chicks` | 找回小雞 | 同上 |
| `schulte` | 數字方陣 | 開頭示範 → 片頭 → 接著點、越來越慢 →「換你試試看」→ 最後 5 秒只徘徊（約 23 秒） |
| `timestable` | 乘法表抓錯 | 同上（依序抓錯） |

**每一款影片都要有這兩個畫面**（缺了工具會提醒）：
1. 有腦部說明的片頭：`title` 段落加 `brain`。
2. 「換你試試看」：id 是 `yourturn` 的 `title` 段落（`pointer: true`），放在最後的挑戰段落前面。

## 段落種類（劇本裡的 `type`）

| type | 做什麼 | 用在 |
|---|---|---|
| `title` | 片頭文字 | 全部 |
| `play`、`wrongDrag` | 連續拖曳消除／故意拖錯 | `sumten` |
| `solve` | 看完（掀杯子、亮星星、移動）→ 猶豫一下 → 找出答案 | `cups`、`chicks` |
| `ponder` | 看完 → 手指在杯子或小雞之間徘徊，**不公布答案** | `cups`、`chicks` |
| `tapOrder` | 依序快點、越來越慢 → 最後只徘徊（整盤一次錄完） | `schulte`、`timestable` |
| `continue` | 接著播 `of` 指定的那段錄影（不用另外錄） | `schulte`、`timestable` |

`solve`、`ponder` 的原始畫面長度由遊戲決定（移動多久就錄多久）。合成時最後的作答或徘徊固定原速，前面「看」的部分用 `watchSpeed`／`introSec` 調：
- `watchSpeed: "fit"`：從頭看起，自動快轉到剛好塞進 `seconds`。加上 `introSec`，開頭亮球或亮星星停久一點，只快轉移動的部分。
- `watchSpeed: 數字`：照那個倍速，只放得下開始作答前的最後一段。
- 快轉超過 3.5 倍時，合成結果會提醒。

## 片頭：腦部說明＋兩行玩法＋遊戲名稱

片頭要讓觀眾**先看懂怎麼玩**，最後的挑戰段才知道要想什麼。`title` 段落加上 `brain` 就是這個版面，由上到下：
1. 腦部說明：左邊大字、右邊側臉大腦剖面圖。
2. 玩法說明（藍色大字）：寫在 `subtitle`，**最多兩行，每行最多 8 個字**（標點和數字都算，空格不算）。超過時工具會停下來指出是哪一行。
3. 遊戲名稱：寫在 `title`。

```json
"title": "找回小雞",
"subtitle": ["記住有星星的小雞", "把牠們找回來！"],
"brain": { "lines": ["考驗", "額葉與枕葉"], "highlight": ["frontal", "occipital"] }
```

新增遊戲時，玩法說明要照遊戲實際規則寫，讓沒玩過的人看得懂。文字大約 0.2 秒內出現，這段建議至少 3 秒。

- `lines`：腦部說明的大字，1～2 行，太寬會自動縮小。
- `highlight`：圖上點亮的腦葉：`frontal` 額葉（水藍）、`occipital` 枕葉（淺綠）、`parietal` 頂葉（粉紅）、`temporal` 顳葉（橘）。大字裡出現點亮腦葉的名稱時，會用同一個顏色。
- 整個 `brain` 欄位拿掉就是只有名稱和說明的簡單版面。改完用 `--compose` 即可，不用重錄。圖的畫法在 `lib/compose_brain.js`。

`title` 段落也能當中間的提示畫面：`"titleY": 0.5` 把文字放在畫面中央，`"pointer": true` 在下方顯示會點擊的手指游標（例如「換你試試看」）。背景用下一段的第一個畫面。

## 段落長度：`seconds` 是目標，完整的表演優先

`play`、`solve` 段落**不會切在操作中間**，實際長度可能比 `seconds` 長或短一點，後面各段自動順延。合成完會列出每段實際幾秒、完整幾串。
- `play`（拖曳湊十）：每一串都從拖曳做到分數飄完、方格落定。自動玩家在最接近 `seconds` 的那一串之後收尾，至少做一串。想多看一串，就把 `seconds` 加大。
- `play` 加 `clipStart: "auto"`（精彩回顧）：先多玩幾串（約 `recordSeconds` 秒），挑得分最高的完整一串；`seconds` 還有空間才往前多放整串。
- `solve`：作答過程一定完整播完，不夠長就讓這一段變長。
- `wrongDrag` 例外：照 `seconds` 結束（停在拖曳中是刻意的懸念）。

## 在同一盤中間插入畫面（`until`、`continue`）

`tapOrder` 是整盤連續錄的。要在中間插片頭或「換你試試看」時，`tapOrder` 段落寫 `until`（先播到原始錄影第幾秒），後面用 `continue` 段落接著播同一盤：`{ "id": "practice", "type": "continue", "of": "main", "until": "think" }`。
`until` 寫數字會挑最接近、兩次點擊之間的空檔；`"think"` 是播到開始徘徊為止；不寫就播到最後。改 `until` 用 `--compose` 即可。`continue` 段落不能用 `--only`。

## 需要的東西

Node 22 以上、Chrome 或 Edge、ffmpeg（含 ffprobe，要加到 PATH）。不用安裝任何 npm 套件，也不用自己開網頁伺服器。

## 怎麼用（在專案根目錄執行）

| 要做什麼 | 指令 |
|---|---|
| 整支重錄＋合成 | `node tools/video/record.mjs sumten` |
| 只重錄某一段（多段用逗號隔開） | `node tools/video/record.mjs sumten --only challenge` |
| 不重錄，只重新合成 | `node tools/video/record.mjs sumten --compose` |

## 兩種模式：先用 `--live` 調內容，最後不加它出成品

上面三種指令**加上 `--live` 就是即時錄影**，不加就是逐格截圖。例如：

```
node tools/video/record.mjs sumten --live
node tools/video/record.mjs sumten --live --only combo
node tools/video/record.mjs sumten --live --compose
```

| | 即時錄影（`--live`） | 逐格截圖（不加） |
|---|---|---|
| 用途 | 快速預覽、調內容 | 正式成品 |
| 成品大小 | 540×960（原始畫面 500×889，較糊） | 1080×1920 |
| 整支花的時間（2026-11-27 實測） | 約 1 分鐘 | 約 3 分鐘 |
| 只重錄一段 | 約 35～40 秒 | — |
| 只重新合成 | 約 20 秒 | 約 40 秒 |
| 順暢度 | 動作很密時偶爾停頓約 0.3 秒，畫面常比聲音慢 1 格 | 每一格都有 |

兩種模式的**題目、每一串怎麼拖、得分和聲音的時間點完全一樣**（實測四段都相同），所以在預覽版調好的秒數、剪接點、字幕時間，成品裡不會跑掉。
預覽滿意後，要**拿掉 `--live` 整支重跑一次**才是成品：兩種的原始畫面分開放，互不通用。

- 成品：`tools/video/out/sumten/sumten_日期-時間.mp4`；預覽版檔名多了 `_live`。舊版不會被蓋掉，不要的自己刪。
- 原始畫面：`out/sumten/raw/`（逐格）、`out/sumten/raw_live/`（即時）。`--only`、`--compose` 要靠它。
- `out/` 不放進 git。

## 改劇本

劇本在 `tools/video/scripts/<遊戲>.json`，每個欄位的意思寫在檔案開頭的 `_欄位說明`。

| 你改了什麼 | 用哪個指令 |
|---|---|
| level、pickCells、dragSecPerCell、pauseSec、pathCells、backCells、releaseAtEnd | `--only` 那一段 |
| `play` 的 seconds、speed、recordSeconds | `--only` 那一段 |
| `solve`／`ponder` 的 thinkBeforeSec、tapGapSec、holdSec、thinkSec | `--only` 那一段 |
| `tapOrder` 的 seconds、thinkSec、tapGapSec、maxTaps | `--only main` |
| 字幕、片頭文字、until、配樂、clipStart、zoom、bigGainText、watchSpeed、introSec、`solve`／`ponder` 的 seconds | `--compose` |
| seed、output、finger、gameOptions，或遊戲改版 | 整支重錄 |

加長 `seconds` 讓原始畫面不夠用，或改了需要重錄的欄位卻只用 `--compose` 時，工具會停下來告訴你該執行哪一行。
遊戲改版工具**不會**自己發現，要自己整支重錄。

## 它怎麼運作

1. 開一個看不見的 Chrome（全新設定檔），只讓它連本機和遊戲字型網站；排行榜換成假的，成績不會送出去。
2. 遊戲看到的時間由工具控制，一次前進 1/30 秒。**逐格截圖**：每前進一格拍一張，電腦快慢不影響順暢度。
   **即時錄影**：照真實時間的速度前進，同時讓瀏覽器把畫面一張張送過來（它只給網頁大小的圖）。
3. 自動玩家看盤面想答案，用虛擬手指送出真的滑鼠操作。
4. **聲音**：錄影時只記「第幾秒播哪個音效」，合成時用遊戲自己的 `js/sfx.js` 重新做出聲音。
5. 合成頁面一格一格加上片頭、字幕、推近、大字分數，再交給 ffmpeg 做成 MP4。

同一份劇本重錄，會出一樣的題目、做一樣的操作。

## 加新遊戲

需要兩個檔案：劇本 `scripts/<遊戲>.json`，和自動玩家 `lib/games/<遊戲>.mjs`。自動玩家要有 `boardRect`、`snapshot`（開局資料）和它支援的段落種類函式（`play`、`solve`、`ponder`、`tapOrder`…）。
闖關遊戲照 `sumten.mjs` 寫；沒有跳關功能的照 `cups.mjs`（`beforeStart` 接管進場、`start` 跳到指定關卡）；一進場就出好題目的照 `schulte.mjs`。共用的小工具在 `lib/games/common.mjs`（記得用 `disableHints` 關掉會洩漏答案的操作提示）。

## 目前的限制

- 只有上表五款有自動玩家。
- 即時錄影偶爾會收到整個瀏覽器視窗大小的畫面（橫的）。工具會檢查尺寸、重新設定；2026-11-27 之前錄的 `raw_live` 可能有壓扁的段落，重錄即可。
- 只支援直式。
- 一串最多 40 格（`pickCells`、`pathCells`）。串越長拖越久：總時間大約是「格數 × `dragSecPerCell`」再加 0.6 秒的掉落動畫，一段裡能消除幾次要照這個算。
- 影片裡的字型是遊戲用的 Noto Sans TC，錄影時需要網路下載字型；沒網路會改用電腦裡的字型。
