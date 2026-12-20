/* panel.js — 左上角「漢堡選單」＋橫向滑桿（調色盤、流體、擀水餃皮共用）
   用法：var P = PANEL(舞台元素);  P.show('存檔名稱', 項目清單, 改變時呼叫的函式);  讀值用 P.v.代號
   項目有三種：{ g: '群組標題' }
               { k: '代號', n: '名稱', min, max, step, v: 預設值 }      → 橫向滑桿
               { k: '代號', n: '名稱', check: true, v: true/false }     → 勾選框
   調過的值會記在這台電腦（localStorage），下次打開還在；按「恢復預設」就清掉。網址有 ?rec（錄影）時不讀存檔。 */
(function (g) {
  'use strict';
  var CSS = '.pn-b{position:absolute;left:10px;top:10px;width:50px;height:50px;border:1px solid #cdbb9a;border-radius:13px;background:#fbf6ea;box-shadow:0 3px 9px #0006;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:0;cursor:pointer;flex:none}' +
    '.pn-b i{display:block;width:26px;height:3.5px;border-radius:2px;background:#3a2f24;transition:.2s}.pn-b.on i:nth-child(1){transform:translateY(9.5px) rotate(45deg)}.pn-b.on i:nth-child(2){opacity:0}.pn-b.on i:nth-child(3){transform:translateY(-9.5px) rotate(-45deg)}' +
    '.pn{position:fixed;z-index:30;display:none;overflow:auto;overscroll-behavior:contain;padding:10px 14px 12px;border-radius:14px;background:#fbf6eaf2;color:#3a2f24;box-shadow:0 8px 28px #0008;font:16px/1.3 "Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;touch-action:pan-y}.pn.on{display:block}' +
    '.pn h3{margin:12px 0 4px;font-size:16px;color:#b8571c;border-bottom:1px solid #ddd0b6;padding-bottom:3px}.pn h3:first-child{margin-top:0}' +
    '.pn label{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:8px;padding:3px 0}.pn label b{font-weight:600}.pn output{font-variant-numeric:tabular-nums;color:#6d5f4d}' +
    '.pn input[type=range]{grid-column:1/3;width:100%;height:26px;margin:0;accent-color:#2f7a5a;cursor:pointer;touch-action:none}.pn label.ck{grid-template-columns:auto minmax(0,1fr);padding:6px 0;cursor:pointer}.pn input[type=checkbox]{width:24px;height:24px;margin:0;accent-color:#2f7a5a}' +
    '.pn .ft{display:flex;gap:8px;margin-top:10px}.pn .ft button{flex:1;height:40px;border:1px solid #cdbb9a;border-radius:10px;background:#fff;font-family:inherit;font-weight:600;font-size:16px;color:#3a2f24;cursor:pointer;box-shadow:none}.pn small{display:block;color:#6d5f4d;font-size:14px}';
  g.PANEL = function (st) {
    var P = { v: {}, open: false }, REC = /[?&]rec\b/.test(location.search), key = '', items = [], cb = null;
    var s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    var b = document.createElement('button'); b.className = 'pn-b'; b.setAttribute('aria-label', '調整參數'); b.setAttribute('aria-expanded', 'false'); b.innerHTML = '<i></i><i></i><i></i>'; st.append(b);
    var box = document.createElement('div'); box.className = 'pn'; document.body.append(box);
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    b.onclick = function () { P.toggle(); };
    P.toggle = function (on) { P.open = on == null ? !P.open : on; b.classList.toggle('on', P.open); box.classList.toggle('on', P.open); b.setAttribute('aria-expanded', String(P.open)); place(); };
    function place() { // 電腦：放在舞台左邊的空位，不擋畫面；手機：蓋在舞台上半部
      var r = st.getBoundingClientRect(), s = box.style;
      if (r.left >= 300) { var w = Math.min(380, r.left - 20); s.width = w + 'px'; s.left = (r.left - w - 10) + 'px'; s.top = '10px'; s.maxHeight = (innerHeight - 20) + 'px'; }
      else { var k = r.width / 500; s.width = Math.min(r.width - 16, 430) + 'px'; s.left = (r.left + 8) + 'px'; s.top = (r.top + 68 * k) + 'px'; s.maxHeight = r.height * .42 + 'px'; }
    }
    addEventListener('resize', place);
    function load() { if (REC) return {}; try { return JSON.parse(localStorage.getItem('proto_' + key)) || {}; } catch (e) { return {}; } }
    function save() { if (REC) return; var o = {}; items.forEach(function (i) { if (i.k && P.v[i.k] !== i.v) o[i.k] = P.v[i.k]; }); try { localStorage.setItem('proto_' + key, JSON.stringify(o)); } catch (e) { } }
    var dec = function (i) { return (String(i.step || 1).split('.')[1] || '').length; };
    P.show = function (k, list, fn) {
      key = k; items = list; cb = fn; var old = load(); P.v = {};
      items.forEach(function (i) { if (i.k) P.v[i.k] = typeof old[i.k] === typeof i.v ? (i.check ? old[i.k] : Math.max(i.min, Math.min(i.max, old[i.k]))) : i.v; }); draw();
    };
    P.set = function (k, v) { P.v[k] = v; draw(); save(); if (cb) cb(k, v); };   // 程式或測試改值用
    function draw() {
      var top = box.scrollTop; box.innerHTML = '';
      items.forEach(function (i) {
        if (i.g) { var h = document.createElement('h3'); h.textContent = i.g; box.append(h); return; }
        var l = document.createElement('label'), n = document.createElement('b'), e = document.createElement('input'); n.textContent = i.n; e.dataset.k = i.k;
        if (i.check) { l.className = 'ck'; e.type = 'checkbox'; e.checked = P.v[i.k]; e.onchange = function () { P.v[i.k] = e.checked; save(); if (cb) cb(i.k, e.checked); }; l.append(e, n); }
        else {
          var o = document.createElement('output'), d = dec(i); e.type = 'range'; e.min = i.min; e.max = i.max; e.step = i.step || 1; e.value = P.v[i.k]; o.textContent = P.v[i.k].toFixed(d);
          e.oninput = function () { P.v[i.k] = +e.value; o.textContent = P.v[i.k].toFixed(d); if (!i.late && cb) cb(i.k, P.v[i.k]); };
          e.onchange = function () { save(); if (i.late && cb) cb(i.k, P.v[i.k]); };                                  // late：放開滑桿才生效（要重來的參數）
          l.append(n, o, e);
        }
        box.append(l);
      });
      var f = document.createElement('div'); f.className = 'ft'; f.innerHTML = '<button>恢復預設</button><button>複製參數</button>'; box.append(f);
      f.children[0].onclick = function () { items.forEach(function (i) { if (i.k) P.v[i.k] = i.v; }); save(); draw(); if (cb) cb('*'); };
      f.children[1].onclick = function () { // 把目前的數字變成一段文字，可以直接貼給 Claude
        var t = key + '：' + items.filter(function (i) { return i.k; }).map(function (i) { return i.n + '=' + (i.check ? (P.v[i.k] ? '開' : '關') : P.v[i.k].toFixed(dec(i))); }).join('、'), B = this;
        var ok = function () { B.textContent = '已複製'; setTimeout(function () { B.textContent = '複製參數'; }, 1400); }, alt = function () { var a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); try { if (document.execCommand('copy')) ok(); } catch (e) { } a.remove(); };
        if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, alt); else alt();
      };
      box.scrollTop = top;
    }
    place(); return P;
  };
})(window);
