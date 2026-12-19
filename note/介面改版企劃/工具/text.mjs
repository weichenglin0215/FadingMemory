// 提示詞與總覽頁的文字：畫風、技術模組、提示詞公版、每款的 md、總覽.html
// 每個主題的資料順序：[0]名稱 [1]玩法 [2]中文場景 [3]英文場景 [4]元件（中|英;…，* 代表要讓程式上色）[5]畫風 [6]技術 [7]畫圖 [8]操作示意

// ── 畫風（中文, 英文）──
export const STYLE = {
  real: ['寫實靜物攝影質感：自然窗光、柔和陰影、真實材質紋理與細小使用痕跡', 'photorealistic still life, soft natural window light, gentle shadows, tactile real-world materials with subtle signs of use'],
  oil: ['厚塗油畫：看得到筆觸與顏料厚度、暖色光', 'thick impasto oil painting, visible brush strokes and paint relief, warm light'],
  water: ['透明水彩：紙紋、暈染邊緣、留白', 'transparent watercolour on cold-press paper, soft bleeding edges, generous white space'],
  ink: ['宣紙水墨淡彩：濃淡墨韻、清雅設色', 'Chinese ink-wash painting with light colour on rice paper, elegant tonal ink gradations'],
  gouache: ['溫暖的不透明水彩繪本插畫：飽滿色塊、手繪質感', 'warm gouache picture-book illustration, rich flat shapes with hand-painted texture'],
  clay: ['黏土定格動畫：圓潤造型、看得到指紋、微縮場景棚燈', 'stop-motion clay animation look, rounded forms with fingerprints, miniature studio lighting'],
  paper: ['層層紙雕：厚紙切邊、層次陰影、淺浮雕', 'layered paper-cut diorama, crisp card edges, stacked depth shadows'],
  felt: ['羊毛氈手作：毛絨纖維、縫線、柔焦', 'needle-felted wool craft, fuzzy fibres, visible stitching, soft focus'],
  wood: ['木製玩具：圓角原木、淡彩漆、木紋', 'handmade wooden toy look, rounded beech wood, pastel paint, visible grain'],
  glass: ['琉璃與玻璃工藝：折射、透光、彩色投影', 'art-glass craftsmanship, refraction, translucency and coloured caustic light'],
  china: ['東方工藝：青花瓷、漆器、描金的精緻質感', 'refined East-Asian craft look, porcelain, lacquer and gilt details'],
  embro: ['刺繡與布藝：絲線光澤、布紋、立體針腳', 'embroidery and textile craft, silk-thread sheen, woven fabric, raised stitches'],
  toy: ['高級玩具 3D 質感：光滑圓潤、明亮柔光、糖果色', 'premium 3D toy render, smooth rounded shapes, bright softbox light, candy colours'],
  tin: ['復古鐵皮玩具：印刷鐵皮、鉚釘、微磨損', 'vintage tin-toy look, lithographed metal, rivets, light wear'],
  print: ['復古版畫海報：少色套印、紙張顆粒', 'retro screen-print poster, limited palette, paper grain, slight misregistration']
};
// ── 技術模組（名稱, 一句說明）；細節寫在 技術研究.md ──
export const FX = {
  paint: ['厚顏料引擎', '高度場＋法線打光＋顏料混色，畫刀會推開、刮薄、留下條紋'],
  fluid: ['流體混色', '低解析度流體模擬，倒入、攪動時拉出煙雲與絲紋再融合'],
  liquid: ['容器液面', '液面彈簧波、傾倒水柱、掛壁與氣泡'],
  ink: ['暈染擴散', '顏色沿紙纖維滲開，邊緣有深色水痕'],
  soft: ['軟體變形', '彈簧質點或 MLS-MPM 粒子，外輪廓會被推擠、拉長、回彈'],
  cloth: ['布與紙模擬', 'Verlet 布料，會垂、會皺、會被扯動'],
  rigid: ['剛體物理', '真的會滾、會撞、會疊（專案已有 planck）'],
  particle: ['粒子', '粉塵、水花、碎屑、羽毛、火星'],
  light: ['即時打光', '法線貼圖＋移動光源，轉動物件時高光會跟著跑'],
  glass: ['玻璃折射', '把背景取樣後偏移，加上菲涅耳邊光'],
  grain: ['材質紋理', '木紋、布紋、紙紋、細粉的程式化疊層'],
  tint: ['中性圖上色', '素材做成白灰色，由程式乘上精準的題目顏色'],
  parallax: ['視差景深', '前中後景分層，跟著手指微微位移'],
  spring: ['彈簧回饋', '按下、放手、命中時的擠壓與回彈'],
  trail: ['筆跡', '依速度變粗細的筆觸、刻痕、光軌'],
  mask: ['遮罩揭露', '擦掉、掀開、照亮才看得到底下']
};
const partsOf = t => t[4].split(';').map(s => { const [z, en] = s.split('|'); return { z: z.replace('*', ''), en: en.replace('*', ''), tint: /\*/.test(s) }; });

// ── 提示詞公版：A＝整張畫面、B＝純背景、C＝元件分解圖 ──
export function prompts(a, t) {
  const P = partsOf(t), [sz, se] = STYLE[t[5]], tz = P.filter(x => x.tint).map(x => x.z).join('、'), te = P.filter(x => x.tint).map(x => x.en).join(', ');
  return {
    Az: `以附上的幾何參考圖為構圖依據：保留每個物件的位置、數量、大小比例與配色，把幾何色塊重畫成完成度很高的手機遊戲畫面。\n場景：${t[2]}\n畫風：${sz}。\n畫面比例：直式 10:17（例如 1000×1700）。最上方約 11% 保持乾淨、低對比，留給遊戲標題列。主體清楚、輪廓好辨認、可操作的物件之間留出手指寬度。\n不要出現：文字、字母、數字、商標、浮水印、按鈕、介面外框、手指或游標。`,
    Ae: `Use the attached flat geometric sketch as the exact layout reference: keep the position, count, relative size and colour of every object, and repaint it as a polished, high-end mobile game scene.\nScene: ${t[3]}\nStyle: ${se}.\nFormat: portrait 10:17 (e.g. 1000x1700). Keep the top 11% calm and low-contrast for a title bar. Clear silhouettes, finger-width spacing between interactive objects.\nAvoid: any text, letters, numbers, logos, watermark, buttons, UI frames, fingers or cursors.`,
    Bz: `沿用上一張完成圖的同一個場景、鏡頭、光線與畫風，只產生「空的背景」：拿掉這些會動或會被操作的物件——${P.map(x => x.z).join('、')}——並把它們原本遮住的地方自然補畫完整。直式 10:17，不要文字、不要人手。`,
    Be: `Same scene, camera, lighting and style as the finished image, but output the empty background plate only: remove these interactive objects — ${P.map(x => x.en).join(', ')} — and naturally paint in whatever they were covering. Portrait 10:17, no text, no hands.`,
    Cz: `沿用同一個畫風與光線，產生「遊戲元件分解圖」：把下列物件各畫一個，完整不裁切、互不重疊、彼此留白，整齊排在純洋紅色（#FF00FF）背景上，不要地面陰影：${P.map(x => x.z).join('、')}。${tz ? `其中「${tz}」請畫成中性的白到淺灰色、保留明暗與材質（程式會再染上題目的顏色）。` : ''}不要文字。`,
    Ce: `Same style and lighting. Produce a game sprite sheet: draw each of the following objects once, complete, uncropped, not overlapping, generously spaced in a tidy grid on a solid pure magenta (#FF00FF) background with no cast ground shadows: ${P.map(x => x.en).join(', ')}.${te ? ` Render these in neutral white-to-light-grey, keeping shading and material detail, because the game tints them in code: ${te}.` : ''} No text.`
  };
}
const fx = t => t[6].split(' ').map(k => `${FX[k][0]}（${FX[k][1]}）`).join('；');

export function gameMd(a) {
  const b = s => '```text\n' + s + '\n```\n';
  return `# ${a.n}（${a.id}）— 五個新主題\n\n分類：${a.c}　·　現況畫面：[${a.id}.png](../現況/${a.id}.png)\n\n| 項目 | 內容 |\n|---|---|\n| 現在的介面元件 | ${a.el} |\n| 為什麼生硬 | ${a.bad} |\n| 真實生活的行為 | ${a.act} |\n| 換皮時不能犧牲 | ${a.keep} |\n\n` + a.t.map((t, i) => `## 主題 ${i + 1}　${t[0]}\n\n![參考圖](../${encodeURI(t.png)})\n\n- **怎麼玩**：${t[1]}\n- **元件**：${partsOf(t).map(x => x.z + (x.tint ? '（程式上色）' : '')).join('、')}\n- **會用到的技術**：${fx(t)}\n\n### A　完成圖（連同參考圖一起上傳）\n\n${b(t.pr.Az)}\n${b(t.pr.Ae)}\n### B　純背景（接在 A 之後，用同一個對話）\n\n${b(t.pr.Bz)}\n${b(t.pr.Be)}\n### C　元件分解圖（接在 A 之後，用同一個對話）\n\n${b(t.pr.Cz)}\n${b(t.pr.Ce)}`).join('\n');
}

// ── 總覽頁 ──
export function html(games, skipped) {
  const data = games.map(a => ({ id: a.id, n: a.n, c: a.c, el: a.el, bad: a.bad, act: a.act, keep: a.keep, t: a.t.map(t => ({ n: t[0], play: t[1], parts: partsOf(t), st: STYLE[t[5]][0], fx: t[6].split(' ').map(k => FX[k]), png: t.png, tip: t.tip, pr: t.pr })) }));
  return `<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>秒反應介面改版：五主題總覽</title>
<style>
/* 想調整外觀改這裡的變數就好 */
:root{--bg:#f4efe4;--card:#fffdf7;--ink:#2e2a24;--sub:#6f665a;--line:#ddd2bd;--blue:#2f6fa8;--green:#3c7d4e;--orange:#c8600c;--w:210px;--font:"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 var(--font)}
header{position:sticky;top:0;z-index:5;background:var(--card);border-bottom:1px solid var(--line);padding:12px 20px}
h1{font-size:22px;margin:0 0 8px}.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
button,select,input[type=search]{font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:5px 12px;cursor:pointer}
button:hover{border-color:var(--blue)}button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid var(--blue);outline-offset:1px}
button[aria-pressed=true]{background:var(--blue);border-color:var(--blue);color:#fff}.count{color:var(--sub);margin-left:auto}
main{max-width:1500px;margin:0 auto;padding:20px}section{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:20px;margin:0 0 24px;scroll-margin-top:120px}
h2{font-size:24px;margin:0 0 12px}h2 small{font-size:15px;color:var(--sub);font-weight:400;margin-left:8px}
.top{display:grid;grid-template-columns:var(--w) 1fr;gap:20px;margin-bottom:20px}.top img{width:100%;border:1px solid var(--line);border-radius:8px}
dl{margin:0;display:grid;grid-template-columns:8.5em 1fr;gap:8px 14px;align-content:start}dt{color:var(--sub)}dd{margin:0;max-width:62em}
.themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--w),1fr));gap:18px}.th{min-width:0;display:flex;flex-direction:column}
.pic{position:relative;border-radius:10px;overflow:hidden;border:3px solid transparent;cursor:zoom-in;padding:0;background:none;display:block;width:100%}.pic img{width:100%;display:block;aspect-ratio:500/850}.pic svg{position:absolute;inset:0;width:100%;height:100%;display:none}
body.tips .pic svg{display:block}.th.on .pic{border-color:var(--green)}.th h3{font-size:18px;margin:8px 0 4px}.th p{margin:0 0 8px;font-size:16px;line-height:1.55}.th .fx{color:var(--sub);font-size:14px}
.act{margin-top:auto;display:flex;flex-wrap:wrap;gap:6px}.act button{font-size:15px;padding:4px 10px}.act .pick[aria-pressed=true]{background:var(--green);border-color:var(--green)}
dialog{border:0;border-radius:12px;padding:0;width:min(1080px,94vw);max-height:92vh;background:var(--card);color:var(--ink)}dialog::backdrop{background:#0009}.dl{display:grid;grid-template-columns:min(380px,38%) 1fr;gap:20px;padding:20px}.dl .pic{cursor:default}
.dl h3{font-size:22px;margin:0 0 8px}.pr{border-top:1px solid var(--line);padding:10px 0}.pr h4{margin:0 0 4px;font-size:16px}.pr pre{white-space:pre-wrap;font:14px/1.55 var(--font);margin:6px 0;max-height:190px;overflow:auto;background:var(--bg);padding:10px;border-radius:8px}
details{margin:8px 0}.skip{color:var(--sub)}@media(max-width:760px){.top,.dl{grid-template-columns:minmax(110px,32%) 1fr;gap:14px}.dl{padding:14px}main{padding:10px}section{padding:14px}h1{font-size:19px}header{padding:8px 12px;position:static}section{scroll-margin-top:8px}dl{grid-template-columns:1fr;gap:2px}dd{margin-bottom:8px}.count{margin-left:0}:root{--w:150px}}
</style></head><body>
<header><h1>秒反應介面改版：${data.length} 款 × 5 個主題</h1><div class="row" id="bar"></div></header>
<main id="m"></main>
<dialog id="d"></dialog>
<script>
const G=${JSON.stringify(data).replace(/</g, '\\u003c')};
const SKIP=${JSON.stringify(skipped)};
const $=(t,a={},...k)=>{const e=document.createElement(t);for(const x in a)x==='html'?e.innerHTML=a[x]:x.startsWith('on')?e[x]=a[x]:e.setAttribute(x,a[x]);e.append(...k);return e};
const KEY='fm.redesign.picks';let picks={};try{picks=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(picks))}catch(e){}count()};
let cat='全部',q='';
async function copy(text,b){const old=b.textContent;try{await navigator.clipboard.writeText(text)}catch(e){const t=$('textarea');t.value=text;(d.open?d:document.body).append(t);t.select();document.execCommand('copy');t.remove()}b.textContent='已複製';setTimeout(()=>b.textContent=old,1200)}
const bar=document.getElementById('bar'),m=document.getElementById('m'),d=document.getElementById('d');
['全部','視覺','手感','目測','記憶','只看圈選'].forEach(c=>bar.append($('button',{'aria-pressed':c===cat,onclick(){cat=c;[...bar.querySelectorAll('[data-c]')].forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));draw()},'data-c':c},c)));
bar.append($('input',{type:'search',placeholder:'找遊戲或主題','aria-label':'找遊戲或主題',oninput(){q=this.value.trim();draw()}}));
const jump=$('select',{'aria-label':'跳到遊戲',onchange(){document.getElementById('g-'+this.value)?.scrollIntoView();this.value=''}},$('option',{value:''},'跳到…'),...G.map(a=>$('option',{value:a.id},a.n)));bar.append(jump);
bar.append($('button',{'aria-pressed':false,onclick(){const v=document.body.classList.toggle('tips');this.setAttribute('aria-pressed',v)}},'顯示操作示意'));
bar.append($('button',{onclick(){const s=G.flatMap(a=>a.t.map((t,i)=>picks[a.id+'-'+i]?'・'+a.n+'（'+a.id+'）主題'+(i+1)+' '+t.n:null)).filter(Boolean);copy('介面改版圈選（'+s.length+' 個）\\n'+s.join('\\n'),this)}},'複製圈選清單'));
const cnt=$('span',{class:'count'});bar.append(cnt);const count=()=>{cnt.textContent='已圈選 '+Object.values(picks).filter(Boolean).length+' 個'};
const pic=t=>$('button',{class:'pic','aria-label':'放大 '+t.n},$('img',{src:encodeURI(t.png),alt:t.n+' 參考圖',loading:'lazy'}),$('span',{html:t.tip}));
function pickBtn(a,i,th){const k=a.id+'-'+i;return $('button',{class:'pick','aria-pressed':!!picks[k],onclick(){picks[k]=!picks[k];if(!picks[k])delete picks[k];this.setAttribute('aria-pressed',!!picks[k]);this.textContent=picks[k]?'已圈選':'圈選';th.classList.toggle('on',!!picks[k]);save()}},picks[k]?'已圈選':'圈選')}
function open(a,t,i){d.replaceChildren($('div',{class:'dl'},pic(t),$('div',{},$('div',{class:'row'},$('h3',{},a.n+' · '+t.n),$('button',{style:'margin-left:auto',onclick(){d.close()}},'關閉')),$('p',{},t.play),$('p',{},'畫風：'+t.st),$('p',{},'技術：'+t.fx.map(f=>f[0]+'（'+f[1]+'）').join('；')),
 ...[['A','A 完成圖：連同左邊的參考圖一起上傳'],['B','B 純背景：接在 A 後面，同一個對話'],['C','C 元件分解圖：接在 A 後面，同一個對話']].map(([k,h])=>$('div',{class:'pr'},$('h4',{},h),$('div',{class:'row'},$('button',{onclick(){copy(t.pr[k+'e'],this)}},'複製英文'),$('button',{onclick(){copy(t.pr[k+'z'],this)}},'複製中文')),$('details',{},$('summary',{},'看內容'),$('pre',{},t.pr[k+'e']),$('pre',{},t.pr[k+'z'])))),
 $('p',{},$('a',{href:encodeURI(t.png),download:''},'下載參考圖')))));d.showModal()}
d.onclick=e=>{if(e.target===d)d.close()};
function draw(){m.replaceChildren(...G.filter(a=>(cat==='全部'||cat===a.c||(cat==='只看圈選'&&a.t.some((t,i)=>picks[a.id+'-'+i])))&&(!q||(a.n+a.id+a.t.map(t=>t.n).join()).includes(q))).map(a=>$('section',{id:'g-'+a.id},$('h2',{},a.n,$('small',{},a.c+' · '+a.id)),$('div',{class:'top'},$('img',{src:encodeURI('現況/'+a.id+'.png'),alt:a.n+' 現況畫面',loading:'lazy'}),$('dl',{},...[['現在的元件',a.el],['為什麼生硬',a.bad],['真實生活的行為',a.act],['不能犧牲的條件',a.keep]].flatMap(x=>[$('dt',{},x[0]),$('dd',{},x[1])]))),
 $('div',{class:'themes'},...a.t.map((t,i)=>{const th=$('div',{class:'th'+(picks[a.id+'-'+i]?' on':'')}),pc=pic(t);pc.onclick=()=>open(a,t,i);th.append(pc,$('h3',{},(i+1)+' '+t.n),$('p',{},t.play),$('p',{class:'fx'},t.fx.map(f=>f[0]).join('、')),$('div',{class:'act'},pickBtn(a,i,th),$('button',{onclick(){open(a,t,i)}},'提示詞')));return th})))));
 if(!m.children.length)m.append($('p',{},'沒有符合的遊戲。'));
 if(cat==='全部'&&!q)m.append($('details',{class:'skip'},$('summary',{},'這次先排除的 '+SKIP.length+' 款（文字、數字類）'),$('p',{},SKIP.map(s=>s.name+'（'+s.why+'）').join('、'))))}
count();draw();
</script></body></html>`;
}
