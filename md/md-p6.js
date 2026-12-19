/* Unit-specific question diagram generators for P6-01 to P6-10 (Traditional Chinese 書面語, never reveal final answer). */
(function () {
  const MD = window.MD;
  const svg = MD.svg, t = MD.t, rect = MD.rect, line = MD.line, arrow = MD.arrow;
  const numsOf = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);

  // P6-01: Division of decimals
  MD.GEN["P6-01"] = function (item) {
    const q = item.q;
    // Direct division: a ÷ b
    const mDiv = q.match(/(\d+(?:\.\d+)?)\s*(?:m|kg|L|g)?\s*(?:÷|by)\s*(\d+(?:\.\d+)?)/i);
    if (mDiv) {
      const a = mDiv[1], b = mDiv[2];
      const round = /hundredth/i.test(q) ? "取至百分位" : /tenth/i.test(q) ? "取至十分位" : "";
      return svg(440, 145,
        rect(25, 34, 105, 54, "#e0f2fe", "#0284c7", 8) + t(77, 67, a, { s: 18, w: 800, c: "#075985" }) +
        t(148, 67, "÷", { s: 22, w: 800 }) +
        rect(168, 34, 105, 54, "#fef3c7", "#d97706", 8) + t(220, 67, b, { s: 18, w: 800, c: "#b45309" }) +
        t(293, 67, "=", { s: 22, w: 800 }) +
        rect(313, 34, 102, 54, "#dcfce7", "#16a34a", 8) + t(364, 67, "?", { s: 20, w: 800, c: "#15803d" }) +
        t(220, 120, round ? `提示：長除法後四捨五入${round}` : "提示：將除數與被除數小數點同時右移", { s: 12, c: "#475569" })
      );
    }
    const ns = numsOf(q);
    if (ns.length >= 1) {
      const val = ns[0];
      const kind = /hundredth/i.test(q) ? "取至百分位" : /tenth/i.test(q) ? "取至十分位" : "計算商";
      return svg(440, 135,
        rect(40, 30, 150, 52, "#e0f2fe", "#0284c7", 8) + t(115, 62, String(val), { s: 18, w: 800, c: "#075985" }) +
        arrow(195, 56, 245, 56) +
        rect(250, 30, 150, 52, "#fef3c7", "#d97706", 8) + t(325, 62, "?", { s: 20, w: 800, c: "#b45309" }) +
        t(220, 112, `小數除法 / 四捨五入（${kind}）`, { s: 12, c: "#475569" })
      );
    }
    return null;
  };

  // P6-02: Percentages (I) — conversion between fraction / decimal / percentage
  MD.GEN["P6-02"] = function (item) {
    const q = item.q;
    const mFrac = q.match(/(\d+)\s*\/\s*(\d+)/);
    const mPct = q.match(/(\d+(?:\.\d+)?)\s*%/);
    const mDec = q.match(/\b(0\.\d+|\d+\.\d+)\b/);
    let left = "", right = "", pct = 0, hint = "";
    if (mFrac && /percent/i.test(q)) {
      const n = Number(mFrac[1]), d = Number(mFrac[2]);
      left = `${n}/${d}`; right = "? %"; pct = Math.max(0, Math.min(100, d ? n / d * 100 : 50)); hint = "分數 × 100% = 百分數";
    } else if (mPct) {
      const p = Number(mPct[1]);
      left = `${p}%`; right = /decimal/i.test(q) ? "小數 = ?" : "最簡分數 = ?"; pct = Math.max(0, Math.min(100, p)); hint = /decimal/i.test(q) ? "百分數 ÷ 100 = 小數" : "先寫成 p/100，再約至最簡";
    } else if (mDec) {
      const v = Number(mDec[1]);
      left = mDec[1]; right = "? %"; pct = Math.max(0, Math.min(100, v * 100)); hint = "小數 × 100% = 百分數";
    } else {
      return null;
    }
    return svg(440, 145,
      MD.barSplit(30, 24, 380, 28, [
        { v: Math.max(1, pct), label: "", fill: "#60a5fa" },
        { v: Math.max(0.01, 100 - pct), label: "", fill: "#f1f5f9" }
      ]) +
      t(220, 43, `${left}`, { s: 13, w: 700, c: "#0f172a" }) +
      rect(35, 68, 130, 44, "#e0f2fe", "#0284c7", 8) + t(100, 96, left, { s: 16, w: 800, c: "#075985" }) +
      arrow(172, 90, 266, 90) +
      rect(272, 68, 133, 44, "#fef3c7", "#d97706", 8) + t(338, 96, right, { s: 15, w: 800, c: "#b45309" }) +
      t(220, 134, hint, { s: 12, c: "#475569" })
    );
  };

  // P6-03: Percentages (II) — find part / increase / decrease / percentage of whole
  MD.GEN["P6-03"] = function (item) {
    const q = item.q;
    const mOf = q.match(/(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)/i);
    if (mOf) {
      const p = Number(mOf[1]), tot = mOf[2];
      return svg(440, 135,
        t(220, 22, `總數 Total = ${tot} (100%)`, { s: 13, w: 700, c: "#334155" }) +
        MD.barSplit(30, 34, 380, 40, [
          { v: Math.max(1, Math.min(100, p)), label: `${p}% = ?`, fill: "#fde68a" },
          { v: Math.max(1, 100 - Math.min(100, p)), label: "", fill: "#e2e8f0" }
        ]) +
        t(220, 106, `求：${tot} 的 ${p}% = ?`, { s: 14, w: 700, c: "#dc2626" })
      );
    }
    const mInc = q.match(/(\d+(?:\.\d+)?)\s*(?:[a-z]+\s+)?(?:is|are|were)\s*(increased|decreased)\s*by\s*(\d+(?:\.\d+)?)\s*%/i);
    if (mInc) {
      const base = mInc[1], isInc = /inc/i.test(mInc[2]), p = mInc[3];
      return svg(440, 135,
        rect(25, 36, 125, 52, "#dbeafe", "#2563eb", 8) + t(87, 68, base, { s: 18, w: 800, c: "#1d4ed8" }) +
        arrow(155, 62, 265, 62) + t(210, 48, `${isInc ? "+" : "−"}${p}%`, { s: 14, w: 800, c: isInc ? "#15803d" : "#dc2626" }) +
        rect(270, 36, 145, 52, "#fef3c7", "#d97706", 8) + t(342, 68, "?", { s: 18, w: 800, c: "#b45309" }) +
        t(220, 118, isInc ? "提示：百分增加（看清題目求增幅還是新總數）" : "提示：百分減少（看清題目求減幅還是新總數）", { s: 12, c: "#475569" })
      );
    }
    const mOut = q.match(/(\d+(?:\.\d+)?)\s+[^.?!]*?(?:out of|of)\s+(\d+(?:\.\d+)?)/i);
    if (mOut && !/%/.test(q)) {
      const a = Number(mOut[1]), b = Number(mOut[2]);
      const tot = Math.max(a, b), part = Math.min(a, b);
      return svg(440, 135,
        t(220, 22, `部分 Part = ${part}　｜　總數 Total = ${tot}`, { s: 13, w: 700, c: "#334155" }) +
        MD.barSplit(30, 34, 380, 40, [
          { v: Math.max(1, part), label: String(part), fill: "#86efac" },
          { v: Math.max(1, tot - part), label: String(Math.max(0, tot - part)), fill: "#e2e8f0" }
        ]) +
        t(220, 106, `求：${part} ÷ ${tot} × 100% = ? %`, { s: 14, w: 700, c: "#dc2626" })
      );
    }
    const ns = numsOf(q);
    const mP = q.match(/(\d+(?:\.\d+)?)\s*%/);
    if (mP && ns.length >= 2) {
      const p = Number(mP[1]);
      return svg(440, 135,
        t(220, 22, `百分數問題：${p}%（原總數 = ${ns[0]}）`, { s: 13, w: 700, c: "#334155" }) +
        MD.barSplit(30, 34, 380, 40, [
          { v: Math.max(1, Math.min(100, p)), label: `${p}%`, fill: "#fde68a" },
          { v: Math.max(1, 100 - Math.min(100, p)), label: `${Math.max(0, 100 - p)}%`, fill: "#e2e8f0" }
        ]) +
        t(220, 106, "求題目所問的數量 / 百分率 = ?", { s: 13, w: 700, c: "#dc2626" })
      );
    }
    if (ns.length >= 2) {
      const a = Math.min(ns[0], ns[1]), b = Math.max(ns[0], ns[1]);
      return svg(440, 135,
        t(220, 22, `部分 Part = ${a}　｜　總數 Total = ${b}`, { s: 13, w: 700, c: "#334155" }) +
        MD.barSplit(30, 34, 380, 40, [
          { v: Math.max(1, a), label: String(a), fill: "#93c5fd" },
          { v: Math.max(1, b - a), label: String(Math.max(0, b - a)), fill: "#e2e8f0" }
        ]) +
        t(220, 106, `求百分率：${a} ÷ ${b} × 100% = ? %`, { s: 13, w: 700, c: "#dc2626" })
      );
    }
    return null;
  };

  // P6-04: Axial symmetry
  MD.GEN["P6-04"] = function (item) {
    const q = item.q.toLowerCase();
    let shape = "", label = "";
    if (q.includes("square") && !q.includes("not a square")) {
      shape = rect(145, 28, 110, 110, "#e0f2fe", "#0284c7", 0);
      label = "正方形 Square（對稱軸 = ?）";
    } else if (q.includes("rectangle")) {
      shape = rect(110, 45, 180, 76, "#e0f2fe", "#0284c7", 0);
      label = "長方形 Rectangle（對稱軸 = ?）";
    } else if (q.includes("equilateral")) {
      shape = `<polygon points="200,26 135,134 265,134" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>`;
      label = "等邊三角形 Equilateral △（對稱軸 = ?）";
    } else if (q.includes("isosceles") || q.includes("two equal sides")) {
      shape = `<polygon points="200,24 148,136 252,136" fill="#dcfce7" stroke="#15803d" stroke-width="2.5"/>`;
      label = "等腰三角形 Isosceles △（對稱軸 = ?）";
    } else if (q.includes("scalene") || q.includes("three different")) {
      shape = `<polygon points="150,30 120,136 285,120" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/>`;
      label = "不等邊三角形 Scalene △（對稱軸 = ?）";
    } else if (q.includes("circle")) {
      shape = `<circle cx="200" cy="82" r="54" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>`;
      label = "圓形 Circle（對稱軸 = ?）";
    } else if (q.includes("parallelogram")) {
      shape = `<polygon points="145,42 285,42 255,126 115,126" fill="#ede9fe" stroke="#7c3aed" stroke-width="2.5"/>`;
      label = "平行四邊形 Parallelogram（對稱軸 = ?）";
    } else if (q.includes("rhombus")) {
      shape = `<polygon points="200,24 270,82 200,140 130,82" fill="#fce7f3" stroke="#db2777" stroke-width="2.5"/>`;
      label = "菱形 Rhombus（對稱軸 = ?）";
    } else {
      shape = rect(130, 38, 140, 88, "#f1f5f9", "#475569", 6) + t(200, 88, "?", { s: 24, w: 800, c: "#334155" });
      label = "判斷對稱軸數目（不看花紋）";
    }
    return svg(400, 170, shape + t(200, 160, label, { s: 13, w: 700, c: "#334155" }));
  };

  // P6-05: Angles (degrees)
  MD.GEN["P6-05"] = function (item) {
    const q = item.q;
    if (/straight line/i.test(q)) {
      const m = q.match(/(\d+)\s*(?:°|degrees?)/i);
      const a = m ? m[1] : "?";
      return svg(400, 155,
        line(40, 118, 360, 118, "#334155", 3) +
        line(200, 118, 285, 42, "#0284c7", 3) +
        t(145, 96, "?", { s: 18, w: 800, c: "#dc2626" }) +
        t(252, 98, `${a}°`, { s: 15, w: 700, c: "#0284c7" }) +
        t(200, 144, "直線上的鄰角和 = 180°", { s: 13, w: 700, c: "#475569" })
      );
    }
    if (/right angle|square corner/i.test(q)) {
      return svg(360, 160,
        line(110, 128, 270, 128, "#334155", 3) +
        line(110, 128, 110, 28, "#334155", 3) +
        rect(110, 106, 22, 22, "#dbeafe", "#0284c7", 0) +
        t(190, 82, "直角 = ?", { s: 18, w: 800, c: "#dc2626" }) +
        t(180, 150, "Right angle（直角）", { s: 13, c: "#475569" })
      );
    }
    const mAng = q.match(/(\d+)\s*(?:°|degrees?)/i);
    if (mAng) {
      const deg = Number(mAng[1]);
      const rad = Math.min(350, Math.max(5, deg)) * Math.PI / 180;
      const x2 = 200 + 85 * Math.cos(-rad), y2 = 100 + 85 * Math.sin(-rad);
      return svg(400, 175,
        line(200, 100, 290, 100, "#334155", 3) +
        line(200, 100, x2, y2, "#0284c7", 3) +
        `<circle cx="200" cy="100" r="4" fill="#0f172a"/>` +
        t(200, 155, `角度 = ${deg}°　→　角的類型 = ?`, { s: 14, w: 700, c: "#dc2626" })
      );
    }
    return null;
  };

  // P6-06: Volume and capacity (displacement)
  MD.GEN["P6-06"] = function (item) {
    const q = item.q;
    const mBox = q.match(/(\d+(?:\.\d+)?)\s*cm\s*by\s*(\d+(?:\.\d+)?)\s*cm\s*by\s*(\d+(?:\.\d+)?)\s*cm/i);
    const mJug = q.match(/holds\s*(\d+)\s*mL/i);
    if (mBox && mJug) {
      return svg(460, 170,
        rect(22, 32, 130, 102, "#fff", "#334155", 4) +
        rect(24, 78, 126, 54, "#93c5fd", "none", 2) +
        t(87, 110, `水 ${mJug[1]} mL`, { s: 12, w: 700, c: "#1e3a8a" }) +
        t(185, 86, "+", { s: 22, w: 800 }) +
        rect(205, 52, 92, 62, "#fde68a", "#b45309", 4) +
        t(251, 88, `${mBox[1]}×${mBox[2]}×${mBox[3]}`, { s: 12, w: 700, c: "#92400e" }) +
        arrow(304, 83, 336, 83) +
        rect(342, 32, 96, 102, "#dcfce7", "#16a34a", 6) +
        t(390, 74, "新讀數", { s: 12, c: "#166534" }) +
        t(390, 100, "? mL", { s: 16, w: 800, c: "#dc2626" }) +
        t(230, 158, "提示：1 cm³ = 1 mL", { s: 12, c: "#475569" })
      );
    }
    if (mBox) {
      return svg(420, 170,
        rect(110, 48, 160, 80, "#bfdbfe", "#1d4ed8", 4) +
        `<polygon points="110,48 148,24 308,24 270,48" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>` +
        `<polygon points="270,48 308,24 308,104 270,128" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/>` +
        t(190, 148, `長 ${mBox[1]} cm`, { s: 12, w: 700 }) +
        t(345, 76, `高 ${mBox[3]} cm`, { s: 12, w: 700 }) +
        t(190, 94, `闊 ${mBox[2]} cm`, { s: 12, w: 700, c: "#1e3a8a" }) +
        t(210, 166, "排水體積 = ? mL（1 cm³ = 1 mL）", { s: 12, w: 700, c: "#dc2626" })
      );
    }
    const mMl = q.match(/(\d+)\s*mL/i);
    if (mMl) {
      return svg(400, 130,
        rect(30, 32, 130, 52, "#e0f2fe", "#0284c7", 8) + t(95, 64, `${mMl[1]} mL`, { s: 17, w: 800, c: "#075985" }) +
        arrow(168, 58, 232, 58) +
        rect(240, 32, 130, 52, "#fef3c7", "#d97706", 8) + t(305, 64, "? cm³", { s: 17, w: 800, c: "#b45309" }) +
        t(200, 112, "單位換算：1 cm³ = 1 mL", { s: 12, c: "#475569" })
      );
    }
    return null;
  };

  // P6-07: Perimeter (II) — circumference & arc length
  MD.GEN["P6-07"] = function (item) {
    const q = item.q;
    const mR = q.match(/radius\s*(?:of a circle is|is)?\s*(\d+(?:\.\d+)?)\s*cm/i);
    const mD = q.match(/diameter\s*(?:of a circle is|is)?\s*(\d+(?:\.\d+)?)\s*cm/i);
    const r = mR ? mR[1] : mD ? (Number(mD[1]) / 2) : "?";
    const isQ = /quarter/i.test(q), isH = /half|semi/i.test(q);
    let shape = "";
    if (isQ) {
      shape = `<path d="M160,125 L160,35 A90,90 0 0,1 250,125 Z" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>`;
    } else if (isH) {
      shape = `<path d="M110,115 A90,90 0 0,1 290,115 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>`;
    } else {
      shape = `<circle cx="200" cy="86" r="60" fill="#dcfce7" stroke="#15803d" stroke-width="3"/>` + line(200, 86, 260, 86, "#dc2626", 2.5);
    }
    return svg(400, 175,
      shape +
      t(200, 162, `半徑 r = ${r} cm　｜　${isQ ? "四分一圓弧長 = ?" : isH ? "半圓弧長 = ?" : "圓周 C = ?"}　(π = 22/7)`, { s: 12, w: 700, c: "#334155" })
    );
  };

  // P6-08: Speed
  MD.GEN["P6-08"] = function (item) {
    const q = item.q;
    if (/km\/h.*m\/s/i.test(q)) {
      const m = q.match(/(\d+(?:\.\d+)?)\s*km\/h/i);
      return svg(420, 130,
        rect(25, 32, 135, 52, "#e0f2fe", "#0284c7", 8) + t(92, 64, `${m ? m[1] : "?"} km/h`, { s: 16, w: 800, c: "#075985" }) +
        arrow(168, 58, 250, 58) + t(209, 44, "÷ 3.6", { s: 13, w: 700, c: "#dc2626" }) +
        rect(258, 32, 135, 52, "#fef3c7", "#d97706", 8) + t(325, 64, "? m/s", { s: 16, w: 800, c: "#b45309" }) +
        t(210, 112, "提示：1 km = 1000 m，1 小時 = 3600 秒", { s: 12, c: "#475569" })
      );
    }
    const mD = q.match(/(\d+(?:\.\d+)?)\s*km/i);
    const mT = q.match(/(\d+(?:\.\d+)?)\s*hours?/i);
    const mRest = q.match(/rest[s]? (?:takes |for )?(\d+(?:\.\d+)?)\s*hour/i);
    return svg(440, 145,
      line(35, 78, 405, 78, "#334155", 3, 'marker-end="url(#mdArr)"') +
      `<circle cx="40" cy="78" r="6" fill="#0284c7"/><circle cx="385" cy="78" r="6" fill="#16a34a"/>` +
      t(212, 56, `距離 Distance = ${mD ? mD[1] : "?"} km`, { s: 14, w: 700, c: "#0369a1" }) +
      t(212, 102, `時間 Time = ${mT ? mT[1] : "?"} 小時${mRest ? ` + 休息 ${mRest[1]} 小時` : ""}`, { s: 13, c: "#475569" }) +
      t(220, 130, "速率 Speed = 總距離 ÷ 總時間 = ? km/h", { s: 13, w: 700, c: "#dc2626" })
    );
  };

  // P6-09: Area (III) — circles, semicircles, quarter circles
  MD.GEN["P6-09"] = function (item) {
    const q = item.q;
    const mR = q.match(/radius\s*(?:of a circle is|is|of)?\s*(\d+(?:\.\d+)?)\s*cm/i);
    const r = mR ? mR[1] : "?";
    const isQ = /quarter/i.test(q), isH = /half|semi/i.test(q);
    let shape = "";
    if (isQ) {
      shape = `<path d="M160,125 L160,35 A90,90 0 0,1 250,125 Z" fill="#bbf7d0" stroke="#15803d" stroke-width="3"/>`;
    } else if (isH) {
      shape = `<path d="M110,118 A90,90 0 0,1 290,118 Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="3"/>`;
    } else {
      shape = `<circle cx="200" cy="84" r="60" fill="#fde68a" stroke="#b45309" stroke-width="3"/>` + line(200, 84, 260, 84, "#dc2626", 2.5);
    }
    return svg(400, 175,
      shape +
      t(200, 162, `半徑 r = ${r} cm　｜　陰影面積 Area = ? cm²　(π = 22/7)`, { s: 12, w: 700, c: "#334155" })
    );
  };

  // P6-10: Simple equations (II)
  MD.GEN["P6-10"] = function (item) {
    const q = item.q;
    const mEq = q.match(/(\d*x[^\s=]*|[0-9()x+\-−\s]+)=([^.?!]+)/i);
    if (mEq) {
      const lhs = mEq[1].trim().slice(0, 22), rhs = mEq[2].trim().slice(0, 16);
      return svg(440, 145,
        line(60, 108, 380, 108, "#475569", 5) +
        `<polygon points="220,108 202,136 238,136" fill="#475569"/>` +
        rect(45, 52, 155, 48, "#e0f2fe", "#0284c7", 8) + t(122, 82, lhs, { s: 15, w: 700, c: "#075985" }) +
        rect(240, 52, 155, 48, "#fef3c7", "#d97706", 8) + t(317, 82, rhs, { s: 15, w: 700, c: "#b45309" }) +
        t(220, 32, "天平平衡方程：求 x = ?", { s: 13, w: 700, c: "#dc2626" })
      );
    }
    const mPct = q.match(/(\d+(?:\.\d+)?)\s*%\s*of\s+(?:a|the)[^.]*?is\s*(\d+(?:\.\d+)?)/i);
    if (mPct) {
      return svg(440, 130,
        t(220, 22, "原數 = x (100%)", { s: 13, w: 700, c: "#334155" }) +
        MD.barSplit(30, 34, 380, 40, [
          { v: Math.max(1, Number(mPct[1])), label: `${mPct[1]}% = ${mPct[2]}`, fill: "#86efac" },
          { v: Math.max(1, 100 - Number(mPct[1])), label: "", fill: "#e2e8f0" }
        ]) +
        t(220, 108, "求原數 x = ?", { s: 14, w: 700, c: "#dc2626" })
      );
    }
    const mFrac = q.match(/gave away\s+(\d+)\/(\d+)[^.]*?(\d+)\s+stayed/i);
    if (mFrac) {
      const n = Number(mFrac[1]), d = Number(mFrac[2]), rem = mFrac[3];
      return svg(440, 130,
        t(220, 22, "原數 = x（全部）", { s: 13, w: 700, c: "#334155" }) +
        MD.barSplit(30, 34, 380, 40, [
          { v: n, label: `送出 ${n}/${d}`, fill: "#fde68a" },
          { v: Math.max(1, d - n), label: `剩下 ${rem}`, fill: "#86efac" }
        ]) +
        t(220, 108, "列方程逆推原本數量 x = ?", { s: 13, w: 700, c: "#dc2626" })
      );
    }
    const mInc = q.match(/increase of\s*(\d+)%.*?(\d+)/i);
    if (mInc) {
      return svg(440, 130,
        rect(25, 34, 125, 50, "#e0f2fe", "#0284c7", 8) + t(87, 65, "原本 = ?", { s: 15, w: 800, c: "#075985" }) +
        arrow(156, 59, 264, 59) + t(210, 45, `+${mInc[1]}%`, { s: 13, w: 700, c: "#15803d" }) +
        rect(270, 34, 145, 50, "#dcfce7", "#16a34a", 8) + t(342, 65, `現在 = ${mInc[2]}`, { s: 15, w: 800, c: "#166534" }) +
        t(220, 114, "列方程逆推原本數量", { s: 12, c: "#475569" })
      );
    }
    return null;
  };
})();
