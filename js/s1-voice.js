// ============================================================================
// S1 INTERVIEW STUDIO · CLOUD NEURAL TTS & iPAD-SAFE VOICE RECORDER (v4.0)
// - English & Putonghua: gemini-3.1-flash-tts-preview (British RP Orus/Aoede)
// - Cantonese: gemini-3.8-flash-tts (Authentic Native HK Cantonese)
// - IndexedDB Audio Cache for 0ms local replay + Single-Stream 16kHz WAV Mic
// ============================================================================

(function () {
  var API_URL = "https://script.google.com/macros/s/AKfycbzBOlPfJiuppgeAYwZbQapX60-Sbu0Dpluw375SGiewZyCj_Qra7A4EKcHAqsjpAhgpCg/exec";
  var CLIENT_TAG = "HCY_S1_STUDIO_V4";
  var DB_NAME = "hcy_s1_tts_cache_v4";
  var STORE_NAME = "clips";

  var activeAudio = null;
  var activeBtn = null;
  var playbackRate = 0.92;
  var activeRec = null;

  function openCacheDb() {
    return new Promise(function (resolve) {
      if (!window.indexedDB) return resolve(null);
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function () { resolve(null); };
    });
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
    }
    return s.replace(/\s+/g, " ").trim().slice(0, 880);
  }

  function stopAudio() {
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (_) {}
      activeAudio = null;
    }
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
    if (activeBtn) {
      activeBtn.classList.remove("loading");
      if (activeBtn.dataset.origLabel) activeBtn.innerHTML = activeBtn.dataset.origLabel;
      activeBtn = null;
    }
  }

  function fallbackBrowserSpeak(text, langMode, voiceRole) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = langMode === "yue" ? "zh-HK" : langMode === "cmn" ? "zh-CN" : "en-GB";
    u.rate = Math.min(1.05, Math.max(0.65, playbackRate));
    u.pitch = voiceRole === "model" ? 1.06 : 0.96;
    window.speechSynthesis.speak(u);
  }

  async function playCloudTts(opts) {
    var rawText = opts.text || "";
    var langMode = opts.langMode || "en";     // 'en' | 'yue' | 'cmn'
    var voiceRole = opts.voiceRole || "examiner"; // 'examiner' | 'model'
    var isMath = Boolean(opts.isMath);
    var btn = opts.btn || null;
    var token = opts.token || "";

    stopAudio();
    var cleaned = cleanTextForSpeech(rawText, langMode, isMath);
    if (!cleaned) return;

    if (btn) {
      if (!btn.dataset.origLabel) btn.dataset.origLabel = btn.innerHTML;
      btn.classList.add("loading");
      btn.innerHTML = "⏳ AI 語音載入中…";
      activeBtn = btn;
    }

    var cacheKey = langMode + "|" + voiceRole + "|" + cleaned;
    var b64 = await idbGet(cacheKey);

    if (!b64) {
      try {
        var resp = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "s1_tts",
            clientTag: CLIENT_TAG,
            token: token,
            langMode: langMode,
            voiceRole: voiceRole,
            text: cleaned
          })
        });
        var data = await resp.json();
        if (data && data.ok && data.audioBase64) {
          b64 = data.audioBase64;
          idbPut(cacheKey, b64);
        }
      } catch (_) {}
    }

    if (!b64) {
      if (btn) {
        btn.classList.remove("loading");
        btn.innerHTML = btn.dataset.origLabel || "🔊 Listen";
      }
      fallbackBrowserSpeak(cleaned, langMode, voiceRole);
      return;
    }

    var audio = new Audio("data:audio/wav;base64," + b64);
    audio.playbackRate = playbackRate;
    activeAudio = audio;
    if (btn) btn.innerHTML = "🔊 播放中…";
    audio.onended = function () { stopAudio(); };
    audio.onerror = function () {
      stopAudio();
      fallbackBrowserSpeak(cleaned, langMode, voiceRole);
    };
    try {
      await audio.play();
    } catch (_) {
      stopAudio();
      fallbackBrowserSpeak(cleaned, langMode, voiceRole);
    }
  }

  // ---------- iPadOS Safari & Chrome Safe 16kHz Mono WAV Recorder ----------
  function encodePcm16WavBase64(floatChunks, inputRate) {
    var totalLen = 0;
    for (var i = 0; i < floatChunks.length; i++) totalLen += floatChunks[i].length;
    if (!totalLen) return "";
    var merged = new Float32Array(totalLen);
    var off = 0;
    for (var j = 0; j < floatChunks.length; j++) {
      merged.set(floatChunks[j], off);
      off += floatChunks[j].length;
    }
    var targetRate = 16000;
    var ratio = inputRate / targetRate;
    var outLen = Math.max(1, Math.floor(merged.length / ratio));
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
    for (var n = 0; n < outLen; n++) {
      var idx = Math.min(merged.length - 1, Math.floor(n * ratio));
      var sample = Math.max(-1, Math.min(1, merged[idx]));
      view.setInt16(44 + n * 2, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
    }
    var bytes = new Uint8Array(buf);
    var bin = "";
    var step = 0x8000;
    for (var p = 0; p < bytes.length; p += step) {
      bin += String.fromCharCode.apply(null, bytes.subarray(p, p + step));
    }
    return btoa(bin);
  }

  async function startRecording(onTick, onError) {
    stopAudio();
    if (activeRec) await stopRecording();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (onError) onError("此瀏覽器不支援咪高峰錄音，請改用下方文字輸入作答，或使用 Safari / Chrome 開啟。");
      return false;
    }
    try {
      // Single getUserMedia stream ONLY (prevents iPadOS Chrome SpeechRecognition + Mic deadlock!)
      var stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
      });
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      var ctx = new AudioCtx();
      if (ctx.state === "suspended") await ctx.resume();
      var src = ctx.createMediaStreamSource(stream);
      var proc = ctx.createScriptProcessor(4096, 1, 1);
      var pcmChunks = [];
      proc.onaudioprocess = function (e) {
        pcmChunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      };
      src.connect(proc);
      proc.connect(ctx.destination);

      var startedAt = Date.now();
      var timer = setInterval(function () {
        var sec = Math.floor((Date.now() - startedAt) / 1000);
        if (onTick) onTick(sec);
      }, 250);

      activeRec = { stream: stream, ctx: ctx, src: src, proc: proc, pcmChunks: pcmChunks, sampleRate: ctx.sampleRate, startedAt: startedAt, timer: timer };
      return true;
    } catch (err) {
      if (onError) onError("未能開啟咪高峰（請檢查 iPad / 瀏覽器網址列左側咪高峰權限是否已設為「允許 Allow」）。你亦可以直接在下方打字作答！");
      return false;
    }
  }

  async function stopRecording() {
    if (!activeRec) return null;
    var r = activeRec;
    activeRec = null;
    clearInterval(r.timer);
    var durationSec = Math.max(1, Math.round((Date.now() - r.startedAt) / 1000));
    try { r.proc.disconnect(); r.src.disconnect(); } catch (_) {}
    try { r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
    try { await r.ctx.close(); } catch (_) {}
    var wavB64 = encodePcm16WavBase64(r.pcmChunks, r.sampleRate);
    if (!wavB64) return null;
    return { audioBase64: wavB64, mimeType: "audio/wav", durationSec: durationSec };
  }

  window.S1Voice = {
    API_URL: API_URL,
    CLIENT_TAG: CLIENT_TAG,
    playCloudTts: playCloudTts,
    stopAudio: stopAudio,
    setRate: function (r) { playbackRate = r; if (activeAudio) activeAudio.playbackRate = r; },
    getRate: function () { return playbackRate; },
    startRecording: startRecording,
    stopRecording: stopRecording,
    isRecording: function () { return Boolean(activeRec); }
  };
})();
