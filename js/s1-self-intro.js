// ============================================================================
// S1 INTERVIEW PREP · BILINGUAL (EN + ZH) SELF-INTRO STUDIO CORE (v4.2 Part 1)
// - Dedicated Top-Nav Page (#page-selfintro)
// - Penguin Theme STRICTLY OFF by default (data-penguin="off")
// - Bilingual English & Chinese (Cantonese / Putonghua) Tokenization & Sync
// - Powered by gemini-4-carbon for Target-School Script Refinement & Sound Grading
// ============================================================================
(function (W) {
  "use strict";

  var PENGUIN_KEY = "hcy_s1_penguin_theme_v4"; // defaults to 'off'
  var SFX_KEY = "hcy_s1_si_sfx_v4";
  var LOCAL_SI_PREFIX = "hcy_s1_selfintro_bilingual_v42_";

  var QUOTES = [
    { jp: "ちゃんと練習してえら〜い！💮", en: "Practising your self-introduction aloud builds calm, natural interview confidence!", zh: "每天開口朗讀一次自我介紹，面試入場自然淡定有自信！" },
    { jp: "いこ〜♪ 🍀", en: "Take a gentle breath, smile at the interviewers, and let your real strengths shine!", zh: "微笑望實考官、語速不急不徐，真誠分享你的成長故事！" },
    { jp: "応援してるよー！📣", en: "Every red word you polish turns into a crisp green highlight on interview day!", zh: "每練好一個紅字發音，面試當日咬字就更清晰亮麗！" },
    { jp: "すご〜い！✨", en: "Tailoring your closing sentences to your dream school makes interviewers remember you!", zh: "將個人強項自然扣連心儀中學校風，最能令考官留下深刻印象！" },
    { jp: "いいことがあるおまじない〜🪄", en: "Eye contact, clear endings, and a warm smile — you are ready!", zh: "眼神接觸、咬字清晰、笑容親切，你已經準備就緒！" }
  ];

  var TIERS = [
    { min: 0, id: "clover", img: "./assets/penguins/clover.png", name: "🍀 Lucky Clover Penguin", voice: "iko" },
    { min: 3, id: "headphones", img: "./assets/penguins/headphones.png", name: "🎧 Rhythm Coach Penguin", voice: "erai" },
    { min: 7, id: "wizard", img: "./assets/penguins/wizard.png", name: "🪄 Magic Hanamaru Penguin", voice: "omajinai" },
    { min: 14, id: "crown", img: "./assets/penguins/crown.png", name: "👑 Golden Crown Penguin", voice: "sugoi" }
  ];

  var SCHOOL_PRESETS = [
    "聖公會林護紀念中學 (S.K.H. Lam Woo Memorial Secondary School)",
    "荃灣官立中學 (Tsuen Wan Government Secondary School)",
    "可風中學 (Ho Fung College)",
    "仁濟醫院林百欣中學 (YCH Lim Por Yen Secondary School)",
    "英華書院 (Ying Wa College)",
    "聖保羅男女中學 (St. Paul's Co-educational College)",
    "拔萃男書院 (Diocesan Boys' School)",
    "拔萃女書院 (Diocesan Girls' School)",
    "協恩中學 (Heep Yunn School)",
    "皇仁書院 (Queen's College)",
    "喇沙書院 (La Salle College)",
    "沙田崇真中學 (Shatin Tsung Tsin Secondary School)"
  ];

  var FOCUS_TAGS = [
    "全英學術與自主學習 (EMI & Self-Directed Learning)",
    "STEAM 創科與科學探究",
    "音樂・體育與全人領袖",
    "語文閱讀・辯論與國際視野",
    "校訓品格・關愛與服務精神"
  ];

  function makeLangSlot() {
    return { scriptText: "", backupScript: "", tokens: [], redWords: [], totalReads: 0, lastAccPct: 0, coachNote: "", polishResult: null };
  }

  var si = {
    lang: "en",         // 'en' | 'zh'
    zhDialect: "yue",   // 'yue' (Cantonese) | 'cmn' (Putonghua)
    tab: "read",        // 'read' | 'polish' | 'edit' | 'red' | 'stamps'
    penguinOn: localStorage.getItem(PENGUIN_KEY) === "on", // STRICTLY FALSE BY DEFAULT!
    sfxOn: localStorage.getItem(SFX_KEY) !== "off",
    targetSchool: "",
    selectedFocus: ["全英學術與自主學習 (EMI & Self-Directed Learning)"],
    en: makeLangSlot(),
    zh: makeLangSlot(),
    stampsByDate: {},
    lastReadDate: "",
    quoteIdx: 0,
    recMode: null
  };

  function curSlot() { return si.lang === "zh" ? si.zh : si.en; }

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function todayHkt() {
    try {
      var p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      var m = {}; p.forEach(function (x) { m[x.type] = x.value; });
      if (m.year) return m.year + "-" + m.month + "-" + m.day;
    } catch (_) {}
    return new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 10);
  }

  function currentUserKey() {
    var sess = W.S1UpgradeCore_ && W.S1UpgradeCore_.getSession ? W.S1UpgradeCore_.getSession() : null;
    return LOCAL_SI_PREFIX + ((sess && sess.user) ? sess.user.toUpperCase() : "GUEST");
  }

  function playChime(kind) {
    if (!si.sfxOn) return;
    try {
      var AC = W.AudioContext || W.webkitAudioContext;
      if (!AC) return;
      var ctx = new AC();
      var notes = kind === "stamp" ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
      notes.forEach(function (freq, i) {
        var osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = "triangle"; osc.frequency.value = freq;
        var t0 = ctx.currentTime + i * 0.09;
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t0); osc.stop(t0 + 0.3);
      });
      setTimeout(function () { try { ctx.close(); } catch (_) {} }, 900);
    } catch (_) {}
  }

  function playPenguinCheer(key) {
    si.quoteIdx = (si.quoteIdx + 1) % QUOTES.length;
    renderHeroQuote();
    if (!si.sfxOn) return;
    var bank = W.__KOUPEN_SPEAKING_VOICES__;
    if (si.penguinOn && bank && bank[key] && bank[key].src) {
      try { var a = new Audio(bank[key].src); a.volume = 0.85; a.play().catch(function () {}); return; } catch (_) {}
    }
    playChime("word");
  }

  function tokenizeSlot(langKey) {
    var slot = langKey === "zh" ? si.zh : si.en;
    var prevMap = {};
    (slot.tokens || []).forEach(function (t) { if (t.isWord) prevMap[t.clean] = { status: t.status, tip: t.tip }; });
    var redCharOrWord = {};
    (slot.redWords || []).forEach(function (rw) {
      var w = String(typeof rw === "string" ? rw : (rw.word || "")).trim();
      var tp = (typeof rw === "object" && rw.tip) ? rw.tip : "";
      if (!w) return;
      if (langKey === "zh") {
        Array.from(w).forEach(function (ch) { if (/[\u3400-\u9FFF]/.test(ch)) redCharOrWord[ch] = tp; });
      } else {
        redCharOrWord[w.toLowerCase()] = tp;
      }
    });

    var text = String(slot.scriptText || "");
    var out = [];
    if (langKey === "zh") {
      var zParts = text.match(/[\u3400-\u9FFF]|[A-Za-z0-9]+|\s+|[^\u3400-\u9FFFA-Za-z0-9\s]+/g) || [];
      zParts.forEach(function (seg) {
        if (/^[\u3400-\u9FFF]$/.test(seg) || /^[A-Za-z0-9]+$/.test(seg)) {
          var ck = /^[A-Za-z0-9]+$/.test(seg) ? seg.toLowerCase() : seg;
          var st = redCharOrWord.hasOwnProperty(ck) ? "red" : (prevMap[ck] ? prevMap[ck].status : "neutral");
          var tp = redCharOrWord[ck] || (prevMap[ck] ? prevMap[ck].tip : "");
          out.push({ raw: seg, clean: ck, isWord: true, isZh: /^[\u3400-\u9FFF]$/.test(seg), status: st, tip: tp });
        } else {
          out.push({ raw: seg, clean: "", isWord: false, isZh: false, status: "neutral", tip: "" });
        }
      });
    } else {
      text.split(/(\s+)/).forEach(function (seg) {
        if (!seg) return;
        if (/^\s+$/.test(seg)) { out.push({ raw: seg, clean: "", isWord: false, status: "neutral", tip: "" }); return; }
        var cl = seg.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, "").toLowerCase();
        if (!cl) out.push({ raw: seg, clean: "", isWord: false, status: "neutral", tip: "" });
        else {
          var st2 = redCharOrWord.hasOwnProperty(cl) ? "red" : (prevMap[cl] ? prevMap[cl].status : "neutral");
          var tp2 = redCharOrWord[cl] || (prevMap[cl] ? prevMap[cl].tip : "");
          out.push({ raw: seg, clean: cl, isWord: true, status: st2, tip: tp2 });
        }
      });
    }
    slot.tokens = out;
  }

  function saveLocal() {
    try {
      localStorage.setItem(currentUserKey(), JSON.stringify({
        targetSchool: si.targetSchool, zhDialect: si.zhDialect,
        stampsByDate: si.stampsByDate, lastReadDate: si.lastReadDate,
        en: { scriptText: si.en.scriptText, backupScript: si.en.backupScript, redWords: si.en.redWords, totalReads: si.en.totalReads, lastAccPct: si.en.lastAccPct },
        zh: { scriptText: si.zh.scriptText, backupScript: si.zh.backupScript, redWords: si.zh.redWords, totalReads: si.zh.totalReads, lastAccPct: si.zh.lastAccPct }
      }));
    } catch (_) {}
  }

  function loadLocal() {
    si.en = makeLangSlot(); si.zh = makeLangSlot(); si.stampsByDate = {}; si.targetSchool = "";
    try {
      var d = JSON.parse(localStorage.getItem(currentUserKey()) || "{}");
      si.targetSchool = String(d.targetSchool || "");
      si.zhDialect = d.zhDialect === "cmn" ? "cmn" : "yue";
      si.stampsByDate = (d.stampsByDate && typeof d.stampsByDate === "object") ? d.stampsByDate : {};
      si.lastReadDate = String(d.lastReadDate || "");
      ["en", "zh"].forEach(function (k) {
        if (d[k]) {
          si[k].scriptText = String(d[k].scriptText || "");
          si[k].backupScript = String(d[k].backupScript || "");
          si[k].redWords = Array.isArray(d[k].redWords) ? d[k].redWords : [];
          si[k].totalReads = Number(d[k].totalReads || 0);
          si[k].lastAccPct = Number(d[k].lastAccPct || 0);
        }
      });
    } catch (_) {}
    tokenizeSlot("en"); tokenizeSlot("zh");
  }

  async function syncFromCloud() {
    loadLocal();
    renderAll();
    var sess = W.S1UpgradeCore_ && W.S1UpgradeCore_.getSession ? W.S1UpgradeCore_.getSession() : null;
    if (!sess || !sess.token) return;
    try {
      var res = await W.S1UpgradeCore_.apiPost({ action: "s1_self_intro_load", token: sess.token });
      if (res && res.ok && res.found && res.profile) {
        var p = res.profile;
        if (p.scriptEn) si.en.scriptText = p.scriptEn;
        if (p.scriptZh) si.zh.scriptText = p.scriptZh;
        if (p.targetSchool) si.targetSchool = p.targetSchool;
        if (Array.isArray(p.redWordsEn) && p.redWordsEn.length) si.en.redWords = p.redWordsEn.map(function (x) { return typeof x === "string" ? { word: x, tip: "Focus on crisp ending & vowel clarity." } : x; });
        if (Array.isArray(p.redWordsZh) && p.redWordsZh.length) si.zh.redWords = p.redWordsZh.map(function (x) { return typeof x === "string" ? { word: x, tip: "注意咬字清晰，避免懶音。" } : x; });
        si.en.totalReads = Math.max(si.en.totalReads, Number(p.totalReadsEn || 0));
        si.zh.totalReads = Math.max(si.zh.totalReads, Number(p.totalReadsZh || 0));
        si.en.lastAccPct = Number(p.accEnPct || si.en.lastAccPct || 0);
        si.zh.lastAccPct = Number(p.accZhPct || si.zh.lastAccPct || 0);
        si.stampsByDate = Object.assign({}, si.stampsByDate, p.stampsByDate || {});
        si.lastReadDate = p.lastReadDate || si.lastReadDate;
        tokenizeSlot("en"); tokenizeSlot("zh");
        saveLocal();
        renderAll();
      }
    } catch (_) {}
  }

  async function pushToCloud(eventType, greenCnt) {
    saveLocal();
    var sess = W.S1UpgradeCore_ && W.S1UpgradeCore_.getSession ? W.S1UpgradeCore_.getSession() : null;
    if (!sess || !sess.token) return;
    try {
      await W.S1UpgradeCore_.apiPost({
        action: "s1_self_intro_save",
        token: sess.token,
        eventType: eventType,
        scriptEn: si.en.scriptText,
        scriptZh: si.zh.scriptText,
        targetSchool: si.targetSchool,
        totalReadsEn: si.en.totalReads,
        totalReadsZh: si.zh.totalReads,
        lastReadDate: si.lastReadDate,
        accEnPct: si.en.lastAccPct,
        accZhPct: si.zh.lastAccPct,
        greenCount: greenCnt || 0,
        redWordsEn: si.en.redWords,
        redWordsZh: si.zh.redWords,
        stampsByDate: si.stampsByDate
      });
    } catch (_) {}
  }

  function activeTier() {
    var cnt = Object.keys(si.stampsByDate || {}).length;
    var pick = TIERS[0];
    TIERS.forEach(function (t) { if (cnt >= t.min) pick = t; });
    return pick;
  }

  function renderHeroQuote() {
    var q = QUOTES[si.quoteIdx % QUOTES.length];
    var jpEl = document.getElementById("s1-si-qjp");
    var enEl = document.getElementById("s1-si-qen");
    var acEl = document.getElementById("s1-si-acad-q");
    var txt = si.lang === "zh" ? q.zh : q.en;
    if (jpEl) jpEl.textContent = "「" + q.jp + "」";
    if (enEl) enEl.textContent = txt;
    if (acEl) acEl.textContent = "💡 " + txt;
  }

  var renderAll = function () {};
  W.S1SelfIntroCore_ = {
    si: si, curSlot: curSlot, esc: esc, todayHkt: todayHkt,
    QUOTES: QUOTES, TIERS: TIERS, SCHOOL_PRESETS: SCHOOL_PRESETS, FOCUS_TAGS: FOCUS_TAGS,
    PENGUIN_KEY: PENGUIN_KEY, SFX_KEY: SFX_KEY,
    playChime: playChime, playPenguinCheer: playPenguinCheer,
    tokenizeSlot: tokenizeSlot, saveLocal: saveLocal,
    syncFromCloud: syncFromCloud, pushToCloud: pushToCloud,
    activeTier: activeTier, renderHeroQuote: renderHeroQuote,
    setRenderAll: function (fn) { renderAll = fn; }
  };
})(window);
