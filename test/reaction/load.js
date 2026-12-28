// Node 測試用載入器：把遊戲檔案當純 <script> 載入（UI／Sfx／Stage 用假物件頂替），拿到 Reaction.register 登記的遊戲物件，
// 測試只呼叫各遊戲的 G.test（純函式：出題、判定、難度曲線…），不需要瀏覽器。
const path = require('path');
const ROOT = path.resolve(__dirname, '../../') + '/';      // 專案根目錄
global.window = global;
global.UI = { h: () => ({}), store: { get: (k, f) => f, set() { } }, wait: ms => new Promise(r => setTimeout(r, ms)) };
global.Sfx = { play() { }, bgm() { }, stopBgm() { }, unlock() { } };
global.Stage = { toLogical: (x, y) => ({ x, y }) };
global.crypto = require('crypto').webcrypto;
// 彈窗公版（js/dialog.js）要操作真的 DOM，Node 裡用替身：kit.result 只需要「放進容器、回傳一個物件」
global.Dlg = { open: (o) => { if (o && o.host && o.host.appendChild) o.host.appendChild({}); return { el: {}, card: {}, buttons: [], isOpen: () => true, close() { } }; }, ruleOpen: () => false, toast() { }, feedback() { }, rule() { } };
global.UI.icon = () => '';
require(ROOT + 'js/grade.js');             // 「學歷階段」（小學～博士）：把成績換成階段，結算彈窗、選單格子、雷達圖共用（V1.57.4）
require(ROOT + 'js/reaction_core.js');
require(ROOT + 'js/reaction_kit.js');
require(ROOT + 'js/reaction_kit3.js');    // 第三批共用小工具（kit.mod／kit.sample…；V1.22.0）
require(ROOT + 'js/reaction_kit4.js');    // 第四批共用小工具（方格地圖 kit.gridNeighbors／kit.hamPath…；V1.34.0）
require(ROOT + 'js/emoji_png.js');         // 共用的 emoji 圖片庫（V1.47；分類點擊、草叢找動物貼 PNG 用；Node 裡沒有 Image，只能查清單）
require(ROOT + 'js/reaction_bgstripe.js');    // 干擾用的動態條紋背景共用元件（V1.44.0；kit.bgStripe）
require(ROOT + 'js/color_sense.js');      // 「人眼看起來差多少」的共用色差工具（V1.63；大家來找碴、色票排隊、記色調色、色不異空；全域 ColorSense）
require(ROOT + 'js/similar_chars.js');    // 共用資料庫：長得很像的中文字（V1.33.0；對準才看到、手電筒猜圖、鏡中旋轉字…都用它）
require(ROOT + 'js/fillpath_core.js');     // 「填滿」系列（一筆填滿、多色填滿）的共用引擎（V1.57.3.0；Reaction.fillPath）
require(ROOT + 'js/fillpath_bank.js');     // 填滿系列的題庫（window.FM_FILLPATH_BANK）
require(ROOT + 'js/wirelink_bank.js');    // 接電線的題庫（window.FM_WIRELINK_BANK；V1.57.3.2）
require(ROOT + 'js/mergechar_bank.js');   // 左右合字的補充庫（window.FM_MERGECHAR_BANK）
require(ROOT + 'js/numgrid_ui.js');       // 「數字方格」系列（連號長龍、拖曳湊十）的共用引擎與介面（Reaction.numGrid；Node 測試只用裡面的純函式）
require(ROOT + 'js/numgrid_help.js');     // 數字方格系列的「操作說明」彈窗（V1.62；Node 測試只用劇本的純函式 demoPlan／demoState）
global.planck = require(ROOT + 'vendor/planck.min.js');   // 2D 物理引擎 planck.js（重心疊疊樂、浮空疊疊樂用）
require(ROOT + 'js/stack_core.js');        // 「疊方塊」系列的物理模擬（Reaction.stackPhys）
require(ROOT + 'js/stack_ui.js');          // 「疊方塊」系列的畫面（Node 測試只用裡面的純函式）
require(ROOT + 'js/fillpath_ui.js');       // 填滿系列的畫面（Reaction.fillPath.build；Node 測試只載入、不執行畫面）
require(ROOT + 'js/flipsum_core.js');     // 「翻牌湊 100」系列的共用引擎（V1.57；翻牌湊百、翻三湊百共用；Reaction.flipSum）
require(ROOT + 'js/sudoku_engine.js');     // 數獨系列的出題與推理引擎（V1.41；數獨4／6／9、夾心數獨共用）
require(ROOT + 'js/sudoku_lib.js');        // 數獨系列的共用畫面零件（Reaction.sudokuLib）
require(ROOT + 'js/numpad_lib.js');        // 共用數字鍵盤（V1.42；時刻表補字、水果進出貨、抱著量體重）
require(ROOT + 'js/ghostleg_core.js');     // 鬼腳圖的共用出題工具（V1.33.0；鬼腳圖、鬼腳圖減一 都用它）
require(ROOT + 'js/hexcolor_core.js');     // 六角著色的形狀產生器（V1.50；六角著色與參數測試版 hexcolor_test.html 共用）
require(ROOT + 'js/leaderboard.js');       // 遊戲的結算流程會呼叫 Leaderboard.fake4／fmtNum／submit（測試只呼叫純函式，但要找得到它）
exports.game = function (file) {
  const before = Reaction.list().length;
  require(ROOT + 'js/' + file);
  return Reaction.list()[before];
};

// 可重現的亂數產生器（mulberry32）：同一個 seed 永遠產生同一串「看起來隨機」的數字。
//   為什麼需要：出題函式（plan、makeLevel、makeTray、makeQuestion…）預設用 Math.random，
//   測試如果拿隨機出的題目去統計（例如「150 題裡有幾題有陷阱」），門檻再寬鬆，每跑幾十次還是會有一次運氣不好而失敗；
//   這類測試改傳 rng(seed) 當亂數來源，每次跑的題目都一模一樣，結果就固定了——要換一組題目只要換 seed。
//   用法：const { game, rng } = require('./load.js');  const rnd = rng(SEED);  T.plan(level, rnd);
//   出題函式的最後一個參數就是亂數函式（rand），不傳才會用 Math.random（遊戲真正在玩的時候就是這樣）。
//   seed 預設固定，也可以用環境變數換：在 Windows PowerShell 打  $env:SEED = 123; node test/reaction/t_coins.js
//   （想檢查「換任何 seed 都不會失敗」，就用不同的 SEED 連續跑很多次）。
exports.rng = function (seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
// 取得這次測試要用的 seed：環境變數 SEED 有給就用它，否則用 fallback（每支測試自己選一個固定的數字）。
exports.seedOf = function (fallback) {
  const raw = process.env.SEED;
  return raw !== undefined && raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : fallback;
};
