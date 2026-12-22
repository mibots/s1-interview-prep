// ============================================================================
// S1 INTERVIEW PREP · ZERO-LAYOUT-CHANGE UPGRADE ENGINE (M1–M8, v4.0)
// Hooks cleanly into mibots/s1-interview-prep without altering any page layout
// ============================================================================
(function (W) {
  "use strict";

  var CLOUD_KEY = "hcy_s1_cloud_sess_v4";
  var CARTOON_KEY = "hcy_s1_cartoon_v4";
  var cloudSession = null; // { user, role, token, sheetUrl }
  var attemptsByQ = {};
  var cloudNotes = [];
  var customQuestions = [];
  var activeRecDrawer = null;
  var followUpByQ = {};
  var preferUnpracticed = true;

  function esc(s) {
    return String(s === null || s === undefined ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  async function apiPost(payload) {
    var r = await fetch(W.S1Voice.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    return await r.json();
  }

  // ---------- M6: Enrich Question Bank on Load ----------
  function injectM6Data() {
    var ex = W.S1_EXTRA_DATA;
    if (!ex || !W.DATA) return;
    if (ex.mathS1_9 && !W.DATA.math.some(function (q) { return q.id === "math-s1-9"; })) {
      W.DATA.math.splice(21, 0, ex.mathS1_9);
    }
    (ex.extraScienceInquiry || []).forEach(function (sq) {
      if (!W.DATA.science.some(function (q) { return q.id === sq.id; })) W.DATA.science.push(sq);
    });
  }

  function findQuestion(qid) {
    var subs = ["chinese", "english", "math", "science"];
    for (var i = 0; i < subs.length; i++) {
      var arr = W.DATA[subs[i]] || [];
      for (var j = 0; j < arr.length; j++) {
        if (arr[j].id === qid) return { q: arr[j], sub: subs[i] };
      }
    }
    return null;
  }

  // ---------- M8: Cartoon OFF/ON Toggle (Default OFF = 100% Pure Watercolor) ----------
  function initCartoonToggle() {
    var cur = localStorage.getItem(CARTOON_KEY) === "on" ? "on" : "off";
    document.body.setAttribute("data-cartoon", cur);
    var btn = document.getElementById("cartoon-toggle-btn");
    if (btn) {
      btn.classList.toggle("on", cur === "on");
      btn.innerHTML = cur === "on" ? "🎨 卡通: ON" : "🎨 卡通: OFF";
    }
  }
  function toggleCartoon() {
    var next = document.body.getAttribute("data-cartoon") === "on" ? "off" : "on";
    localStorage.setItem(CARTOON_KEY, next);
    initCartoonToggle();
  }

  // ---------- M1: Cloud Login & Real-Time Cross-Device Sync ----------
  function loadSavedCloudSession() {
    try {
      var raw = localStorage.getItem(CLOUD_KEY);
      if (raw) cloudSession = JSON.parse(raw);
    } catch (_) { cloudSession = null; }
    if (cloudSession && cloudSession.user) {
      W.setCurrentUserFromCloud_(cloudSession.user, cloudSession.role);
    } else {
      W.setCurrentUserFromCloud_(null, null);
    }
  }

  async function bootstrapCloud() {
    var bootToken = cloudSession ? cloudSession.token : "";
    try {
      var res = await apiPost({ action: "s1_bootstrap", token: bootToken });
      if (!res || !res.ok) return;
      cloudNotes = res.notes || [];
      applyCustomQuestions(res.customQuestions || []);
      var curToken = cloudSession ? cloudSession.token : "";
      if (curToken === bootToken) {
        if (cloudSession && !res.authenticated) {
          cloudSession = null;
          localStorage.removeItem(CLOUD_KEY);
          W.setCurrentUserFromCloud_(null, null);
        } else if (res.authenticated && res.role === "student") {
          attemptsByQ = res.attemptsByQ || {};
          W.setPracticedFromCloud_(res.practiced || []);
        }
      }
      renderSubjectNotesAccordions();
      W.initFilters();
      W.renderCurrentLists();
      W.updateAllProgress();
      if (W.S1SelfIntro) W.S1SelfIntro.onUserChange();
    } catch (_) {}
  }

  function applyCustomQuestions(cqs) {
    customQuestions = cqs || [];
    customQuestions.forEach(function (cq) {
      var arr = W.DATA[cq.subject];
      if (arr && !arr.some(function (x) { return x.id === cq.id; })) {
        if (cq.subject === "math") { cq.unitId = "S1-04"; cq.old = true; }
        arr.unshift(cq);
      }
    });
  }

  async function loginCloud(username, password) {
    var msgEl = document.getElementById("auth-msg");
    var btn = document.getElementById("auth-submit-btn");
    if (msgEl) { msgEl.className = "auth-msg"; msgEl.textContent = "⏳ 正在連接雲端驗證…"; }
    if (btn) btn.disabled = true;
    try {
      var res = await apiPost({ action: "s1_login", username: username, password: password });
      if (btn) btn.disabled = false;
      if (!res || !res.ok) {
        if (msgEl) msgEl.textContent = (res && res.message) || "帳號或密碼不正確，請重試。";
        return false;
      }
      cloudSession = { user: res.user, role: res.role, token: res.token, sheetUrl: res.sheetUrl || "" };
      localStorage.setItem(CLOUD_KEY, JSON.stringify(cloudSession));
      if (res.role === "student") {
        attemptsByQ = res.attemptsByQ || {};
        W.setPracticedFromCloud_(res.practiced || []);
      }
      W.setCurrentUserFromCloud_(res.user, res.role);
      W.renderCurrentLists();
      W.updateAllProgress();
      W.closeAuthModal();
      if (W.S1SelfIntro) W.S1SelfIntro.onUserChange();
      if (res.role === "admin") {
        W.switchPage("teacher");
        if (W.S1CloudTeacher) W.S1CloudTeacher.load();
      }
      return true;
    } catch (_) {
      if (btn) btn.disabled = false;
      if (msgEl) msgEl.textContent = "網絡連線異常，請稍後再試。";
      return false;
    }
  }

  function logoutCloud() {
    W.S1Voice.stopAudio();
    if (W.S1Voice.cancelRecording) W.S1Voice.cancelRecording();
    cloudSession = null;
    attemptsByQ = {};
    localStorage.removeItem(CLOUD_KEY);
    W.setCurrentUserFromCloud_(null, null);
    W.renderCurrentLists();
    W.updateAllProgress();
    W.closeAuthModal();
    if (W.S1SelfIntro) W.S1SelfIntro.onUserChange();
    if (W.getAppState_().currentPage === "teacher") W.switchPage("home");
  }

  async function syncPracticedToCloud(idsArr) {
    if (cloudSession && cloudSession.role === "student") {
      try { await apiPost({ action: "s1_toggle_practiced", token: cloudSession.token, practiced: idsArr }); } catch (_) {}
    }
  }

  // ---------- M2: Studio British RP & Native Cantonese/Putonghua TTS ----------
  function speakCloud(text, role, isMath, btnEl, langMode) {
    W.S1Voice.setRate(Math.min(1.08, Math.max(0.72, (W.getAppState_().ttsRate || 0.72) + 0.16)));
    W.S1Voice.playCloudTts({
      text: text,
      langMode: langMode || "en",
      voiceRole: role === "answer" ? "model" : "examiner",
      isMath: Boolean(isMath),
      btn: btnEl || null,
      token: cloudSession ? cloudSession.token : ""
    });
  }

  function speakByQid(btnEl, qid, langMode, part) {
    var f = findQuestion(qid);
    if (!f) return;
    var q = f.q;
    var txt = "";
    if (part === "q") txt = langMode === "en" ? q.qEn : q.qZh;
    else if (part === "a") {
      if (q.bank) txt = langMode === "en" ? (q.bank.s.join(". ") + ". Answer: " + q.bank.a) : ((q.bank.sz || q.bank.s).join("。") + "。答案係 " + (q.bank.az || q.bank.a));
      else txt = langMode === "en" ? (q.answerEn || q.answer) : (q.answerZh || q.answer);
    }
    speakCloud(txt, part === "a" ? "answer" : "question", f.sub === "math", btnEl, langMode);
  }

  // ---------- M3 & M4: Collapsible AI Examiner & 1920x1040 HiDPI GIF Drawers ----------
  function buildAttemptHtml(qid, a) {
    var sc = a.scores || {};
    var fu = a.followUpQuestion
      ? '<div class="s1-fu-box"><div><strong>🎯 考官即場追問：</strong>' + esc(a.followUpQuestion) + '</div>' +
        '<div style="margin-top:0.38rem;display:flex;gap:0.4rem;flex-wrap:wrap;">' +
        '<button type="button" class="tts-btn" onclick="S1Upgrade.speakRaw(this,' + esc(JSON.stringify(a.followUpQuestion)) + ')">🔊 聽追問</button>' +
        '<button type="button" class="action-btn-sm" onclick="S1Upgrade.setFollowUp(\'' + esc(qid) + '\',' + esc(JSON.stringify(a.followUpQuestion)) + ')">🎙️ 即場回答呢條追問</button></div></div>'
      : "";
    var enhHtml = a.enhancedReply
      ? '<div style="font-size:0.84rem;color:#0F172A;background:#F0FDFA;border:1px solid #99F6E4;border-left:4px solid #0F766E;padding:0.48rem 0.68rem;border-radius:7px;margin-top:0.38rem;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:0.4rem;flex-wrap:wrap;margin-bottom:0.25rem;">' +
            '<strong style="color:#0F766E;">按你的作答優化版本（Enhanced Reply）：</strong>' +
            '<button type="button" class="tts-btn" style="padding:0.18rem 0.55rem;font-size:0.75rem;" onclick="S1Upgrade.speakRaw(this,' + esc(JSON.stringify(a.enhancedReply)) + ',null,\'answer\')">🔊 聽優化示範</button>' +
          '</div>' +
          '<div style="line-height:1.58;">' + esc(a.enhancedReply) + '</div>' +
          (a.enhancedReplyNotes ? '<div style="font-size:0.77rem;color:#475569;margin-top:0.26rem;">修改重點：' + esc(String(a.enhancedReplyNotes).replace(/`/g, "")) + '</div>' : '') +
        '</div>'
      : "";
    return '<div class="s1-att-card">' +
      '<div class="s1-att-head"><span>第 #' + esc(a.attemptNumber) + ' 次作答 · ' + esc(a.timestamp || "剛剛") + '</span>' +
      '<span class="s1-score-pill">總分 ' + esc(sc.total) + ' / 15（內容 ' + esc(sc.content) + '·結構 ' + esc(sc.structure) + '·表達 ' + esc(sc.delivery) + '）</span></div>' +
      (a.methodsDetected ? '<div style="font-size:0.77rem;color:#1D4ED8;font-weight:700;margin-bottom:0.3rem;">識別結構：' + esc(a.methodsDetected) + '</div>' : '') +
      '<div style="font-size:0.83rem;background:#F8FAFC;padding:0.42rem 0.62rem;border-radius:7px;margin-bottom:0.38rem;"><strong>你的作答：</strong>' + esc(a.transcript || "（未偵測到清晰語音）") + '</div>' +
      '<div style="font-size:0.85rem;color:#0F172A;margin-bottom:0.3rem;"><strong>診斷評語：</strong>' + esc(a.uniqueComment) + '</div>' +
      (a.strengths ? '<div style="font-size:0.82rem;color:#15803D;background:#F0FDF4;border:1px solid #BBF7D0;padding:0.38rem 0.62rem;border-radius:7px;margin-top:0.32rem;"><strong>表現重點：</strong>' + esc(a.strengths) + '</div>' : '') +
      (a.roomToImprove ? '<div style="font-size:0.83rem;color:#9A3412;background:#FFF7ED;border:1px solid #FED7AA;border-left:4px solid #EA580C;padding:0.44rem 0.65rem;border-radius:7px;margin-top:0.35rem;white-space:pre-line;"><strong>問題與修正建議：</strong>' + esc(a.roomToImprove) + '</div>' : '') +
      enhHtml +
      fu + '</div>';
  }

  function buildGifStageHtml(vis, boxId) {
    var stepsGrid = (vis.steps && vis.steps.length)
      ? '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:0.45rem;margin-top:0.55rem;">' +
        vis.steps.map(function (st) {
          return '<div style="background:#F8FAFC;border:1px solid #CBD5E1;border-left:3.5px solid #0284C7;border-radius:7px;padding:0.42rem 0.62rem;font-size:0.8rem;line-height:1.45;">' +
            '<strong style="color:#0369A1;">' + esc(st.step) + '. </strong>' + esc(st.captionZh) +
            (st.captionEn ? '<div style="font-size:0.74rem;color:#64748B;margin-top:0.12rem;">' + esc(st.captionEn) + '</div>' : '') +
          '</div>';
        }).join("") + '</div>'
      : '';
    return '<div class="s1-vis-box" id="' + boxId + '">' +
      '<div class="s1-vis-head"><strong>📊 圖解：' + esc(vis.titleZh) + '</strong><span style="font-size:0.75rem;color:#475569;font-weight:600;">點擊圖片放大</span></div>' +
      '<div class="s1-vis-imgwrap" onclick="S1Upgrade.zoomImg(this.querySelector(\'img\').src)" title="點擊放大檢視"><img src="' + esc(vis.gif) + '?v=20261221clean" alt="' + esc(vis.titleZh) + '" loading="lazy"/></div>' +
      '<div class="s1-vis-cap">' + (vis.keyFormula ? '<div style="font-family:monospace;font-weight:700;color:#0369A1;">' + esc(vis.keyFormula) + '</div>' : '') + '<div class="s1-vcap-txt">' + esc(vis.interviewTakeawayZh) + '</div></div>' +
      stepsGrid + '</div>';
  }

  function buildCardAddonsHtml(q, subject, uid) {
    var qid = q.id;
    var atts = (attemptsByQ[qid] || []).slice().reverse();
    var vis = (subject === "science" || subject === "math") && W.S1_VISUAL_MATCHER ? W.S1_VISUAL_MATCHER(q) : null;
    var hasHiDpiGif = vis && vis.type === "gif";
    var aiId = "aidw-" + uid + "-" + qid;
    var gifId = "gifdw-" + uid + "-" + qid;

    var isSelfIntroQ = qid === "eng-1" || qid === "chi-1";
    var siLang = qid === "chi-1" ? "zh" : "en";
    var btnsHtml =
      (isSelfIntroQ ? '<button type="button" class="toggle-answer-btn s1-si-jump-btn" style="background:#ECFDF5;border-color:#6EE7B7;color:#065F46;" onclick="S1SelfIntro.openStudio(\'' + siLang + '\',\'read\')">🪪 自我介紹改稿與逐字發音專區</button>' : '') +
      '<button type="button" class="toggle-answer-btn s1-ai-btn" onclick="S1Upgrade.toggleBox(\'' + aiId + '\')">🎙️ AI 考官練習' + (atts.length ? ' (' + atts.length + ')' : '') + '</button>' +
      (hasHiDpiGif ? '<button type="button" class="toggle-answer-btn s1-gif-btn" onclick="S1Upgrade.toggleBox(\'' + gifId + '\')">📊 重點圖解</button>' : '');

    var drawersHtml =
      (hasHiDpiGif ? '<div class="s1-collapse-drawer" id="' + gifId + '">' + buildGifStageHtml(vis, "vstage-" + uid + "-" + qid) + '</div>' : '') +
      '<div class="s1-collapse-drawer s1-ai-drawer" id="' + aiId + '">' +
        '<div id="' + aiId + '-fu" style="display:none;background:#FEF3C7;border:1px solid #FCD34D;padding:0.45rem 0.7rem;border-radius:8px;margin-bottom:0.55rem;font-size:0.82rem;font-weight:600;"></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:0.6rem;">' +
          '<button type="button" class="s1-rec-btn" id="' + aiId + '-rec" onclick="S1Upgrade.toggleMic(\'' + esc(qid) + '\',\'' + subject + '\',\'' + aiId + '\')">🎙️ 開始錄音作答</button>' +
          '<span id="' + aiId + '-st" style="font-size:0.81rem;color:#334155;font-weight:600;">錄音或打字作答後，系統會提供精準診斷、按你作答改寫的優化版本及追問。</span>' +
        '</div>' +
        '<audio id="' + aiId + '-aud" controls style="display:none;width:100%;height:34px;margin-bottom:0.5rem;"></audio>' +
        '<textarea class="s1-ai-ta" id="' + aiId + '-ta" placeholder="亦可直接輸入你的口述作答內容或解題步驟，按下方提交…"></textarea>' +
        '<button type="button" class="primary-btn" style="padding:0.44rem 0.95rem;font-size:0.83rem;" onclick="S1Upgrade.submitText(\'' + esc(qid) + '\',\'' + subject + '\',\'' + aiId + '\')">✨ 提交文字作答並獲取評語</button>' +
        '<div id="' + aiId + '-hist">' + atts.map(function (a) { return buildAttemptHtml(qid, a); }).join("") + '</div>' +
      '</div>';

    return { btnsHtml: btnsHtml, drawersHtml: drawersHtml };
  }

  W.S1UpgradeCore_ = {
    esc: esc, apiPost: apiPost, findQuestion: findQuestion,
    getSession: function () { return cloudSession; },
    getNotes: function () { return cloudNotes; },
    setNotes: function (n) { cloudNotes = n || []; renderSubjectNotesAccordions(); },
    getCustomQs: function () { return customQuestions; },
    setCustomQs: function (cqs) { applyCustomQuestions(cqs); W.initFilters(); W.renderCurrentLists(); W.updateAllProgress(); },
    attemptsByQ: attemptsByQ, followUpByQ: followUpByQ,
    buildAttemptHtml: buildAttemptHtml, buildGifStageHtml: buildGifStageHtml,
    renderSubjectNotesAccordions: renderSubjectNotesAccordions
  };

  // ---------- M5: Subject-Embedded Collapsible Notes Accordions (0 Extra Top Tabs!) ----------
  function renderSubjectNotesAccordions() {
    var N = W.MR_CHEUNG_6D_NOTES;
    if (!N) return;
    var cat = W.S1_VISUAL_LIST || [];
    var engSlot = document.getElementById("m5-notes-english");
    if (engSlot) {
      engSlot.innerHTML = '<details class="s1-notes-acc"><summary>📘 英文面試答題筆記（自我介紹結構・短答延伸方法・常用應對句）</summary><div class="s1-notes-body">' +
        '<h4 style="margin-bottom:0.55rem;">一分鐘自我介紹五段結構</h4><div class="s1-notes-grid">' +
        N.idCard5Parts.map(function (p) {
          return '<div class="s1-ncard" style="border-top:3px solid ' + p.color + ';"><div style="font-size:0.74rem;font-weight:800;color:' + p.color + ';">' + esc(p.step) + ' · ' + esc(p.titleEn) + '</div><strong>' + esc(p.titleZh) + '</strong><p style="font-size:0.81rem;color:#475569;margin:0.25rem 0;">' + esc(p.guideZh) + '</p><div style="font-size:0.83rem;background:#F8FAFC;padding:0.45rem;border-radius:7px;margin-bottom:0.4rem;">“' + esc(p.sampleEn) + '”</div><button type="button" class="tts-btn" onclick="S1Upgrade.speakRaw(this,' + esc(JSON.stringify(p.sampleEn)) + ',\'en\',\'answer\')">🔊 聽示範</button></div>';
        }).join("") + '</div>' +
        '<h4 style="margin:1rem 0 0.55rem;">英語短答 6 種延伸方法 (Direct → Expand → Wrap-up)</h4><div class="s1-notes-grid">' +
        N.rainbowMethods.map(function (m) {
          return '<div class="s1-ncard" style="background:' + m.bg + ';border-left:4px solid ' + m.color + ';"><div style="font-size:0.75rem;font-weight:800;color:' + m.color + ';">' + esc(m.num) + ' ' + esc(m.nameZh) + '</div><div style="font-size:0.78rem;color:#991B1B;margin:0.2rem 0;">簡短：' + esc(m.weakEn) + '</div><div style="font-size:0.83rem;background:#FFF;padding:0.45rem;border-radius:7px;margin-bottom:0.4rem;">延伸：' + esc(m.strongEn) + '</div><button type="button" class="tts-btn" onclick="S1Upgrade.speakRaw(this,' + esc(JSON.stringify(m.strongEn)) + ',\'en\',\'answer\')">🔊 聽示範</button></div>';
        }).join("") + '</div>' +
        '<h4 style="margin:1rem 0 0.55rem;">聽不清楚或需要思考時的禮貌應對句</h4><div class="s1-notes-grid">' +
        N.rescuePhrases.map(function (r) {
          return '<div class="s1-ncard"><strong>' + esc(r.situationZh) + '</strong><div style="font-size:0.83rem;color:#1D4ED8;margin:0.25rem 0;">“' + esc(r.en) + '”</div><button type="button" class="tts-btn" onclick="S1Upgrade.speakRaw(this,' + esc(JSON.stringify(r.en)) + ',\'en\',\'answer\')">🔊 聽示範</button></div>';
        }).join("") + '</div></div></details>';
    }
    var chiSlot = document.getElementById("m5-notes-chinese");
    if (chiSlot) {
      var cNotes = cloudNotes.map(function (n) {
        return '<div class="s1-ncard"><div style="font-size:0.73rem;color:#0369A1;font-weight:700;">老師補充 · ' + esc(n.category) + '</div><strong>' + esc(n.titleZh) + '</strong><p style="font-size:0.82rem;margin-top:0.2rem;">' + esc(n.summaryZh) + '</p></div>';
      }).join("");
      chiSlot.innerHTML = '<details class="s1-notes-acc"><summary>📘 中文面試與小組討論答題框架</summary><div class="s1-notes-body"><div class="s1-notes-grid">' +
        N.chineseFrameworks.map(function (f) { return '<div class="s1-ncard"><strong>' + esc(f.title) + '</strong><p style="font-size:0.82rem;color:#334155;margin-top:0.25rem;">' + esc(f.body) + '</p></div>'; }).join("") + cNotes + '</div></div></details>';
    }
    var sciSlot = document.getElementById("m5-notes-science");
    if (sciSlot) {
      var sGifs = cat.filter(function (g) { return g.domain === "science"; });
      sciSlot.innerHTML = '<details class="s1-notes-acc"><summary>📘 初中科學重點圖解筆記（浮力・折射・電路・對流・燃燒・粒子・滲透・光合・酸鹼・壓強・熱傳遞・公平測試）</summary><div class="s1-notes-body">' +
        sGifs.map(function (g) { return buildGifStageHtml(g, "m5sci-" + g.id); }).join("") + '</div></details>';
    }
    var mathSlot = document.getElementById("m5-notes-math");
    if (mathSlot) {
      var mGifs = cat.filter(function (g) { return g.domain === "math"; });
      mathSlot.innerHTML = '<details class="s1-notes-acc"><summary>📘 數學口述解題圖解筆記（連續百分數・餘下分數・假設法與方程・正六邊形密鋪）</summary><div class="s1-notes-body">' +
        mGifs.map(function (g) { return buildGifStageHtml(g, "m5math-" + g.id); }).join("") + '</div></details>';
    }
  }

  W.S1Upgrade = {
    init: function () {
      injectM6Data();
      initCartoonToggle();
      loadSavedCloudSession();
      renderSubjectNotesAccordions();
      if (W.S1SelfIntro) W.S1SelfIntro.init();
      bootstrapCloud();
    },
    toggleCartoon: toggleCartoon,
    loginCloud: loginCloud,
    quickDemoLogin: function () { loginCloud("student", "1234"); },
    logoutCloud: logoutCloud,
    syncPracticed: syncPracticedToCloud,
    speakCloud: speakCloud,
    speakByQid: speakByQid,
    speakRaw: function (btn, txt, lm, role) {
      var lang = lm || (/[\u4e00-\u9fff]/.test(txt) ? "yue" : "en");
      speakCloud(txt, role || "question", false, btn, lang);
    },
    buildCardAddonsHtml: buildCardAddonsHtml,
    toggleBox: function (id) { var el = document.getElementById(id); if (el) el.classList.toggle("open"); },
    setStep: function (boxId, stepNum, btn) {
      var box = document.getElementById(boxId); if (!box) return;
      var spec = JSON.parse(box.getAttribute("data-vis") || "{}");
      box.querySelectorAll(".s1-vstep").forEach(function (b) { b.classList.remove("active"); });
      if (btn) btn.classList.add("active");
      var img = box.querySelector("img"), cap = box.querySelector(".s1-vcap-txt");
      if (stepNum === 0) { img.src = spec.gif; if (cap) cap.textContent = spec.takeawayZh || ""; }
      else { var st = (spec.steps || [])[stepNum - 1]; if (st) { img.src = st.img; if (cap) cap.textContent = "Step " + st.step + "/4：" + st.captionZh + " (" + st.captionEn + ")"; } }
    },
    zoomImg: function (src) {
      var bd = document.getElementById("s1-lightbox");
      if (bd && src) { document.getElementById("s1-lightbox-img").src = src; bd.classList.add("open"); }
    },
    isPreferUnpracticed: function () {
      var cb = document.getElementById("mock-unpracticed-cb");
      return cb ? cb.checked : preferUnpracticed;
    }
  };
})(window);
