/* Shared helpers for generated question diagrams.  window.MD = { GEN: {unitId: fn(item)}, OLD: {id: svg|fn}, get(item) } */
(function () {
  const MD = (window.MD = window.MD || {});
  MD.GEN = MD.GEN || {};   // unit id -> function(item) returning SVG string or null
  MD.OLD = MD.OLD || {};   // original-question id -> SVG string
  MD.esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  MD.FONT = "Trebuchet MS, Segoe UI, system-ui, Noto Sans CJK TC, PingFang TC, sans-serif";
  MD.DEFS = '<defs><marker id="mdArr" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9z" fill="#334155"/></marker></defs>';
  /** Wrap inner SVG markup. Use marker-end="url(#mdArr)" for arrows. */
  MD.svg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" font-family="${MD.FONT}" font-size="15" fill="#0f172a" style="width:100%;max-width:${w}px;height:auto">${MD.DEFS}${inner}</svg>`;
  MD.t = (x, y, text, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${o.s || 15}" font-weight="${o.w || 500}" fill="${o.c || "#0f172a"}">${MD.esc(text)}</text>`;
  MD.rect = (x, y, w, h, fill, stroke, r = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke || "none"}" stroke-width="2"/>`;
  MD.line = (x1, y1, x2, y2, c = "#334155", w = 2, extra = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
  MD.arrow = (x1, y1, x2, y2, c = "#334155") => MD.line(x1, y1, x2, y2, c, 2.5, 'marker-end="url(#mdArr)"');
  /** Horizontal bar split into labelled segments: segs=[{v, label, fill}] (bar at x,y size W x H). */
  MD.barSplit = (x, y, W, H, segs) => { const tot = segs.reduce((a, s) => a + s.v, 0); let cx = x, o = ""; segs.forEach(s => { const w = W * s.v / tot; o += MD.rect(cx, y, w, H, s.fill || "#bfdbfe", "#1e3a8a", 4) + MD.t(cx + w / 2, y + H / 2 + 5, s.label || "", { s: 14, w: 700 }); cx += w; }); return o; };
  /** Number line from lo..hi with integer ticks; marks=[{v,label,c}] */
  MD.numberLine = (lo, hi, marks, W = 460, y = 60) => { const X = v => 30 + (v - lo) * (W - 60) / (hi - lo); let o = MD.line(20, y, W - 10, y, "#334155", 2.5, 'marker-end="url(#mdArr)"'); for (let v = lo; v <= hi; v++) o += MD.line(X(v), y - 6, X(v), y + 6) + MD.t(X(v), y + 24, v, { s: 12 }); (marks || []).forEach(m => { o += `<circle cx="${X(m.v)}" cy="${y}" r="7" fill="${m.c || "#ef4444"}"/>` + MD.t(X(m.v), y - 14, m.label || "", { s: 13, w: 700, c: m.c || "#ef4444" }); }); return o; };
  /** Numbers (with optional unit) found in a question string. */
  MD.nums = q => (String(q).match(/-?\$?\d[\d,]*\.?\d*\s?(?:%|°C|°|cm³|cm²|cm|km\/h|m\/s|km|kg|mL|ml|m²|m|g|L|h\b|hours?|minutes?|min|seconds?|s\b)?/g) || []).map(x => x.trim());
  /** Universal fallback: "given" tiles -> "find" tile. Never reveals the answer. */
  MD.fallback = item => {
    const q = String(item.q || "");
    const sents = q.split(/(?<=[.?!])\s+/).filter(Boolean);
    const ask = (sents.filter(s => /find|what|how|solve|evaluate|simplify|calculate|expand|factori|write|express|make|determine/i.test(s)).pop() || sents[sents.length - 1] || "?").slice(0, 70);
    const ns = MD.nums(q).slice(0, 5);
    const n = Math.max(ns.length, 1), tw = Math.min(110, Math.floor(420 / n) - 8);
    let o = MD.t(220, 20, "已知 Given", { s: 13, w: 700, c: "#0369a1" });
    ns.forEach((v, i) => { const x = 220 - (n * (tw + 8)) / 2 + i * (tw + 8) + 4; o += MD.rect(x, 30, tw, 46, "#e0f2fe", "#0284c7") + MD.t(x + tw / 2, 60, v, { s: 17, w: 800, c: "#075985" }); });
    o += MD.arrow(220, 82, 220, 106) + MD.rect(40, 110, 360, 46, "#fef3c7", "#d97706") + MD.t(220, 130, "求 Find：?", { s: 14, w: 800, c: "#b45309" }) + MD.t(220, 148, ask.length > 62 ? ask.slice(0, 59) + "…" : ask, { s: 11, c: "#78350f" });
    return MD.svg(440, 170, o);
  };
  /** Best diagram for a bank item: native svg -> unit generator -> universal fallback. */
  MD.get = item => {
    if (item.v) return item.v;
    try { const g = MD.GEN[item.u]; const r = g && g(item); if (r) return r; } catch (e) { if (window.console) console.warn("MD gen", item.i, e); }
    return MD.fallback(item);
  };
  MD.getOld = id => { const o = MD.OLD[id]; return typeof o === "function" ? o() : o || ""; };
})();
