/* ═══════════════════════════════════════════════════════════════════
   reaction_mergechar.js — 秒反應・左右合字（企劃 201）
   規格：note/左右合字_新規則規格.md
   樣式：css/games/reaction_mergechar.css（這款專屬的 class 一律以「mergechar-」開頭；共用元件在 css/reaction_common.css）
   左邊一欄、右邊一欄，各有一些「偏旁」。先點左邊的一塊、再點右邊的一塊，把它們連成一條線：
   能拼成一個字（例如 氵＋工＝江）就連出一條「綠線」並顯示那個字；拼不成就閃一條「紅線」（扣 3 秒）。
   左右兩欄全部連完就過關，進下一關。關卡制，沒有「命」：時間到才結束，成績＝通過幾關。
   ───────────────────────────────────────────────────────────────────
   · 題庫分兩組（每組三個字：左、右、拼出的字）：
       COMBO_TEXT（出題庫，本檔）：大家認得的字，出題只從這裡挑。
       補充庫（js/mergechar_bank.js）：只用來判定玩家自己想到的接法；常用字（common）與次常用／異體字（rare）分開放。
   · 判定：兩個題庫裡查得到就算對，不管是不是出題用的那個字；不追求唯一解，任何一種能全部連完的接法都過關。
   · 拆線：點已經連好的偏旁，或點線上的字，就拆掉重連，不扣時間。剩下的拼不起來不判輸，讓玩家自己回頭想。
   · 岔路：「拼得成常用字（出題庫或 common）、但接了之後就沒辦法全部連完」的接法。第 1～9 關沒有，第 10 關起 1 處，第 20 關起 2 處。
     例：出「伴、肥」，左邊是亻、月，右邊是半、巴；月＋半＝胖 是真的字，接了之後 亻＋巴 拼不成字。
   · 難度：要連 5 → 8 組（第 10／15／20 關各加一組）；限時 60 秒 → 50 秒（RAMP_LEVELS 關走到頂）。
   ═══════════════════════════════════════════════════════════════════ */
(function () {
    /* 新手導讀：整個檔案包在 (function () { ... })(); 裡（叫「立即執行函式」），裡面的變數都是這個檔案私有的，不會跟別的遊戲檔案的同名變數打架。
       檔案由上往下大致分成：① 參數區（標題寫著可以自己調整的參數：難度、秒數、文字大多在這）；② 純函式（只做計算、不碰畫面：出題、判斷對錯，單元測試直接測它們）；③ 畫面（mount 是進場、setup 是每一關開始時呼叫，負責把畫面建出來並處理點擊）。
       最後的 Reaction.register(G) 把這款遊戲「登記」給選單（沒有這行，選單就看不到它）。'use strict' 是嚴格模式：打錯變數名稱會直接報錯，而不是默默建立新變數。
       這款遊戲的代號是 'mergechar'：選單、成績、存檔都靠它；樣式在 css/games/reaction_mergechar.css，裡面的 class 名稱一律以 mergechar- 開頭。 */
    'use strict';

    var ID = 'mergechar';                               /* 這款遊戲的代號：選單、成績、存檔、CSS class 前綴都用它 */
    var SCORE = { better: 'max', decimals: 0, format: '{v} 關', label: '關卡', min: 1, max: 90 };  /* 成績規格：better（max＝越大越好、min＝越小越好）、decimals 小數位數、format 顯示格式、label 名稱、min／max 合理範圍（超出範圍的成績不會送排行榜） */
    var h = UI.h, kit = Reaction.kit;                   /* h：建立網頁元素的小工具；kit：闖關遊戲共用的工具箱 */

    /* ═══ 可以自己調的參數 ═══ */
    var RAMP_LEVELS = 30;                       /* 幾關之後難度到頂 */
    var PAIR_STEPS = [[1, 5], [10, 6], [15, 7], [20, 8]];   /* [從第幾關起, 要連幾組]（左右各這麼多塊，沒有用不到的偏旁） */
    var FORK_STEPS = [[1, 0], [10, 1], [20, 2]];            /* [從第幾關起, 幾處岔路] */
    var PENALTY_MS = 3000;                      /* 連錯一次（閃紅線）扣幾毫秒的剩餘時間 */
    var TIME_S = [60, 50];                      /* 每關限時（秒）：第 1 關 → 到頂 */
    var MAX_LEVEL = 90;                             /* 最後一關：過了第 90 關就算全破（也是成績的上限） */
    var TRIES = 300;                            /* 出一關最多試幾次；湊不出指定的岔路數就少一處再試（組數不變） */
    var BADGE = 56;                             /* 線上那個字的圓牌直徑（邏輯 px），要跟 css 的 .mergechar-badge 一致 */
    var BADGE_SPOTS = [0.2, 0.8, 0.5, 0.35, 0.65, 0.15, 0.85, 0.27, 0.73, 0.42, 0.58];  /* 圓牌可以放在線的哪些位置（0＝左端、1＝右端），由前往後找第一個不壓到別人的（先放兩側，中間最容易交叉） */
    var BADGE_SHIFT = [0, -14, 14, -28, 28];    /* 線上每個位置都會壓到別人時，再上下挪這麼多 px（最多挪半個圓牌，還是碰著自己的線） */

    /* 出題庫：每組三個字「左偏旁、右偏旁、拼出的字」，用空白隔開；一行一種左偏旁 */
    var COMBO_TEXT = [
        '氵工江 氵可河 氵每海 氵羊洋 氵青清 氵胡湖 氵皮波 氵永泳 氵同洞 氵包泡 氵主注 氵由油 氵舌活 氵良浪 氵先洗 氵昆混 氵合洽 氵曷渴 氵木沐 氵立泣 氵少沙 氵也池 氵十汁 氵白泊 氵中沖 氵各洛 氵气汽 氵去法 氵肖消 氵京涼 氵炎淡 氵爭淨 氵戔淺 氵忝添 氵奏湊 氵袞滾 氵斬漸 氵張漲 氵堯澆 氵齊濟 氵暴瀑 氵難灘 氵聿津 氵共洪 氵原源 氵度渡 氵咸減 氵則測 氵昜湯 氵巷港 氵骨滑 氵魚漁 氵干汗 氵于汙 氵寅演 氵朝潮 氵敫激 氵農濃 氵睪澤 氵喿澡 氵彎灣 氵冘沈 氵孚浮 氵戾淚 氵票漂 氵兄況 氵占沾 氵尼泥 氵及汲 氵台治 氵曼漫 氵夬決 氵末沫 氵且沮 氵責漬 氵匈洶 氵勇湧 氵甫浦 氵番潘 氵莫漠 氵彭澎 氵拜湃 氵覃潭 氵弟涕 氵函涵 氵夜液 氵罙深 氵連漣 氵猗漪 氵留溜 氵步涉 氵心沁 氵奚溪 氵壽濤 氵甚湛 氵軍渾 氵蜀濁 氵林淋 氵冓溝 氵王汪 氵召沼 氵弗沸 氵乏泛 氵州洲',
        '亻木休 亻言信 亻也他 亻門們 亻可何 亻主住 亻乍作 亻十什 亻中仲 亻古估 亻固個 亻象像 亻呆保 亻立位 亻半伴 亻火伙 亻方仿 亻白伯 亻青倩 亻子仔 亻每侮 亻尔你 亻弗佛 亻吏使 亻更便 亻直值 亻亭停 亻建健 亻禺偶 亻堇僅 亻意億 亻義儀 亻憂優 亻諸儲 亻二仁 亻九仇 亻弋代 亻寸付 亻山仙 亻犬伏 亻戈伐 亻申伸 亻司伺 亻以似 亻旦但 亻氐低 亻右佑 亻占佔 亻衣依 亻共供 亻寺侍 亻列例 亻足促 亻夋俊 亻谷俗 亻具俱 亻兩倆 亻咅倍 亻到倒 亻昔借 亻奇倚 亻侖倫 亻叚假 亻韋偉 亻扁偏 亻貞偵 亻則側 亻俞偷 亻旁傍 亻喬僑 亻尞僚 亻曾僧 亻需儒 亻家傢 亻責債 亻田佃 亻昌倡 亻專傳 亻支伎 亻系係 亻我俄 亻分份 亻多侈 亻鬼傀 亻呂侶 亻故做 亻五伍 亻百佰 亻千仟 亻朱侏 亻奄俺 亻卷倦 亻夾俠 亻肖俏 亻孚俘',
        '扌丁打 扌巴把 扌包抱 扌由抽 扌非排 扌合拾 扌是提 扌白拍 扌安按 扌隹推 扌空控 扌爰援 扌舌括 扌立拉 扌采採 扌巨拒 扌辰振 扌旨指 扌斤折 扌爪抓 扌末抹 扌皮披 扌主拄 扌工扛 扌口扣 扌夫扶 扌戈找 扌支技 扌少抄 扌殳投 扌亢抗 扌台抬 扌犮拔 扌召招 扌兆挑 扌穵挖 扌廷挺 扌免挽 扌足捉 扌甫捕 扌奉捧 扌舍捨 扌帚掃 扌受授 扌卓掉 扌卦掛 扌罙探 扌妾接 扌昔措 扌苗描 扌昜揚 扌奐換 扌屋握 扌軍揮 扌員損 扌般搬 扌荅搭 扌啇摘 扌莫摸 扌斯撕 扌童撞 扌番播 扌雍擁 扌睪擇 扌齊擠 扌察擦 扌罷擺 扌難攤 扌覺攪 扌寺持 扌半拌 扌考拷 扌共拱 扌斗抖 扌垂捶 扌句拘 扌分扮 扌斥拆 扌石拓 扌弗拂 扌出拙 扌甲押 扌比批 扌丑扭 扌感撼 扌尃搏 扌蚤搔 扌曷揭 扌夾挾 扌柬揀 扌虜擄 扌廣擴 扌雷擂 扌聶攝 扌卷捲 扌僉撿 扌乇托 扌反扳 扌止扯 扌民抿 扌平抨 扌并拼 扌式拭',
        '口巴吧 口馬嗎 口乞吃 口昌唱 口未味 口及吸 口加咖 口非啡 口牙呀 口合哈 口尼呢 口包咆 口可呵 口各咯 口古咕 口少吵 口丩叫 口丁叮 口八叭 口土吐 口欠吹 口勿吻 口孔吼 口共哄 口艾哎 口那哪 口隹唯 口念唸 口阿啊 口拉啦 口畏喂 口咸喊 口屋喔 口耑喘 口奐喚 口曷喝 口侯喉 口臭嗅 口烏嗚 口觜嘴 口喜嘻 口賁噴 口赫嚇 口襄嚷 口犬吠 口乎呼 口交咬 口亥咳 口卑啤 口羊咩 口自咱 口麻嘛 口剌喇 口俞喻 口里哩 口我哦 口支吱 口更哽 口苗喵 口分吩 口垂唾 口申呻 口多哆 口虎唬 口羅囉 口瓜呱 口肖哨 口夋唆 口寧嚀 口屬囑 口區嘔 口鳥鳴 口矣唉 口嘗嚐 口黑嘿 口斯嘶 口欶嗽 口亞啞 口華嘩 口翁嗡 口南喃 口帝啼 口宣喧 口圭哇 口因咽 口米咪 口列咧 口言唁 口甫哺 口倉嗆 口朝嘲 口喿噪 口奧噢',
        '日月明 日青晴 日寺時 日央映 日乍昨 日免晚 日堯曉 日音暗 日爰暖 日西晒 日麗曬 日王旺 日召昭 日析晰 日叚暇 日每晦 日翟曜 日軍暉 日匿暱 日京晾 日未昧 日吾晤 日宣暄 日廣曠 日暴曝 日羲曦',
        '女子好 女馬媽 女也她 女未妹 女台始 女某媒 女良娘 女且姐 女家嫁 女昏婚 女少妙 女古姑 女方妨 女口如 女又奴 女生姓 女己妃 女戶妒 女至姪 女夷姨 女因姻 女圭娃 女宛婉 女叟嫂 女兼嫌 女肙娟 女喬嬌 女無嫵 女亭婷 女尼妮 女我娥 女支妓 女爰媛 女卑婢 女兆姚 女丑妞 女啇嫡 女胥婿 女疾嫉 女阿婀 女那娜 女吳娛 女免娩 女帚婦 女息媳 女喜嬉',
        '火考烤 火共烘 火登燈 火息熄 火勺灼 火包炮 火少炒 火乍炸 火堯燒 火闌爛 火暴爆 火然燃 火玄炫 火巨炬 火各烙 火旱焊 火柬煉 火容熔 火喿燥 火蜀燭 火盧爐 火土灶 火垔煙 火某煤 火頁煩 火皇煌 火尞燎 火敦燉 火臽焰 火會燴 火欠炊 火夆烽 火咅焙 火奐煥 火戠熾',
        '金艮銀 金同銅 金十針 金昔錯 金易錫 金少鈔 金丁釘 金令鈴 金名銘 金兌銳 金夆鋒 金岡鋼 金彔錄 金戔錢 金帛錦 金咼鍋 金建鍵 金竟鏡 金童鐘 金贊鑽 金句鉤 金丑鈕 金連鏈 金段鍛 金壽鑄 金隹錐 金考銬 金屯鈍 金重鍾 金口釦 金垂錘 金苗錨 金甲鉀 金內鈉 金丐鈣 金辛鋅 金呂鋁 金廉鐮 金肖銷 金定錠 金甫鋪 金聶鑷 金蜀鐲 金監鑑 金襄鑲 金勺釣 金勻鈞 金甘鉗 金度鍍 金旁鎊 金真鎮 金羅鑼',
        '言吾語 言者諸 言射謝 言十計 言青請 言舌話 言周調 言果課 言兌說 言永詠 言志誌 言己記 言午許 言司詞 言方訪 言丁訂 言斥訴 言寺詩 言成誠 言平評 言寸討 言川訓 言殳設 言羊詳 言夸誇 言忍認 言吳誤 言隹誰 言甬誦 言宜誼 言京諒 言炎談 言侖論 言若諾 言某謀 言荒謊 言迷謎 言冓講 言普譜 言戠識 言義議 言蒦護 言賣讀 言襄讓 言式試 言旬詢 言亥該 言秀誘 言延誕 言贊讚 言非誹 言每誨 言乍詐 言牙訝 言且詛 言公訟 言夬訣 言帝諦 言皆諧 言韋諱 言曷謁 言柬諫 言兼謙 言臽諂 言彥諺 言乇託 言登證 言召詔 言旨詣 言朱誅 言戒誡 言枼諜 言風諷 言旁謗 言堇謹 言覃譚 言幾譏 言睪譯',
        '糸工紅 糸合給 糸田細 糸文紋 糸氏紙 糸己紀 糸及級 糸屯純 糸責績 糸宗綜 糸泉線 糸勺約 糸吉結 糸會繪 糸少紗 糸且組 糸方紡 糸彔綠 糸巠經 糸隹維 糸罔網 糸邦綁 糸各絡 糸充統 糸戎絨 糸者緒 糸扁編 糸彖緣 糸爰緩 糸柬練 糸逢縫 糸宿縮 糸黽繩 糸敫繳 糸韱纖 糸分紛 糸內納 糸丑紐 糸冬終 糸周綢 糸半絆 糸交絞 糸申紳 糸召紹 糸賣續 糸悤總 糸覽纜 糸帛綿 糸致緻 糸段緞 糸奇綺 糸面緬 糸尞繚 糸堯繞 糸岡綱 糸丩糾 糸肙絹 糸定綻 糸帝締 糸韋緯 糸咠緝 糸尃縛 糸從縱 糸戠織 糸賓繽',
        '月半胖 月土肚 月要腰 月包胞 月各胳 月旨脂 月复腹 月匈胸 月方肪 月巴肥 月重腫 月卑脾 月台胎 月兌脫 月寸肘 月支肢 月干肝 月昜腸 月卻腳 月退腿 月桼膝 月僉臉 月詹膽 月藏臟 月旁膀 月工肛 月長脹 月豕豚 月甫脯 月貳膩 月思腮 月彭膨 月莫膜 月尃膊 月几肌 月殳股 月光胱 月夷胰 月宛腕 月空腔 月夜腋 月星腥 月泉腺 月善膳 月農膿 月蒙朦 月齊臍 月巤臘',
        '土也地 土成城 土者堵 土方坊 土平坪 土皮坡 土亢坑 土立垃 土止址 土欠坎 土勻均 土里埋 土或域 土咅培 土隹堆 土是堤 土昜場 土鬼塊 土荅塔 土竟境 土曾增 土賁墳 土亶壇 土夸垮 土旦坦 土甫埔 土甚堪 土及圾 土可坷 土唐塘 土襄壤 土褱壞 土冢塚 土申坤 土矣埃 土真填 土烏塢 土敦墩',
        '石皮破 石馬碼 石卑碑 石更硬 石少砂 石包砲 石見硯 石卒碎 石宛碗 石枼碟 石兹磁 石專磚 石隺確 石楚礎 石廣礦 石欠砍 石切砌 石占砧 石平砰 石氐砥 石肖硝 石周碉 石頁碩 石旁磅 石粦磷 石黃磺 石焦礁 石疑礙',
        '禾火秋 禾斗科 禾重種 禾多移 禾少秒 禾口和 禾兌稅 禾且租 禾央秧 禾舀稻 禾責積 禾必秘 禾平秤 禾希稀 禾呈程 禾隹稚 禾家稼 禾高稿 禾惠穗 禾爯稱 禾厶私 禾肖稍 禾周稠 禾蒦穫',
        '木木林 木目相 木寸村 木交校 木兆桃 木反板 木公松 木每梅 木亥核 木卯柳 木主柱 木古枯 木白柏 木各格 木土杜 木吾梧 木婁樓 木東棟 木艮根 木可柯 木同桐 木才材 木不杯 木支枝 木幾機 木喬橋 木尌樹 木奇椅 木匱櫃 木嬰櫻 木其棋 木直植 木耶椰 木寧檸 木蒙檬 木留榴 木倉槍 木登橙 木矞橘 木帛棉 木章樟 木容榕 木風楓 木叔椒 木昜楊 木比枇 木巴杷 木冓構 木由柚 木象橡 木隹椎 木斤析 木加枷 木市柿 木勺杓 木果棵 木句枸 木宗棕 木吉桔 木會檜 木亢杭 木更梗 木鬼槐 木官棺 木雚權 木黃橫 木戒械 木朱株 木干杆 木票標 木莫模 木闌欄 木羕樣 木區樞 木既概 木南楠 木郎榔 木賓檳 木朋棚 木彡杉 木冘枕 木王枉 木午杵 木攵枚 木冊柵 木甘柑 木匡框 木圭桂 木弟梯 木肖梢 木旱桿 木甬桶 木夋梭 木戔棧 木奉棒 木昆棍 木皆楷 木旁榜 木敢橄 木亶檀 木僉檢 木覽欖',
        '王里理 王求球 王見現 王皮玻 王离璃 王朱珠 王元玩 王冊珊 王胡瑚 王耑瑞 王睘環 王林琳 王鬼瑰 王馬瑪 王攵玫 王良琅 王白珀 王俞瑜 王虎琥 王叚瑕 王令玲',
        '忄青情 忄夬快 忄亡忙 忄白怕 忄曼慢 忄鬼愧 忄每悔 忄艮恨 忄合恰 忄台怡 忄昔惜 忄兌悅 忄吾悟 忄生性 忄圣怪 忄董懂 忄俞愉 忄賁憤 忄意憶 忄褱懷 忄瞿懼 忄感憾 忄皇惶 忄隹惟 忄肖悄 忄卓悼 忄解懈 忄貫慣 忄粦憐 忄賴懶 忄閔憫 忄單憚 忄布怖 忄灰恢 忄亙恆 忄光恍 忄旱悍 忄忽惚 忄荒慌 忄康慷 忄長悵 忄易惕 忄周惆 忄舌恬 忄寺恃 忄真慎 忄曾憎 忄店惦 忄匧愜 忄冘忱 忄正怔 忄去怯 忄宛惋 忄卒悴 忄罔惘 忄星惺 忄既慨 忄斬慚 忄童憧 忄焦憔 忄奧懊 忄需懦 忄韱懺',
        '彳艮很 彳走徒 彳主往 彳皮彼 彳寺待 彳聿律 彳余徐 彳巠徑 彳复復 彳盾循 彳正征 彳殳役 彳方彷 彳回徊 彳非徘 彳弗彿 彳卸御',
        '礻申神 礻且祖 礻兄祝 礻土社 礻斤祈 礻必祕 礻羊祥 礻畐福 礻咼禍 礻豊禮 礻單禪 礻見視 礻司祠 礻止祉 礻右祐 礻彔祿 礻貞禎 礻喜禧 礻壽禱',
        '衤皮被 衤君裙 衤包袍 衤由袖 衤复複 衤里裡 衤甫補 衤谷裕 衤庫褲 衤親襯 衤彡衫 衤蔑襪 衤果裸 衤奧襖 衤旦袒 衤卦褂 衤曷褐 衤退褪 衤監襤',
        '目艮眼 目青睛 目民眠 目垂睡 目丁盯 目登瞪 目者睹 目兆眺 目苗瞄 目害瞎 目尞瞭 目焦瞧 目爭睜 目乏眨 目坴睦 目米眯 目屬矚 目匡眶 目分盼 目玄眩 目采睬 目舜瞬 目敢瞰 目童瞳 目蒙矇 目屯盹 目迷瞇 目詹瞻',
        '貝才財 貝占貼 貝者賭 貝反販 貝長賬 貝各賂 貝辰賑 貝易賜 貝亥賅 貝咅賠 貝兼賺 貝曾贈 貝冓購 貝臧贓 貝有賄 貝武賦 貝戔賤 貝攵敗 貝乏貶 貝戎賊 貝賣贖',
        '食反飯 食官館 食包飽 食我餓 食余餘 食交餃 食司飼 食曼饅 食欠飲 食并餅 食堯饒 食畏餵 食幾饑 食几飢 食臽餡 食台飴 食戔餞 食留餾 食叟餿',
        '車交較 車專轉 車巠輕 車俞輸 車由軸 車斤斬 車欠軟 車兩輛 車甫輔 車侖輪 車害轄 車咠輯 車干軒 車九軌 車畐輻 車袁轅 車喬轎',
        '足艮跟 足包跑 足各路 足易踢 足夸跨 足皮跛 足兆跳 足采踩 足巨距 足台跆 足登蹬 足從蹤 足交跤 足堯蹺 足翟躍 足止趾 足沓踏 足八趴 足夫趺 足犮跋 足朵跺 足戔踐 足果踝 足帝蹄 足度踱 足勇踴 足耑踹 足舀蹈 足奚蹊 足責蹟 足喿躁 足壽躊',
        '魚羊鮮 魚包鮑 魚里鯉 魚青鯖 魚周鯛 魚尤魷 魚思鰓 魚京鯨 魚善鱔 魚曼鰻 魚有鮪 魚圭鮭 魚即鯽 魚連鰱 魚粦鱗',
        '馬各駱 馬主駐 馬爻駁 馬也馳 馬亥駭 馬句駒 馬喬驕 馬奇騎 馬扁騙 馬僉驗 馬區驅 馬盧驢 馬累騾 馬它駝 馬川馴 馬蚤騷 馬并駢 馬夋駿 馬睪驛',
        '子系孫 子亥孩 子瓜孤',
        '山夾峽 山我峨 山夆峰 山奇崎 山與嶼 山夋峻 山乞屹 山寺峙 山肖峭 山區嶇 山由岫 山谷峪 山見峴',
        '弓長張 弓單彈 弓玄弦 弓瓜弧 弓也弛 弓爾彌 弓厶弘',
        '犭句狗 犭良狼 犭且狙 犭交狡 犭艮狠 犭昌猖 犭王狂 犭蜀獨 犭瓜狐 犭里狸 犭師獅 犭侯猴 犭星猩 犭青猜 犭孟猛 犭袁猿 犭巤獵 犭酋猶 犭夾狹 犭守狩 犭爭猙 犭骨猾 犭寧獰 犭蒦獲 犭賴獺',
        '米分粉 米青精 米且粗 米胡糊 米立粒 米唐糖 米占粘 米羔糕 米量糧 米斗料 米宗粽 米造糙 米卒粹 米康糠 米需糯',
        '酉己配 酉各酪 酉昔醋 酉勺酌 酉卒醉 酉星醒 酉孝酵 酉鬼醜 酉甘酣 酉凶酗 酉州酬 酉告酷 酉夋酸 酉襄釀 酉丁酊 酉名酩 酉奄醃',
        '虫它蛇 虫文蚊 虫圭蛙 虫叚蝦 虫朱蛛 虫夆蜂 虫胡蝴 虫枼蝶 虫青蜻 虫廷蜓 虫丘蚯 虫引蚓 虫馬螞 虫義蟻 虫知蜘 虫黽蠅 虫單蟬 虫工虹 虫我蛾 虫丰蚌 虫易蜴 虫析蜥 虫扁蝙 虫畐蝠 虫累螺 虫皇蝗 虫公蚣 虫斗蚪 虫主蛀 虫且蛆 虫乍蚱 虫回蛔 虫合蛤 虫甬蛹 虫吳蜈 虫宛蜿 虫卷蜷 虫郎螂 虫咼蝸 虫旁螃 虫章蟑 虫需蠕 虫巤蠟',
        '阝可阿 阝方防 阝完院 阝車陣 阝且阻 阝付附 阝東陳 阝艮限 阝皆階 阝鬲隔 阝僉險 阝余除 阝夅降 阝咅陪 阝昜陽 阝坴陸 阝匋陶 阝井阱 阝臽陷 阝侌陰 阝章障 阝走陡 阝祭際 阝它陀 阝百陌 阝禺隅 阝員隕',
        '牜攵牧 牜勿物 牜寺特 牜生牲 牜也牠 牜土牡 牜羲犧 牜高犒 牜賣犢',
        '豸苗貓 豸勺豹 豸召貂 豸才豺',
        '巾凡帆 巾長帳 巾冒帽 巾畐幅 巾占帖 巾童幢 巾貞幀 巾白帕 巾隹帷 巾曼幔 巾戠幟',
        '冫水冰 冫令冷 冫東凍 冫疑凝 冫隹准 冫台冶 冫周凋',
        '舟亢航 舟監艦 舟廷艇 舟殳般 舟它舵 舟白舶 舟倉艙 舟玄舷 舟叟艘',
        '耳令聆 耳卯聊 耳火耿 耳戠職 耳悤聰 耳冘耽 耳又取 耳心恥',
        '歹戔殘 歹朱殊 歹直殖 歹旬殉 歹央殃 歹韱殲',
        '革圭鞋 革化靴 革便鞭 革安鞍 革巴靶 革匊鞠 革肖鞘',
        '矢口知 矢豆短 矢委矮 矢喬矯 矢巨矩',
        '豕者豬',
        '舌甘甜 舌忝舔',
        '身朵躲 身尚躺 身區軀 身寸射',
        '骨豊體 骨葬髒 骨各骼 骨亢骯 骨殳骰 骨亥骸 骨婁髏',
        '角蜀觸'
    ].join(' ').split(/\s+/).filter(function (s) { return s; });  /* filter：留下符合條件的元素，回傳新陣列 */
    /* ═══ 補充庫：也是真的字，只用來判定玩家的接法，不拿來出題。資料在 js/mergechar_bank.js ═══
       少收一個字，玩家連出來就會被冤扣一條命，所以這一庫要盡量收全。分兩份：common（常用字，算岔路）、rare（次常用字與異體字，不算岔路）。 */
    var BANK = window.FM_MERGECHAR_BANK;
    function words(text) { return text.split(/\s+/).filter(function (s) { return s; }); }
    var EXTRA_COMMON_TEXT = words(BANK.common), EXTRA_RARE_TEXT = words(BANK.rare);
    /* 岔路的素材：兩組要連的字「左1右1 左2右2」，而且 左2＋右1 也是字、左1＋右2 不是字。
       例如 亻＋半＝伴、月＋巴＝肥，但 月＋半＝胖：先把「半」給了「月」，「亻」和「巴」就配不起來。 */
    var TRAPS = ['亻半 月巴', '氵青 日月', '米胡 氵可', '扌丁 金十', '氵羊 口巴', '日寺 扌丁', '女子 亻門', '扌白 亻木', '火包 足艮', '金同 氵也',
        '氵可 亻言', '氵主 亻言', '扌少 女子', '目丁 金十', '忄生 女少', '木寸 言十', '月包 石皮', '火共 亻半', '米胡 王求', '貝反 木兆', '土成 言若', '金岡 糸泉'];

    function toCombo(t) { return { l: t[0], r: t[1], ch: t[2] }; }
    var COMBOS = COMBO_TEXT.map(toCombo);               /* map：把陣列的每個元素轉換成別的東西，回傳新陣列 */
    var EXTRA_COMMON = EXTRA_COMMON_TEXT.map(toCombo);
    var EXTRA_COMBOS = EXTRA_COMMON.concat(EXTRA_RARE_TEXT.map(toCombo));
    var BY_COMMON = {}, BY_PAIR = {};                   /* BY_COMMON：常用字＝出題庫＋補充庫的 common（算岔路用）；BY_PAIR：全部（判定對錯用） */
    EXTRA_COMBOS.forEach(function (c) { BY_PAIR[c.l + c.r] = c.ch; });       /* 先放補充庫，再讓出題庫蓋過去（兩邊同一組時以出題庫為準） */
    EXTRA_COMMON.forEach(function (c) { BY_COMMON[c.l + c.r] = c.ch; });     /* forEach：對陣列的每個元素各做一次 */
    COMBOS.forEach(function (c) { BY_PAIR[c.l + c.r] = BY_COMMON[c.l + c.r] = c.ch; });
    var LEFTS = [];
    COMBOS.forEach(function (c) { if (LEFTS.indexOf(c.l) < 0) LEFTS.push(c.l); });  /* indexOf：找元素在陣列（或字串）裡的位置，找不到回傳 −1（所以 < 0 代表「不在裡面」） */
    var RIGHTS = [];
    COMBOS.forEach(function (c) { if (RIGHTS.indexOf(c.r) < 0) RIGHTS.push(c.r); });

    /* ═══ 純函式（也給 Node 測試用）═══ */
    function stepOf(steps, level) { var v = steps[0][1]; steps.forEach(function (s) { if (level >= s[0]) v = s[1]; }); return v; }
    function pairsFor(level) { return stepOf(PAIR_STEPS, level); }
    function forksFor(level) { return stepOf(FORK_STEPS, level); }
    function timeMs(level) { return Math.round(kit.ramp(level, TIME_S[0], TIME_S[1], RAMP_LEVELS) * 1000); }  /* kit.ramp(關卡, 起始值, 到頂值, 到頂關卡)：讓數值隨關卡「線性」從起始值變到到頂值（難度曲線的基本工具） */
    /* 左偏旁 l 加右偏旁 r 能拼成什麼字？不能就回傳 null */
    function merge(l, r) { return BY_PAIR[l + r] || null; }
    /* 畫面上這些左、右偏旁之間，所有能拼成字的組合 */
    function edgesOf(L, R) {
        var out = [];
        L.forEach(function (l) { R.forEach(function (r) { var ch = merge(l, r); if (ch) out.push({ l: l, r: r, ch: ch }); }); });
        return out;
    }
    /* 這些左、右偏旁能不能「全部」連完？（每塊剛好用一次）
       做法：一塊一塊幫左邊找對象，想要的右邊已經被佔走，就請佔走它的那一塊改找別人（二分圖配對） */
    function canFinish(L, R) {
        if (L.length !== R.length) return false;
        var owner = [];                                 /* owner[j]：右邊第 j 塊目前配給左邊第幾塊 */
        function find(i, seen) {
            for (var j = 0; j < R.length; j++) {
                if (seen[j] || !merge(L[i], R[j])) continue;
                seen[j] = true;
                if (owner[j] === undefined || find(owner[j], seen)) { owner[j] = i; return true; }
            }
            return false;
        }
        for (var i = 0; i < L.length; i++) if (!find(i, [])) return false;
        return true;
    }
    /* 這個題目裡的岔路：拼得出常用字（玩家想得到的），接了之後剩下的卻沒辦法全部連完 */
    function forksOf(L, R) {
        var out = [];
        L.forEach(function (l, i) {
            R.forEach(function (r, j) {
                var ch = BY_COMMON[l + r];
                if (!ch) return;
                var restL = L.filter(function (t, k) { return k !== i; }), restR = R.filter(function (t, k) { return k !== j; });
                if (!canFinish(restL, restR)) out.push({ l: l, r: r, ch: ch });
            });
        });
        return out;
    }
    /* 把一組岔路素材拆開：pairs＝要連的兩組、trap＝「也是字、但連了會卡住」的那一組 */
    function trapOf(text) {
        var two = text.split(' ').map(function (s) { return { l: s[0], r: s[1], ch: merge(s[0], s[1]) }; });
        return { pairs: two, trap: { l: two[1].l, r: two[0].r, ch: merge(two[1].l, two[0].r) } };
    }
    /* 真的會卡住的岔路素材（題庫變大後，另一個交叉也可能變成字，那一組就不算岔路了；岔路那個字也必須是常用字） */
    function validTraps() {
        return TRAPS.map(trapOf).filter(function (t) {
            var a = t.pairs[0], b = t.pairs[1];
            return a.ch && b.ch && BY_COMMON[t.trap.l + t.trap.r] && !merge(a.l, b.r);
        });
    }
    var TRAP_LIST = validTraps();

    /* 抽一題：n 組、剛好 want 處岔路。抽不到回傳 null */
    function draw(n, want, rand) {
        var pairs = [], usedL = {}, usedR = {}, traps = 0, i;
        /* 同一欄不能有兩塊一樣的，左右兩欄也不能有同一個偏旁 */
        function free(p) { return p.l !== p.r && !usedL[p.l] && !usedR[p.l] && !usedL[p.r] && !usedR[p.r]; }
        /* 跟已經挑好的組之間，不會多出一個玩家認得的字（岔路只由素材製造，數量才控制得住） */
        function clean(p) { return pairs.every(function (o) { return !BY_COMMON[p.l + o.r] && !BY_COMMON[o.l + p.r]; }); }  /* every：陣列裡「每一個」元素都符合條件才回傳 true */
        function add(p) { pairs.push(p); usedL[p.l] = true; usedR[p.r] = true; }
        var cards = kit.shuffle(TRAP_LIST, rand);       /* kit.shuffle(陣列, rand)：把陣列隨機洗牌，回傳新陣列（不會動到原本的） */
        for (i = 0; i < cards.length && traps < want; i++) {
            var a = cards[i].pairs[0], b = cards[i].pairs[1];
            if (!free(a) || !free(b) || a.l === b.l || a.r === b.r || a.l === b.r || a.r === b.l || !clean(a) || !clean(b)) continue;
            add(a); add(b); traps++;
        }
        if (traps < want) return null;
        while (pairs.length < n) {
            var opts = COMBOS.filter(function (c) { return free(c) && clean(c); });
            if (!opts.length) return null;
            add(kit.pick(opts, rand));                  /* kit.pick(陣列, rand)：從陣列隨機挑一個元素 */
        }
        var L = kit.shuffle(pairs.map(function (p) { return p.l; }), rand), R = kit.shuffle(pairs.map(function (p) { return p.r; }), rand);
        var forks = forksOf(L, R);
        return forks.length === want ? { L: L, R: R, pairs: pairs, forks: forks } : null;
    }
    var forced = null;          /* 測試用：forceNext(q) 讓「下一關」直接用這份題目 */
    /* 出一關：{ L（左欄由上到下的偏旁）, R（右欄）, pairs（出題時的那一種完整接法 {l,r,ch}）, forks（岔路）} */
    function makeLevel(level, rand) {
        if (forced) { var f = forced; forced = null; return f; }
        rand = rand || Math.random;                     /* 沒有傳亂數函式就用 Math.random（測試時可以傳固定的亂數，結果才能重現） */
        var n = pairsFor(level);
        for (var want = forksFor(level); want >= 0; want--) {   /* 湊不出指定的岔路數，寧可少一處，組數不變 */
            for (var tr = 0; tr < TRIES; tr++) {
                var q = draw(n, want, rand);
                if (q) return q;
            }
        }
        /* 走到這裡代表題庫被改壞了（正常不會發生）：不管岔路，隨便湊 n 組偏旁不重複的 */
        var pairs = [], used = {};
        kit.shuffle(COMBOS, rand).forEach(function (c) {
            if (pairs.length >= n || c.l === c.r || used[c.l] || used[c.r]) return;
            used[c.l] = used[c.r] = true; pairs.push(c);
        });
        return { L: pairs.map(function (p) { return p.l; }), R: kit.shuffle(pairs.map(function (p) { return p.r; }), rand), pairs: pairs, forks: [] };
    }
    /* 還沒連的偏旁（usedL／usedR 是已經連掉的左、右偏旁文字的集合）之間，還有沒有任何一組能拼成字？沒有＝卡住了 */
    function isStuck(L, R, usedL, usedR) {
        for (var i = 0; i < L.length; i++) {
            if (usedL[L[i]]) continue;
            for (var j = 0; j < R.length; j++) if (!usedR[R[j]] && merge(L[i], R[j])) return false;
        }
        return true;
    }
    /* 線上的字放哪裡：a、b＝線的兩端，taken＝已經放好的圓牌中心。回傳第一個不壓到別人的位置；都會壓到就選離別人最遠的 */
    function placeBadge(a, b, taken) {
        var best = null, bestGap = -1;
        for (var d = 0; d < BADGE_SHIFT.length; d++) {
            for (var i = 0; i < BADGE_SPOTS.length; i++) {
                var t = BADGE_SPOTS[i], p = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + BADGE_SHIFT[d] }, gap = Infinity;
                for (var k = 0; k < taken.length; k++) gap = Math.min(gap, Math.hypot(taken[k].x - p.x, taken[k].y - p.y));  /* Math.hypot：兩點的距離 */
                if (gap >= BADGE) return p;
                if (gap > bestGap) { bestGap = gap; best = p; }
            }
        }
        return best;
    }
    /* 結算畫面的評語：依成績回傳一句話 */
    function rating(n) {
        if (n >= 25) return '造字大師！';
        if (n >= 15) return '偏旁高手！';
        if (n >= 8) return '不錯喔！';
        if (n >= 3) return '再接再厲！';
        return '多想想偏旁能組成什麼字，再來一次！';
    }

    /* mount：選單按下這款遊戲時會呼叫它。把「闖關」的流程（第幾關、過關、失敗、結算、最佳紀錄）交給共用骨架 kit.run，我們只提供 setup（每一關怎麼畫）、rating（評語）等小零件。 */
    function mount(root, ctx) {
        kit.run(root, ctx, {
            id: ID, G: G, maxLevel: MAX_LEVEL, goodAt: 5,
            numText: function (v) { return v + ' 關'; },
            rating: rating,
            lines: function (S) { return ['通過 ' + S.cleared + ' 關']; },
            setup: setup
        });
    }

    /* setup(api)：每一關開始時呼叫一次，負責出題並把這一關的畫面建出來。api 是共用骨架給的工具：api.stage（這一關的畫面容器）、api.level（第幾關）、
       api.after（延遲執行，換關後自動作廢）、api.timer（倒數計時）、api.pass／api.fail（過關／失敗）。 */
    function setup(api) {
        var stage = api.stage, level = api.level;       /* stage：這一關的畫面容器（要畫的東西都放進去）；level：現在是第幾關 */
        var q = makeLevel(level, api.rand);
        api.info = q;                                   /* 把這一關的題目資料掛在 api.info，測試與 debug 用（玩家看不到） */
        console.log('[左右合字] 第 ' + level + ' 關：左 ' + q.L.join('') + '，右 ' + q.R.join('') + '；出題的接法：' + solutionText() + '；岔路：' + (q.forks.map(function (f) { return f.l + '＋' + f.r + '＝' + f.ch; }).join('、') || '無') + '；限時 ' + timeMs(level) + ' ms');  /* 在瀏覽器主控台（按 F12）印出這一關的出題內容，方便除錯與驗證 */

        var W = stage.clientWidth || 472, H = stage.clientHeight || 640;
        var n = q.L.length, top = 66, gap = 8, bottom = 16;
        var ph = Math.min(88, Math.floor((H - top - bottom - (n - 1) * gap) / n)), pw = 124;  /* Math.floor：無條件捨去成整數 */
        var svg = kit.svg('svg', { 'class': 'mergechar-svg', viewBox: '0 0 ' + W + ' ' + H, width: W, height: H }, stage);  /* kit.svg(標籤, 屬性, 父元素)：建立 SVG 向量圖形元素（形狀、線條…），畫圖用，放大縮小不會糊 */
        var gLines = kit.svg('g', {}, svg);
        var tip = h('div', { 'class': 'qz-note mergechar-tip' });
        var prog = h('div', { 'class': 'mergechar-prog' });
        stage.appendChild(tip); stage.appendChild(prog);  /* appendChild：把一個元素放進另一個元素裡（放進去，畫面上才看得到） */
        function mk(side, text, i) {
            var b = h('button', { 'class': 'mergechar-piece mergechar-piece--' + side, text: text });
            b.style.width = pw + 'px'; b.style.height = ph + 'px';
            b.style.fontSize = Math.min(58, Math.floor(ph * 0.68)) + 'px'; b.style.lineHeight = '1';         /* 欄越擠、字越小，字才不會超出方塊 */
            b.style.left = (side === 'L' ? 8 : W - pw - 8) + 'px'; b.style.top = (top + i * (ph + gap)) + 'px';
            kit.onTap(b, function () { tapPiece(side, i); });  /* kit.onTap(元素, 函式)：幫元素綁定「點一下」的動作（手機觸控與電腦滑鼠通用，反應比一般 click 快） */
            stage.appendChild(b);
            return b;
        }
        var LP = q.L.map(function (t, i) { return mk('L', t, i); }), RP = q.R.map(function (t, i) { return mk('R', t, i); });
        function center(side, i) { return { x: side === 'L' ? 8 + pw : W - pw - 8, y: top + i * (ph + gap) + ph / 2 }; }
        var sel = null, busy = false, conns = [];       /* conns：目前連著的線 { li, ri, ch, line, badge, at（圓牌中心） } */
        var tm = null, bad = null, TIP = '先點左邊一塊，再點右邊一塊';   /* tm：這一關的倒數；bad：正在閃的紅線 */
        function paintProg() { prog.textContent = '已連 ' + conns.length + '／' + n; }  /* textContent：設定元素裡的文字（安全，不會被當成 HTML 解析） */
        paintProg();
        function solutionText() { return q.pairs.map(function (p) { return p.l + '＋' + p.r + '＝' + p.ch; }).join('　'); }
        function setSel(s) {
            if (sel) (sel.side === 'L' ? LP : RP)[sel.i].classList.remove('mergechar-piece--sel');  /* classList.add／remove／toggle：加上／拿掉 CSS class，元素的外觀就跟著變（class 的樣式寫在 css 檔裡） */
            sel = s;
            if (sel) (sel.side === 'L' ? LP : RP)[sel.i].classList.add('mergechar-piece--sel');
        }
        function line(li, ri, cls) {
            var a = center('L', li), b = center('R', ri);
            return kit.svg('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, 'class': 'mergechar-line ' + cls }, gLines);
        }
        /* 畫一條連線和線上的字；others＝已經畫好的線（圓牌要避開它們） */
        function link(li, ri, ch, kind, others) {
            var at = placeBadge(center('L', li), center('R', ri), others.map(function (c) { return c.at; }));
            var t = h('div', { 'class': 'mergechar-badge mergechar-badge--' + kind, text: ch });
            t.style.left = (at.x - BADGE / 2) + 'px'; t.style.top = (at.y - BADGE / 2) + 'px';
            stage.appendChild(t);
            return { li: li, ri: ri, ch: ch, line: line(li, ri, 'mergechar-line--' + kind), badge: t, at: at };
        }
        /* 拆掉一條線：兩塊偏旁放回去 */
        function cut(c) {
            var k = conns.indexOf(c);
            if (k < 0) return;
            conns.splice(k, 1);                         /* splice(位置, 1)：從陣列裡拿掉一個元素 */
            c.line.remove(); c.badge.remove();
            LP[c.li].classList.remove('mergechar-piece--done'); RP[c.ri].classList.remove('mergechar-piece--done');
            paintProg();
        }
        function connAt(side, i) {
            for (var k = 0; k < conns.length; k++) if ((side === 'L' ? conns[k].li : conns[k].ri) === i) return conns[k];
            return null;
        }
        function tapPiece(side, i) {
            if (api.over || busy) return;
            Sfx.play('click');                          /* Sfx.play(名稱)：播放音效（ok 答對、bad 答錯、click 點擊…；音效是程式即時合成的） */
            var old = connAt(side, i);
            if (old) { cut(old); return; }              /* 點連好的偏旁＝拆線；原本選著的那一塊維持選取 */
            if (!sel || sel.side === side) { setSel(sel && sel.side === side && sel.i === i ? null : { side: side, i: i }); return; }
            var li = side === 'L' ? i : sel.i, ri = side === 'R' ? i : sel.i;
            setSel(null);
            connect(li, ri);
        }
        function connect(li, ri) {
            var ch = merge(q.L[li], q.R[ri]);
            if (ch) {
                var c = link(li, ri, ch, 'ok', conns);
                conns.push(c);
                kit.onTap(c.badge, function () { if (api.over || busy) return; Sfx.play('click'); cut(c); });
                LP[li].classList.add('mergechar-piece--done'); RP[ri].classList.add('mergechar-piece--done');
                paintProg();
                Sfx.play('ok');
                if (conns.length >= n) { setSel(null); kit.flash(stage, true, api.my); api.pass({ delay: 1500 }); }  /* kit.flash(舞台, 對或錯, 計時器)：畫面閃一下綠光（答對）或紅光（答錯） */
                else {
                    var usedL = {}, usedR = {};
                    conns.forEach(function (x) { usedL[q.L[x.li]] = true; usedR[q.R[x.ri]] = true; });
                    /* 剩下的偏旁拼不起來：不判輸；第一次遇到時教玩家可以拆線 */
                    if (isStuck(q.L, q.R, usedL, usedR) && kit.once('mergechar.unlink')) kit.hintOn(stage, c.badge, { mode: 'tap', delay: 700, text: '點連好的字，可以拆開重連' });
                }
            } else {
                busy = true;
                bad = { line: line(li, ri, 'mergechar-line--bad'), li: li, ri: ri };
                LP[li].classList.add('mergechar-piece--bad'); RP[ri].classList.add('mergechar-piece--bad');
                kit.flash(stage, false, api.my);
                Sfx.play('bad');
                tip.textContent = '「' + q.L[li] + '」和「' + q.R[ri] + '」拼不成字　−' + PENALTY_MS / 1000 + ' 秒';
                tip.classList.add('mergechar-tip--bad');
                tm.cut(PENALTY_MS);                     /* 扣剩餘時間；扣到 0 就照「時間到」處理 */
                api.after(700, function () { clearBad(); busy = false; });  /* api.after(毫秒, 函式)：過幾毫秒再執行；這一關結束後會自動作廢（不會跑到下一關去） */
            }
        }
        /* 收掉紅線與紅框 */
        function clearBad() {
            if (!bad) return;
            bad.line.remove(); LP[bad.li].classList.remove('mergechar-piece--bad'); RP[bad.ri].classList.remove('mergechar-piece--bad');
            bad = null;
            tip.textContent = TIP; tip.classList.remove('mergechar-tip--bad');
        }
        /* 揭曉：清掉玩家的線，用灰色虛線畫出出題時的那一種接法 */
        function showSolution() {
            clearBad();
            conns.slice().forEach(cut);                 /* slice()：先複製一份再一條一條拆，才不會邊拆邊漏 */
            setSel(null);
            tip.textContent = '其中一種連法';
            var shown = [];
            q.pairs.forEach(function (p) { shown.push(link(q.L.indexOf(p.l), q.R.indexOf(p.r), p.ch, 'show', shown)); });
        }
        tip.textContent = TIP;
        tm = api.timer(timeMs(level), function () {     /* 開始倒數（畫面上方的時間條）：時間到就呼叫後面那個函式 */
            if (api.over) return;
            showSolution();
            api.fail({ delay: 3200, lines: ['時間到！', '其中一種連法：' + solutionText()] });  /* api.fail({ delay, lines })：宣告「失敗」，delay 毫秒後進結算畫面，lines 是結算要多寫的說明行 */
        });
        if (level === 1 && kit.once('mergechar.hint')) kit.hintOn(stage, LP[q.L.indexOf(q.pairs[0].l)], { mode: 'tap', delay: 700, text: '請依序點擊左右兩塊偏旁' });  /* 操作提示（手指圖示指出該點哪裡）：玩家第一次按下就消失 */
        /* 給測試／debug 用：api.solve 自動走出正解、api.wrong 故意走錯一步（瀏覽器自動測試會呼叫它們，玩家用不到）。 */
        api.solve = function () {
            if (busy || api.over) return;
            conns.slice().forEach(cut);
            q.pairs.forEach(function (p) { if (!api.over) connect(q.L.indexOf(p.l), q.R.indexOf(p.r)); });
        };
        api.wrong = function () {
            var miss = null;
            q.L.forEach(function (l, i) { q.R.forEach(function (r, j) { if (!miss && !merge(l, r)) miss = [i, j]; }); });
            if (!miss || api.over) return;
            busy = false; clearBad(); conns.slice().forEach(cut); connect(miss[0], miss[1]);
            tm.cut(tm.left());                          /* 連錯一次之後直接讓時間用完，進結算 */
        };
    }

    /* 遊戲登記資料：id 代號、name 選單上的名稱、rule 玩法說明（**包起來的是粗體重點）、mount 進場函式、score 成績規格、test 給單元測試用的內部函式。 */
    var G = {
        id: ID,
        name: '左右合字',
        rule: '左右兩欄各有一些偏旁。先點左邊一塊、再點右邊一塊，把它們連起來：**只要能拼成一個字就算對**，拼不成字會扣 3 秒，**時間到就結束**。**點已經連好的偏旁可以拆開重連**，不扣時間。**左右兩欄全部連完就過關**。小心有些偏旁可以配好幾個字，接錯了後面會接不起來，回頭拆掉再想想！',
        mount: mount,
        score: SCORE,
        /* test：把內部函式與參數交給單元測試（test/reaction/ 底下的 t_*.js）使用，遊戲本身不會用到。 */
        test: {
            COMBOS: COMBOS, EXTRA_COMBOS: EXTRA_COMBOS, EXTRA_COMMON: EXTRA_COMMON, BY_PAIR: BY_PAIR, BY_COMMON: BY_COMMON, LEFTS: LEFTS, RIGHTS: RIGHTS, pairsFor: pairsFor, forksFor: forksFor, timeMs: timeMs, merge: merge, edgesOf: edgesOf,
            canFinish: canFinish, forksOf: forksOf, makeLevel: makeLevel, forceNext: function (q) { forced = q; }, isStuck: isStuck, placeBadge: placeBadge, BADGE: BADGE, rating: rating, TRIES: TRIES,
            TRAPS: TRAPS, trapOf: trapOf, validTraps: validTraps, RAMP_LEVELS: RAMP_LEVELS, PENALTY_MS: PENALTY_MS, MAX_LEVEL: MAX_LEVEL, TIME_S: TIME_S
        }
    };
    /* 把這款遊戲登記給選單（沒有這行，選單就看不到它） */
    Reaction.register(G);
})();
