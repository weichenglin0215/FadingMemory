// 讀劇本（tools/video/scripts/<遊戲>.json）並檢查有沒有寫錯，錯誤用中文說明哪一段、哪一個欄位。
import fs from 'node:fs';

const TYPES = ['play', 'wrongDrag', 'title', 'solve', 'ponder', 'tapOrder', 'continue'];
// 要錄影的段落（片頭是畫出來的；continue 是接著播另一段的錄影）
export const isRecorded = seg => seg.type !== 'title' && seg.type !== 'continue';
// 「看完才動手」的段落：錄影長度由遊戲決定，合成時前面看的部分可以快轉，最後作答／猶豫維持原速
export const WATCH_TYPES = ['solve', 'ponder'];
const WATCH_CAP_SEC = 90;                        // 這種段落最多錄幾秒
const KNOWN = {
  top: ['game', 'name', 'output', 'seed', 'sound', 'finger', 'gameOptions', 'segments'],
  play: ['id', 'type', 'seconds', 'level', 'pickCells', 'dragSecPerCell', 'pauseSec', 'recordSeconds', 'clipStart', 'speed', 'zoom', 'bigGainText', 'caption'],
  wrongDrag: ['id', 'type', 'seconds', 'level', 'pathCells', 'backCells', 'dragSecPerCell', 'pauseSec', 'releaseAtEnd', 'recordSeconds', 'clipStart', 'speed', 'zoom', 'caption'],
  title: ['id', 'type', 'seconds', 'title', 'subtitle', 'background', 'brain', 'titleY', 'pointer', 'caption'],
  solve: ['id', 'type', 'seconds', 'level', 'watchSpeed', 'introSec', 'thinkBeforeSec', 'tapGapSec', 'holdSec', 'zoom', 'caption'],
  ponder: ['id', 'type', 'seconds', 'level', 'watchSpeed', 'introSec', 'thinkSec', 'zoom', 'caption'],
  tapOrder: ['id', 'type', 'seconds', 'thinkSec', 'tapGapSec', 'maxTaps', 'until', 'zoom', 'caption'],
  continue: ['id', 'type', 'of', 'until', 'zoom', 'caption']
};

const isNum = v => typeof v === 'number' && isFinite(v);
const isRange = (v, lo, hi) => Array.isArray(v) && v.length === 2 && v.every(isNum) && v[0] >= lo && v[1] <= hi && v[0] <= v[1];
const isRamp = v => (isNum(v) && v >= 0) || (Array.isArray(v) && v.length === 2 && v.every(x => isNum(x) && x >= 0));

export function loadScript(file) {
  if (!fs.existsSync(file)) throw new Error('找不到劇本：' + file);
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  let s;
  try { s = JSON.parse(text); }
  catch (e) {
    const m = /position (\d+)/.exec(e.message);
    const line = m ? text.slice(0, Number(m[1])).split('\n').length : null;
    throw new Error('劇本的 JSON 格式寫錯了' + (line ? '（大約在第 ' + line + ' 行；常見原因：少了逗號、多了逗號、引號沒有成對）' : '') + '\n  ' + e.message);
  }
  return s;
}

export function checkScript(s, gameId) {
  const bad = [], warn = [];
  const need = (ok, msg) => { if (!ok) bad.push(msg); };
  const extra = (obj, known, where) => Object.keys(obj).filter(k => !k.startsWith('_') && !known.includes(k)).forEach(k => warn.push(where + '有不認得的欄位「' + k + '」（打錯字了嗎？工具不會理它）'));
  extra(s, KNOWN.top, '劇本最外層');
  need(s.game === gameId, '「game」要寫 "' + gameId + '"（跟檔名一樣）');
  need(s.output && isNum(s.output.width) && isNum(s.output.height) && isNum(s.output.fps), '「output」要有 width、height、fps 三個數字');
  if (s.output) {
    need(s.output.height > s.output.width, '這個試錄版只支援直式（height 要比 width 大）');
    need(s.output.height / s.output.width >= 1.7, '直式的高度至少要是寬度的 1.7 倍，不然遊戲畫面放不下');
    need(s.output.fps >= 10 && s.output.fps <= 60, '「fps」要在 10～60 之間');
    need(s.output.width % 2 === 0 && s.output.height % 2 === 0, '寬、高要是偶數');
  }
  need(isNum(s.seed), '「seed」要是數字');
  need(Array.isArray(s.segments) && s.segments.length > 0, '「segments」至少要有一段');
  const ids = new Set();
  (s.segments || []).forEach((g, i) => {
    const w = '第 ' + (i + 1) + ' 段（' + (g.id || '沒有 id') + '）';
    need(typeof g.id === 'string' && /^[A-Za-z0-9_-]+$/.test(g.id), w + '「id」只能用英文、數字、底線');
    need(!ids.has(g.id), w + '「id」跟別段重複');
    ids.add(g.id);
    if (!TYPES.includes(g.type)) { bad.push(w + '「type」要是 ' + TYPES.join('、') + ' 其中一個'); return; }
    extra(g, KNOWN[g.type], w);
    if (g.type !== 'continue') need(isNum(g.seconds) && g.seconds > 0, w + '「seconds」要是大於 0 的數字');
    if (g.until !== undefined) need(g.until === 'think' || (isNum(g.until) && g.until > 0), w + '「until」要是大於 0 的秒數，或 "think"（播到開始徘徊為止）');
    if (g.type === 'continue') need((s.segments || []).slice(0, i).some(x => x.id === g.of && x.type === 'tapOrder'), w + '「of」要寫前面某一個 tapOrder 段落的 id');
    if (g.caption) {
      need(typeof g.caption.text === 'string' && (g.caption.positionY === undefined || (isNum(g.caption.positionY) && g.caption.positionY >= 0 && g.caption.positionY <= 1)), w + '「caption」要有 text；positionY 要在 0～1');
      need(g.caption.startSec === undefined || g.caption.startSec === 'think' || (isNum(g.caption.startSec) && g.caption.startSec >= 0), w + '字幕的「startSec」要是 0 以上的數字，或 "think"（開始猶豫時才出現）');
    }
    if (g.type === 'title') {
      need(typeof g.title === 'string', w + '要有「title」文字');
      if (g.titleY !== undefined) need(isNum(g.titleY) && g.titleY >= 0 && g.titleY <= 1, w + '「titleY」要在 0～1（0.5＝畫面中央）');
      const subs = g.subtitle === undefined ? [] : [].concat(g.subtitle);
      need(subs.every(t => typeof t === 'string' && t), w + '「subtitle」要是一行文字，或 ["第一行", "第二行"]');
      if (g.brain) {
        // 片頭的玩法說明要讓觀眾一眼看懂：最多兩行、每行最多八個字（標點和數字都算，空格不算）
        need(subs.length <= 2, w + '「subtitle」（玩法說明）最多只能寫兩行');
        subs.filter(t => typeof t === 'string').forEach(t => {
          const n = [...t.replace(/\s/g, '')].length;
          need(n <= 8, w + '玩法說明「' + t + '」有 ' + n + ' 個字，每行最多 8 個字（要分兩行就寫成 ["第一行", "第二行"]）');
        });
        if (!subs.length) warn.push(w + '片頭沒有玩法說明（subtitle），觀眾會看不懂怎麼玩');
        need(g.brain.lines === undefined || (Array.isArray(g.brain.lines) && g.brain.lines.length >= 1 && g.brain.lines.length <= 2 && g.brain.lines.every(t => typeof t === 'string' && t)), w + '「brain」的 lines 要是 1～2 行文字');
        need(g.brain.highlight === undefined || (Array.isArray(g.brain.highlight) && g.brain.highlight.every(n => ['frontal', 'occipital', 'parietal', 'temporal'].includes(n))), w + '「brain」的 highlight 只能填 frontal（額葉）、occipital（枕葉）、parietal（頂葉）、temporal（顳葉）');
      }
      return;
    }
    if (g.zoom !== undefined) need(Array.isArray(g.zoom) && g.zoom.length === 2 && g.zoom.every(z => isNum(z) && z >= 1 && z <= 3), w + '「zoom」要是 [開頭, 結尾]，每個在 1～3');
    if (g.type === 'continue') return;
    if (g.type !== 'tapOrder') need(Number.isInteger(g.level) && g.level >= 1 && g.level <= 90, w + '「level」要是 1～90 的整數');
    if (g.type === 'ponder' || g.type === 'tapOrder') need(isNum(g.thinkSec) && g.thinkSec >= 0.5 && g.thinkSec <= g.seconds - 1, w + '「thinkSec」（最後徘徊幾秒）要在 0.5 到 seconds − 1 之間');
    if (WATCH_TYPES.includes(g.type)) {
      need(g.watchSpeed === undefined || g.watchSpeed === 'fit' || (isNum(g.watchSpeed) && g.watchSpeed >= 0.5 && g.watchSpeed <= 8), w + '「watchSpeed」要是 "fit" 或 0.5～8');
      if (g.introSec !== undefined) need(isNum(g.introSec) && g.introSec > 0 && g.introSec < g.seconds, w + '「introSec」要大於 0、小於 seconds');
      if (g.thinkBeforeSec !== undefined) need(isNum(g.thinkBeforeSec) && g.thinkBeforeSec >= 0, w + '「thinkBeforeSec」要是 0 以上的數字');
      if (g.tapGapSec !== undefined) need(isNum(g.tapGapSec) && g.tapGapSec >= 0, w + '「tapGapSec」要是 0 以上的數字');
      if (g.holdSec !== undefined) need(isNum(g.holdSec) && g.holdSec >= 0 && g.holdSec <= 1.2, w + '「holdSec」要在 0～1.2（再久遊戲就跳到下一關了）');
      return;
    }
    if (g.type === 'tapOrder') {
      need(isRamp(g.tapGapSec), w + '「tapGapSec」要是數字或 [開頭, 結尾]');
      if (g.maxTaps !== undefined) need(Number.isInteger(g.maxTaps) && g.maxTaps >= 1, w + '「maxTaps」要是 1 以上的整數');
      return;
    }
    need(isRamp(g.dragSecPerCell), w + '「dragSecPerCell」要是數字或 [開頭, 結尾]');
    if (g.pauseSec !== undefined) need(isRamp(g.pauseSec), w + '「pauseSec」要是數字或 [開頭, 結尾]');
    if (g.speed !== undefined) need(isNum(g.speed) && g.speed >= 0.25 && g.speed <= 4, w + '「speed」要在 0.25～4');
    if (g.clipStart !== undefined) need(g.clipStart === 'auto' || (isNum(g.clipStart) && g.clipStart >= 0), w + '「clipStart」要是 "auto" 或 0 以上的數字');
    if (g.recordSeconds !== undefined) need(isNum(g.recordSeconds) && g.recordSeconds >= g.seconds * (g.speed || 1) + (isNum(g.clipStart) ? g.clipStart : 0), w + '「recordSeconds」不能比 seconds × speed 短（clipStart 填數字的話還要加上它）');
    if (g.type === 'play') need(isRange(g.pickCells, 2, 40), w + '「pickCells」要是 [最少, 最多]，在 2～40 之間');
    if (g.type === 'wrongDrag') {
      need(isRange(g.pathCells, 2, 40), w + '「pathCells」要是 [最少, 最多]，在 2～40 之間');
      need(isRange(g.backCells, 1, 39), w + '「backCells」要是 [最少, 最多]，在 1～39 之間');
    }
  });
  // 每一款影片都要有的兩個畫面
  const segs = Array.isArray(s.segments) ? s.segments : [];
  if (!segs.some(x => x.type === 'title' && x.brain)) warn.push('這份劇本沒有「腦部說明」的片頭（title 段落加 "brain"）');
  if (!segs.some(x => x.id === 'yourturn' && x.type === 'title')) warn.push('這份劇本沒有「換你試試看」畫面（id 是 "yourturn" 的 title 段落）');
  if (bad.length) throw new Error('劇本有 ' + bad.length + ' 個地方要改：\n  ・' + bad.join('\n  ・') + warn.map(x => '\n  （提醒）' + x).join(''));
  return warn;
}

// 這一段要錄幾張原始畫面（沒有寫 recordSeconds 就多錄半秒，讓之後微調 seconds 還夠用）
export function framesNeeded(script, seg) {
  if (WATCH_TYPES.includes(seg.type) || seg.type === 'play') return WATCH_CAP_SEC * script.output.fps;   // 這是上限，做完就停
  const sec = seg.recordSeconds !== undefined ? seg.recordSeconds : seg.seconds * (seg.speed || 1) + (isNum(seg.clipStart) ? seg.clipStart : 0) + 0.5;
  return Math.ceil(sec * script.output.fps);
}

// 「改了就必須重錄」的欄位。合成時拿它跟錄影當時比對
export function recordKey(script, seg) {
  const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k] === undefined ? null : o[k]]));
  // 新段落種類才加這些欄位（舊劇本的比對字串不變，不用為此重錄）
  const more = WATCH_TYPES.includes(seg.type) || seg.type === 'tapOrder'
    ? { ...pick(seg, ['thinkBeforeSec', 'tapGapSec', 'holdSec', 'thinkSec', 'maxTaps']), length: seg.type === 'tapOrder' ? seg.seconds : null }
    // 正常玩：自動玩家依目標長度決定在哪一串之後收尾，所以長度改了要重錄（playCut 是收尾方式的版本號）
    : seg.type === 'play' ? { playCut: 2, length: seg.clipStart === 'auto' ? ['auto', seg.recordSeconds ?? null, seg.speed || 1, seg.recordSeconds === undefined ? seg.seconds : null] : ['seq', seg.seconds * (seg.speed || 1)] } : {};
  return JSON.stringify({
    ...more,
    ...pick(script, ['game', 'seed', 'output', 'finger', 'gameOptions']),
    ...pick(seg, ['type', 'level', 'pickCells', 'dragSecPerCell', 'pauseSec', 'pathCells', 'backCells', 'releaseAtEnd']),
    releaseTime: seg.releaseAtEnd ? seg.seconds * (seg.speed || 1) : null
  }, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([n]) => !n.startsWith('_'))) : v);
}
