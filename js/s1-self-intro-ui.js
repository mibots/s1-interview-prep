// ============================================================================
// S1 INTERVIEW PREP · BILINGUAL SELF-INTRO UI + FIRST-ROUND SCHOOL A/B SLOTS (v4.3)
// ============================================================================
(function (W) {
  "use strict";

  var C = W.S1SelfIntroCore_;
  var si = C.si, esc = C.esc;
  var inspectedIdx = -1;
  var selfAudioMap = {};
  var attemptAudioMap = {};
  var justStampedInfo = null;

  function ttsLang() { return si.lang === "zh" ? si.zhDialect : "en"; }
  function audKey() { return si.lang + "_" + si.activeSlot; }
  function countText(txt, langKey) {
    var s = String(txt || "").trim();
    if (!s) return 0;
    return langKey === "zh" ? s.replace(/\s+/g, "").length : s.split(/\s+/).length;
  }

  function requireLogin(msg) {
    var sess = W.S1UpgradeCore_ && W.S1UpgradeCore_.getSession ? W.S1UpgradeCore_.getSession() : null;
    if (sess && sess.token) return sess;
    if (W.openAuthModal) W.openAuthModal();
    var m = document.getElementById("auth-msg");
    if (m) m.textContent = msg || "請先登入學生帳戶以使用雲端同步及 AI 發音與改稿功能。";
    return null;
  }

  function buildVersionBarHtml(prefixText) {
    var keys = ["base", "A", "B"];
    var pills = keys.map(function (k) {
      var d = C.getSlotData(k, si.lang);
      var hasTxt = Boolean(d && d.scriptText && d.scriptText.trim());
      var lbl = C.slotLabel(k) + (hasTxt ? " ✓" : "");
      return '<button type="button" class="s1-ver-pill ' + (si.activeSlot === k ? "active" : "") + '" data-vslot="' + k + '" onclick="S1SelfIntro.selectActiveSlot(\'' + k + '\')">' + esc(lbl) + '</button>';
    }).join("");
    return '<div class="s1-ver-bar"><span style="font-size:0.79rem;font-weight:700;color:#475569;margin-right:0.2rem;">' + esc(prefixText || "練習版本切換：") + '</span>' + pills + '</div>';
  }

  function mountShell() {
    var host = document.getElementById("s1-self-intro-mount");
    if (!host || host.dataset.mounted === "1") return;
    host.dataset.mounted = "1";
    host.innerHTML =
      '<div class="s1-si-studio" id="s1-si-studio" data-penguin="off">' +
        '<div class="s1-si-topbar">' +
          '<div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">' +
            '<div class="s1-si-lang-group" role="group" aria-label="自我介紹語言">' +
              '<button type="button" class="s1-si-lang-btn active" id="si-lbtn-en" onclick="S1SelfIntro.setLang(\'en\')">🇬🇧 英文自介 (English)</button>' +
              '<button type="button" class="s1-si-lang-btn" id="si-lbtn-zh" onclick="S1SelfIntro.setLang(\'zh\')">🇭🇰 中文自介 (Chinese)</button>' +
            '</div>' +
            '<div class="s1-si-dialect-group" id="si-dialect-wrap" style="display:none;">' +
              '<button type="button" class="s1-si-dialect-btn active" id="si-dbtn-yue" onclick="S1SelfIntro.setDialect(\'yue\')">粵語口試</button>' +
              '<button type="button" class="s1-si-dialect-btn" id="si-dbtn-cmn" onclick="S1SelfIntro.setDialect(\'cmn\')">普通話口試</button>' +
            '</div>' +
            '<span class="s1-si-mission" id="s1-si-mission-pill">📅 今日打卡：未完成</span>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;">' +
            '<button type="button" class="s1-si-toggle-btn" id="s1-si-penguin-btn" onclick="S1SelfIntro.togglePenguin()">🐧 正能量企鵝主題: OFF</button>' +
            '<button type="button" class="s1-si-toggle-btn active" id="s1-si-sfx-btn" onclick="S1SelfIntro.toggleSfx()">🔊 音效: ON</button>' +
          '</div>' +
        '</div>' +
        '<div id="s1-stamp-hero-mount"></div>' +
        '<div class="s1-si-penguin-only s1-si-penguin-hero">' +
          '<div class="s1-si-mascot-box" onclick="S1SelfIntro.cheer(\'erai\')" title="點擊打氣！"><img id="s1-si-mascot-img" src="./assets/penguins/clover.png" alt="Positive Penguin"/><span style="font-size:0.66rem;font-weight:800;color:#15803D;">👆 Tap!</span></div>' +
          '<div style="flex:1;min-width:220px;">' +
            '<div style="font-size:0.76rem;font-weight:800;color:#15803D;" id="s1-si-tier-lbl">🍀 Lucky Clover Penguin</div>' +
            '<div style="font-size:0.88rem;font-weight:800;color:#065F46;margin-top:0.15rem;" id="s1-si-qjp"></div>' +
            '<div style="font-size:0.82rem;color:#1E293B;" id="s1-si-qen"></div>' +
            '<div class="s1-si-cheers">' +
              '<button type="button" class="s1-cheer-chip" onclick="S1SelfIntro.cheer(\'erai\')">💮 えら〜い！</button>' +
              '<button type="button" class="s1-cheer-chip" onclick="S1SelfIntro.cheer(\'iko\')">🍀 いこ〜♪</button>' +
              '<button type="button" class="s1-cheer-chip" onclick="S1SelfIntro.cheer(\'ouen\')">📣 応援してるよ！</button>' +
              '<button type="button" class="s1-cheer-chip" onclick="S1SelfIntro.cheer(\'sugoi\')">✨ すご〜い！</button>' +
              '<button type="button" class="s1-cheer-chip" onclick="S1SelfIntro.cheer(\'omajinai\')">🪄 おまじない〜</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="s1-si-tabs">' +
          '<button type="button" class="s1-si-tab active" data-sitab="read" onclick="S1SelfIntro.setTab(\'read\')">🎙️ 朗讀發音批改</button>' +
          '<button type="button" class="s1-si-tab" data-sitab="polish" onclick="S1SelfIntro.setTab(\'polish\')">🏫 心儀中學差距診斷與升級 (A/B)</button>' +
          '<button type="button" class="s1-si-tab" data-sitab="edit" onclick="S1SelfIntro.setTab(\'edit\')">✍️ 輸入／📸 OCR 講稿</button>' +
          '<button type="button" class="s1-si-tab" data-sitab="red" onclick="S1SelfIntro.setTab(\'red\')">🎯 紅字獨立特訓 <span id="s1-si-red-cnt">(0)</span></button>' +
          '<button type="button" class="s1-si-tab" data-sitab="stamps" onclick="S1SelfIntro.setTab(\'stamps\')">💮 自信印章護照 <span id="s1-si-stamp-cnt">(0)</span></button>' +
        '</div>' +
        '<div class="s1-si-panel active" id="s1-sipanel-read"></div>' +
        '<div class="s1-si-panel" id="s1-sipanel-polish"></div>' +
        '<div class="s1-si-panel" id="s1-sipanel-edit"></div>' +
        '<div class="s1-si-panel" id="s1-sipanel-red"></div>' +
        '<div class="s1-si-panel" id="s1-sipanel-stamps"></div>' +
      '</div>';
  }

  function syncChrome() {
    var studio = document.getElementById("s1-si-studio");
    if (!studio) return;
    studio.setAttribute("data-penguin", si.penguinOn ? "on" : "off");
    var slot = C.curSlot();
    var lEn = document.getElementById("si-lbtn-en"), lZh = document.getElementById("si-lbtn-zh");
    if (lEn) lEn.classList.toggle("active", si.lang === "en");
    if (lZh) lZh.classList.toggle("active", si.lang === "zh");
    var dWrap = document.getElementById("si-dialect-wrap");
    if (dWrap) dWrap.style.display = si.lang === "zh" ? "inline-flex" : "none";
    var dYue = document.getElementById("si-dbtn-yue"), dCmn = document.getElementById("si-dbtn-cmn");
    if (dYue) dYue.classList.toggle("active", si.zhDialect === "yue");
    if (dCmn) dCmn.classList.toggle("active", si.zhDialect === "cmn");
    var pBtn = document.getElementById("s1-si-penguin-btn");
    if (pBtn) { pBtn.classList.toggle("active", si.penguinOn); pBtn.textContent = si.penguinOn ? "🐧 正能量企鵝主題: ON" : "🐧 正能量企鵝主題: OFF"; }
    var sBtn = document.getElementById("s1-si-sfx-btn");
    if (sBtn) { sBtn.classList.toggle("active", si.sfxOn); sBtn.textContent = si.sfxOn ? "🔊 音效: ON" : "🔇 音效: OFF"; }
    var stStats = C.computeStampStats();
    var stCnt = stStats.totalStamps;
    var allReads = C.totalReadsLang("en") + C.totalReadsLang("zh");
    var mPill = document.getElementById("s1-si-mission-pill");
    if (mPill) {
      mPill.classList.toggle("done", stStats.stampedToday);
      mPill.textContent = stStats.stampedToday
        ? ("✅ 今日已蓋印" + (stStats.todayAcc ? (" (" + stStats.todayAcc + "%)") : " 💮"))
        : ("📅 今日未蓋印" + (stStats.streak > 0 ? (" · 延續 " + stStats.streak + " 日連勝！") : " · 讀一次即蓋印！"));
    }
    var bTxt = document.getElementById("progress-text-selfintro"), bFill = document.getElementById("progress-fill-selfintro");
    if (bTxt) bTxt.textContent = stCnt + " 枚印章" + (stStats.streak > 0 ? (" · 🔥" + stStats.streak + "日連勝") : "");
    if (bFill) bFill.style.width = Math.min(100, Math.round((stCnt / 14) * 100)) + "%";
    var homeBtn = document.getElementById("home-si-cta-btn");
    if (homeBtn) {
      homeBtn.textContent = stStats.stampedToday
        ? ("✅ 今日自介已蓋印（累計 " + stCnt + " 枚）")
        : (stCnt > 0 ? ("💮 今日自介打卡（已儲 " + stCnt + " 枚印章）") : "💮 每日自我介紹蓋印打卡");
    }
    var heroMount = document.getElementById("s1-stamp-hero-mount");
    if (heroMount) {
      var cheerLine = stStats.stampedToday
        ? ("🎉 太好啦！今日自信印章已蓋妥" + (stStats.todayAcc ? ("（最佳準確率 " + stStats.todayAcc + "%）") : "") + "！" + (stStats.nextMedal ? ("再集 " + (stStats.nextMedal.min - stCnt) + " 枚即解鎖「" + stStats.nextMedal.icon + " " + stStats.nextMedal.title.split(" ·")[0] + "」！") : "你已達成 14 日金章面試大師榮譽，繼續保持自信語感！"))
        : (stCnt > 0
            ? ("🔥 你已累積 " + stCnt + " 枚自信印章" + (stStats.streak > 0 ? ("（連續 " + stStats.streak + " 日打卡中）") : "") + "！今日開口朗讀一次即可蓋上第 " + (stCnt + 1) + " 枚印章！")
            : "🌟 每日開口朗讀一次一分鐘自我介紹即可獲蓋自信印章！毋須怕讀錯，勇敢讀出第一遍已經係最大進步！");
      var chapBase = Math.floor((stCnt > 0 && stStats.stampedToday ? (stCnt - 1) : stCnt) / 7) * 7;
      var miniSeals = "";
      for (var ms = 0; ms < 7; ms++) {
        var idx = chapBase + ms;
        if (idx < stCnt) {
          var dKey = stStats.dates[idx] || "";
          miniSeals += '<span class="s1-mini-seal done" title="Day ' + (idx + 1) + ' (' + esc(dKey) + ') 已蓋印">★</span>';
        } else if (idx === stCnt && !stStats.stampedToday) {
          miniSeals += '<span class="s1-mini-seal next" onclick="S1SelfIntro.setTab(\'read\')" title="今日朗讀一次即可蓋印！">+</span>';
        } else {
          miniSeals += '<span class="s1-mini-seal">' + (idx + 1) + '</span>';
        }
      }
      heroMount.innerHTML =
        '<div class="s1-stamp-hero ' + (stStats.stampedToday ? "stamped-today" : "") + '">' +
          '<div style="display:flex;align-items:center;gap:0.8rem;flex:1;min-width:260px;">' +
            '<div class="s1-stamp-rank-badge" onclick="S1SelfIntro.setTab(\'stamps\')" style="cursor:pointer;" title="查看自信印章護照">' + stStats.curMedal.icon + '</div>' +
            '<div style="flex:1;">' +
              '<div style="font-size:0.8rem;font-weight:800;color:#0F766E;">' + esc(stStats.curMedal.title) + '</div>' +
              '<div style="font-size:0.84rem;color:#0F172A;font-weight:600;margin-top:0.1rem;">' + esc(cheerLine) + '</div>' +
              '<div class="s1-mini-track">' + miniSeals +
                '<button type="button" class="action-btn-sm" style="padding:0.18rem 0.58rem;font-size:0.74rem;margin-left:0.25rem;" onclick="S1SelfIntro.setTab(\'stamps\')">💮 打開印章護照 →</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="s1-stamp-kpis">' +
            '<div class="s1-skpi"><span>💮 累計印章</span><strong>' + stCnt + ' 枚</strong></div>' +
            '<div class="s1-skpi"><span>🔥 連續打卡</span><strong>' + stStats.streak + ' 日</strong></div>' +
            '<div class="s1-skpi"><span>🎙️ 累計朗讀</span><strong>' + allReads + ' 次</strong></div>' +
          '</div>' +
        '</div>';
    }
    var rCnt = document.getElementById("s1-si-red-cnt");
    if (rCnt) rCnt.textContent = "(" + ((slot && slot.redWords) ? slot.redWords.length : 0) + ")";
    var sCntEl = document.getElementById("s1-si-stamp-cnt");
    if (sCntEl) sCntEl.textContent = "(" + stCnt + ")";
    var tier = C.activeTier();
    var mImg = document.getElementById("s1-si-mascot-img"), tLbl = document.getElementById("s1-si-tier-lbl");
    if (mImg) mImg.src = tier.img;
    if (tLbl) tLbl.textContent = tier.name + "（已集齊 " + stCnt + " 個印章）";
    C.renderHeroQuote();
    document.querySelectorAll("#s1-si-studio .s1-si-tab").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-sitab") === si.tab); });
    ["read", "polish", "edit", "red", "stamps"].forEach(function (k) {
      var p = document.getElementById("s1-sipanel-" + k);
      if (p) p.classList.toggle("active", si.tab === k);
    });
  }

  function renderReadPanel() {
    var box = document.getElementById("s1-sipanel-read");
    if (!box) return;
    var slot = C.curSlot(), isZh = si.lang === "zh", vBar = buildVersionBarHtml("切換朗讀版本：");
    if (!slot.scriptText.trim()) {
      var emptyMsg = si.activeSlot === "base"
        ? '<div style="font-size:1.02rem;font-weight:700;color:#0F172A;margin-bottom:0.35rem;">尚未設定你的' + (isZh ? "中文" : "英文") + '通用原稿</div>' +
          '<div style="font-size:0.85rem;color:#475569;margin-bottom:0.9rem;">先輸入或拍照匯入你的通用原稿，之後可於「🏫 心儀中學微調 (A/B)」同時儲存自行分配階段兩間心儀中學（中學 A / 中學 B）嘅專屬版本隨時切換練習！</div>' +
          '<button type="button" class="primary-btn" onclick="S1SelfIntro.setTab(\'edit\')">✍️ 前往輸入／📸 拍照匯入通用原稿 →</button>'
        : '<div style="font-size:1.02rem;font-weight:700;color:#0F172A;margin-bottom:0.35rem;">「' + esc(C.slotLabel(si.activeSlot)) + '」尚未建立' + (isZh ? "中文" : "英文") + '微調稿</div>' +
          '<div style="font-size:0.85rem;color:#475569;margin-bottom:0.9rem;">可一鍵由你的「📌 通用原稿」針對此中學特色自動微調生成，或直接手動輸入此槽講稿。</div>' +
          '<div style="display:flex;justify-content:center;gap:0.5rem;flex-wrap:wrap;">' +
            '<button type="button" class="primary-btn" style="background:#0F766E;" onclick="S1SelfIntro.openPolishSlot(\'' + si.activeSlot + '\')">✨ 前往設定「中學 ' + si.activeSlot + '」並微調生成 →</button>' +
            '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.setTab(\'edit\')">✍️ 直接手動輸入此槽</button></div>';
      box.innerHTML = vBar + '<div style="text-align:center;padding:1.5rem 1rem;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:12px;">' + emptyMsg + '</div>';
      return;
    }
    var words = slot.tokens.filter(function (t) { return t.isWord; });
    var gCnt = words.filter(function (t) { return t.status === "green"; }).length;
    var rCnt = words.filter(function (t) { return t.status === "red"; }).length;
    var boardHtml = slot.tokens.map(function (t, idx) {
      if (!t.isWord) return esc(t.raw).replace(/\n/g, "<br/>");
      return '<span class="si-tok ' + (t.isZh ? "zh " : "") + esc(t.status) + '" onclick="S1SelfIntro.inspectToken(' + idx + ')">' + esc(t.raw) + '</span>';
    }).join("");
    var tok = (inspectedIdx >= 0 && slot.tokens[inspectedIdx]) ? slot.tokens[inspectedIdx] : null;
    var inspHtml = (tok && tok.isWord)
      ? '<div class="s1-si-inspector open"><div><strong>🔤 ' + esc(tok.raw) + '</strong> · ' +
        (tok.status === "green" ? '<span style="color:#15803D;font-weight:700;">🟢 發音清晰</span>' : tok.status === "red" ? '<span style="color:#B91C1C;font-weight:700;">🔴 建議微調</span>' : '<span style="color:#475569;">點擊右方聽示範或單字試讀</span>') +
        (tok.tip ? '<div style="font-size:0.8rem;color:#92400E;margin-top:0.15rem;">💡 ' + esc(tok.tip) + '</div>' : '') + '</div>' +
        '<div style="display:flex;gap:0.4rem;flex-wrap:wrap;">' +
          '<button type="button" class="tts-btn" onclick="S1SelfIntro.playWord(' + esc(JSON.stringify(tok.raw)) + ',this)">🔊 示範發音</button>' +
          '<button type="button" class="action-btn-sm" id="si-insp-drill" onclick="S1SelfIntro.drillWord(' + esc(JSON.stringify(tok.raw)) + ',\'si-insp-drill\')">🎙️ 即練此字</button>' +
        '</div></div>' : "";
    var audUrl = selfAudioMap[audKey()] || "";
    var modelLbl = isZh ? (si.zhDialect === "cmn" ? "🔊 聽標準普通話全篇示範" : "🔊 聽地道粵語全篇示範") : "🔊 聽純正英式全篇示範";
    var pm = slot.polishMeta;
    var fuHtml = (pm && pm.predictedFollowUp)
      ? '<div class="s1-fu-box" style="margin-top:0.8rem;"><div><strong>🎯 此中學考官聽完極可能即場追問：</strong>' + esc(pm.predictedFollowUp) + ' <button type="button" class="tts-btn" style="margin-left:0.35rem;" onclick="S1SelfIntro.playRaw(' + esc(JSON.stringify(pm.predictedFollowUp)) + ',this)">🔊 聽追問</button></div>' +
        (pm.predictedFollowUpTipZh ? '<div style="font-size:0.8rem;color:#92400E;margin-top:0.2rem;">💡 回應貼士：' + esc(pm.predictedFollowUpTipZh) + '</div>' : '') + '</div>' : "";
    var celebHtml = justStampedInfo
      ? '<div class="s1-stamp-celebrate">' +
          '<div style="display:flex;align-items:center;gap:0.65rem;">' +
            '<div class="s1-wax-seal" style="margin:0;width:42px;height:42px;"><span>STAMP</span><strong>★</strong></div>' +
            '<div><strong style="color:#065F46;font-size:0.92rem;">🎉 ' + (justStampedInfo.isNew ? ("成功獲得第 #" + justStampedInfo.num + " 枚自信印章！") : ("今日印章紀錄再刷新！（累計 " + justStampedInfo.num + " 枚）")) + '</strong>' +
            '<div style="font-size:0.8rem;color:#334155;">是次朗讀準確率 ' + justStampedInfo.acc + '% —— 每一次開口練習都令你入場更淡定自然！</div></div>' +
          '</div>' +
          '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.setTab(\'stamps\')">💮 查看印章護照 →</button>' +
        '</div>'
      : "";
    var histArr = Array.isArray(slot.readHistory) ? slot.readHistory.slice().reverse() : [];
    var histHtml = histArr.length
      ? '<details class="s1-notes-acc" style="margin-top:0.85rem;">' +
          '<summary style="font-size:0.85rem;">📜 過往朗讀紀錄（已保留共 ' + histArr.length + ' 次練習紀錄）</summary>' +
          '<div class="s1-notes-body" style="padding-top:0.55rem;">' +
            histArr.map(function (h) {
              var hAud = attemptAudioMap[h.id] || "";
              var rList = Array.isArray(h.redWords) ? h.redWords : [];
              return '<div class="s1-att-card" style="margin-bottom:0.5rem;">' +
                '<div class="s1-att-head"><span>🎙️ 第 #' + esc(h.attemptNum || 1) + ' 次朗讀 · ' + esc(h.tsHkt || "") + '</span>' +
                '<span class="s1-score-pill">準確率 ' + esc(h.accPct) + '%（🟢 ' + esc(h.greenCnt) + ' · 🔴 ' + esc(h.redCnt) + '）</span></div>' +
                (hAud ? '<audio controls style="width:100%;height:32px;margin:0.35rem 0;" src="' + esc(hAud) + '"></audio>' : '') +
                (h.coachNote ? '<div style="font-size:0.82rem;color:#0F172A;margin-top:0.2rem;"><strong>回饋：</strong>' + esc(h.coachNote) + '</div>' : '') +
                (rList.length ? '<div style="font-size:0.78rem;color:#991B1B;margin-top:0.2rem;"><strong>當次待練字：</strong>' + esc(rList.join(", ")) + '</div>' : '') +
              '</div>';
            }).join("") +
          '</div>' +
        '</details>'
      : "";
    box.innerHTML = vBar + celebHtml +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.65rem;">' +
        '<div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;">' +
          '<button type="button" class="s1-rec-btn" id="s1-si-rec-btn" onclick="S1SelfIntro.togglePassageRec()">🎙️ 開始朗讀（' + esc(C.slotLabel(si.activeSlot)) + '）</button>' +
          '<button type="button" class="action-btn-sm" id="s1-si-cancel-rec-btn" style="display:none;border-color:#FCA5A5;color:#B91C1C;font-weight:700;" onclick="S1SelfIntro.cancelActiveRec()">✖ 取消重來</button>' +
          '<button type="button" class="tts-btn" onclick="S1SelfIntro.playFullModel(this)">' + modelLbl + '</button>' +
          '<button type="button" class="action-btn-sm" onclick="S1Voice.stopAudio()">⏹ 停止示範</button>' +
          '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.setTab(\'polish\')">🏫 管理 A/B 中學版本</button>' +
          '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.setTab(\'edit\')">✍️ 修改此版本文字</button>' +
        '</div>' +
        '<div id="s1-si-word-stats" style="font-size:0.8rem;font-weight:700;display:flex;gap:0.55rem;flex-wrap:wrap;">' +
          '<span style="color:#15803D;">🟢 清晰: ' + gCnt + '</span><span style="color:#B91C1C;">🔴 待練: ' + rCnt + '</span><span style="color:#0369A1;">📖 共 ' + words.length + ' 字</span>' +
        '</div>' +
      '</div>' +
      '<div id="s1-si-cd-banner" class="s1-cd-banner" style="display:none;"></div>' +
      '<div id="s1-si-rec-st" style="font-size:0.82rem;color:#334155;font-weight:600;margin-bottom:0.5rem;">點擊「🎙️ 開始朗讀」後會清空版面舊紅綠底色並倒數 3、2、1（過往每次練習紀錄均會自動保留）；讀完請按停止掣或停頓 5 秒自動完成。</div>' +
      '<audio controls style="' + (audUrl ? "display:block;" : "display:none;") + 'width:100%;height:34px;margin-bottom:0.55rem;" src="' + esc(audUrl) + '"></audio>' +
      (slot.coachNote ? '<div style="background:#ECFDF5;border:1px solid #86EFAC;border-radius:9px;padding:0.58rem 0.85rem;font-size:0.84rem;color:#065F46;margin-bottom:0.65rem;"><strong>👩‍🏫 發音教練回饋：</strong>' + esc(slot.coachNote) + '</div>' : '') +
      inspHtml + '<div class="s1-si-board">' + boardHtml + '</div>' + fuHtml + histHtml;
  }

  function renderPolishPanel() {
    var box = document.getElementById("s1-sipanel-polish");
    if (!box) return;
    var isZh = si.lang === "zh", baseSlot = si.base[si.lang];
    if (!baseSlot.scriptText.trim()) {
      box.innerHTML = '<div style="text-align:center;padding:1.4rem;background:#F8FAFC;border:1px dashed #CBD5E1;border-radius:12px;">' +
        '<div style="font-weight:700;margin-bottom:0.4rem;">請先在「📌 通用原稿」輸入或拍照匯入你目前的' + (isZh ? "中文" : "英文") + '自我介紹底稿</div>' +
        '<div style="font-size:0.84rem;color:#475569;margin-bottom:0.85rem;">有了通用原稿後，即可在這裡同時建立並儲存自行分配階段兩間報讀中學（「心儀中學 A」及「心儀中學 B」）的專屬微調版本，互不覆蓋！</div>' +
        '<button type="button" class="primary-btn" onclick="S1SelfIntro.selectActiveSlot(\'base\',\'edit\')">✍️ 前往輸入通用原稿 →</button></div>';
      return;
    }
    var sk = si.polishSlot, sObj = si.schoolSlots[sk], sLang = sObj[si.lang];
    var abcCards = C.SLOT_KEYS.map(function (k) {
      var o = si.schoolSlots[k], ld = o[si.lang], has = Boolean(ld.scriptText && ld.scriptText.trim());
      var sn = C.shortSchool(o.schoolName) || "點擊設定報讀中學";
      return '<button type="button" class="s1-abc-card ' + (sk === k ? "active" : "") + '" data-pslot="' + k + '" onclick="S1SelfIntro.openPolishSlot(\'' + k + '\')">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.2rem;"><strong style="color:#0F766E;font-size:0.88rem;">🏫 心儀中學 ' + k + '</strong>' +
        '<span style="font-size:0.72rem;font-weight:700;color:' + (has ? "#15803D" : "#64748B") + ';">' + (has ? ("✅ 已存 " + countText(ld.scriptText, si.lang) + " 字") : "⚪ 待生成") + '</span></div>' +
        '<div style="font-size:0.83rem;font-weight:700;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sn) + '</div></button>';
    }).join("");

    var sklChips = C.SCHOOL_PRESETS.map(function (s) {
      return '<button type="button" class="s1-skl-chip ' + (sObj.schoolName === s ? "active" : "") + '" onclick="S1SelfIntro.pickSchool(' + esc(JSON.stringify(s)) + ')">' + esc(s.split(" (")[0]) + '</button>';
    }).join("");
    var focChips = C.FOCUS_TAGS.map(function (f) {
      var on = (sObj.focusTags || []).indexOf(f) !== -1;
      return '<button type="button" class="s1-focus-chip ' + (on ? "active" : "") + '" onclick="S1SelfIntro.toggleFocus(' + esc(JSON.stringify(f)) + ')">' + (on ? "✓ " : "+ ") + esc(f) + '</button>';
    }).join("");

    var pm = sLang.polishMeta || {};
    var resHtml = "";
    if (sLang.scriptText && sLang.scriptText.trim()) {
      var schoolExpHtml = pm.schoolExpectationZh
        ? '<div class="s1-school-exp"><strong>🏫 「' + esc(C.shortSchool(sObj.schoolName) || ("心儀中學 " + sk)) + '」面試重點期望：</strong>' + esc(pm.schoolExpectationZh) + '</div>'
        : "";
      var matchedHtml = (Array.isArray(pm.matchedStrengths) && pm.matchedStrengths.length)
        ? '<div class="s1-match-box"><strong style="font-size:0.84rem;color:#065F46;display:block;margin-bottom:0.32rem;">✅ 你原稿已具備並切合該校的個人亮點：</strong>' +
          '<ul style="margin:0;padding-left:1.15rem;font-size:0.82rem;color:#14532D;line-height:1.6;">' +
          pm.matchedStrengths.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join("") + '</ul></div>'
        : "";
      var gapsHtml = (Array.isArray(pm.identifiedGaps) && pm.identifiedGaps.length)
        ? '<div style="margin-top:0.75rem;">' +
            '<strong style="font-size:0.88rem;color:#9A3412;display:block;margin-bottom:0.42rem;">🔍 你的原稿與「' + esc(C.shortSchool(sObj.schoolName) || ("心儀中學 " + sk)) + '」的差距診斷及個人化提升建議：</strong>' +
            '<div class="s1-gap-grid">' +
              pm.identifiedGaps.map(function (g, gi) {
                return '<div class="s1-gap-card">' +
                  '<div class="s1-gap-badge">差距 #' + (gi + 1) + ' · ' + esc(g.areaZh || "提升重點") + '</div>' +
                  (g.inYourScriptZh ? '<div style="font-size:0.8rem;color:#475569;margin-top:0.28rem;"><strong>📄 你原稿目前寫法：</strong>' + esc(g.inYourScriptZh) + '</div>' : '') +
                  (g.gapWithSchoolZh ? '<div style="font-size:0.81rem;color:#991B1B;margin-top:0.22rem;"><strong>⚠️ 與此校期望的差距：</strong>' + esc(g.gapWithSchoolZh) + '</div>' : '') +
                  (g.enhancementTipZh ? '<div class="s1-gap-tip"><strong>💡 針對你的個人化提升建議：</strong>' + esc(g.enhancementTipZh) + '</div>' : '') +
                '</div>';
              }).join("") +
            '</div>' +
          '</div>'
        : "";
      var actionNoteHtml = pm.individualActionNoteZh
        ? '<div style="margin-top:0.7rem;background:#EFF6FF;border:1px solid #BFDBFE;border-left:4px solid #2563EB;border-radius:9px;padding:0.58rem 0.82rem;font-size:0.82rem;color:#1E3A8A;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">' +
            '<div style="flex:1;min-width:220px;"><strong>🧭 個人化補充建議：</strong>' + esc(pm.individualActionNoteZh) + '</div>' +
            '<button type="button" class="action-btn-sm" onclick="var el=document.getElementById(\'s1-si-personal-in\');if(el){el.focus();el.scrollIntoView({behavior:\'smooth\',block:\'center\'});}">➕ 補充個人經歷再升級</button>' +
          '</div>'
        : "";
      var diffs = (pm.keyUpgrades || []).map(function (u) {
        return '<div class="s1-diff-item"><div><span style="color:#991B1B;text-decoration:line-through;">' + esc(u.before) + '</span> → <strong style="color:#065F46;">' + esc(u.after) + '</strong></div>' +
          '<div style="color:#475569;font-size:0.79rem;margin-top:0.15rem;">💡 ' + esc(u.reasonZh) + '</div></div>';
      }).join("");
      resHtml = '<div class="s1-polish-result">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.65rem;">' +
          '<strong style="color:#0F766E;font-size:0.95rem;">📊 「心儀中學 ' + sk + '：' + esc(C.shortSchool(sObj.schoolName) || "專屬版本") + '」個人化差距診斷與升級報告</strong>' +
          '<div style="display:flex;gap:0.4rem;flex-wrap:wrap;">' +
            '<button type="button" class="tts-btn" onclick="S1SelfIntro.playRaw(' + esc(JSON.stringify(sLang.scriptText)) + ',this)">🔊 聽此版本示範</button>' +
            '<button type="button" class="primary-btn" style="background:#0F766E;padding:0.4rem 0.85rem;font-size:0.82rem;" onclick="S1SelfIntro.selectActiveSlot(\'' + sk + '\',\'read\')">🎙️ 切換至「中學 ' + sk + '」朗讀練習 →</button>' +
            '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.selectActiveSlot(\'' + sk + '\',\'edit\')">✍️ 手動改字</button>' +
          '</div>' +
        '</div>' +
        schoolExpHtml +
        matchedHtml +
        gapsHtml +
        actionNoteHtml +
        '<div style="margin-top:0.8rem;font-size:0.84rem;font-weight:800;color:#0F766E;margin-bottom:0.35rem;">📝 已為你修補上述差距的專屬升級講稿（保留你真實經歷與自然語氣）：</div>' +
        '<div style="background:#FFF;border:1px solid #CBD5E1;border-radius:10px;padding:0.85rem 1rem;white-space:pre-wrap;font-size:0.95rem;line-height:1.75;color:#0F172A;">' + esc(sLang.scriptText) + '</div>' +
        (pm.schoolFitNoteZh ? '<div style="margin-top:0.65rem;font-size:0.84rem;color:#065F46;background:#ECFDF5;padding:0.55rem 0.8rem;border-radius:8px;"><strong>🏫 整體扣連總結：</strong>' + esc(pm.schoolFitNoteZh) + '</div>' : '') +
        (diffs ? '<div style="margin-top:0.7rem;"><strong style="font-size:0.84rem;color:#334155;">✨ 逐句個人化改寫對照（原稿 → 升級版）：</strong>' + diffs + '</div>' : '') +
        (pm.predictedFollowUp ? '<div class="s1-fu-box" style="margin-top:0.75rem;"><div><strong>🎯 此中學考官聽完你這份講稿後最可能即場追問：</strong>' + esc(pm.predictedFollowUp) + ' <button type="button" class="tts-btn" style="margin-left:0.35rem;" onclick="S1SelfIntro.playRaw(' + esc(JSON.stringify(pm.predictedFollowUp)) + ',this)">🔊 聽追問</button></div>' +
          (pm.predictedFollowUpTipZh ? '<div style="font-size:0.8rem;color:#92400E;margin-top:0.22rem;">💡 個人化回應建議：' + esc(pm.predictedFollowUpTipZh) + '</div>' : '') + '</div>' : '') +
      '</div>';
    }
    box.innerHTML =
      '<div style="font-size:0.83rem;font-weight:700;color:#334155;margin-bottom:0.45rem;">輸入你報考的「心儀中學 A / B」後，AI 會逐句比對你的「📌 通用原稿」與該中學的面試期望，找出你講稿目前欠缺的差距（Gaps），並針對你的個人經歷提供度身升級建議與專屬講稿：</div>' +
      '<div class="s1-abc-grid">' + abcCards + '</div>' +
      '<div style="background:#F0FDFA;border:1px solid #99F6E4;border-radius:11px;padding:0.88rem 1.05rem;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;">' +
          '<strong style="font-size:0.92rem;color:#0F766E;">🛠️ 診斷「心儀中學 ' + sk + '」講稿差距並度身升級（底本：📌 通用原稿 ' + countText(baseSlot.scriptText, si.lang) + ' 字）</strong>' +
          '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.selectActiveSlot(\'base\',\'edit\')">📄 檢視／修改通用原稿</button>' +
        '</div>' +
        '<div style="margin-top:0.65rem;">' +
          '<label style="font-size:0.8rem;font-weight:700;color:#334155;display:block;margin-bottom:0.28rem;">1. 輸入或點選你報考的「心儀中學 ' + sk + '」名稱（全港任何中學皆可）：</label>' +
          '<input type="text" class="search-input" id="s1-si-skl-in" style="width:100%;" placeholder="請輸入或點選心儀中學，例如：荃灣公立何傳耀紀念中學 / 可風中學 / 英華女學校 / 林護…" value="' + esc(sObj.schoolName) + '" oninput="S1SelfIntro.setSchoolInput(this.value)" />' +
          '<div class="s1-skl-chips">' + sklChips + '</div>' +
        '</div>' +
        '<div style="margin-top:0.75rem;">' +
          '<label style="font-size:0.8rem;font-weight:700;color:#334155;display:block;margin-bottom:0.32rem;">2. 點選此中學重視的面試方向（可多選，AI 亦會自動結合該校真實校風分析）：</label>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.38rem;">' + focChips + '</div>' +
        '</div>' +
        '<div style="margin-top:0.75rem;">' +
          '<label style="font-size:0.8rem;font-weight:700;color:#334155;display:block;margin-bottom:0.28rem;">3. 補充未寫入原稿的個人真實經歷／強項（選填 —— 讓 AI 用你真實的事例修補差距）：</label>' +
          '<input type="text" class="search-input" id="s1-si-personal-in" style="width:100%;background:#FFFFFF;" placeholder="選填，例如：P.5 參加過英文話劇／常識做過濾水實驗／擔任圖書館領袖生／喜歡閱讀科普書…" value="' + esc(sObj.personalHighlights || "") + '" oninput="S1SelfIntro.setPersonalInput(this.value)" />' +
        '</div>' +
        '<div style="margin-top:0.85rem;display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;">' +
          '<button type="button" class="primary-btn" id="s1-si-polish-btn" style="background:#0F766E;" onclick="S1SelfIntro.reviseForSchool()">🔍 診斷原稿與「中學 ' + sk + '」的差距 ＋ 度身升級講稿</button>' +
          '<span id="s1-si-polish-st" style="font-size:0.82rem;color:#334155;font-weight:600;">逐句找出你的原稿與該校面試要求之間的差距，並按你個人經歷提供專屬強化方案。</span>' +
        '</div>' +
      '</div>' + resHtml;
  }

  function renderEditPanel() {
    var box = document.getElementById("s1-sipanel-edit");
    if (!box) return;
    var slot = C.curSlot(), isZh = si.lang === "zh", vBar = buildVersionBarHtml("選擇要編輯的版本槽：");
    var cnt = countText(slot.scriptText, si.lang);
    var estSec = isZh ? Math.round(cnt / 3.8) : Math.round(cnt / 2.1);
    var starters = isZh
      ? '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.insertStarter(\'校長、各位老師早晨！\')">☀️ 校長、各位老師早晨</button>' +
        '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.insertStarter(\'校長、各位老師午安！\')">🌤️ 校長、各位老師午安</button>'
      : '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.insertStarter(\'Good morning, \')">☀️ Good morning</button>' +
        '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.insertStarter(\'Good afternoon, \')">🌤️ Good afternoon</button>';
    box.innerHTML = vBar +
      '<div class="s1-ocr-drop" onclick="document.getElementById(\'s1-si-ocr-file\').click()">' +
        '<div><strong style="font-size:0.88rem;color:#0369A1;">📸 拍照或上傳' + (isZh ? "中文" : "英文") + '講稿工作紙（自動 OCR 辨識並填入「' + esc(C.slotLabel(si.activeSlot)) + '」）</strong>' +
        '<div id="s1-si-ocr-st" style="font-size:0.78rem;color:#475569;margin-top:0.15rem;">支援 iPad 即場影相或相簿圖片</div></div>' +
        '<span class="action-btn-sm">📷 選擇相片</span>' +
      '</div>' +
      '<input type="file" id="s1-si-ocr-file" accept="image/*" style="display:none;" onchange="S1SelfIntro.handleOcrFile(this.files[0])" />' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.45rem;margin-bottom:0.45rem;">' +
        '<div style="display:flex;align-items:center;gap:0.4rem;flex-wrap:wrap;"><span style="font-size:0.79rem;font-weight:700;color:#475569;">開場問候語：</span>' + starters + '</div>' +
        '<span id="s1-si-wc" style="font-size:0.79rem;color:#475569;font-weight:600;">目前字數：' + cnt + ' 字（約 ' + estSec + ' 秒｜一分鐘建議 ' + (isZh ? "210–280" : "115–145") + ' 字）</span>' +
      '</div>' +
      '<textarea class="s1-si-textarea" id="s1-si-ta" placeholder="請輸入「' + esc(C.slotLabel(si.activeSlot)) + '」的一分鐘' + (isZh ? "中文" : "英文") + '講稿…" oninput="S1SelfIntro.updateWc()">' + esc(slot.scriptText) + '</textarea>' +
      '<div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.6rem;">' +
        '<button type="button" class="primary-btn" style="background:#0F766E;" onclick="S1SelfIntro.saveScript(\'read\')">💾 儲存至「' + esc(C.slotLabel(si.activeSlot)) + '」並前往朗讀 →</button>' +
        (si.activeSlot === "base" ? '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.saveScript(\'polish\')">🏫 儲存通用原稿並設定 A/B 心儀中學 →</button>' : '') +
        (slot.scriptText ? '<button type="button" class="action-btn-sm" onclick="S1SelfIntro.restoreDraft()">↩️ 還原已存內容</button>' : '') +
      '</div>' +
      '<div id="s1-si-edit-msg" style="font-size:0.8rem;color:#0F766E;font-weight:600;margin-top:0.35rem;"></div>';
  }

  function renderRedPanel() {
    var box = document.getElementById("s1-sipanel-red");
    if (!box) return;
    var slot = C.curSlot(), vBar = buildVersionBarHtml("紅字特訓所屬版本：");
    if (!slot.redWords.length) {
      box.innerHTML = vBar + '<div style="text-align:center;padding:1.25rem;background:#F0FDF4;border:1px solid #86EFAC;border-radius:12px;color:#166534;font-weight:600;font-size:0.9rem;">🎉 「' + esc(C.slotLabel(si.activeSlot)) + '」目前沒有待練紅字！去「🎙️ 朗讀發音批改」讀一次，需微調發音嘅字詞會自動加入呢度獨立特訓。</div>';
      return;
    }
    box.innerHTML = vBar + '<div style="font-size:0.83rem;color:#475569;margin-bottom:0.65rem;">逐個字詞先聽示範發音、再按「🎙️ 讀出過關」；讀準後講稿上嘅紅字會即時轉為 🟢 綠色！</div>' +
      '<div class="s1-red-grid">' + slot.redWords.map(function (rw, idx) {
        var w = typeof rw === "string" ? rw : rw.word, tip = (typeof rw === "object" && rw.tip) ? rw.tip : "留意重音及咬字清晰度。", bid = "s1-red-btn-" + idx;
        return '<div class="s1-red-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.3rem;"><strong style="font-size:1.08rem;color:#991B1B;">' + esc(w) + '</strong><span style="font-size:0.73rem;color:#B91C1C;font-weight:700;">🔴 待過關</span></div>' +
          '<div style="font-size:0.79rem;color:#475569;margin-bottom:0.55rem;" id="' + bid + '-tip">💡 ' + esc(tip) + '</div>' +
          '<div style="display:flex;gap:0.4rem;flex-wrap:wrap;">' +
            '<button type="button" class="tts-btn" onclick="S1SelfIntro.playWord(' + esc(JSON.stringify(w)) + ',this)">🔊 示範發音</button>' +
            '<button type="button" class="action-btn-sm" id="' + bid + '" style="border-color:#FCA5A5;color:#991B1B;font-weight:700;" onclick="S1SelfIntro.drillWord(' + esc(JSON.stringify(w)) + ',\'' + bid + '\')">🎙️ 讀出過關</button>' +
          '</div></div>';
      }).join("") + '</div>';
  }

  function renderStampsPanel() {
    var box = document.getElementById("s1-sipanel-stamps");
    if (!box) return;
    var st = C.computeStampStats();
    var stCnt = st.totalStamps;
    var allReads = C.totalReadsLang("en") + C.totalReadsLang("zh");
    var bestAll = Math.max(C.bestAccLang("en"), C.bestAccLang("zh"));
    var totalSlots = Math.max(14, Math.ceil((stCnt + 1) / 7) * 7);
    var milestones = { 3: "🥉 3日銅章", 7: "🥈 7日銀章", 10: "💎 10日突破", 14: "👑 14日金章" };

    var cells = [];
    for (var i = 0; i < totalSlots; i++) {
      var dayNum = i + 1;
      if (i < stCnt) {
        var ymd = st.dates[i];
        var rec = (si.stampsByDate || {})[ymd] || {};
        var shortDt = ymd.slice(5).replace("-", "/");
        var rot = (i % 2 === 0 ? -5 : 4);
        var sealGraphic = si.penguinOn
          ? '<img src="./assets/penguins/hanamaru.png" alt="Hanamaru" style="width:46px;height:46px;object-fit:contain;margin:0.2rem auto;display:block;"/>'
          : '<div class="s1-wax-seal" style="transform:rotate(' + rot + 'deg);"><span>GREAT</span><strong>★</strong></div>';
        cells.push(
          '<div class="s1-stamp-cell stamped">' +
            '<div style="font-size:0.72rem;color:#0F766E;font-weight:800;">Day ' + dayNum + ' · ' + esc(shortDt) + '</div>' +
            sealGraphic +
            '<div style="font-size:0.73rem;color:#15803D;font-weight:800;">' + (rec.acc ? ("💮 準確率 " + esc(rec.acc) + "%") : "💮 已蓋自信印") + '</div>' +
          '</div>'
        );
      } else if (i === stCnt && !st.stampedToday) {
        cells.push(
          '<div class="s1-stamp-cell next-goal" onclick="S1SelfIntro.setTab(\'read\')" title="立即前往朗讀蓋印">' +
            '<div style="font-size:0.73rem;font-weight:800;">Day ' + dayNum + ' · 今日目標</div>' +
            '<div style="font-size:1.55rem;margin:0.28rem 0;">✨</div>' +
            '<div style="font-size:0.72rem;font-weight:800;">按此朗讀蓋印 →</div>' +
          '</div>'
        );
      } else {
        var msTag = milestones[dayNum] || "自信累積";
        cells.push(
          '<div class="s1-stamp-cell">' +
            '<div style="font-size:0.72rem;font-weight:700;">Day ' + dayNum + '</div>' +
            '<div style="font-size:1.25rem;color:#CBD5E1;margin:0.32rem 0;">☆</div>' +
            '<div style="font-size:0.69rem;color:#64748B;">' + esc(msTag) + '</div>' +
          '</div>'
        );
      }
    }

    var medalsHtml = '<div style="margin-top:1.1rem;"><strong style="font-size:0.88rem;color:#0F172A;">🏅 升中面試自信榮譽徽章（每讀一日即向前邁進一步）：</strong>' +
      '<div class="s1-medals-grid">' + C.ACADEMIC_MEDALS.map(function (md) {
        var un = stCnt >= md.min;
        return '<div class="s1-medal-card ' + (un ? "unlocked" : "locked") + '">' +
          '<div style="font-size:1.85rem;flex-shrink:0;">' + md.icon + '</div>' +
          '<div><div style="font-size:0.82rem;font-weight:800;color:' + (un ? "#065F46" : "#475569") + ';">' + esc(md.title) + '</div>' +
          '<div style="font-size:0.74rem;color:#475569;margin-top:0.1rem;">' + esc(un ? ("✅ 已解鎖 · " + md.desc) : ("再儲 " + (md.min - stCnt) + " 枚印章解鎖（共需 " + md.min + " 枚）")) + '</div></div></div>';
      }).join("") + '</div></div>';

    var friends = '<div class="s1-si-penguin-only" style="margin-top:0.95rem;gap:0.6rem;flex-wrap:wrap;">' +
      C.TIERS.map(function (t) {
        var un = stCnt >= t.min;
        return '<div style="flex:1;min-width:140px;background:#FFF;border:1px solid ' + (un ? "#6EE7B7" : "#E2E8F0") + ';border-radius:10px;padding:0.55rem;text-align:center;opacity:' + (un ? "1" : "0.5") + ';">' +
          '<img src="' + t.img + '" alt="" style="width:44px;height:44px;object-fit:contain;"/><div style="font-size:0.75rem;font-weight:700;color:#065F46;">' + esc(t.name) + '</div>' +
          '<div style="font-size:0.7rem;color:#64748B;">' + (un ? "✅ 已解鎖" : "集齊 " + t.min + " 枚解鎖") + '</div></div>';
      }).join("") + '</div>';

    box.innerHTML =
      '<div class="s1-passport-kpis">' +
        '<div class="s1-pkpi-card"><span>💮 累計自信印章</span><strong>' + stCnt + ' 枚</strong></div>' +
        '<div class="s1-pkpi-card"><span>🔥 連續練習連勝</span><strong>' + st.streak + ' 日</strong></div>' +
        '<div class="s1-pkpi-card"><span>🎙️ 中英累計朗讀</span><strong>' + allReads + ' 次</strong></div>' +
        '<div class="s1-pkpi-card"><span>🌟 最高發音準確率</span><strong>' + (bestAll ? bestAll + "%" : "—") + '</strong></div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.4rem;">' +
        '<strong style="font-size:0.9rem;color:#0F172A;">💮 每日自我介紹自信印章卡（只計累積進步，絕不倒扣！）</strong>' +
        (!st.stampedToday ? '<button type="button" class="primary-btn" style="background:#0F766E;padding:0.36rem 0.85rem;font-size:0.8rem;" onclick="S1SelfIntro.setTab(\'read\')">🎙️ 立即朗讀蓋今日印章 →</button>' : '<span style="font-size:0.8rem;font-weight:800;color:#15803D;">✅ 今日已成功蓋印！明天繼續累積！</span>') +
      '</div>' +
      '<div class="s1-stamp-grid">' + cells.join("") + '</div>' + medalsHtml + friends;
  }

  function renderAll() {
    mountShell(); syncChrome(); renderReadPanel(); renderPolishPanel(); renderEditPanel(); renderRedPanel(); renderStampsPanel();
  }
  C.setRenderAll(renderAll);

  var recBusyLock = false;
  var prevReadSnapshot = null;

  function uncolourBoardForFreshSpeech(slot) {
    prevReadSnapshot = {
      tokens: (slot.tokens || []).map(function (t) { return { status: t.status, tip: t.tip }; }),
      coachNote: slot.coachNote || "",
      justStamped: justStampedInfo
    };
    (slot.tokens || []).forEach(function (t) {
      if (t.isWord) { t.status = "neutral"; t.tip = ""; }
    });
    slot.coachNote = "";
    justStampedInfo = null;
    inspectedIdx = -1;
    renderReadPanel();
  }

  function restorePreSpeechSnapshot(slot) {
    if (!prevReadSnapshot) return;
    (slot.tokens || []).forEach(function (t, i) {
      if (prevReadSnapshot.tokens[i]) {
        t.status = prevReadSnapshot.tokens[i].status;
        t.tip = prevReadSnapshot.tokens[i].tip;
      }
    });
    slot.coachNote = prevReadSnapshot.coachNote || "";
    justStampedInfo = prevReadSnapshot.justStamped || null;
    prevReadSnapshot = null;
    renderReadPanel();
  }

  function cancelActiveRec(customMsg) {
    si.recMode = null;
    W.S1Voice.cancelRecording();
    var slot = C.curSlot();
    restorePreSpeechSnapshot(slot);
    var st = document.getElementById("s1-si-rec-st");
    if (st && customMsg) st.textContent = customMsg;
  }

  async function finalizePassageRec() {
    if (recBusyLock) return;
    var sess = W.S1UpgradeCore_ && W.S1UpgradeCore_.getSession ? W.S1UpgradeCore_.getSession() : null;
    if (!sess) return;
    var slot = C.curSlot();
    var btn = document.getElementById("s1-si-rec-btn");
    var cancelBtn = document.getElementById("s1-si-cancel-rec-btn");
    var cdBox = document.getElementById("s1-si-cd-banner");
    var st = document.getElementById("s1-si-rec-st");

    recBusyLock = true;
    si.recMode = null;
    if (cancelBtn) cancelBtn.style.display = "none";
    if (cdBox) cdBox.style.display = "none";
    if (btn) { btn.classList.remove("recording"); btn.disabled = true; btn.textContent = "⏳ AI 逐字辨識批改中…"; }
    if (st) st.textContent = "正在逐字分析清晰度（綠字／紅字）…";

    try {
      var clip = await W.S1Voice.stopRecording();
      if (!clip || !clip.audioBase64) {
        restorePreSpeechSnapshot(slot);
        var st0 = document.getElementById("s1-si-rec-st");
        if (st0) st0.textContent = "未錄到聲音，請重試。";
        return;
      }
      var ak = audKey();
      var clipUrl = clip.blobUrl || ("data:" + (clip.mimeType || "audio/wav") + ";base64," + clip.audioBase64);
      selfAudioMap[ak] = clipUrl;
      if (clip.tooQuiet) {
        restorePreSpeechSnapshot(slot);
        var bQuiet = document.getElementById("s1-si-rec-st");
        if (bQuiet) bQuiet.textContent = "⚠️ 錄音音量極微（咪高峰可能已靜音或距離太遠），請檢查耳機／咪高峰靜音掣後再試一次！";
        return;
      }

      var wordIdxs = [], payloadTokens = [];
      slot.tokens.forEach(function (t, i) { if (t.isWord) { wordIdxs.push(i); payloadTokens.push({ clean: t.clean }); } });
      var res = await W.S1UpgradeCore_.apiPost({
        action: "s1_self_intro_grade_audio", token: sess.token,
        lang: si.lang, zhDialect: si.zhDialect,
        audioBase64: clip.audioBase64, mimeType: clip.mimeType, tokens: payloadTokens
      });
      if (!res || !res.ok) {
        restorePreSpeechSnapshot(slot);
        var stBusy = document.getElementById("s1-si-rec-st");
        if (stBusy) stBusy.textContent = "⚠️ 語音批改暫時繁忙，請再試一次。";
        return;
      }

      prevReadSnapshot = null;
      var statuses = res.wordStatuses || [], tips = res.tipsByIndex || {}, redMap = {}, gCnt = 0, rCnt = 0;
      wordIdxs.forEach(function (tIdx, k) {
        var isGreen = statuses[k] === "green";
        slot.tokens[tIdx].status = isGreen ? "green" : "red";
        slot.tokens[tIdx].tip = tips[String(k)] || (isGreen ? (si.lang === "zh" ? "咬字清晰自然！" : "Clear & natural!") : (si.lang === "zh" ? "留意聲母及尾音咬字。" : "Watch vowel & ending sound."));
        if (isGreen) gCnt++; else { rCnt++; if (!redMap[slot.tokens[tIdx].raw]) redMap[slot.tokens[tIdx].raw] = slot.tokens[tIdx].tip; }
      });

      var acc = Math.round((gCnt / Math.max(1, wordIdxs.length)) * 100);
      var minWordsForFullAttempt = wordIdxs.length >= 25 ? Math.min(12, Math.ceil(wordIdxs.length * 0.25)) : Math.max(1, Math.ceil(wordIdxs.length * 0.4));
      var isFullAttempt = gCnt >= minWordsForFullAttempt;

      var attemptDrills = (Array.isArray(res.redDrills) && res.redDrills.length)
        ? res.redDrills.filter(function (x) { return x && x.word; }).slice(0, 24)
        : Object.keys(redMap).slice(0, 24).map(function (w) { return { word: w, tip: redMap[w] }; });
      if (!Array.isArray(slot.readHistory)) slot.readHistory = [];
      var recEntryId = "sir-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
      var nextAttNum = Math.max((slot.totalReads || 0) + 1, slot.readHistory.length + 1);
      attemptAudioMap[recEntryId] = clipUrl;
      slot.readHistory.push({
        id: recEntryId,
        attemptNum: nextAttNum,
        tsHkt: C.nowHktStr ? C.nowHktStr() : new Date().toISOString().slice(0, 19).replace("T", " "),
        slotKey: si.activeSlot,
        lang: si.lang,
        accPct: acc,
        greenCnt: gCnt,
        redCnt: rCnt,
        isFullAttempt: isFullAttempt,
        redWords: attemptDrills.slice(0, 12).map(function (x) { return typeof x === "string" ? x : x.word; }),
        coachNote: res.coachNote || ("準確率 " + acc + "%（🟢 " + gCnt + " · 🔴 " + rCnt + "）")
      });
      if (slot.readHistory.length > 60) slot.readHistory = slot.readHistory.slice(-60);

      if (isFullAttempt) {
        slot.redWords = attemptDrills;
        var today = C.todayHkt(), hadToday = Boolean(si.stampsByDate[today]), prevAcc = (si.stampsByDate[today] && si.stampsByDate[today].acc) || 0;
        si.stampsByDate[today] = { acc: Math.max(prevAcc, acc), ts: Date.now() };
        slot.totalReads = Math.max((slot.totalReads || 0) + 1, slot.readHistory.length);
        slot.lastAccPct = Math.max(Number(slot.lastAccPct || 0), acc);
        si.lastReadDate = today;
        justStampedInfo = { num: Object.keys(si.stampsByDate).length, acc: acc, isNew: !hadToday };
        slot.coachNote = res.coachNote || ("是次準確率 " + acc + "%（🟢 " + gCnt + " 字清晰 · 🔴 " + rCnt + " 字待微調）。");
        if (si.penguinOn) C.playPenguinCheer(acc >= 85 ? "sugoi" : "erai"); else C.playChime("stamp");
        renderAll();
        C.pushToCloud("passage_read_" + si.lang + "_" + si.activeSlot, gCnt);
      } else {
        justStampedInfo = null;
        slot.coachNote = (res.coachNote ? (res.coachNote + " ") : "") + "（提示：剛才只錄到開頭 " + gCnt + " 個清晰字詞，紀錄已保留於下方「過往朗讀紀錄」；讀完完整一篇即可獲蓋今日自信印章！）";
        renderAll();
        C.pushToCloud("partial_read_" + si.lang + "_" + si.activeSlot, gCnt);
      }
    } catch (_) {
      restorePreSpeechSnapshot(slot);
      var stErr = document.getElementById("s1-si-rec-st");
      if (stErr) stErr.textContent = "⚠️ 網絡逾時，請再試一次。";
    } finally {
      recBusyLock = false;
    }
  }

  async function togglePassageRec() {
    if (recBusyLock) return;
    var sess = requireLogin("請先登入學生帳戶以使用 AI 逐字語音批改及雲端進度同步。");
    if (!sess) return;
    var slot = C.curSlot();

    if (W.S1Voice.isRecording() && si.recMode === "passage") {
      // If still in 3-2-1 countdown, tapping button cancels cleanly
      if (W.S1Voice.isCountingDown && W.S1Voice.isCountingDown()) {
        cancelActiveRec("已取消倒數；準備好時再按「🎙️ 開始朗讀」。");
        return;
      }
      // 950ms anti-ghost-tap guard right after "Speak Now!" on iPad touchscreens
      if (W.S1Voice.getLiveElapsedMs && W.S1Voice.getLiveElapsedMs() < 950) {
        return;
      }
      await finalizePassageRec();
      return;
    }

    // 1. Immediately clear all previous green/red colours so every reading starts completely fresh!
    uncolourBoardForFreshSpeech(slot);
    si.recMode = "passage";

    var btn = document.getElementById("s1-si-rec-btn");
    var cancelBtn = document.getElementById("s1-si-cancel-rec-btn");
    var cdBox = document.getElementById("s1-si-cd-banner");
    var st = document.getElementById("s1-si-rec-st");

    if (btn) { btn.classList.add("recording"); btn.textContent = "⏳ 準備咪高峰…"; }
    if (cancelBtn) cancelBtn.style.display = "inline-flex";
    if (st) st.textContent = "已清空上次紅綠標記，請準備跟隨 3、2、1 倒數後開口朗讀…";

    var ok = await W.S1Voice.startRecording(
      function (sec, info) {
        var bNow = document.getElementById("s1-si-rec-btn");
        var stNow = document.getElementById("s1-si-rec-st");
        var cdNow = document.getElementById("s1-si-cd-banner");
        if (bNow) bNow.textContent = "⏹ 讀完按此提交批改 (" + sec + "s)";
        if (cdNow && sec >= 1 && cdNow.getAttribute("data-phase") === "go") {
          cdNow.style.display = "none";
        }
        if (stNow) {
          if (info && info.hasDetectedSpeech && info.idleSec >= 1.8) {
            var rem = Math.max(1, Math.ceil((info.idleLimitSec || 5) - info.idleSec));
            stNow.innerHTML = '⏳ 偵測到停頓（再靜音 <strong>' + rem + ' 秒</strong>即自動提交批改；如未讀完請繼續開口朗讀）…';
          } else {
            stNow.innerHTML = '<span class="s1-live-dot"></span> 🔴 錄音中 (<strong>' + sec + 's</strong>)… 請自然朗讀下方無色講稿，<strong>讀完按紅色按鈕</strong>（或停頓 5 秒自動完成）。';
          }
        }
      },
      function (err) {
        si.recMode = null;
        restorePreSpeechSnapshot(slot);
        var stE = document.getElementById("s1-si-rec-st");
        if (stE) stE.textContent = err;
      },
      {
        countdownSec: 3,
        idleTimeoutSec: 5,
        playPips: si.sfxOn,
        onCountdown: function (n) {
          var bCd = document.getElementById("s1-si-rec-btn");
          var cdEl = document.getElementById("s1-si-cd-banner");
          var stCd = document.getElementById("s1-si-rec-st");
          if (n > 0) {
            if (bCd) bCd.textContent = "⏳ 倒數 " + n + "… (按此取消)";
            if (cdEl) {
              cdEl.setAttribute("data-phase", "count");
              cdEl.className = "s1-cd-banner counting";
              cdEl.style.display = "flex";
              cdEl.innerHTML = '<span class="s1-cd-num">' + n + '</span><div><strong>準備開口朗讀…</strong><div style="font-size:0.8rem;color:#475569;">講稿已重置為無色，倒數完即開始收音</div></div>';
            }
            if (stCd) stCd.textContent = "⏳ 倒數 " + n + "… 請吸一口氣準備開口！";
          } else {
            if (bCd) bCd.textContent = "⏹ 讀完按此提交批改 (0s)";
            if (cdEl) {
              cdEl.setAttribute("data-phase", "go");
              cdEl.className = "s1-cd-banner go";
              cdEl.style.display = "flex";
              cdEl.innerHTML = '<span class="s1-cd-num go">🎙️</span><div><strong>請開始朗讀！ Speak Now!</strong><div style="font-size:0.8rem;color:#065F46;">讀完請按上方紅色按鈕，或停頓 5 秒自動完成</div></div>';
            }
          }
        },
        onIdleEnd: function (reason) {
          if (si.recMode !== "passage" || recBusyLock) return;
          if (reason === "no_speech_idle") {
            cancelActiveRec("⏸ 連續靜音未偵測到朗讀聲音，已自動停止錄音；準備好時再按「🎙️ 開始朗讀」即可！");
          } else {
            finalizePassageRec();
          }
        }
      }
    );

    if (!ok && si.recMode === "passage") {
      si.recMode = null;
      restorePreSpeechSnapshot(slot);
    }
  }

  async function reviseForSchool() {
    var sess = requireLogin("請先登入學生帳戶以使用心儀中學個人化差距診斷及儲存 A/B 版本。");
    if (!sess) return;
    var sk = si.polishSlot, sObj = si.schoolSlots[sk], sLang = sObj[si.lang], baseTxt = si.base[si.lang].scriptText;
    var btn = document.getElementById("s1-si-polish-btn"), st = document.getElementById("s1-si-polish-st");
    var sklIn = document.getElementById("s1-si-skl-in");
    var perIn = document.getElementById("s1-si-personal-in");
    if (sklIn) sObj.schoolName = sklIn.value.trim();
    if (perIn) sObj.personalHighlights = perIn.value.trim();
    if (!sObj.schoolName) {
      if (st) st.textContent = "⚠️ 請先在上方第 1 項輸入或點選你報考的心儀中學名稱，以便 AI 分析你的原稿與該校之間的差距！";
      if (sklIn) sklIn.focus();
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "⏳ 正在診斷與「" + C.shortSchool(sObj.schoolName) + "」的差距並度身升級…"; }
    if (st) st.textContent = "正在逐句比對你的通用原稿與「" + sObj.schoolName + "」面試要求，分析差距並生成個人化強化建議…";
    try {
      var res = await W.S1UpgradeCore_.apiPost({
        action: "s1_self_intro_revise", token: sess.token,
        lang: si.lang, zhDialect: si.zhDialect,
        scriptText: baseTxt, targetSchool: sObj.schoolName,
        personalHighlights: sObj.personalHighlights || "",
        schoolFocus: (sObj.focusTags || []).join("；")
      });
      if (btn) { btn.disabled = false; btn.textContent = "🔍 重新診斷差距並更新「中學 " + sk + "」"; }
      if (!res || !res.ok || !res.refinedScript) {
        if (st) st.textContent = "⚠️ " + ((res && res.message) || "診斷暫時繁忙，請再試一次。");
        return;
      }
      sLang.scriptText = res.refinedScript;
      sLang.polishMeta = {
        schoolExpectationZh: res.schoolExpectationZh || "",
        matchedStrengths: res.matchedStrengths || [],
        identifiedGaps: res.identifiedGaps || [],
        individualActionNoteZh: res.individualActionNoteZh || "",
        keyUpgrades: res.keyUpgrades || [],
        schoolFitNoteZh: res.schoolFitNoteZh || "",
        predictedFollowUp: res.predictedFollowUp || "",
        predictedFollowUpTipZh: res.predictedFollowUpTipZh || ""
      };
      C.tokenizeData(sLang, si.lang);
      renderAll();
      C.pushToCloud("school_gap_polish_" + sk + "_" + si.lang);
    } catch (_) {
      if (btn) { btn.disabled = false; btn.textContent = "🔍 重新診斷差距並更新「中學 " + sk + "」"; }
      if (st) st.textContent = "⚠️ 網絡逾時，請再試一次。";
    }
  }

  async function drillWord(word, btnId) {
    if (recBusyLock) return;
    var btn = document.getElementById(btnId), slot = C.curSlot(), modeKey = "word:" + btnId;
    if (W.S1Voice.isRecording() && si.recMode === modeKey) {
      recBusyLock = true;
      si.recMode = null;
      if (btn) { btn.disabled = true; btn.textContent = "⏳ 驗證中…"; }
      try {
        var clip = await W.S1Voice.stopRecording();
        if (!clip || !clip.audioBase64 || clip.tooQuiet) {
          var qTip = document.getElementById(btnId + "-tip");
          if (qTip && clip && clip.tooQuiet) qTip.textContent = "⚠️ 音量極微，請檢查咪高峰靜音掣後再試一次。";
          if (btn) { btn.disabled = false; btn.textContent = "🎙️ 讀出過關"; }
          return;
        }
        var res = await W.S1UpgradeCore_.apiPost({
          action: "s1_self_intro_verify_word", lang: si.lang, zhDialect: si.zhDialect,
          audioBase64: clip.audioBase64, mimeType: clip.mimeType, target: word
        });
        if (res && res.ok && res.clear) {
          slot.tokens.forEach(function (t) {
            if (!t.isWord) return;
            var hit = si.lang === "zh" ? (word.indexOf(t.raw) !== -1) : (t.clean === word.toLowerCase());
            if (hit) { t.status = "green"; t.tip = "發音已過關！"; }
          });
          slot.redWords = slot.redWords.filter(function (r) { return (typeof r === "string" ? r : r.word).toLowerCase() !== word.toLowerCase(); });
          if (si.penguinOn) C.playPenguinCheer("sugoi"); else C.playChime("word");
          renderAll(); C.pushToCloud("red_word_mastered_" + si.lang);
          return;
        }
        var tipEl = document.getElementById(btnId + "-tip");
        if (tipEl && res && res.tip) tipEl.textContent = "💡 " + res.tip + (res.transcript ? "（聽到：" + res.transcript + "）" : "");
      } catch (_) {
      } finally {
        recBusyLock = false;
      }
      if (btn) { btn.disabled = false; btn.textContent = "🎙️ 再試一次"; }
      return;
    }
    var ok = await W.S1Voice.startRecording(
      function (sec) {
        var bNow = document.getElementById(btnId);
        if (bNow) bNow.textContent = "⏹ 讀完按此 (" + sec + "s)";
      },
      function (err) { alert(err); },
      {
        countdownSec: 3,
        idleTimeoutSec: 3,
        playPips: si.sfxOn,
        onCountdown: function (n) {
          var bCd = document.getElementById(btnId);
          if (bCd) bCd.textContent = n > 0 ? ("⏳ 準備 " + n + "…") : "🎙️ 請讀出此字 (⏹ 停止)";
        },
        onIdleEnd: function (reason) {
          if (si.recMode !== modeKey || recBusyLock) return;
          if (reason === "no_speech_idle") {
            si.recMode = null;
            W.S1Voice.cancelRecording();
            var bCancel = document.getElementById(btnId);
            if (bCancel) { bCancel.disabled = false; bCancel.textContent = "🎙️ 讀出過關"; }
          } else {
            drillWord(word, btnId);
          }
        }
      }
    );
    if (ok) { si.recMode = modeKey; }
  }

  function handleOcrFile(file) {
    if (!file) return;
    var st = document.getElementById("s1-si-ocr-st");
    if (st) st.textContent = "⏳ 正在壓縮相片並辨識講稿文字…";
    var reader = new FileReader();
    reader.onload = function (ev) {
      var img = new Image();
      img.onload = async function () {
        var maxD = 1360, w = img.width, h = img.height;
        if (w > maxD || h > maxD) { if (w > h) { h = Math.round(h * maxD / w); w = maxD; } else { w = Math.round(w * maxD / h); h = maxD; } }
        var cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h);
        var b64 = cv.toDataURL("image/jpeg", 0.85).split(",")[1];
        try {
          var res = await W.S1UpgradeCore_.apiPost({ action: "s1_self_intro_ocr", lang: si.lang, imageBase64: b64, mimeType: "image/jpeg" });
          if (res && res.ok && res.text) {
            var ta = document.getElementById("s1-si-ta");
            if (ta) { ta.value = res.text.trim(); W.S1SelfIntro.updateWc(); }
            if (st) st.textContent = "✅ 已成功辨識相片文字！請檢查下方講稿後按儲存。";
          } else if (st) st.textContent = "⚠️ 未能清晰辨識文字，請重拍清晰相片或直接打字。";
        } catch (_) { if (st) st.textContent = "⚠️ 網絡逾時，請重試。"; }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  W.S1SelfIntro = {
    init: function () { mountShell(); C.syncFromCloud(); },
    onUserChange: function () { mountShell(); C.syncFromCloud(); },
    openStudio: function (langKey, tab) {
      if (W.switchPage) W.switchPage("selfintro");
      if (langKey === "zh" || langKey === "en") si.lang = langKey;
      inspectedIdx = -1;
      si.tab = tab || (C.curSlot().scriptText.trim() ? "read" : "edit");
      renderAll();
    },
    selectActiveSlot: function (slotKey, goTab) {
      W.S1Voice.stopAudio();
      if (/^(base|A|B)$/.test(slotKey)) si.activeSlot = slotKey;
      if (/^(A|B)$/.test(slotKey)) si.polishSlot = slotKey;
      if (goTab) si.tab = goTab;
      inspectedIdx = -1;
      renderAll();
      C.saveLocal();
    },
    openPolishSlot: function (slotKey) {
      if (/^(A|B)$/.test(slotKey)) si.polishSlot = slotKey;
      si.tab = "polish";
      renderAll();
    },
    clearSchoolSlot: function () {
      // Non-destructive policy: never delete saved scripts or reading records
    },
    setLang: function (l) { W.S1Voice.stopAudio(); si.lang = l === "zh" ? "zh" : "en"; inspectedIdx = -1; renderAll(); },
    setDialect: function (d) { W.S1Voice.stopAudio(); si.zhDialect = d === "cmn" ? "cmn" : "yue"; renderAll(); },
    togglePenguin: function () {
      si.penguinOn = !si.penguinOn;
      localStorage.setItem(C.PENGUIN_KEY, si.penguinOn ? "on" : "off");
      if (si.penguinOn) C.playPenguinCheer("iko");
      renderAll();
    },
    toggleSfx: function () { si.sfxOn = !si.sfxOn; localStorage.setItem(C.SFX_KEY, si.sfxOn ? "on" : "off"); syncChrome(); },
    setTab: function (t) { si.tab = t; renderAll(); },
    cheer: function (k) { C.playPenguinCheer(k); },
    inspectToken: function (idx) {
      inspectedIdx = idx;
      var t = C.curSlot().tokens[idx];
      renderReadPanel();
      if (t && t.isWord) {
        var spk = (si.lang === "zh" && t.raw.length <= 4) ? (t.raw + "。") : t.raw;
        W.S1Voice.playCloudTts({ text: spk, langMode: ttsLang(), voiceRole: "model" });
      }
    },
    playWord: function (w, btn) {
      var spk = (si.lang === "zh" && String(w).length <= 4) ? (w + "。") : w;
      W.S1Voice.playCloudTts({ text: spk, langMode: ttsLang(), voiceRole: "model", btn: btn });
    },
    playRaw: function (txt, btn) { W.S1Voice.playCloudTts({ text: txt, langMode: ttsLang(), voiceRole: "model", btn: btn }); },
    playFullModel: function (btn) { W.S1Voice.playCloudTts({ text: C.curSlot().scriptText, langMode: ttsLang(), voiceRole: "model", btn: btn }); },
    togglePassageRec: togglePassageRec,
    cancelActiveRec: cancelActiveRec,
    drillWord: drillWord,
    handleOcrFile: handleOcrFile,
    setSchoolInput: function (v) { si.schoolSlots[si.polishSlot].schoolName = v; C.saveLocal(); },
    setPersonalInput: function (v) { si.schoolSlots[si.polishSlot].personalHighlights = v; C.saveLocal(); },
    pickSchool: function (s) { si.schoolSlots[si.polishSlot].schoolName = s; C.saveLocal(); renderPolishPanel(); },
    toggleFocus: function (f) {
      var arr = si.schoolSlots[si.polishSlot].focusTags;
      var i = arr.indexOf(f);
      if (i === -1) arr.push(f); else if (arr.length > 1) arr.splice(i, 1);
      renderPolishPanel();
    },
    reviseForSchool: reviseForSchool,
    updateWc: function () {
      var ta = document.getElementById("s1-si-ta"), el = document.getElementById("s1-si-wc");
      if (!ta || !el) return;
      var isZh = si.lang === "zh", cnt = countText(ta.value, si.lang);
      el.textContent = "目前字數：" + cnt + " 字（約 " + (isZh ? Math.round(cnt / 3.8) : Math.round(cnt / 2.1)) + " 秒｜一分鐘建議 " + (isZh ? "210–280" : "115–145") + " 字）";
    },
    insertStarter: function (g) {
      var ta = document.getElementById("s1-si-ta");
      if (!ta) return;
      var cur = ta.value.replace(/^(Good morning,?\s*|Good afternoon,?\s*|校長、各位老師早晨[！!，,]?\s*|校長、各位老師午安[！!，,]?\s*)/i, "");
      ta.value = g + cur; ta.focus(); W.S1SelfIntro.updateWc();
    },
    saveScript: function (nextTab) {
      var ta = document.getElementById("s1-si-ta"), slot = C.curSlot();
      var nextTxt = (ta ? ta.value : "").trim();
      if (!nextTxt) {
        var msgEl = document.getElementById("s1-si-edit-msg");
        if (msgEl) { msgEl.style.color = "#B45309"; msgEl.textContent = "⚠️ 為保護你已儲存的講稿與練習紀錄，系統不會以空白內容覆蓋舊稿；請輸入講稿內容後再按儲存。"; }
        if (ta && slot.scriptText) { ta.value = slot.scriptText; W.S1SelfIntro.updateWc(); }
        return;
      }
      slot.scriptText = nextTxt;
      inspectedIdx = -1;
      C.tokenizeData(slot, si.lang);
      si.tab = nextTab || "read";
      renderAll();
      C.pushToCloud("script_save_" + si.lang + "_" + si.activeSlot);
    },
    restoreDraft: function () {
      var ta = document.getElementById("s1-si-ta"), slot = C.curSlot();
      if (ta && slot.scriptText) { ta.value = slot.scriptText; W.S1SelfIntro.updateWc(); ta.focus(); }
    }
  };
})(window);
