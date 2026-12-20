// ============================================================================
// S1 INTERVIEW PREP · BILINGUAL SELF-INTRO CORE + MULTI-SCHOOL SLOTS A/B/C (v4.3)
// - Dedicated Top-Nav Page (#page-selfintro), Penguin Theme OFF by default
// - Base Script + 2 First-Round Target-School Slots (中學 A / B) for EN & ZH
// ============================================================================
(function (W) {
  "use strict";

  var PENGUIN_KEY = "hcy_s1_penguin_theme_v4";
  var SFX_KEY = "hcy_s1_si_sfx_v4";
  var LOCAL_SI_PREFIX = "hcy_s1_selfintro_v43_";
  var SLOT_KEYS = ["A", "B"];

  var QUOTES = [
    { jp: "ちゃんと練習してえら〜い！💮", en: "Practising your self-introduction aloud builds calm, natural interview confidence!", zh: "每天開口朗讀一次自我介紹，面試入場自然淡定有自信！" },
    { jp: "いこ〜♪ 🍀", en: "Take a gentle breath, smile at the interviewers, and let your real strengths shine!", zh: "微笑望實考官、語速不急不徐，真誠分享你的成長故事！" },
    { jp: "応援してるよー！📣", en: "Every red word you polish turns into a crisp green highlight on interview day!", zh: "每練好一個紅字發音，面試當日咬字就更清晰亮麗！" },
    { jp: "すご〜い！✨", en: "Switching cleanly between School A and School B endings makes both first-round interviews feel tailor-made!", zh: "按自行分配報考嘅「中學 A / 中學 B」切換專屬結尾扣連，令兩間心儀中學考官都倍感誠意！" },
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

  function makeLangData() {
    return { scriptText: "", tokens: [], redWords: [], totalReads: 0, lastAccPct: 0, coachNote: "", polishMeta: null };
  }

  function makeSchoolSlots() {
    return {
      A: { schoolName: "", focusTags: [FOCUS_TAGS[0]], en: makeLangData(), zh: makeLangData() },
      B: { schoolName: "", focusTags: [FOCUS_TAGS[1]], en: makeLangData(), zh: makeLangData() }
    };
  }

  var si = {
    lang: "en",
    zhDialect: "yue",
    tab: "read",
    activeSlot: "base",   // 'base' | 'A' | 'B'
    polishSlot: "A",      // 'A' | 'B'
    penguinOn: localStorage.getItem(PENGUIN_KEY) === "on",
    sfxOn: localStorage.getItem(SFX_KEY) !== "off",
    base: { en: makeLangData(), zh: makeLangData() },
    schoolSlots: makeSchoolSlots(),
    stampsByDate: {},
    lastReadDate: "",
    quoteIdx: 0,
    recMode: null
  };

  function getSlotData(slotKey, langKey) {
    var lk = langKey === "zh" ? "zh" : "en";
    if (slotKey === "A" || slotKey === "B") return si.schoolSlots[slotKey][lk];
    return si.base[lk];
  }
  function curSlot() { return getSlotData(si.activeSlot, si.lang); }
  function shortSchool(name) {
    var s = String(name || "").trim();
    return s ? s.split(" (")[0].slice(0, 14) : "";
  }
  function slotLabel(slotKey) {
    if (slotKey === "base") return "📌 通用原稿";
    var sn = shortSchool(si.schoolSlots[slotKey] && si.schoolSlots[slotKey].schoolName);
    return "🏫 中學 " + slotKey + (sn ? ("：" + sn) : "（未設定）");
  }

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

  function tokenizeData(slotObj, langKey) {
    var prevMap = {};
    (slotObj.tokens || []).forEach(function (t) { if (t.isWord && t.status !== "neutral") prevMap[t.clean] = { status: t.status, tip: t.tip }; });
    var redLookup = {};
    (slotObj.redWords || []).forEach(function (rw) {
      var w = String(typeof rw === "string" ? rw : (rw.word || "")).trim();
      var tp = (typeof rw === "object" && rw.tip) ? rw.tip : "";
      if (!w) return;
      if (langKey === "zh") Array.from(w).forEach(function (ch) { if (/[\u3400-\u9FFF]/.test(ch)) redLookup[ch] = tp; });
      else redLookup[w.toLowerCase()] = tp;
    });
    var defSt = (Number(slotObj.totalReads || 0) > 0 && Number(slotObj.lastAccPct || 0) > 0) ? "green" : "neutral";
    var text = String(slotObj.scriptText || ""), out = [];
    if (langKey === "zh") {
      (text.match(/[\u3400-\u9FFF]|[A-Za-z0-9]+|\s+|[^\u3400-\u9FFFA-Za-z0-9\s]+/g) || []).forEach(function (seg) {
        if (/^[\u3400-\u9FFF]$/.test(seg) || /^[A-Za-z0-9]+$/.test(seg)) {
          var ck = /^[A-Za-z0-9]+$/.test(seg) ? seg.toLowerCase() : seg;
          out.push({ raw: seg, clean: ck, isWord: true, isZh: /^[\u3400-\u9FFF]$/.test(seg), status: redLookup.hasOwnProperty(ck) ? "red" : (prevMap[ck] ? prevMap[ck].status : defSt), tip: redLookup[ck] || (prevMap[ck] ? prevMap[ck].tip : "") });
        } else out.push({ raw: seg, clean: "", isWord: false, isZh: false, status: "neutral", tip: "" });
      });
    } else {
      text.split(/(\s+)/).forEach(function (seg) {
        if (!seg) return;
        if (/^\s+$/.test(seg)) { out.push({ raw: seg, clean: "", isWord: false, status: "neutral", tip: "" }); return; }
        var cl = seg.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, "").toLowerCase();
        if (!cl) out.push({ raw: seg, clean: "", isWord: false, status: "neutral", tip: "" });
        else out.push({ raw: seg, clean: cl, isWord: true, status: redLookup.hasOwnProperty(cl) ? "red" : (prevMap[cl] ? prevMap[cl].status : defSt), tip: redLookup[cl] || (prevMap[cl] ? prevMap[cl].tip : "") });
      });
    }
    slotObj.tokens = out;
  }

  function tokenizeAll() {
    ["en", "zh"].forEach(function (lk) {
      tokenizeData(si.base[lk], lk);
      SLOT_KEYS.forEach(function (sk) { tokenizeData(si.schoolSlots[sk][lk], lk); });
    });
  }

  function packLang(d) {
    return { scriptText: d.scriptText || "", redWords: d.redWords || [], totalReads: d.totalReads || 0, lastAccPct: d.lastAccPct || 0, polishMeta: d.polishMeta || null };
  }
  function unpackLang(src, dst) {
    if (!src) return;
    dst.scriptText = String(src.scriptText || src.script || "");
    dst.redWords = Array.isArray(src.redWords) ? src.redWords.map(function (x) { return typeof x === "string" ? { word: x, tip: "" } : x; }) : [];
    dst.totalReads = Number(src.totalReads || 0);
    dst.lastAccPct = Number(src.lastAccPct || 0);
    dst.polishMeta = src.polishMeta || null;
  }

  function serializeSchoolSlots() {
    var out = { activeSlot: si.activeSlot, polishSlot: si.polishSlot };
    SLOT_KEYS.forEach(function (sk) {
      var s = si.schoolSlots[sk];
      out[sk] = { schoolName: s.schoolName || "", focusTags: s.focusTags || [FOCUS_TAGS[0]], en: packLang(s.en), zh: packLang(s.zh) };
    });
    return out;
  }

  function hydrateSchoolSlots(raw) {
    if (!raw || typeof raw !== "object") return;
    if (raw.activeSlot && /^(base|A|B)$/.test(raw.activeSlot)) si.activeSlot = raw.activeSlot;
    if (raw.polishSlot && /^(A|B)$/.test(raw.polishSlot)) si.polishSlot = raw.polishSlot;
    SLOT_KEYS.forEach(function (sk) {
      var incoming = raw[sk];
      if (!incoming) return;
      si.schoolSlots[sk].schoolName = String(incoming.schoolName || si.schoolSlots[sk].schoolName || "");
      if (Array.isArray(incoming.focusTags) && incoming.focusTags.length) si.schoolSlots[sk].focusTags = incoming.focusTags;
      unpackLang(incoming.en, si.schoolSlots[sk].en);
      unpackLang(incoming.zh, si.schoolSlots[sk].zh);
    });
  }

  function totalReadsLang(lk) {
    var sum = Number(si.base[lk].totalReads || 0);
    SLOT_KEYS.forEach(function (sk) { sum += Number(si.schoolSlots[sk][lk].totalReads || 0); });
    return sum;
  }
  function bestAccLang(lk) {
    var best = Number(si.base[lk].lastAccPct || 0);
    SLOT_KEYS.forEach(function (sk) { best = Math.max(best, Number(si.schoolSlots[sk][lk].lastAccPct || 0)); });
    return best;
  }

  function saveLocal() {
    try {
      localStorage.setItem(currentUserKey(), JSON.stringify({
        zhDialect: si.zhDialect, stampsByDate: si.stampsByDate, lastReadDate: si.lastReadDate,
        base: { en: packLang(si.base.en), zh: packLang(si.base.zh) },
        schoolSlots: serializeSchoolSlots()
      }));
    } catch (_) {}
  }

  function loadLocal() {
    si.base = { en: makeLangData(), zh: makeLangData() };
    si.schoolSlots = makeSchoolSlots();
    si.activeSlot = "base"; si.polishSlot = "A"; si.stampsByDate = {}; si.lastReadDate = "";
    try {
      var d = JSON.parse(localStorage.getItem(currentUserKey()) || "{}");
      si.zhDialect = d.zhDialect === "cmn" ? "cmn" : "yue";
      si.stampsByDate = (d.stampsByDate && typeof d.stampsByDate === "object") ? d.stampsByDate : {};
      si.lastReadDate = String(d.lastReadDate || "");
      if (d.base) { unpackLang(d.base.en, si.base.en); unpackLang(d.base.zh, si.base.zh); }
      hydrateSchoolSlots(d.schoolSlots);
    } catch (_) {}
    tokenizeAll();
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
        if (p.scriptEn) si.base.en.scriptText = p.scriptEn;
        if (p.scriptZh) si.base.zh.scriptText = p.scriptZh;
        if (Array.isArray(p.redWordsEn)) si.base.en.redWords = p.redWordsEn.map(function (x) { return typeof x === "string" ? { word: x, tip: "" } : x; });
        if (Array.isArray(p.redWordsZh)) si.base.zh.redWords = p.redWordsZh.map(function (x) { return typeof x === "string" ? { word: x, tip: "" } : x; });
        si.base.en.totalReads = Math.max(si.base.en.totalReads, Number(p.totalReadsEn || 0));
        si.base.zh.totalReads = Math.max(si.base.zh.totalReads, Number(p.totalReadsZh || 0));
        si.base.en.lastAccPct = Number(p.accEnPct || si.base.en.lastAccPct || 0);
        si.base.zh.lastAccPct = Number(p.accZhPct || si.base.zh.lastAccPct || 0);
        if (p.schoolSlots && typeof p.schoolSlots === "object") hydrateSchoolSlots(p.schoolSlots);
        else if (p.targetSchool && !si.schoolSlots.A.schoolName) si.schoolSlots.A.schoolName = p.targetSchool;
        var incSt = p.stampsByDate || {};
        Object.keys(incSt).forEach(function (dt) {
          var cur = si.stampsByDate[dt], incA = Number((incSt[dt] && incSt[dt].acc) || 0);
          si.stampsByDate[dt] = { acc: cur ? Math.max(Number(cur.acc || 0), incA) : incA, ts: (incSt[dt] && incSt[dt].ts) || (cur && cur.ts) || 0 };
        });
        si.lastReadDate = p.lastReadDate || si.lastReadDate;
        tokenizeAll();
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
        scriptEn: si.base.en.scriptText,
        scriptZh: si.base.zh.scriptText,
        schoolSlots: serializeSchoolSlots(),
        totalReadsEn: totalReadsLang("en"),
        totalReadsZh: totalReadsLang("zh"),
        lastReadDate: si.lastReadDate,
        accEnPct: bestAccLang("en"),
        accZhPct: bestAccLang("zh"),
        greenCount: greenCnt || 0,
        redWordsEn: curSlot() && si.lang === "en" ? curSlot().redWords : si.base.en.redWords,
        redWordsZh: curSlot() && si.lang === "zh" ? curSlot().redWords : si.base.zh.redWords,
        stampsByDate: si.stampsByDate
      });
    } catch (_) {}
  }

  var ACADEMIC_MEDALS = [
    { min: 0, icon: "🌱", title: "勇敢開口徽章 · Confident Starter", desc: "踏出第一步開口朗讀，已經贏咗最關鍵嘅起跑線！" },
    { min: 3, icon: "🥉", title: "清晰咬字銅章 · Clear Speaker", desc: "累積 3 日蓋印！尾音與節奏越來越穩定自然！" },
    { min: 7, icon: "🥈", title: "從容演說銀章 · Poised Communicator", desc: "累積 7 日蓋印！一分鐘自介流暢淡定、毫不死背！" },
    { min: 14, icon: "👑", title: "升中面試金章 · S1 Interview Master", desc: "累積 14 日蓋印！中英雙語自信閃耀，隨時準備好入場！" }
  ];

  function prevYmd(ymd) {
    var m = String(ymd || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    var dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0));
    dt.setUTCDate(dt.getUTCDate() - 1);
    return dt.toISOString().slice(0, 10);
  }

  function computeStampStats() {
    var map = si.stampsByDate || {};
    var dates = Object.keys(map).filter(function (k) { return /^\d{4}-\d{2}-\d{2}$/.test(k); }).sort();
    var today = todayHkt();
    var stampedToday = Boolean(map[today]);
    var streak = 0;
    var cur = stampedToday ? today : prevYmd(today);
    while (cur && map[cur] && streak < 3650) {
      streak++;
      cur = prevYmd(cur);
    }
    var cnt = dates.length;
    var curMedal = ACADEMIC_MEDALS[0], nextMedal = null;
    ACADEMIC_MEDALS.forEach(function (md) {
      if (cnt >= md.min) curMedal = md;
      else if (!nextMedal) nextMedal = md;
    });
    return {
      dates: dates,
      totalStamps: cnt,
      streak: streak,
      stampedToday: stampedToday,
      todayAcc: stampedToday ? Number(map[today].acc || 0) : 0,
      curMedal: curMedal,
      nextMedal: nextMedal
    };
  }

  function activeTier() {
    var cnt = Object.keys(si.stampsByDate || {}).length, pick = TIERS[0];
    TIERS.forEach(function (t) { if (cnt >= t.min) pick = t; });
    return pick;
  }

  function renderHeroQuote() {
    var q = QUOTES[si.quoteIdx % QUOTES.length];
    var jpEl = document.getElementById("s1-si-qjp"), enEl = document.getElementById("s1-si-qen"), acEl = document.getElementById("s1-si-acad-q");
    var txt = si.lang === "zh" ? q.zh : q.en;
    if (jpEl) jpEl.textContent = "「" + q.jp + "」";
    if (enEl) enEl.textContent = txt;
    if (acEl) acEl.textContent = "💡 " + txt;
  }

  var renderAll = function () {};
  W.S1SelfIntroCore_ = {
    si: si, SLOT_KEYS: SLOT_KEYS, getSlotData: getSlotData, curSlot: curSlot,
    shortSchool: shortSchool, slotLabel: slotLabel,
    totalReadsLang: totalReadsLang, bestAccLang: bestAccLang,
    ACADEMIC_MEDALS: ACADEMIC_MEDALS, computeStampStats: computeStampStats,
    esc: esc, todayHkt: todayHkt,
    QUOTES: QUOTES, TIERS: TIERS, SCHOOL_PRESETS: SCHOOL_PRESETS, FOCUS_TAGS: FOCUS_TAGS,
    PENGUIN_KEY: PENGUIN_KEY, SFX_KEY: SFX_KEY,
    playChime: playChime, playPenguinCheer: playPenguinCheer,
    tokenizeData: tokenizeData, tokenizeAll: tokenizeAll, saveLocal: saveLocal,
    syncFromCloud: syncFromCloud, pushToCloud: pushToCloud,
    activeTier: activeTier, renderHeroQuote: renderHeroQuote,
    setRenderAll: function (fn) { renderAll = fn; }
  };
})(window);
