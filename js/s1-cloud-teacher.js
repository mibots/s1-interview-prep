// ============================================================================
// S1 INTERVIEW PREP · M3 AI EXAMINER SUBMISSION & M7 CLOUD BACKDOOR (v4.0)
// ============================================================================
(function (W) {
  "use strict";

  var U = W.S1UpgradeCore_;
  var esc = U.esc;
  var activeRecBox = null;
  var dashCache = null;
  var showPw = false;
  var filterStu = "ALL";
  var filterSub = "ALL";

  // ---------- M3: Voice Recording & Typed Attempt Submission ----------
  function setFollowUp(qid, promptStr) {
    U.followUpByQ[qid] = promptStr;
    document.querySelectorAll('[id^="aidw-"][id$="-' + qid + '-fu"]').forEach(function (el) {
      el.style.display = "block";
      el.innerHTML = '🎯 正在回答考官追問：「' + esc(promptStr) + '」 <button type="button" class="action-btn-sm" style="margin-left:0.4rem;padding:0.12rem 0.45rem;" onclick="S1Upgrade.clearFollowUp(\'' + esc(qid) + '\')">返回原題</button>';
    });
  }

  function clearFollowUp(qid) {
    delete U.followUpByQ[qid];
    document.querySelectorAll('[id^="aidw-"][id$="-' + qid + '-fu"]').forEach(function (el) { el.style.display = "none"; });
  }

  async function submitAttemptPayload(qid, subject, aiId, extra) {
    var sess = U.getSession();
    if (!sess || !sess.token) {
      W.openAuthModal();
      var m = document.getElementById("auth-msg");
      if (m) m.textContent = "請先登入學生帳戶以使用 AI 考官批改及雲端同步功能。";
      return;
    }
    var found = U.findQuestion(qid);
    if (!found) return;
    var q = found.q;
    var st = document.getElementById(aiId + "-st");
    var fu = U.followUpByQ[qid] || "";
    var hint = q.bank ? (q.bank.s.join("; ") + " Ans: " + q.bank.a) : (q.answer || q.answerEn || q.answerZh || "");

    try {
      var res = await U.apiPost(Object.assign({
        action: "s1_submit_attempt",
        token: sess.token,
        subject: subject,
        questionId: qid,
        category: q.category || q.levelBadge || q.topic || "",
        questionPrompt: (q.qZh && q.qEn) ? (q.qZh + " / " + q.qEn) : (q.qEn || q.qZh),
        modelAnswerHint: hint,
        isFollowUp: Boolean(fu),
        followUpPrompt: fu
      }, extra));

      if (!res || !res.ok) {
        if (st) st.textContent = "⚠️ " + ((res && res.message) || "批改暫時繁忙，請再試一次。");
        return;
      }
      clearFollowUp(qid);
      if (!U.attemptsByQ[qid]) U.attemptsByQ[qid] = [];
      U.attemptsByQ[qid].push(res);
      if (res.transcript && W.markQuestionPracticedFromAi_) W.markQuestionPracticedFromAi_(qid);
      var hist = document.getElementById(aiId + "-hist");
      if (hist) {
        hist.innerHTML = U.attemptsByQ[qid].slice().reverse().map(function (a) { return U.buildAttemptHtml(qid, a); }).join("");
      }
      var cardEl = document.getElementById(aiId);
      if (cardEl && cardEl.parentElement) {
        var ab = cardEl.parentElement.querySelector(".s1-ai-btn");
        if (ab) ab.textContent = "🎙️ AI 考官練習 (" + U.attemptsByQ[qid].length + ")";
      }
      if (st) st.textContent = "已完成第 #" + res.attemptNumber + " 次批改（下方已附按你作答優化的版本）。";
    } catch (_) {
      if (st) st.textContent = "⚠️ 網絡連線逾時，請再試一次。";
    }
  }

  var micBusyLock = false;

  async function toggleMic(qid, subject, aiId) {
    if (micBusyLock) return;
    var btn = document.getElementById(aiId + "-rec");
    var st = document.getElementById(aiId + "-st");
    var aud = document.getElementById(aiId + "-aud");

    if (W.S1Voice.isRecording() && activeRecBox === aiId) {
      if (W.S1Voice.isCountingDown && W.S1Voice.isCountingDown()) {
        activeRecBox = null;
        W.S1Voice.cancelRecording();
        if (btn) { btn.classList.remove("recording"); btn.textContent = "🎙️ 開始錄音作答"; }
        if (st) st.textContent = "已取消倒數；準備好時再按「🎙️ 開始錄音作答」。";
        return;
      }
      if (W.S1Voice.getLiveElapsedMs && W.S1Voice.getLiveElapsedMs() < 900) {
        return;
      }
      micBusyLock = true;
      activeRecBox = null;
      if (btn) {
        btn.classList.remove("recording");
        btn.disabled = true;
        btn.textContent = "⏳ AI 考官批改中…";
      }
      if (st) st.textContent = "正在分析作答並生成診斷與優化版本…";
      try {
        var clip = await W.S1Voice.stopRecording();
        if (!clip || !clip.audioBase64) {
          if (btn) { btn.disabled = false; btn.textContent = "🎙️ 開始錄音作答"; }
          if (st) st.textContent = "未錄到聲音，請重試。";
          return;
        }
        if (aud) {
          if (aud.dataset.prevBlobUrl) {
            try { URL.revokeObjectURL(aud.dataset.prevBlobUrl); } catch (_) {}
          }
          var pUrl = clip.blobUrl || ("data:" + (clip.mimeType || "audio/wav") + ";base64," + clip.audioBase64);
          if (clip.blobUrl && clip.blobUrl.indexOf("blob:") === 0) aud.dataset.prevBlobUrl = clip.blobUrl;
          else delete aud.dataset.prevBlobUrl;
          aud.src = pUrl;
          aud.style.display = "block";
        }
        if (clip.tooQuiet) {
          if (btn) { btn.disabled = false; btn.textContent = "🎙️ 重新錄音作答"; }
          if (st) st.textContent = "⚠️ 錄音音量極微（咪高峰可能已靜音或距離太遠），請檢查耳機／咪高峰靜音掣後再試一次！";
          return;
        }
        await submitAttemptPayload(qid, subject, aiId, {
          audioBase64: clip.audioBase64, mimeType: clip.mimeType, durationSec: clip.durationSec
        });
        if (btn) {
          btn.disabled = false;
          btn.textContent = "🎙️ 再錄一次挑戰更高分";
        }
      } finally {
        micBusyLock = false;
      }
      return;
    }

    activeRecBox = aiId;
    if (btn) { btn.classList.add("recording"); btn.textContent = "⏳ 準備咪高峰…"; }
    var ok = await W.S1Voice.startRecording(
      function (sec, info) {
        if (btn) btn.textContent = "⏹ 講完按此交由 AI 批改 (" + sec + "s)";
        if (st) {
          if (info && info.hasDetectedSpeech && info.idleSec >= 1.8) {
            var rem = Math.max(1, Math.ceil((info.idleLimitSec || 5) - info.idleSec));
            st.textContent = "⏳ 偵測到停頓（再靜音 " + rem + " 秒自動提交批改；如未講完請繼續作答）…";
          } else {
            st.textContent = "🔴 錄音中 (" + sec + "s)… 講完請按紅色按鈕（或停頓 5 秒自動提交批改）！";
          }
        }
      },
      function (errMsg) {
        activeRecBox = null;
        if (btn) { btn.classList.remove("recording"); btn.textContent = "🎙️ 開始錄音作答"; }
        if (st) st.textContent = errMsg;
      },
      {
        countdownSec: 3,
        idleTimeoutSec: 5,
        onCountdown: function (n) {
          if (n > 0) {
            if (btn) btn.textContent = "⏳ 倒數 " + n + "… (按此取消)";
            if (st) st.textContent = "⏳ 準備開始作答：倒數 " + n + "…";
          } else {
            if (btn) btn.textContent = "⏹ 講完按此交由 AI 批改 (0s)";
            if (st) st.textContent = "🎙️ 請開始作答！講完請按紅色按鈕，或停頓 5 秒自動完成。";
          }
        },
        onIdleEnd: function (reason) {
          if (activeRecBox !== aiId || micBusyLock) return;
          if (reason === "no_speech_idle") {
            activeRecBox = null;
            W.S1Voice.cancelRecording();
            if (btn) { btn.classList.remove("recording"); btn.textContent = "🎙️ 開始錄音作答"; }
            if (st) st.textContent = "⏸ 未偵測到作答聲音，已自動停止；準備好時再按「🎙️ 開始錄音作答」。";
          } else {
            toggleMic(qid, subject, aiId);
          }
        }
      }
    );
    if (!ok && activeRecBox === aiId) {
      activeRecBox = null;
      if (btn) { btn.classList.remove("recording"); btn.textContent = "🎙️ 開始錄音作答"; }
    }
  }

  async function submitText(qid, subject, aiId) {
    var ta = document.getElementById(aiId + "-ta");
    var st = document.getElementById(aiId + "-st");
    var txt = (ta && ta.value || "").trim();
    if (!txt) {
      if (st) st.textContent = "請先輸入作答內容，或按上方藍色按鈕錄音作答。";
      return;
    }
    if (st) st.textContent = "正在批改並生成按你作答改寫的優化版本…";
    await submitAttemptPayload(qid, subject, aiId, { textAnswer: txt });
    if (ta) ta.value = "";
  }

  W.S1Upgrade.toggleMic = toggleMic;
  W.S1Upgrade.submitText = submitText;
  W.S1Upgrade.setFollowUp = setFollowUp;
  W.S1Upgrade.clearFollowUp = clearFollowUp;

  // ---------- M7: Dual-Admin Cloud Backdoor (teacher & mi.aibots@gmail.com) ----------
  async function loadTeacherCloud() {
    var sess = U.getSession();
    var tbody = document.getElementById("teacher-table-body");
    var extraRoot = document.getElementById("teacher-cloud-extra");
    if (!tbody) return;
    if (!sess || sess.role !== "admin") {
      tbody.innerHTML = '<tr><td colspan="10" style="padding:1rem;text-align:center;">請先以老師或共同管理員帳號（teacher / mi.aibots@gmail.com）登入。</td></tr>';
      return;
    }
    tbody.innerHTML = '<tr><td colspan="10" style="padding:1rem;text-align:center;">⏳ 正在從 Google Sheet 雲端資料庫同步全班實時數據…</td></tr>';
    try {
      var res = await U.apiPost({ action: "s1_teacher_dashboard", token: sess.token });
      if (!res || !res.ok) {
        tbody.innerHTML = '<tr><td colspan="10" style="padding:1rem;color:#B91C1C;">無法讀取雲端資料：' + esc((res && res.message) || "") + '</td></tr>';
        return;
      }
      dashCache = res;
      renderTeacherCloud();
    } catch (_) {
      tbody.innerHTML = '<tr><td colspan="10" style="padding:1rem;color:#B91C1C;">網絡連線異常，請按「🔄 即時同步」重試。</td></tr>';
    }
  }

  function renderTeacherCloud() {
    if (!dashCache) return;
    var tbody = document.getElementById("teacher-table-body");
    var summaryEl = document.getElementById("teacher-summary-stat");
    var sheetLink = document.getElementById("teacher-sheet-link");
    var pwBtn = document.getElementById("toggle-pw-btn");
    var extraRoot = document.getElementById("teacher-cloud-extra");
    if (pwBtn) pwBtn.textContent = showPw ? "🙈 隱藏密碼" : "👁 顯示預設密碼";
    if (sheetLink && dashCache.sheetUrl) sheetLink.href = dashCache.sheetUrl;

    var D = W.DATA;
    var totalQ = D.chinese.length + D.english.length + D.math.length + D.science.length;
    var activeCount = 0, totalDoneSum = 0, siActiveCount = 0;
    var students = dashCache.students || [];
    var siByStu = {};
    (dashCache.selfIntroProfiles || []).forEach(function (p) {
      if (p && p.studentId) siByStu[String(p.studentId).toUpperCase()] = p;
    });

    tbody.innerHTML = students.map(function (s) {
      var set = new Set(s.practicedIds || []);
      var sp = siByStu[String(s.studentId || "").toUpperCase()] || null;
      var hasSiPrac = Boolean(sp && (sp.totalReads > 0 || sp.stampCount > 0));
      var hasSiDraft = Boolean(sp && (sp.wordCountEn > 0 || sp.charCountZh > 0));
      if (hasSiPrac || hasSiDraft) siActiveCount++;
      var chi = D.chinese.filter(function (q) { return set.has(q.id); }).length;
      var eng = D.english.filter(function (q) { return set.has(q.id); }).length;
      var math = D.math.filter(function (q) { return set.has(q.id); }).length;
      var sci = D.science.filter(function (q) { return set.has(q.id); }).length;
      var done = chi + eng + math + sci;
      var pct = totalQ ? Math.round((done / totalQ) * 100) : 0;
      if (done > 0 || s.totalAttempts > 0 || hasSiPrac || hasSiDraft) activeCount++;
      totalDoneSum += done;
      var siCell = hasSiPrac
        ? '<span style="background:#ECFDF5;color:#065F46;border:1px solid #86EFAC;padding:0.14rem 0.48rem;border-radius:999px;font-size:0.76rem;font-weight:700;white-space:nowrap;">💮 ' + esc(sp.stampCount) + '印·' + esc(sp.totalReads) + '讀' + (sp.accEnPct ? ' (' + esc(sp.accEnPct) + '%)' : '') + '</span>'
        : (hasSiDraft ? '<span style="background:#EFF6FF;color:#1D4ED8;padding:0.14rem 0.48rem;border-radius:999px;font-size:0.76rem;font-weight:700;white-space:nowrap;">📝 已存稿 (' + esc(sp.wordCountEn || sp.charCountZh) + '字)</span>' : '—');
      return '<tr style="border-bottom:1px solid var(--border);">' +
        '<td style="padding:0.55rem 0.5rem;font-weight:700;"><a href="javascript:void(0)" style="color:#0369A1;" onclick="S1CloudTeacher.filter(\'' + esc(s.studentId) + '\',null)">' + esc(s.studentId) + '</a></td>' +
        '<td style="padding:0.55rem 0.5rem;font-family:monospace;">' + (showPw ? esc(s.passcode) : "••••") + '</td>' +
        '<td style="padding:0.55rem 0.5rem;">' + siCell + '</td>' +
        '<td style="padding:0.55rem 0.5rem;">' + chi + '/' + D.chinese.length + '</td>' +
        '<td style="padding:0.55rem 0.5rem;">' + eng + '/' + D.english.length + '</td>' +
        '<td style="padding:0.55rem 0.5rem;">' + math + '/' + D.math.length + '</td>' +
        '<td style="padding:0.55rem 0.5rem;">' + sci + '/' + D.science.length + '</td>' +
        '<td style="padding:0.55rem 0.5rem;font-weight:700;color:#1D4ED8;">' + esc(s.totalAttempts) + ' 次</td>' +
        '<td style="padding:0.55rem 0.5rem;font-weight:700;color:#15803D;">' + (s.avgScore15 !== null ? esc(s.avgScore15) + '/15' : '—') + '</td>' +
        '<td style="padding:0.55rem 0.5rem;"><div style="display:flex;align-items:center;gap:0.5rem;"><div style="flex:1;height:8px;background:var(--surface-alt);border-radius:999px;overflow:hidden;"><div style="width:' + pct + '%;height:100%;background:var(--success);"></div></div><span style="font-size:0.78rem;font-weight:600;min-width:56px;">' + done + '/' + totalQ + '</span></div></td>' +
      '</tr>';
    }).join("");

    if (summaryEl) {
      summaryEl.textContent = "管理員：" + dashCache.adminUser + "（共管：" + dashCache.coAdminEmail + "）｜ 活躍帳號：" + activeCount + " 人（自介已同步：" + siActiveCount + " 人）｜ 累計 AI 批改：" + dashCache.totalAttemptsCount + " 次";
    }
    if (!extraRoot) return;

    var stuOpts = '<option value="ALL">全部學生</option>' + students.map(function (s) {
      return '<option value="' + esc(s.studentId) + '" ' + (filterStu === s.studentId ? "selected" : "") + '>' + esc(s.studentId) + '</option>';
    }).join("");
    var atts = (dashCache.recentAttempts || []).filter(function (a) {
      return (filterStu === "ALL" || a.studentId.toUpperCase() === filterStu.toUpperCase()) && (filterSub === "ALL" || a.subject === filterSub);
    });
    var attHtml = atts.slice(0, 50).map(function (a) {
      return '<div class="s1-att-card"><div class="s1-att-head"><span>🎓 <strong>' + esc(a.studentId) + '</strong> · [' + esc(a.subject.toUpperCase()) + ' ' + esc(a.questionId) + '] 第 #' + esc(a.attemptNumber) + ' 次 (' + esc(a.timestamp) + ')</span><span class="s1-score-pill">' + esc(a.scoreTotal) + ' / 15</span></div>' +
        '<div style="font-size:0.8rem;color:#64748B;margin-bottom:0.28rem;">題目：' + esc(a.questionPrompt) + '</div>' +
        '<div style="font-size:0.83rem;background:#F8FAFC;padding:0.42rem 0.6rem;border-radius:7px;margin-bottom:0.32rem;"><strong>學生逐字稿：</strong>' + esc(a.transcript) + '</div>' +
        '<div style="font-size:0.84rem;"><strong>診斷評語：</strong>' + esc(a.uniqueComment) + '</div>' +
        (a.enhancedReply ? '<div style="font-size:0.82rem;background:#F0FDFA;border-left:3px solid #0F766E;padding:0.36rem 0.55rem;border-radius:6px;margin-top:0.25rem;"><strong>優化版本：</strong>' + esc(a.enhancedReply) + '</div>' : '') +
        (a.followUpQuestion ? '<div style="font-size:0.8rem;color:#B45309;margin-top:0.2rem;"><strong>追問：</strong>' + esc(a.followUpQuestion) + '</div>' : '') + '</div>';
    }).join("") || '<div class="empty-state" style="padding:1.5rem;">目前篩選條件下暫無 AI 作答紀錄。</div>';

    var siProfiles = (dashCache.selfIntroProfiles || []).filter(function (p) {
      return filterStu === "ALL" || String(p.studentId || "").toUpperCase() === filterStu.toUpperCase();
    });
    var siHtml = siProfiles.length ? siProfiles.map(function (p) {
      var rEn = (p.redWordsEn || []).map(function (x) { return typeof x === "string" ? x : x.word; }).filter(Boolean);
      var rZh = (p.redWordsZh || []).map(function (x) { return typeof x === "string" ? x : x.word; }).filter(Boolean);
      var slots = p.schoolSlots || {};
      var abcHtml = ["A", "B"].map(function (k) {
        var so = slots[k];
        if (!so) return "";
        var sEn = so.en && so.en.scriptText ? String(so.en.scriptText).trim() : "";
        var sZh = so.zh && so.zh.scriptText ? String(so.zh.scriptText).trim() : "";
        var gapsEn = (so.en && so.en.polishMeta && Array.isArray(so.en.polishMeta.identifiedGaps)) ? so.en.polishMeta.identifiedGaps : [];
        var gapsZh = (so.zh && so.zh.polishMeta && Array.isArray(so.zh.polishMeta.identifiedGaps)) ? so.zh.polishMeta.identifiedGaps : [];
        var sn = String(so.schoolName || "").trim();
        if (!sn && !sEn && !sZh) return "";
        var gSummary = [].concat(gapsEn, gapsZh).map(function (g) {
          return g && g.areaZh ? ('<span style="display:inline-block;background:#FFF7ED;color:#9A3412;border:1px solid #FED7AA;border-radius:6px;padding:0.1rem 0.42rem;margin:0.12rem 0.2rem 0 0;font-size:0.74rem;">🔍 ' + esc(g.areaZh) + (g.enhancementTipZh ? ('：' + esc(g.enhancementTipZh)) : '') + '</span>') : '';
        }).join("");
        return '<details style="margin-top:0.35rem;background:#F0FDFA;border:1px solid #99F6E4;border-radius:7px;padding:0.38rem 0.65rem;font-size:0.81rem;">' +
          '<summary style="cursor:pointer;font-weight:700;color:#0F766E;">🏫 中學 ' + k + '：' + esc(sn || "已存微調稿") + (sEn ? ' · [EN ✓]' : '') + (sZh ? ' · [ZH ✓]' : '') + ((gapsEn.length || gapsZh.length) ? (' · [已診斷 ' + (gapsEn.length + gapsZh.length) + ' 項差距]') : '') + '</summary>' +
          (gSummary ? '<div style="margin-top:0.35rem;">' + gSummary + '</div>' : '') +
          (sEn ? '<div style="margin-top:0.35rem;background:#FFF;padding:0.4rem 0.55rem;border-radius:6px;"><strong>🇬🇧 EN：</strong>' + esc(sEn) + '</div>' : '') +
          (sZh ? '<div style="margin-top:0.35rem;background:#FFF;padding:0.4rem 0.55rem;border-radius:6px;"><strong>🇭🇰 ZH：</strong>' + esc(sZh) + '</div>' : '') +
        '</details>';
      }).join("");
      var allReadHist = [].concat(
        slots.baseHistoryEn || [],
        slots.baseHistoryZh || [],
        (slots.A && slots.A.en && slots.A.en.readHistory) || [],
        (slots.A && slots.A.zh && slots.A.zh.readHistory) || [],
        (slots.B && slots.B.en && slots.B.en.readHistory) || [],
        (slots.B && slots.B.zh && slots.B.zh.readHistory) || []
      ).sort(function (a, b) { return String(b.tsHkt || "").localeCompare(String(a.tsHkt || "")); });
      var readHistHtml = allReadHist.length
        ? '<details style="margin-top:0.38rem;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:7px;padding:0.35rem 0.65rem;font-size:0.8rem;">' +
            '<summary style="cursor:pointer;font-weight:700;color:#334155;">📜 過往每次朗讀紀錄（共 ' + allReadHist.length + ' 筆保留紀錄）</summary>' +
            allReadHist.map(function (h) {
              return '<div style="margin-top:0.3rem;padding:0.35rem 0.5rem;background:#FFF;border:1px solid #E2E8F0;border-radius:6px;">' +
                '<strong>' + esc(h.tsHkt || "") + '</strong> · [' + esc((h.lang || "en").toUpperCase()) + ' / ' + esc(h.slotKey || "base") + '] 準確率 <strong>' + esc(h.accPct) + '%</strong>（🟢 ' + esc(h.greenCnt) + ' · 🔴 ' + esc(h.redCnt) + '）' +
                (h.coachNote ? '<div style="color:#475569;margin-top:0.12rem;">' + esc(h.coachNote) + '</div>' : '') +
              '</div>';
            }).join("") +
          '</details>'
        : "";
      return '<div class="s1-att-card" style="border-left-color:#0F766E;border-color:#99F6E4;">' +
        '<div class="s1-att-head"><span>🪪 <strong>' + esc(p.studentId) + '</strong>' + (p.targetSchool ? ' · 🏫 心儀中學：<strong style="color:#0369A1;">' + esc(p.targetSchool) + '</strong>' : '') + ' · 最後更新：' + esc(p.updatedAt || p.lastReadDate || "—") + '</span>' +
        '<span class="s1-score-pill">💮 ' + esc(p.stampCount || 0) + ' 日印章 ｜ EN 朗讀 ' + esc(p.totalReadsEn || 0) + ' 次 (' + esc(p.accEnPct || 0) + '%) ｜ ZH 朗讀 ' + esc(p.totalReadsZh || 0) + ' 次 (' + esc(p.accZhPct || 0) + '%)</span></div>' +
        (p.scriptEn ? '<div style="font-size:0.83rem;background:#F8FAFC;padding:0.45rem 0.65rem;border-radius:7px;margin-bottom:0.32rem;"><strong>📌 🇬🇧 英文通用原稿 (' + esc(p.wordCountEn || 0) + ' 字)：</strong>' + esc(p.scriptEn) + '</div>' : '') +
        (p.scriptZh ? '<div style="font-size:0.83rem;background:#FFF1F2;padding:0.45rem 0.65rem;border-radius:7px;margin-bottom:0.32rem;"><strong>📌 🇭🇰 中文通用原稿 (' + esc(p.charCountZh || 0) + ' 字)：</strong>' + esc(p.scriptZh) + '</div>' : '') +
        abcHtml +
        readHistHtml +
        ((rEn.length || rZh.length) ? '<div style="font-size:0.8rem;color:#991B1B;margin-top:0.3rem;"><strong>🔴 待練紅字：</strong>' + (rEn.length ? 'EN: ' + esc(rEn.join(", ")) + ' ' : '') + (rZh.length ? '｜ ZH: ' + esc(rZh.join("、")) : '') + '</div>' : '') +
      '</div>';
    }).join("") : '<div class="empty-state" style="padding:1.2rem;">暫無學生儲存自我介紹講稿或打卡紀錄。</div>';

    extraRoot.innerHTML =
      '<div class="tips-panel" style="margin-top:1.25rem;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.65rem;">' +
          '<h3 style="margin:0;">🪪 學生中英文自我介紹天天練（心儀中學微調講稿・每日蓋印・綠／紅發音統計）</h3>' +
          '<button type="button" class="action-btn-sm" id="ct-mig-btn" onclick="S1CloudTeacher.migrate6D()">🔄 從 6D 舊自介庫同步最新進度</button>' +
        '</div>' +
        siHtml +
      '</div>' +
      '<div class="tips-panel" style="margin-top:1.25rem;">' +
        '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.65rem;">' +
          '<h3 style="margin:0;">🎙️ 學生無限次作答逐字稿與 AI 考官獨特評語檢視</h3>' +
          '<div style="display:flex;gap:0.45rem;flex-wrap:wrap;">' +
            '<select class="search-input" style="min-width:130px;" onchange="S1CloudTeacher.filter(this.value,null)">' + stuOpts + '</select>' +
            '<select class="search-input" style="min-width:130px;" onchange="S1CloudTeacher.filter(null,this.value)"><option value="ALL">全部科目</option><option value="english" ' + (filterSub === "english" ? "selected" : "") + '>英文</option><option value="chinese" ' + (filterSub === "chinese" ? "selected" : "") + '>中文</option><option value="math" ' + (filterSub === "math" ? "selected" : "") + '>數學</option><option value="science" ' + (filterSub === "science" ? "selected" : "") + '>科學</option></select>' +
          '</div>' +
        '</div>' + attHtml +
      '</div>' +
      '<div class="s1-notes-grid" style="margin-top:1.25rem;">' +
        '<div class="tips-panel" style="margin-bottom:0;"><h3>📝 新增雲端升中／科學筆記</h3>' +
          '<form onsubmit="S1CloudTeacher.saveNote(event)"><div class="auth-field"><label>分類</label><input id="ct-ncat" placeholder="例：英華面試貼士" required/></div><div class="auth-field"><label>標題</label><input id="ct-ntitle" required/></div><div class="auth-field"><label>重點摘要</label><input id="ct-nsum" required/></div><button type="submit" class="primary-btn" style="width:100%;padding:0.5rem;">☁️ 儲存至雲端筆記</button></form></div>' +
        '<div class="tips-panel" style="margin-bottom:0;"><h3>➕ 新增雲端自訂面試題目</h3>' +
          '<form onsubmit="S1CloudTeacher.saveQ(event)"><div class="auth-field"><label>科目</label><select id="ct-qsub" class="search-input" style="width:100%;"><option value="english">英文</option><option value="chinese">中文</option><option value="science">科學</option><option value="math">數學</option></select></div><div class="auth-field"><label>題目（中／英）</label><input id="ct-qprompt" required/></div><div class="auth-field"><label>作答示範</label><input id="ct-qans" required/></div><button type="submit" class="primary-btn" style="width:100%;padding:0.5rem;">☁️ 新增至雲端題庫</button></form></div>' +
      '</div>';
  }

  W.S1CloudTeacher = {
    load: loadTeacherCloud,
    migrate6D: async function () {
      var btn = document.getElementById("ct-mig-btn");
      if (btn) { btn.disabled = true; btn.textContent = "⏳ 正在同步 6D 自介進度…"; }
      try {
        await U.apiPost({ action: "s1_migrate_self_intro", token: U.getSession().token });
      } catch (_) {}
      await loadTeacherCloud();
    },
    togglePw: function () { showPw = !showPw; renderTeacherCloud(); },
    filter: function (stu, sub) { if (stu !== null) filterStu = stu; if (sub !== null) filterSub = sub; renderTeacherCloud(); },
    saveNote: async function (ev) {
      ev.preventDefault();
      var res = await U.apiPost({
        action: "s1_save_note", token: U.getSession().token,
        note: { subject: "chinese", category: document.getElementById("ct-ncat").value.trim(), titleZh: document.getElementById("ct-ntitle").value.trim(), summaryZh: document.getElementById("ct-nsum").value.trim() }
      });
      if (res && res.ok) { dashCache.notes = res.notes || []; U.setNotes(dashCache.notes); renderTeacherCloud(); }
    },
    saveQ: async function (ev) {
      ev.preventDefault();
      var sub = document.getElementById("ct-qsub").value;
      var pr = document.getElementById("ct-qprompt").value.trim();
      var ans = document.getElementById("ct-qans").value.trim();
      var res = await U.apiPost({
        action: "s1_save_question", token: U.getSession().token,
        question: { subject: sub, category: sub === "science" ? "科學探究 Scientific Inquiry" : "老師精選", level: "S1", qZh: pr, qEn: pr, answer: ans, answerZh: ans, answerEn: ans, tip: "老師雲端新增題目" }
      });
      if (res && res.ok) { dashCache.customQuestions = res.customQuestions || []; U.setCustomQs(dashCache.customQuestions); renderTeacherCloud(); }
    }
  };
})(window);
