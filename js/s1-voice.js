// ============================================================================
// S1 INTERVIEW STUDIO · UNIVERSAL CROSS-BROWSER NEURAL TTS & RECORDER (v4.5)
// - Tested across: macOS/iOS/iPadOS Safari & WKWebView (iPad Chrome/Edge),
//   Windows/macOS/Android Chrome & Edge (Blink), and Firefox (Gecko)
// - Gesture-safe Singleton <audio playsinline> + Unlocked WebAudio Fallback
// - Seamless Sentence-Chunked Long TTS (0 truncation on 1-min Self-Intros)
// - Dual-Engine Recorder: Anti-aliased 16kHz Mono WAV + MediaRecorder Backup
// ============================================================================

(function () {
  "use strict";

  var API_URL = "https://script.google.com/macros/s/AKfycbzBOlPfJiuppgeAYwZbQapX60-Sbu0Dpluw375SGiewZyCj_Qra7A4EKcHAqsjpAhgpCg/exec";
  var CLIENT_TAG = "HCY_S1_STUDIO_V4";
  var DB_NAME = "hcy_s1_tts_cache_v45";
  var STORE_NAME = "clips";

  var sharedAudioEl = null;
  var sharedPlayCtx = null;
  var htmlAudioUnlocked = false;
  var webAudioUnlocked = false;
  var activeTtsBlobUrl = "";
  var activeWebAudioNode = null;
  var activeAbortCtrl = null;
  var activeBtn = null;
  var ttsPlaying = false;
  var playReqId = 0;
  var playbackRate = 0.92;
  var speechKeepAliveTimer = null;

  var activeRec = null;
  var startingRec = false;
  var stoppingPromise = null;

  var isWebKitEngine = (function () {
    var ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
    return /AppleWebKit/i.test(ua) && (!/Chrome|Chromium|Edg/i.test(ua) || /iPad|iPhone|iPod|CriOS|FxiOS|EdgiOS/i.test(ua));
  })();

  var diag = {
    lastPlaybackEngine: "none",
    lastRecEngine: "none",
    lastRecSampleRate: 0,
    lastRecDurationSec: 0,
    lastRecPeakAmp: 0,
    lastTtsChunks: 0
  };

  // ---------- Base64 & Tiny Silent WAV Priming Helpers ----------
  function arrayBufferToBase64(buf) {
    var bytes = new Uint8Array(buf);
    var bin = "";
    var step = 0x8000;
    for (var i = 0; i < bytes.length; i += step) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    }
    return btoa(bin);
  }

  function base64ToUint8Array(b64) {
    var clean = String(b64 || "").replace(/^data:[^;]+;base64,/, "").replace(/\s+/g, "");
    if (!clean) return new Uint8Array(0);
    var bin = atob(clean);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  var SILENT_WAV_URI = (function () {
    var sr = 16000;
    var samples = 16;
    var buf = new ArrayBuffer(44 + samples * 2);
    var v = new DataView(buf);
    function ws(p, s) { for (var i = 0; i < s.length; i++) v.setUint8(p + i, s.charCodeAt(i)); }
    ws(0, "RIFF");
    v.setUint32(4, 36 + samples * 2, true);
    ws(8, "WAVE");
    ws(12, "fmt ");
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, sr, true);
    v.setUint32(28, sr * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    ws(36, "data");
    v.setUint32(40, samples * 2, true);
    return "data:audio/wav;base64," + arrayBufferToBase64(buf);
  })();

  function setAudioSessionMode(mode) {
    if (navigator.audioSession) {
      try { navigator.audioSession.type = mode; } catch (_) {}
    }
  }

  function ensureSharedAudioEl() {
    if (!sharedAudioEl) {
      sharedAudioEl = new Audio();
      sharedAudioEl.preload = "auto";
      sharedAudioEl.playsInline = true;
      try {
        sharedAudioEl.setAttribute("playsinline", "");
        sharedAudioEl.setAttribute("webkit-playsinline", "");
      } catch (_) {}
    }
    return sharedAudioEl;
  }

  function ensureSharedPlayCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!sharedPlayCtx || sharedPlayCtx.state === "closed") {
      try { sharedPlayCtx = new AC(); } catch (_) { sharedPlayCtx = null; }
    }
    return sharedPlayCtx;
  }

  function applyAudioRate(el, rate) {
    if (!el) return;
    var r = Math.min(1.25, Math.max(0.65, Number(rate) || 0.92));
    try {
      if ("preservesPitch" in el) el.preservesPitch = true;
      if ("webkitPreservesPitch" in el) el.webkitPreservesPitch = true;
      if ("mozPreservesPitch" in el) el.mozPreservesPitch = true;
      el.defaultPlaybackRate = r;
      el.playbackRate = r;
    } catch (_) {}
  }

  // Must be called synchronously inside user gesture handlers before any await
  function unlockAudio() {
    if (!activeRec && !startingRec) setAudioSessionMode("playback");

    var ctx = ensureSharedPlayCtx();
    if (ctx) {
      if (ctx.state === "suspended") {
        try { ctx.resume().catch(function () {}); } catch (_) {}
      }
      if (!webAudioUnlocked) {
        try {
          var b = ctx.createBuffer(1, 1, 22050);
          var s = ctx.createBufferSource();
          s.buffer = b;
          s.connect(ctx.destination);
          if (s.start) s.start(0);
          webAudioUnlocked = true;
        } catch (_) {}
      }
    }

    var el = ensureSharedAudioEl();
    if (!htmlAudioUnlocked && !ttsPlaying) {
      try {
        var unlockReq = playReqId;
        el.volume = 0.001;
        el.muted = false;
        el.src = SILENT_WAV_URI;
        var p = el.play();
        if (p && typeof p.then === "function") {
          p.then(function () {
            htmlAudioUnlocked = true;
            if (playReqId === unlockReq && !ttsPlaying) {
              try { el.pause(); el.currentTime = 0; el.volume = 1; } catch (_) {}
            }
          }).catch(function () {
            if (playReqId === unlockReq && !ttsPlaying) {
              try { el.volume = 1; } catch (_) {}
            }
          });
        }
      } catch (_) {}
    }
  }

  // Passive first-gesture unlock across all browsers (Safari, iPad WKWebView, Chrome, Firefox)
  (function bindGlobalGestureUnlock() {
    var evs = ["pointerdown", "touchstart", "mousedown", "keydown"];
    function onFirstGesture() {
      unlockAudio();
      if (htmlAudioUnlocked && webAudioUnlocked && sharedPlayCtx && sharedPlayCtx.state === "running") {
        evs.forEach(function (ev) { document.removeEventListener(ev, onFirstGesture, true); });
      }
    }
    evs.forEach(function (ev) {
      document.addEventListener(ev, onFirstGesture, { capture: true, passive: true });
    });
  })();

  function waitWithTimeout(p, ms) {
    if (!p || typeof p.then !== "function") return Promise.resolve();
    return new Promise(function (resolve) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; resolve(); } }, ms || 800);
      p.then(function () { if (!done) { done = true; clearTimeout(t); resolve(); } })
       .catch(function () { if (!done) { done = true; clearTimeout(t); resolve(); } });
    });
  }

  function decodeAudioDataCompat(ctx, arrayBuf) {
    return new Promise(function (resolve, reject) {
      try {
        var copy = arrayBuf.slice(0);
        var p = ctx.decodeAudioData(
          copy,
          function (decoded) { resolve(decoded); },
          function (err) { reject(err || new Error("decodeAudioData failed")); }
        );
        if (p && typeof p.then === "function") p.then(resolve).catch(reject);
      } catch (e) {
        reject(e);
      }
    });
  }

  // ---------- IndexedDB Persistent Neural TTS Cache ----------
  var dbPromise = null;
  function openCacheDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve) {
      if (!window.indexedDB) return resolve(null);
      try {
        var req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
        };
        req.onsuccess = function (e) { resolve(e.target.result); };
        req.onerror = function () { dbPromise = null; resolve(null); };
      } catch (_) {
        dbPromise = null;
        resolve(null);
      }
    });
    return dbPromise;
  }

  function idbGet(key) {
    return openCacheDb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          var tx = db.transaction(STORE_NAME, "readonly");
          var r = tx.objectStore(STORE_NAME).get(key);
          r.onsuccess = function () { resolve(r.result || null); };
          r.onerror = function () { resolve(null); };
        } catch (_) { resolve(null); }
      });
    });
  }

  function idbPut(key, val) {
    return openCacheDb().then(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(val, key);
      } catch (_) {}
    });
  }

  // ---------- Speech Text Normalization & ES5-Safe Sentence Chunker ----------
  function cleanTextForSpeech(text, langMode, isMath) {
    var s = String(text || "").replace(/【[^】]*】/g, " ").replace(/[•●▪]/g, " ");
    if (langMode === "en") {
      s = s
        .replace(/→/g, ", then ")
        .replace(/×/g, " times ")
        .replace(/÷/g, " divided by ")
        .replace(/≤/g, " is less than or equal to ")
        .replace(/≥/g, " is greater than or equal to ")
        .replace(/²/g, " squared ")
        .replace(/³/g, " cubed ")
        .replace(/°C/g, " degrees Celsius ")
        .replace(/°/g, " degrees ")
        .replace(/∠/g, " angle ");
      if (isMath) {
        s = s.replace(/\+/g, " plus ").replace(/=/g, " equals ");
      }
    } else {
      // HK Cantonese & Putonghua math/currency/unit normalization (prevents "$400" being read as USD)
      s = s
        .replace(/\$(\d[\d,]*(?:\.\d+)?)/g, "$1元")
        .replace(/°C/g, "攝氏度")
        .replace(/cm³/g, "立方厘米")
        .replace(/cm²/g, "平方厘米")
        .replace(/m²/g, "平方米")
        .replace(/km\/h/gi, "公里每小時")
        .replace(/→/g, "，然後 ");
      if (isMath) {
        s = s.replace(/×/g, " 乘以 ").replace(/÷/g, " 除以 ");
      }
    }
    return s.replace(/\s+/g, " ").trim().slice(0, 4500);
  }

  // Keeps every chunk <= 760 chars (well below backend 900-char limit) without regex lookbehinds
  function splitTextIntoTtsChunks(cleaned, maxLen) {
    var limit = maxLen || 760;
    if (!cleaned) return [];
    if (cleaned.length <= limit) return [cleaned];

    var sentences = cleaned.match(/[^.!?。！？；;\n]+[.!?。！？；;\n]*/g) || [cleaned];
    var chunks = [];
    var cur = "";

    function pushSubParts(longSeg) {
      var clauses = longSeg.match(/[^,，、:：]+[,，、:：]*/g) || [longSeg];
      for (var c = 0; c < clauses.length; c++) {
        var cl = clauses[c].trim();
        if (!cl) continue;
        if (!cur) {
          while (cl.length > limit) {
            var cut = cl.lastIndexOf(" ", limit);
            if (cut < Math.floor(limit * 0.5)) cut = limit;
            chunks.push(cl.slice(0, cut).trim());
            cl = cl.slice(cut).trim();
          }
          cur = cl;
        } else if ((cur + " " + cl).length <= limit) {
          cur = cur + " " + cl;
        } else {
          chunks.push(cur);
          cur = cl;
        }
      }
    }

    for (var i = 0; i < sentences.length; i++) {
      var seg = sentences[i].trim();
      if (!seg) continue;
      if (seg.length > limit) {
        if (cur) { chunks.push(cur); cur = ""; }
        pushSubParts(seg);
      } else if (!cur) {
        cur = seg;
      } else if ((cur + " " + seg).length <= limit) {
        cur = cur + " " + seg;
      } else {
        chunks.push(cur);
        cur = seg;
      }
    }
    if (cur) chunks.push(cur);
    return chunks;
  }

  // ---------- Stop & Cleanup ----------
  function revokeTtsBlob() {
    if (activeTtsBlobUrl) {
      var oldUrl = activeTtsBlobUrl;
      activeTtsBlobUrl = "";
      // Delay revoking blob URL until WebKit AVFoundation finishes releasing media resource (prevents WebKitBlobResource error 1)
      setTimeout(function () {
        try { URL.revokeObjectURL(oldUrl); } catch (_) {}
      }, 2500);
    }
  }

  function clearSpeechKeepAlive() {
    if (speechKeepAliveTimer) {
      clearInterval(speechKeepAliveTimer);
      speechKeepAliveTimer = null;
    }
  }

  function resetActiveButton() {
    if (activeBtn) {
      activeBtn.classList.remove("loading");
      if (activeBtn.dataset.origLabel) activeBtn.innerHTML = activeBtn.dataset.origLabel;
      activeBtn = null;
    }
  }

  function stopAudio() {
    playReqId++;
    ttsPlaying = false;
    clearSpeechKeepAlive();

    if (activeAbortCtrl) {
      try { activeAbortCtrl.abort(); } catch (_) {}
      activeAbortCtrl = null;
    }
    if (activeWebAudioNode) {
      try { activeWebAudioNode.onended = null; activeWebAudioNode.stop(0); activeWebAudioNode.disconnect(); } catch (_) {}
      activeWebAudioNode = null;
    }
    if (sharedAudioEl) {
      try {
        sharedAudioEl.onended = null;
        sharedAudioEl.onerror = null;
        sharedAudioEl.onloadedmetadata = null;
        sharedAudioEl.onplay = null;
        sharedAudioEl.pause();
        sharedAudioEl.currentTime = 0;
      } catch (_) {}
    }
    revokeTtsBlob();

    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    resetActiveButton();
  }

  // ---------- Hardened Browser SpeechSynthesis Offline Safety Net ----------
  function pickBestBrowserVoice(langMode, voiceRole) {
    if (!("speechSynthesis" in window) || !window.speechSynthesis.getVoices) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    if (langMode === "yue") {
      return voices.find(function (v) { return /zh[-_]HK|yue/i.test(v.lang); }) ||
             voices.find(function (v) { return /cantonese|hong kong|sin-ji|sinji/i.test(v.name); }) ||
             voices.find(function (v) { return /^zh/i.test(v.lang); }) || null;
    }
    if (langMode === "cmn") {
      return voices.find(function (v) { return /zh[-_](CN|TW)/i.test(v.lang); }) ||
             voices.find(function (v) { return /^zh/i.test(v.lang); }) || null;
    }
    var gb = voices.filter(function (v) { return /en[-_]GB/i.test(v.lang) || /\b(uk|british)\b/i.test(v.name); });
    var en = voices.filter(function (v) { return /^en/i.test(v.lang); });
    if (voiceRole === "model") {
      return gb.find(function (v) { return /kate|serena|martha|libby|sonia|hazel|female/i.test(v.name); }) || gb[0] || en[0] || null;
    }
    return gb.find(function (v) { return /daniel|oliver|arthur|ryan|george|male/i.test(v.name); }) || gb[0] || en[0] || null;
  }

  function fallbackBrowserSpeak(text, langMode, voiceRole) {
    if (!("speechSynthesis" in window)) return;
    var myReq = playReqId;
    clearSpeechKeepAlive();
    var wasBusy = Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
    try { window.speechSynthesis.cancel(); } catch (_) {}

    function launch() {
      if (myReq !== playReqId) return;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = langMode === "yue" ? "zh-HK" : langMode === "cmn" ? "zh-CN" : "en-GB";
      u.rate = Math.min(1.05, Math.max(0.65, playbackRate));
      u.pitch = voiceRole === "model" ? 1.05 : 0.96;
      var picked = pickBestBrowserVoice(langMode, voiceRole);
      if (picked) u.voice = picked;
      u.onend = function () { clearSpeechKeepAlive(); };
      u.onerror = function () { clearSpeechKeepAlive(); };

      // Chromium >14s speechSynthesis pause bug keep-alive
      speechKeepAliveTimer = setInterval(function () {
        if (!window.speechSynthesis || !window.speechSynthesis.speaking) {
          clearSpeechKeepAlive();
          return;
        }
        try { window.speechSynthesis.pause(); window.speechSynthesis.resume(); } catch (_) {}
      }, 10000);

      try {
        window.speechSynthesis.speak(u);
        if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        diag.lastPlaybackEngine = "speech-synthesis-fallback";
      } catch (_) {
        clearSpeechKeepAlive();
      }
    }

    if (wasBusy) setTimeout(launch, 65);
    else launch();
  }

  // ---------- Cloud Neural TTS Fetch + Dual-Engine Playback ----------
  async function fetchChunkTtsBase64(chunkText, langMode, voiceRole, token, myReq) {
    var cacheKey = langMode + "|" + voiceRole + "|" + chunkText;
    var cached = await idbGet(cacheKey);
    if (cached) return cached;
    if (myReq !== playReqId) return null;

    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    activeAbortCtrl = ctrl;
    var timerId = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (_) {} }, 20000) : null;
    try {
      var fetchOpts = {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "s1_tts",
          clientTag: CLIENT_TAG,
          token: token || "",
          langMode: langMode,
          voiceRole: voiceRole,
          text: chunkText
        })
      };
      if (ctrl) fetchOpts.signal = ctrl.signal;
      var resp = await fetch(API_URL, fetchOpts);
      var data = await resp.json();
      if (data && data.ok && data.audioBase64) {
        idbPut(cacheKey, data.audioBase64);
        return data.audioBase64;
      }
    } catch (_) {
    } finally {
      if (timerId) clearTimeout(timerId);
      if (activeAbortCtrl === ctrl) activeAbortCtrl = null;
    }
    return null;
  }

  async function playBytesViaWebAudio(wavBytes, myReq) {
    var ctx = ensureSharedPlayCtx();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      await waitWithTimeout(ctx.resume(), 700);
    }
    if (myReq !== playReqId) return true;
    try {
      var audioBuf = await decodeAudioDataCompat(ctx, wavBytes.buffer);
      if (myReq !== playReqId) return true;
      return await new Promise(function (resolve) {
        try {
          var src = ctx.createBufferSource();
          src.buffer = audioBuf;
          src.playbackRate.value = Math.min(1.15, Math.max(0.75, playbackRate));
          src.connect(ctx.destination);
          activeWebAudioNode = src;
          diag.lastPlaybackEngine = "webaudio-buffer";
          src.onended = function () {
            if (activeWebAudioNode === src) activeWebAudioNode = null;
            resolve(true);
          };
          src.start(0);
        } catch (_) {
          resolve(false);
        }
      });
    } catch (_) {
      return false;
    }
  }

  async function playBytesViaHtmlAudioOrWebAudio(wavBytes, b64Str, myReq) {
    if (!wavBytes || !wavBytes.length || myReq !== playReqId) return false;

    // On Apple WebKit (macOS Safari, iPadOS Safari, iPad Chrome/Edge WKWebView, iPhone Safari):
    // Play directly via unlocked WebAudio AudioBufferSourceNode first — bypasses both iOS async
    // HTMLAudioElement autoplay NotAllowedError AND WebKitBlobResource error 1 completely!
    if (isWebKitEngine) {
      var wkOk = await playBytesViaWebAudio(wavBytes, myReq);
      if (wkOk || myReq !== playReqId) return wkOk;
    }

    var el = ensureSharedAudioEl();
    revokeTtsBlob();
    var mediaSrc = "";
    if (isWebKitEngine) {
      mediaSrc = "data:audio/wav;base64," + b64Str;
    } else {
      var blob = new Blob([wavBytes], { type: "audio/wav" });
      mediaSrc = URL.createObjectURL(blob);
      activeTtsBlobUrl = mediaSrc;
    }

    var htmlOk = await new Promise(function (resolve) {
      var settled = false;
      function done(ok) {
        if (settled) return;
        settled = true;
        el.onended = null;
        el.onerror = null;
        el.onloadedmetadata = null;
        el.onplay = null;
        resolve(ok);
      }
      el.volume = 1;
      el.muted = false;
      el.src = mediaSrc;
      applyAudioRate(el, playbackRate);
      el.onloadedmetadata = function () { applyAudioRate(el, playbackRate); };
      el.onplay = function () {
        htmlAudioUnlocked = true;
        diag.lastPlaybackEngine = isWebKitEngine ? "html5-data-wav" : "html5-blob";
        applyAudioRate(el, playbackRate);
      };
      el.onended = function () { done(true); };
      el.onerror = function () { done(false); };
      try {
        var p = el.play();
        if (p && typeof p.then === "function") {
          p.catch(function () { done(false); });
        }
      } catch (_) {
        done(false);
      }
    });

    if (htmlOk || myReq !== playReqId) return htmlOk;
    return await playBytesViaWebAudio(wavBytes, myReq);
  }

  async function playCloudTts(opts) {
    var rawText = (opts && opts.text) || "";
    var langMode = (opts && opts.langMode) || "en";      // 'en' | 'yue' | 'cmn'
    var voiceRole = (opts && opts.voiceRole) || "examiner"; // 'examiner' | 'model'
    var isMath = Boolean(opts && opts.isMath);
    var btn = (opts && opts.btn) || null;
    var token = (opts && opts.token) || "";

    stopAudio();
    var myReq = ++playReqId;
    // Unlock audio synchronously within the user tap/click BEFORE any await
    unlockAudio();

    var cleaned = cleanTextForSpeech(rawText, langMode, isMath);
    if (!cleaned) return;

    var chunks = splitTextIntoTtsChunks(cleaned, 760);
    diag.lastTtsChunks = chunks.length;
    ttsPlaying = true;

    if (btn) {
      if (!btn.dataset.origLabel) btn.dataset.origLabel = btn.innerHTML;
      btn.classList.add("loading");
      btn.innerHTML = "⏳ AI 語音載入中…";
      activeBtn = btn;
    }

    var nextPromise = fetchChunkTtsBase64(chunks[0], langMode, voiceRole, token, myReq);

    for (var i = 0; i < chunks.length; i++) {
      var b64 = await nextPromise;
      if (myReq !== playReqId) return;

      // Pre-fetch next sentence chunk while current chunk plays seamlessly
      if (i + 1 < chunks.length) {
        nextPromise = fetchChunkTtsBase64(chunks[i + 1], langMode, voiceRole, token, myReq);
      }

      if (!b64) {
        ttsPlaying = false;
        resetActiveButton();
        fallbackBrowserSpeak(chunks.slice(i).join(" "), langMode, voiceRole);
        return;
      }

      if (btn && activeBtn === btn) {
        btn.classList.remove("loading");
        btn.innerHTML = chunks.length > 1
          ? ("🔊 播放中 (" + (i + 1) + "/" + chunks.length + ")…")
          : "🔊 播放中…";
      }

      var wavBytes = base64ToUint8Array(b64);
      var played = await playBytesViaHtmlAudioOrWebAudio(wavBytes, b64, myReq);
      if (myReq !== playReqId) return;
      if (!played) {
        ttsPlaying = false;
        resetActiveButton();
        fallbackBrowserSpeak(chunks.slice(i).join(" "), langMode, voiceRole);
        return;
      }
    }

    if (myReq === playReqId) {
      ttsPlaying = false;
      revokeTtsBlob();
      resetActiveButton();
    }
  }

  // ---------- Unlocked Chime & Embedded Cheer Audio Helpers ----------
  function playChime(kind) {
    var ctx = ensureSharedPlayCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try { ctx.resume().catch(function () {}); } catch (_) {}
    }
    try {
      var notes = kind === "stamp" ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
      var baseT = ctx.currentTime + 0.01;
      notes.forEach(function (freq, i) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        var t0 = baseT + i * 0.09;
        g.gain.setValueAtTime(0.001, t0);
        g.gain.exponentialRampToValueAtTime(0.14, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.28);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.3);
      });
    } catch (_) {}
  }

  async function playDataAudio(dataUri, volume, onFallback) {
    if (!dataUri) { if (onFallback) onFallback(); return; }
    unlockAudio();
    try {
      var bytes = base64ToUint8Array(dataUri);
      var ctx = ensureSharedPlayCtx();
      if (ctx) {
        if (ctx.state === "suspended") {
          try { await ctx.resume(); } catch (_) {}
        }
        var buf = await decodeAudioDataCompat(ctx, bytes.buffer);
        var src = ctx.createBufferSource();
        var gain = ctx.createGain();
        gain.gain.value = Math.min(1, Math.max(0.05, Number(volume) || 0.85));
        src.buffer = buf;
        src.connect(gain);
        gain.connect(ctx.destination);
        src.start(0);
        return;
      }
    } catch (_) {}
    try {
      var a = new Audio(dataUri);
      a.playsInline = true;
      a.volume = Math.min(1, Math.max(0.05, Number(volume) || 0.85));
      await a.play();
    } catch (_) {
      if (onFallback) onFallback();
    }
  }

  // ---------- Universal Dual-Engine 16kHz Mono WAV Recorder ----------
  function encodeFloat32To16kWav(merged, inputRate) {
    if (!merged || !merged.length) return null;
    var srcRate = Number(inputRate) > 0 ? Number(inputRate) : 48000;
    var targetRate = 16000;
    var ratio = srcRate / targetRate;
    var outLen = Math.max(1, Math.floor(merged.length / ratio));

    // Quick mean/DC-offset estimate on subsampled points
    var dcSum = 0, dcCnt = 0;
    var stride = Math.max(1, Math.floor(merged.length / 2000));
    for (var d = 0; d < merged.length; d += stride) { dcSum += merged[d]; dcCnt++; }
    var dcOffset = dcCnt ? (dcSum / dcCnt) : 0;

    var buf = new ArrayBuffer(44 + outLen * 2);
    var view = new DataView(buf);
    function writeStr(pos, s) { for (var k = 0; k < s.length; k++) view.setUint8(pos + k, s.charCodeAt(k)); }
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + outLen * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, outLen * 2, true);

    var peak = 0;
    for (var n = 0; n < outLen; n++) {
      // Anti-aliasing box-average low-pass filter preserves crisp /s/, /th/, /t/, /d/ consonants
      var startF = n * ratio;
      var i0 = Math.min(merged.length - 1, Math.floor(startF));
      var i1 = Math.min(merged.length, Math.max(i0 + 1, Math.floor(startF + ratio)));
      var acc = 0;
      for (var m = i0; m < i1; m++) acc += (merged[m] - dcOffset);
      var sample = acc / (i1 - i0);
      var abs = Math.abs(sample);
      if (abs > peak) peak = abs;
      sample = Math.max(-1, Math.min(1, sample));
      view.setInt16(44 + n * 2, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
    }

    return {
      wavBuffer: buf,
      base64: arrayBufferToBase64(buf),
      peakAmp: peak
    };
  }

  function encodePcmChunksTo16kWav(floatChunks, inputRate) {
    var totalLen = 0;
    for (var i = 0; i < floatChunks.length; i++) totalLen += floatChunks[i].length;
    if (!totalLen) return null;
    var merged = new Float32Array(totalLen);
    var off = 0;
    for (var j = 0; j < floatChunks.length; j++) {
      merged.set(floatChunks[j], off);
      off += floatChunks[j].length;
    }
    return encodeFloat32To16kWav(merged, inputRate);
  }

  function pickMediaRecorderMime() {
    if (typeof window.MediaRecorder === "undefined") return null;
    var candidates = [
      "audio/webm;codecs=opus",
      "audio/webm",
      "audio/mp4",
      "audio/ogg;codecs=opus",
      "audio/ogg",
      ""
    ];
    if (typeof window.MediaRecorder.isTypeSupported !== "function") return "";
    for (var i = 0; i < candidates.length; i++) {
      var c = candidates[i];
      if (!c || window.MediaRecorder.isTypeSupported(c)) return c;
    }
    return "";
  }

  function normalizeContainerMime(rawMime) {
    var m = String(rawMime || "").toLowerCase();
    if (m.indexOf("mp4") !== -1 || m.indexOf("m4a") !== -1 || m.indexOf("aac") !== -1) return "audio/mp4";
    if (m.indexOf("ogg") !== -1) return "audio/ogg";
    if (m.indexOf("wav") !== -1) return "audio/wav";
    return "audio/webm";
  }

  function describeMicError(err) {
    var name = (err && err.name) ? String(err.name) : "";
    if (!window.isSecureContext && location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
      return "咪高峰錄音需要安全連線（HTTPS）。請開啟 https://mibots.github.io/s1-interview-prep/ 使用。";
    }
    if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
      return "未能開啟咪高峰：請檢查瀏覽器網址列左側（Safari「大小 / AA」或 Chrome/Edge/Firefox 鎖頭圖示）已將「咪高峰 Microphone」設為「允許 Allow」。你亦可在下方打字作答！";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return "偵測不到咪高峰裝置，請確認耳機或咪高峰已接妥，或直接在下方打字作答。";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return "咪高峰正被其他程式佔用（如 Zoom / 通話），請關閉其他錄音程式後再試，或在下方打字作答。";
    }
    return "未能開啟咪高峰（請檢查 iPad / 電腦瀏覽器咪高峰權限是否已設為「允許 Allow」，或改用 Safari / Chrome / Edge / Firefox 開啟）。你亦可以直接在下方打字作答！";
  }

  async function acquireSingleMicStream() {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
    } catch (err) {
      var n = (err && err.name) ? String(err.name) : "";
      if (n === "NotAllowedError" || n === "PermissionDeniedError" || n === "SecurityError") {
        throw err;
      }
      // Retry with bare { audio: true } for Firefox / Bluetooth / strict driver constraints
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    }
  }

  function playCountdownPip(isGo) {
    var ctx = ensureSharedPlayCtx();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try { ctx.resume().catch(function () {}); } catch (_) {}
    }
    try {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = isGo ? "triangle" : "sine";
      osc.frequency.value = isGo ? 880 : 493.88;
      var t0 = ctx.currentTime + 0.005;
      var dur = isGo ? 0.14 : 0.085;
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(isGo ? 0.16 : 0.11, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    } catch (_) {}
  }

  async function startRecording(onTick, onError, recOpts) {
    if (startingRec) return false;
    var opts = recOpts || {};
    var countdownSec = (opts.countdownSec !== undefined) ? Math.max(0, Math.floor(Number(opts.countdownSec) || 0)) : 3;
    var idleTimeoutSec = (opts.idleTimeoutSec !== undefined) ? Math.max(0, Number(opts.idleTimeoutSec) || 0) : 5;
    var noSpeechTimeoutSec = (opts.noSpeechTimeoutSec !== undefined) ? Math.max(0, Number(opts.noSpeechTimeoutSec) || 0) : (idleTimeoutSec > 0 ? Math.max(6.5, idleTimeoutSec + 1.5) : 0);
    var playPips = opts.playPips !== false;
    var onCountdown = typeof opts.onCountdown === "function" ? opts.onCountdown : null;
    var onIdleEnd = typeof opts.onIdleEnd === "function" ? opts.onIdleEnd : null;

    stopAudio();
    unlockAudio();
    if (stoppingPromise) {
      try { await stoppingPromise; } catch (_) {}
    }
    if (activeRec) {
      try { await stopRecording(); } catch (_) {}
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (onError) onError("此內置瀏覽器暫不支援咪高峰錄音，請點擊右上角以 Safari / Chrome / Edge / Firefox 開啟，或直接在下方打字作答。");
      return false;
    }

    startingRec = true;
    var stream = null;
    var ctx = null;
    try {
      setAudioSessionMode("play-and-record");
      stream = await acquireSingleMicStream();
      var tracks = stream.getAudioTracks ? stream.getAudioTracks() : [];
      if (!tracks.length) throw new Error("NoAudioTrack");

      // Engine 1: WebAudio PCM capture routed through a 0-gain mute node (zero speaker feedback!)
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      var src = null, proc = null, muteGain = null;
      var pcmChunks = [];
      var ambientRmsSamples = [];
      var recState = {
        stream: stream,
        ctx: null,
        src: null,
        proc: null,
        muteGain: null,
        pcmChunks: pcmChunks,
        peakAmp: 0,
        sampleRate: 48000,
        mr: null,
        mrChunks: [],
        mrMime: "",
        capturingLive: false,
        countingDown: countdownSec > 0,
        cancelled: false,
        ambientFloorRms: 0.008,
        speechRmsThresh: 0.022,
        speechPeakThresh: 0.06,
        lastFrameRms: 0,
        voiceFrames: 0,
        hasDetectedSpeech: false,
        lastVoiceAt: Date.now(),
        idleTriggered: false,
        cdTimer: null,
        startedAt: Date.now(),
        timer: null
      };

      if (AudioCtx) {
        // Do NOT pass custom sampleRate to AudioContext constructor (prevents Firefox sample-rate mismatch error)
        ctx = new AudioCtx();
        if (ctx.state === "suspended") await waitWithTimeout(ctx.resume(), 700);
        recState.ctx = ctx;
        recState.sampleRate = ctx.sampleRate || 48000;
        src = ctx.createMediaStreamSource(stream);
        proc = ctx.createScriptProcessor(4096, 1, 1);
        muteGain = ctx.createGain();
        muteGain.gain.value = 0;

        proc.onaudioprocess = function (e) {
          var chan = e.inputBuffer.getChannelData(0);
          var n = chan.length;
          if (!n) return;
          var sumSq = 0;
          var blockPeak = 0;
          for (var i = 0; i < n; i++) {
            var v = chan[i];
            sumSq += v * v;
            var av = v < 0 ? -v : v;
            if (av > blockPeak) blockPeak = av;
          }
          var blockRms = Math.sqrt(sumSq / n);
          recState.lastFrameRms = blockRms;

          if (!recState.capturingLive) {
            // Calibrate room ambient noise floor during 3-2-1 countdown
            if (ambientRmsSamples.length < 40) ambientRmsSamples.push(blockRms);
            return;
          }

          var copy = new Float32Array(n);
          copy.set(chan);
          if (blockPeak > recState.peakAmp) recState.peakAmp = blockPeak;
          pcmChunks.push(copy);

          if (blockRms >= recState.speechRmsThresh || blockPeak >= recState.speechPeakThresh) {
            recState.voiceFrames++;
            if (recState.voiceFrames >= 3) {
              recState.hasDetectedSpeech = true;
              recState.lastVoiceAt = Date.now();
            }
          }
        };

        src.connect(proc);
        proc.connect(muteGain);
        muteGain.connect(ctx.destination);
        recState.src = src;
        recState.proc = proc;
        recState.muteGain = muteGain;
      }

      var mrMime = pickMediaRecorderMime();
      if (!recState.proc && mrMime === null) {
        throw new Error("NoRecorderEngine");
      }

      activeRec = recState;
      startingRec = false;

      // Run 3 -> 2 -> 1 countdown AFTER mic hardware is ready (so zero permission popup interrupts countdown!)
      if (countdownSec > 0) {
        for (var c = countdownSec; c >= 1; c--) {
          if (recState.cancelled || activeRec !== recState) return false;
          if (onCountdown) onCountdown(c);
          if (playPips) playCountdownPip(false);
          await new Promise(function (resolve) {
            recState.cdTimer = setTimeout(resolve, 780);
          });
        }
        if (recState.cancelled || activeRec !== recState) return false;
        if (playPips) playCountdownPip(true);
        // Brief 95ms guard so the "Go" pip never bleeds into the first recorded PCM frame
        await new Promise(function (resolve) {
          recState.cdTimer = setTimeout(resolve, 95);
        });
        if (recState.cancelled || activeRec !== recState) return false;
      }

      // Compute adaptive ambient floor from quiet countdown frames
      if (ambientRmsSamples.length > 0) {
        var sorted = ambientRmsSamples.slice().sort(function (a, b) { return a - b; });
        var qIdx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.4));
        var floor = Math.max(0.003, Math.min(0.042, sorted[qIdx]));
        recState.ambientFloorRms = floor;
        recState.speechRmsThresh = Math.max(0.016, Math.min(0.072, floor * 2.35 + 0.007));
        recState.speechPeakThresh = Math.max(0.045, Math.min(0.175, floor * 3.8 + 0.018));
      }

      // Start live capture right at "0 / Speak Now!"
      pcmChunks.length = 0;
      recState.peakAmp = 0;
      recState.voiceFrames = 0;
      recState.hasDetectedSpeech = false;
      recState.countingDown = false;
      recState.startedAt = Date.now();
      recState.lastVoiceAt = Date.now();
      recState.capturingLive = true;
      if (onCountdown) onCountdown(0);

      // Engine 2: Start parallel MediaRecorder backup right at live capture start
      if (mrMime !== null) {
        try {
          var mr = mrMime ? new window.MediaRecorder(stream, { mimeType: mrMime }) : new window.MediaRecorder(stream);
          recState.mrMime = mr.mimeType || mrMime || "";
          mr.ondataavailable = function (ev) {
            if (ev && ev.data && ev.data.size > 0) recState.mrChunks.push(ev.data);
          };
          mr.start(250);
          recState.mr = mr;
        } catch (_) {
          recState.mr = null;
        }
      }

      recState.timer = setInterval(function () {
        if (activeRec !== recState || !recState.capturingLive) return;
        var now = Date.now();
        var elapsedMs = now - recState.startedAt;
        var sec = Math.floor(elapsedMs / 1000);
        var refTs = recState.hasDetectedSpeech ? recState.lastVoiceAt : recState.startedAt;
        var idleSec = Math.max(0, (now - refTs) / 1000);
        if (onTick) {
          onTick(sec, {
            elapsedMs: elapsedMs,
            idleSec: idleSec,
            hasDetectedSpeech: recState.hasDetectedSpeech,
            liveRms: recState.lastFrameRms,
            ambientRms: recState.ambientFloorRms,
            idleLimitSec: idleTimeoutSec
          });
        }
        if (!recState.idleTriggered && onIdleEnd) {
          if (idleTimeoutSec > 0 && recState.hasDetectedSpeech && idleSec >= idleTimeoutSec) {
            recState.idleTriggered = true;
            onIdleEnd("speech_finished_idle");
            return;
          }
          if (noSpeechTimeoutSec > 0 && !recState.hasDetectedSpeech && idleSec >= noSpeechTimeoutSec) {
            recState.idleTriggered = true;
            onIdleEnd("no_speech_idle");
            return;
          }
          // 5-minute unattended safety ceiling only (never cuts off normal speeches)
          if (sec >= 300) {
            recState.idleTriggered = true;
            onIdleEnd("safety_max_duration");
          }
        }
      }, 200);

      return true;
    } catch (err) {
      startingRec = false;
      if (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
      }
      if (ctx) {
        try { ctx.close(); } catch (_) {}
      }
      setAudioSessionMode("playback");
      if (onError) onError(describeMicError(err));
      return false;
    }
  }

  function finalizeMediaRecorder(r) {
    return new Promise(function (resolve) {
      if (!r.mr || r.mr.state === "inactive") return resolve();
      var done = false;
      var timer = setTimeout(function () {
        if (!done) { done = true; resolve(); }
      }, 400);
      r.mr.onstop = function () {
        if (!done) { done = true; clearTimeout(timer); resolve(); }
      };
      r.mr.onerror = function () {
        if (!done) { done = true; clearTimeout(timer); resolve(); }
      };
      try { r.mr.stop(); } catch (_) {
        if (!done) { done = true; clearTimeout(timer); resolve(); }
      }
    });
  }

  async function teardownRecorderHardware(r) {
    r.cancelled = true;
    r.capturingLive = false;
    if (r.cdTimer) clearTimeout(r.cdTimer);
    clearInterval(r.timer);
    await finalizeMediaRecorder(r);
    try { if (r.proc) { r.proc.onaudioprocess = null; r.proc.disconnect(); } } catch (_) {}
    try { if (r.muteGain) r.muteGain.disconnect(); } catch (_) {}
    try { if (r.src) r.src.disconnect(); } catch (_) {}
    try { if (r.stream) r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
    try { if (r.ctx && r.ctx.state !== "closed") await waitWithTimeout(r.ctx.close(), 600); } catch (_) {}
    setAudioSessionMode("playback");
  }

  async function stopRecording() {
    if (stoppingPromise) return stoppingPromise;
    if (!activeRec) return null;
    var r = activeRec;
    activeRec = null;

    stoppingPromise = (async function () {
      var durationSec = Math.max(1, Math.round((Date.now() - r.startedAt) / 1000));
      await teardownRecorderHardware(r);

      // Path 1 (Primary): Anti-aliased 16kHz Mono PCM WAV
      if (r.pcmChunks.length > 0 && r.peakAmp > 0.00025) {
        var enc = encodePcmChunksTo16kWav(r.pcmChunks, r.sampleRate);
        if (enc && enc.base64) {
          var previewUrl = isWebKitEngine
            ? ("data:audio/wav;base64," + enc.base64)
            : URL.createObjectURL(new Blob([enc.wavBuffer], { type: "audio/wav" }));
          diag.lastRecEngine = "pcm16-wav";
          diag.lastRecSampleRate = r.sampleRate;
          diag.lastRecDurationSec = durationSec;
          diag.lastRecPeakAmp = enc.peakAmp;
          return {
            audioBase64: enc.base64,
            blobUrl: previewUrl,
            mimeType: "audio/wav",
            durationSec: durationSec,
            peakAmp: enc.peakAmp,
            tooQuiet: enc.peakAmp < 0.0008
          };
        }
      }

      // Path 2 (Backup): Decode parallel MediaRecorder blob -> 16kHz Mono WAV (or raw container pass-through)
      if (r.mrChunks.length > 0) {
        var mrMime = normalizeContainerMime(r.mrMime);
        var mrBlob = new Blob(r.mrChunks, { type: r.mrMime || mrMime });
        try {
          var mrBuf = await mrBlob.arrayBuffer();
          if (mrBuf && mrBuf.byteLength > 64) {
            var decCtx = ensureSharedPlayCtx();
            if (decCtx) {
              try {
                var decoded = await decodeAudioDataCompat(decCtx, mrBuf);
                var ch0 = decoded.getChannelData(0);
                var decWav = encodeFloat32To16kWav(ch0, decoded.sampleRate);
                if (decWav && decWav.base64) {
                  var decBlob = new Blob([decWav.wavBuffer], { type: "audio/wav" });
                  diag.lastRecEngine = "mediarecorder-decoded-wav";
                  diag.lastRecSampleRate = decoded.sampleRate;
                  diag.lastRecDurationSec = durationSec;
                  diag.lastRecPeakAmp = decWav.peakAmp;
                  return {
                    audioBase64: decWav.base64,
                    blobUrl: URL.createObjectURL(decBlob),
                    mimeType: "audio/wav",
                    durationSec: durationSec,
                    peakAmp: decWav.peakAmp,
                    tooQuiet: decWav.peakAmp < 0.0008
                  };
                }
              } catch (_) {}
            }
            // Path 3: Direct base64 container pass-through (supported by backend s1NormMime_)
            diag.lastRecEngine = "mediarecorder-raw-" + mrMime;
            diag.lastRecSampleRate = r.sampleRate;
            diag.lastRecDurationSec = durationSec;
            diag.lastRecPeakAmp = Math.max(r.peakAmp, 0.02);
            return {
              audioBase64: arrayBufferToBase64(mrBuf),
              blobUrl: URL.createObjectURL(mrBlob),
              mimeType: mrMime,
              durationSec: durationSec,
              peakAmp: Math.max(r.peakAmp, 0.02),
              tooQuiet: false
            };
          }
        } catch (_) {}
      }

      // If PCM had samples even at digital-zero mute, return it flagged as tooQuiet so UI can advise unmuting
      if (r.pcmChunks.length > 0) {
        var quietEnc = encodePcmChunksTo16kWav(r.pcmChunks, r.sampleRate);
        if (quietEnc && quietEnc.base64) {
          var qBlob = new Blob([quietEnc.wavBuffer], { type: "audio/wav" });
          diag.lastRecEngine = "pcm16-wav-silent";
          diag.lastRecSampleRate = r.sampleRate;
          diag.lastRecDurationSec = durationSec;
          diag.lastRecPeakAmp = quietEnc.peakAmp;
          return {
            audioBase64: quietEnc.base64,
            blobUrl: URL.createObjectURL(qBlob),
            mimeType: "audio/wav",
            durationSec: durationSec,
            peakAmp: quietEnc.peakAmp,
            tooQuiet: true
          };
        }
      }

      return null;
    })();

    try {
      return await stoppingPromise;
    } finally {
      stoppingPromise = null;
    }
  }

  function cancelRecording() {
    if (!activeRec) return;
    var r = activeRec;
    activeRec = null;
    teardownRecorderHardware(r).catch(function () {});
  }

  window.S1Voice = {
    API_URL: API_URL,
    CLIENT_TAG: CLIENT_TAG,
    unlockAudio: unlockAudio,
    playCloudTts: playCloudTts,
    playChime: playChime,
    playDataAudio: playDataAudio,
    stopAudio: stopAudio,
    setRate: function (r) {
      playbackRate = Math.min(1.25, Math.max(0.65, Number(r) || 0.92));
      if (sharedAudioEl && ttsPlaying) applyAudioRate(sharedAudioEl, playbackRate);
      if (activeWebAudioNode) {
        try { activeWebAudioNode.playbackRate.value = Math.min(1.15, Math.max(0.75, playbackRate)); } catch (_) {}
      }
    },
    getRate: function () { return playbackRate; },
    startRecording: startRecording,
    stopRecording: stopRecording,
    cancelRecording: cancelRecording,
    isRecording: function () { return Boolean(activeRec); },
    isCountingDown: function () { return Boolean(activeRec && activeRec.countingDown); },
    getLiveElapsedMs: function () {
      return (activeRec && activeRec.capturingLive) ? Math.max(0, Date.now() - activeRec.startedAt) : 0;
    },
    getDiagnostics: function () {
      return {
        htmlAudioUnlocked: htmlAudioUnlocked,
        webAudioUnlocked: webAudioUnlocked,
        playCtxState: sharedPlayCtx ? sharedPlayCtx.state : "uninitialized",
        isRecording: Boolean(activeRec),
        ttsPlaying: ttsPlaying,
        playbackRate: playbackRate,
        lastPlaybackEngine: diag.lastPlaybackEngine,
        lastRecEngine: diag.lastRecEngine,
        lastRecSampleRate: diag.lastRecSampleRate,
        lastRecDurationSec: diag.lastRecDurationSec,
        lastRecPeakAmp: diag.lastRecPeakAmp,
        lastTtsChunks: diag.lastTtsChunks
      };
    }
  };
})();
