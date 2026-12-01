/* 片頭最上面的「腦部說明」：左邊大字、右邊人的側面與大腦剖面（平塗 2D，全部用向量畫的，放大不會糊）。
   由 compose_page.js 呼叫；劇本裡 title 段落的 "brain" 欄位決定顯示什麼。 */
(function () {
    /* 四個腦葉：中文名稱、點亮時的顏色（劇本的 highlight 用英文代號） */
    var LOBES = {
        frontal: { word: '額葉', color: '#35C3F2', ink: '#18AEE0' },     /* 水藍色 */
        occipital: { word: '枕葉', color: '#86D95C', ink: '#68C23E' },   /* 淺綠色 */
        parietal: { word: '頂葉', color: '#FF8FA3', ink: '#F46C86' },
        temporal: { word: '顳葉', color: '#FFB347', ink: '#F39A22' }
    };
    /* 版面（以 1080×1920 的畫面為準，照使用者的編排參考圖量的） */
    var NAME_SIZE = 125;                                /* 「考驗」「額葉」「枕葉」的字級 */
    var TEXT_LEFT = 88, TEXT_MAX_W = 612;               /* 大字的左緣、一行最寬多少（再寬就縮小，免得撞到右邊的頭） */
    var ROW_Y = [220, 381], ONE_ROW_Y = 300;            /* 兩行（或只有一行）大字的垂直中心 */
    var HEAD_CX = 862, HEAD_TOP = 81.5, HEAD_H = 364.5; /* 右上角的頭：水平中心、上緣、高 */
    var NECK_CUT = 1094;                                /* 脖子底部切平的位置（畫板座標） */
    /* 大字的大小與粗細（以「這一行的基準字級」為 1） */
    var PLAIN_SCALE = 0.6, PLAIN_COLOR = '#545454';     /* 一般的字（考驗、與）：60%、灰色（亮度 33%） */
    var LOBE_SCALE = 0.85;                              /* 腦葉名稱：85% */
    /* 腦葉名稱的筆畫要跟「考驗」一樣粗。字型只有 500／700／900 三種粗細（300px 的直筆寬 30.7／38.9／48.1），
       所以腦葉名稱用 500，再描一圈同色的細邊補到跟「900 × 60%」一樣寬 */
    var STEM_500 = 30.7 / 300, STEM_900 = 48.1 / 300;
    var IDLE = '#DCD6C8';                               /* 沒有點亮的腦葉 */

    /* 以下座標畫在寬 1000、高 1100 的畫板上，臉朝左 */
    var HEAD = new Path2D('M520 20 C800 20 975 200 975 450 C975 600 905 690 835 762 C795 815 795 930 830 1100 L400 1100 ' +
        'C412 1010 405 955 372 932 C318 950 232 948 196 918 C172 898 174 866 188 848 C166 840 160 816 178 800 ' +
        'C159 782 157 750 172 716 C128 718 78 708 86 678 C98 646 150 596 157 535 C161 500 160 475 160 440 C160 205 310 20 520 20 Z');
    var BRAIN = new Path2D('M228 452 C176 262 338 92 545 88 C772 84 922 232 918 408 C916 496 872 548 806 556 ' +
        'C720 570 668 648 512 640 C402 634 338 570 372 500 C312 516 244 502 228 452 Z');
    /* 各腦葉的範圍（會裁在大腦輪廓裡面，所以外側可以畫超出去） */
    var AREA = {
        frontal: new Path2D('M100 0 L585 0 C610 130 505 190 525 285 C535 345 470 380 440 420 C410 458 385 480 366 505 L330 640 L100 640 Z'),
        occipital: new Path2D('M1000 150 L832 168 C810 240 742 275 752 345 C760 400 790 420 782 470 L1000 520 Z'),
        temporal: new Path2D('M366 505 C440 425 520 395 620 398 C690 400 730 440 782 470 L1000 520 L1000 700 L300 700 Z')
    };
    var EDGES = [                                        /* 腦葉之間的白色分隔線 */
        new Path2D('M585 60 C610 130 505 190 525 285 C535 345 470 380 440 420 C410 458 385 480 366 505'),
        new Path2D('M850 130 L832 168 C810 240 742 275 752 345 C760 400 790 420 782 470'),
        new Path2D('M366 505 C440 425 520 395 620 398 C690 400 730 440 782 470 L960 515')
    ];

    /* 大腦擺在頭裡的位置：以大腦中心 (560, 360) 為準，橫向、直向放大 sx、sy 倍，再移動 (dx, dy)。這組數字讓上、前、後的頭殼厚度差不多 */
    var PLACE = { sx: 1.01, sy: 1.045, dx: -5, dy: -4 };

    var clamp = function (x) { return Math.max(0, Math.min(1, x)); };

    /* 畫頭和大腦。(cx, top)＝圖的水平中心和最上緣，height＝圖高；on＝要點亮的腦葉；t＝這一段的第幾秒（讓點亮的部分輕輕發光） */
    function drawHead(g, cx, top, height, on, t) {
        var k = height / 1100, glow = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.4);
        g.save();
        g.translate(cx - 530 * k, top); g.scale(k, k);
        g.beginPath(); g.rect(-200, -200, 1400, NECK_CUT + 200); g.clip();   /* 脖子底部切平：下緣不畫外框線和陰影 */
        g.save();
        g.shadowColor = 'rgba(74,59,30,0.38)'; g.shadowBlur = 36 * k; g.shadowOffsetY = 10 * k;   /* 白色的頭靠陰影跟淺色背景分開 */
        g.fillStyle = '#FFFFFF'; g.fill(HEAD);
        g.restore();
        g.lineWidth = 7; g.strokeStyle = '#C9B98F'; g.stroke(HEAD);
        g.translate(560 + PLACE.dx, 360 + PLACE.dy); g.scale(PLACE.sx, PLACE.sy); g.translate(-560, -360);
        /* 大腦：先整個塗「沒點亮」的顏色，再一葉一葉蓋上去 */
        g.save(); g.clip(BRAIN);
        var paint = function (name) { return on.indexOf(name) >= 0 ? LOBES[name].color : IDLE; };
        g.fillStyle = paint('parietal'); g.fillRect(0, 0, 1000, 1100);
        ['frontal', 'occipital', 'temporal'].forEach(function (name) { g.fillStyle = paint(name); g.fill(AREA[name]); });
        g.lineWidth = 20; g.lineCap = 'round'; g.strokeStyle = '#FFFFFF';
        EDGES.forEach(function (p) { g.stroke(p); });
        g.restore();
        /* 點亮的腦葉外圍發光 */
        on.forEach(function (name) {
            if (!LOBES[name]) return;
            g.save(); g.clip(BRAIN);
            if (AREA[name]) g.clip(AREA[name]);
            else { var rest = new Path2D(); rest.rect(0, 0, 1000, 1100); ['frontal', 'occipital', 'temporal'].forEach(function (n) { rest.addPath(AREA[n]); }); g.clip(rest, 'evenodd'); }
            g.fillStyle = 'rgba(255,255,255,' + (0.24 * glow).toFixed(3) + ')'; g.fillRect(0, 0, 1000, 1100);
            g.restore();
        });
        g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#FFFFFF'; g.stroke(BRAIN);
        g.lineWidth = 4; g.strokeStyle = 'rgba(74,59,30,0.30)'; g.stroke(BRAIN);
        g.restore();
    }

    /* 把一行字切成幾段：點亮的腦葉名稱一段、其他字一段 */
    function splitLine(text, on) {
        var parts = [], i = 0;
        while (i < text.length) {
            var hit = on.filter(function (n) { return LOBES[n] && text.indexOf(LOBES[n].word, i) === i; })[0];
            if (hit) { parts.push({ s: LOBES[hit].word, c: LOBES[hit].ink, lobe: true }); i += LOBES[hit].word.length; }
            else {
                if (!parts.length || parts[parts.length - 1].lobe) parts.push({ s: '', c: PLAIN_COLOR, lobe: false });
                parts[parts.length - 1].s += text[i++];
            }
        }
        return parts;
    }
    /* 用基準字級 base 量每一段的寬度，回傳整行總寬 */
    function measureParts(g, parts, base, font) {
        return parts.reduce(function (sum, p) {
            p.size = base * (p.lobe ? LOBE_SCALE : PLAIN_SCALE);
            p.font = (p.lobe ? 500 : 900) + ' ' + p.size + 'px ' + font;
            g.font = p.font;
            p.w = g.measureText(p.s).width;
            return sum + p.w;
        }, 0);
    }
    /* 一行大字（left＝左緣）：全部白邊＋陰影（淺色字在淺色背景上才看得清楚） */
    function drawLine(g, parts, left, y, base) {
        var x = left, border = base * 0.13;
        var thicken = base * Math.max(0, STEM_900 * PLAIN_SCALE - STEM_500 * LOBE_SCALE);   /* 腦葉名稱要補多粗 */
        g.textAlign = 'left'; g.lineJoin = 'round';
        /* 分兩輪畫：先全部的白邊，再全部的字，後一段的白邊才不會蓋到前一段的字 */
        var at = x;
        parts.forEach(function (p) {
            g.save();
            g.font = p.font;
            g.shadowColor = 'rgba(50,36,10,0.55)'; g.shadowBlur = base * 0.06; g.shadowOffsetY = base * 0.032;
            g.lineWidth = border + (p.lobe ? thicken : 0); g.strokeStyle = '#FFFFFF'; g.strokeText(p.s, at, y);
            g.restore();
            at += p.w;
        });
        at = x;
        parts.forEach(function (p) {
            g.font = p.font;
            if (p.lobe) { g.lineWidth = thicken; g.strokeStyle = p.c; g.strokeText(p.s, at, y); }
            g.fillStyle = p.c; g.fillText(p.s, at, y);
            at += p.w;
        });
        g.textAlign = 'center';
    }

    /* brain：{ lines: ['考驗', '額葉與枕葉'], highlight: ['frontal', 'occipital'] }；t＝這一段的第幾秒 */
    window.drawBrainBlock = function (g, brain, t, W, H, font) {
        var unit = W / 1080, vy = H / 1920, on = brain.highlight || ['frontal', 'occipital'], lines = brain.lines || ['考驗', '額葉與枕葉'];
        var textIn = clamp(t / 0.2), headIn = clamp((t - 0.06) / 0.22);
        g.save();
        g.globalAlpha = textIn;
        lines.forEach(function (text, i) {
            var parts = splitLine(text, on), hasLobe = parts.some(function (p) { return p.lobe; });
            /* 沒有腦葉名稱的行（考驗）整行用 NAME_SIZE；有的行則是腦葉名稱用 NAME_SIZE，其他字（與）比較小 */
            var base = NAME_SIZE * unit / (hasLobe ? LOBE_SCALE : PLAIN_SCALE);
            var w = measureParts(g, parts, base, font);
            if (w > TEXT_MAX_W * unit) { base *= TEXT_MAX_W * unit / w; measureParts(g, parts, base, font); }
            var y = (lines.length > 1 ? ROW_Y[i] : ONE_ROW_Y) * vy;
            drawLine(g, parts, TEXT_LEFT * unit, y + (1 - textIn) * 30 * unit, base);
        });
        g.restore();
        g.save();
        g.globalAlpha = headIn;
        drawHead(g, HEAD_CX * unit, HEAD_TOP * vy + (1 - headIn) * 30 * unit, HEAD_H * unit, on, t);
        g.restore();
    };
    window.BRAIN_LOBES = LOBES;
})();
