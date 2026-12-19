/* Unit-specific question diagram generators for S1-01 to S1-14 (Traditional Chinese 書面語, never reveal final answer). */
(function () {
  const MD = window.MD;
  const svg = MD.svg, t = MD.t, rect = MD.rect, line = MD.line, arrow = MD.arrow;
  const numsOf = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);

  // S1-01: Directed numbers
  MD.GEN["S1-01"] = function (item) {
    const q = item.q;
    const mTemp = q.match(/reads\s*(-?\d+)\s*°C.*changes by\s*([+-]?\d+)\s*°C/i);
    if (mTemp) {
      const a = Number(mTemp[1]), ch = Number(mTemp[2]);
      const lo = Math.min(-10, a - 4, a + ch - 2), hi = Math.max(10, a + 4, a + ch + 2);
      const step = hi - lo > 24 ? 5 : 2;
      const X = v => 35 + (v - lo) * 390 / (hi - lo);
      let o = line(25, 78, 435, 78, "#334155", 2.5, 'marker-end="url(#mdArr)"');
      for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
        o += line(X(v), 72, X(v), 84) + t(X(v), 102, v, { s: 11 });
      }
      o += `<circle cx="${X(a)}" cy="78" r="6" fill="#2563eb"/>` + t(X(a), 62, `起點 ${a}°C`, { s: 12, w: 700, c: "#1d4ed8" });
      o += t(230, 30, `變化：${ch >= 0 ? "+" : ""}${ch}°C → 終點 = ?`, { s: 14, w: 700, c: ch >= 0 ? "#15803d" : "#dc2626" });
      return svg(460, 125, o);
    }
    const mExpr = q.match(/Evaluate\s+([^.]+)/i);
    if (mExpr) {
      return svg(440, 120,
        rect(30, 26, 260, 52, "#e0f2fe", "#0284c7", 8) + t(160, 58, mExpr[1].trim(), { s: 18, w: 800, c: "#075985" }) +
        t(312, 58, "=", { s: 22, w: 800 }) +
        rect(332, 26, 78, 52, "#fef3c7", "#d97706", 8) + t(371, 58, "?", { s: 20, w: 800, c: "#b45309" }) +
        t(220, 102, "注意正負號法則（同號得正，異號得負）", { s: 12, c: "#475569" })
      );
    }
    return null;
  };

  // S1-02: HCF, LCM & Index notation
  MD.GEN["S1-02"] = function (item) {
    const q = item.q;
    const mPow = q.match(/Evaluate\s+(\d+)\^(\d+)/i);
    if (mPow) {
      const b = mPow[1], e = Number(mPow[2]);
      const chain = Array(Math.min(e, 7)).fill(b).join(" × ") + (e > 7 ? " × …" : "");
      return svg(440, 125,
        rect(30, 26, 100, 54, "#e0f2fe", "#0284c7", 8) + t(80, 60, `${b}^${e}`, { s: 20, w: 800, c: "#075985" }) +
        t(150, 60, "=", { s: 20, w: 800 }) +
        rect(170, 26, 240, 54, "#fef3c7", "#d97706", 8) + t(290, 59, chain + " = ?", { s: 14, w: 700, c: "#b45309" }) +
        t(220, 104, `底數 ${b} 自乘 ${e} 次`, { s: 12, c: "#475569" })
      );
    }
    const ns = numsOf(q);
    if (ns.length >= 2) {
      const a = ns[0], b = ns[1];
      const isHcf = /HCF|greatest|cut|equal pieces/i.test(q);
      return svg(440, 135,
        rect(30, 24, 150, 44, "#dbeafe", "#2563eb", 8) + t(105, 52, `數 A：${a}`, { s: 16, w: 800, c: "#1e3a8a" }) +
        rect(260, 24, 150, 44, "#dcfce7", "#16a34a", 8) + t(335, 52, `數 B：${b}`, { s: 16, w: 800, c: "#166534" }) +
        arrow(105, 70, 190, 92) + arrow(335, 70, 250, 92) +
        rect(120, 92, 200, 32, "#fef3c7", "#d97706", 8) +
        t(220, 113, isHcf ? "求：最大公因數 HCF = ?" : "求：最小公倍數 LCM = ?", { s: 13, w: 700, c: "#b45309" })
      );
    }
    return null;
  };

  // S1-03: Algebraic language, like terms & substitution
  MD.GEN["S1-03"] = function (item) {
    const q = item.q;
    const mSub = q.match(/Given\s+x\s*=\s*(-?\d+).*value of\s+([^.]+)/i);
    if (mSub) {
      return svg(440, 130,
        rect(25, 32, 110, 50, "#dbeafe", "#2563eb", 8) + t(80, 63, `x = ${mSub[1]}`, { s: 17, w: 800, c: "#1d4ed8" }) +
        arrow(140, 57, 178, 57) +
        rect(182, 32, 155, 50, "#e0f2fe", "#0284c7", 8) + t(259, 63, mSub[2].trim(), { s: 16, w: 700, c: "#075985" }) +
        arrow(342, 57, 372, 57) +
        rect(376, 32, 46, 50, "#fef3c7", "#d97706", 8) + t(399, 63, "?", { s: 20, w: 800, c: "#b45309" }) +
        t(220, 108, "將 x 的數值代入式子（負數記得加括號）", { s: 12, c: "#475569" })
      );
    }
    const mSimp = q.match(/expression:\s*([^.]+)/i);
    if (mSimp) {
      return svg(440, 120,
        rect(28, 28, 290, 48, "#e0f2fe", "#0284c7", 8) + t(173, 58, mSimp[1].trim(), { s: 16, w: 700, c: "#075985" }) +
        t(336, 58, "=", { s: 20, w: 800 }) +
        rect(354, 28, 58, 48, "#fef3c7", "#d97706", 8) + t(383, 58, "?", { s: 20, w: 800, c: "#b45309" }) +
        t(220, 102, "合併同類項（x 項與常數項分開加減）", { s: 12, c: "#475569" })
      );
    }
    return null;
  };

  // S1-04: Linear equations in one unknown
  MD.GEN["S1-04"] = function (item) {
    const mEq = item.q.match(/equation\s+([^=]+)=([^.]+)/i);
    if (!mEq) return null;
    const lhs = mEq[1].trim().slice(0, 24), rhs = mEq[2].trim().slice(0, 12);
    return svg(440, 145,
      line(55, 108, 385, 108, "#475569", 5) +
      `<polygon points="220,108 202,136 238,136" fill="#475569"/>` +
      rect(35, 52, 180, 48, "#e0f2fe", "#0284c7", 8) + t(125, 82, lhs, { s: 14, w: 700, c: "#075985" }) +
      rect(275, 52, 110, 48, "#fef3c7", "#d97706", 8) + t(330, 82, rhs, { s: 16, w: 700, c: "#b45309" }) +
      t(220, 32, "天平平衡：解一元一次方程求 x = ?", { s: 13, w: 700, c: "#dc2626" })
    );
  };

  // S1-05: Significant figures
  MD.GEN["S1-05"] = function (item) {
    const m = item.q.match(/Round off\s+(-?\d+(?:\.\d+)?)\s+correct to\s+(\d+)\s*significant/i);
    if (!m) return null;
    return svg(440, 125,
      rect(30, 28, 175, 50, "#e0f2fe", "#0284c7", 8) + t(117, 60, m[1], { s: 20, w: 800, c: "#075985" }) +
      arrow(212, 53, 272, 53) + t(242, 40, `${m[2]} s.f.`, { s: 13, w: 700, c: "#dc2626" }) +
      rect(278, 28, 130, 50, "#fef3c7", "#d97706", 8) + t(343, 60, "?", { s: 20, w: 800, c: "#b45309" }) +
      t(220, 104, `準確至 ${m[2]} 位有效數字（由左邊首個非零數字開始數）`, { s: 12, c: "#475569" })
    );
  };

  // S1-06: Profit, loss & discount
  MD.GEN["S1-06"] = function (item) {
    const q = item.q;
    const ns = numsOf(q);
    if (ns.length < 2) return null;
    const isProfit = /profit/i.test(q);
    const isOrig = /original|marked price\./i.test(q) && /After/i.test(q);
    if (isOrig) {
      return svg(440, 135,
        rect(25, 34, 125, 52, "#fef3c7", "#d97706", 8) + t(87, 66, "原價 = ?", { s: 15, w: 800, c: "#b45309" }) +
        arrow(155, 60, 265, 60) + t(210, 46, `−${ns[0]}%`, { s: 14, w: 800, c: "#dc2626" }) +
        rect(270, 34, 145, 52, "#dcfce7", "#16a34a", 8) + t(342, 66, `售價 $${ns[1]}`, { s: 15, w: 800, c: "#166534" }) +
        t(220, 114, "逆推原價／標價：售價 ÷ (1 − 折扣率)", { s: 12, c: "#475569" })
      );
    }
    return svg(440, 135,
      rect(25, 34, 130, 52, "#dbeafe", "#2563eb", 8) + t(90, 66, `${isProfit ? "成本" : "標價"} $${ns[0]}`, { s: 15, w: 800, c: "#1d4ed8" }) +
      arrow(160, 60, 265, 60) + t(212, 46, `${isProfit ? "+" : "−"}${ns[1]}%`, { s: 14, w: 800, c: isProfit ? "#15803d" : "#dc2626" }) +
      rect(270, 34, 145, 52, "#fef3c7", "#d97706", 8) + t(342, 66, "售價 = ?", { s: 15, w: 800, c: "#b45309" }) +
      t(220, 114, isProfit ? "盈利：售價 = 成本 × (1 + 盈利率)" : "折扣：售價 = 標價 × (1 − 折扣率)", { s: 12, c: "#475569" })
    );
  };

  // S1-07: Polynomials & expanding brackets
  MD.GEN["S1-07"] = function (item) {
    const q = item.q;
    const mBin = q.match(/\(([^)]+)\)\(([^)]+)\)/);
    if (mBin) {
      const a = mBin[1].trim(), b = mBin[2].trim();
      return svg(400, 165,
        t(200, 22, "面積模型（分配律展開）", { s: 13, w: 700, c: "#0369a1" }) +
        rect(100, 42, 220, 90, "#e0f2fe", "#0284c7", 4) +
        line(210, 42, 210, 132, "#0284c7", 1.5, 'stroke-dasharray="4 3"') +
        line(100, 87, 320, 87, "#0284c7", 1.5, 'stroke-dasharray="4 3"') +
        t(210, 36, a, { s: 14, w: 700, c: "#1d4ed8" }) +
        t(58, 92, b, { s: 14, w: 700, c: "#b45309" }) +
        t(155, 70, "?", { s: 18, w: 800, c: "#475569" }) + t(265, 70, "?", { s: 18, w: 800, c: "#475569" }) +
        t(155, 116, "?", { s: 18, w: 800, c: "#475569" }) + t(265, 116, "?", { s: 18, w: 800, c: "#475569" }) +
        t(200, 154, "四項相加並合併同類項", { s: 12, c: "#475569" })
      );
    }
    const mSimp = q.match(/Simplify\s+([^.]+)/i);
    if (mSimp) {
      return svg(460, 120,
        rect(18, 28, 345, 48, "#e0f2fe", "#0284c7", 8) + t(190, 58, mSimp[1].trim(), { s: 15, w: 700, c: "#075985" }) +
        t(378, 58, "=", { s: 20, w: 800 }) +
        rect(394, 28, 48, 48, "#fef3c7", "#d97706", 8) + t(418, 58, "?", { s: 18, w: 800, c: "#b45309" }) +
        t(230, 102, "去括號（注意負號變號）後合併同類項", { s: 12, c: "#475569" })
      );
    }
    return null;
  };

  // S1-08: Angles on lines & parallel lines
  MD.GEN["S1-08"] = function (item) {
    const q = item.q;
    if (/at a point/i.test(q)) {
      const ns = numsOf(q);
      return svg(360, 180,
        `<circle cx="180" cy="92" r="56" fill="#f0f9ff" stroke="#cbd5e1" stroke-dasharray="4 3"/>` +
        line(180, 92, 245, 92, "#334155", 2.5) +
        line(180, 92, 130, 42, "#0284c7", 2.5) +
        line(180, 92, 155, 152, "#16a34a", 2.5) +
        t(212, 62, `${ns[0] ?? "?"}°`, { s: 13, w: 700, c: "#0284c7" }) +
        t(120, 102, `${ns[1] ?? "?"}°`, { s: 13, w: 700, c: "#15803d" }) +
        t(218, 128, "x°", { s: 15, w: 800, c: "#dc2626" }) +
        t(180, 170, "同頂角和 = 360°", { s: 12, w: 700, c: "#475569" })
      );
    }
    const isAlt = /alternate|Z-shape/i.test(q);
    const mAngles = q.match(/of\s+([^a]+)\s+and\s+x°/i) || q.match(/are\s+(\([^)]+\)|\d+)°?\s+and\s+(\d+)°/i);
    const a1 = mAngles ? mAngles[1].trim() : "?", a2 = mAngles ? (mAngles[2] || "x°") : "x°";
    return svg(380, 180,
      line(30, 58, 350, 58, "#334155", 3) + line(30, 128, 350, 128, "#334155", 3) +
      line(140, 18, 240, 168, "#dc2626", 3) +
      t(22, 62, "A", { s: 12, w: 700 }) + t(358, 62, "B", { s: 12, w: 700 }) +
      t(22, 132, "C", { s: 12, w: 700 }) + t(358, 132, "D", { s: 12, w: 700 }) +
      t(isAlt ? 142 : 198, 80, a1.includes("°") ? a1 : a1 + "°", { s: 13, w: 800, c: "#2563eb" }) +
      t(202, 118, String(a2).includes("°") ? a2 : a2 + "°", { s: 13, w: 800, c: "#dc2626" }) +
      t(190, 172, isAlt ? "AB ∥ CD（內錯角 Z 字形相等）" : "AB ∥ CD（同旁內角 C 字形互補 180°）", { s: 12, w: 700, c: "#475569" })
    );
  };

  // S1-09: Triangles & congruent triangles
  MD.GEN["S1-09"] = function (item) {
    const q = item.q;
    if (/≅/.test(q)) {
      const m = q.match(/AB\s*=\s*(\d+)\s*cm,\s*BC\s*=\s*(\d+)\s*cm.*?DF\s*=\s*(\d+)\s*cm/i);
      return svg(440, 175,
        `<polygon points="40,135 170,135 90,40" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>` +
        t(90, 28, "A", { s: 12, w: 700 }) + t(28, 140, "B", { s: 12, w: 700 }) + t(182, 140, "C", { s: 12, w: 700 }) +
        t(45, 88, m ? m[1] : "?", { s: 12, w: 700, c: "#0284c7" }) + t(105, 152, m ? m[2] : "?", { s: 12, w: 700, c: "#0284c7" }) +
        t(215, 92, "≅", { s: 24, w: 800, c: "#15803d" }) +
        `<polygon points="260,135 390,135 310,40" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/>` +
        t(310, 28, "D", { s: 12, w: 700 }) + t(248, 140, "E", { s: 12, w: 700 }) + t(402, 140, "F", { s: 12, w: 700 }) +
        t(368, 86, m ? m[3] : "?", { s: 12, w: 700, c: "#166534" }) +
        t(220, 168, "對應邊相等 → 求 DE + EF = ?", { s: 12, w: 700, c: "#dc2626" })
      );
    }
    const ns = numsOf(q);
    return svg(360, 175,
      `<polygon points="55,140 305,140 165,30" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>` +
      t(165, 22, `A: ${ns[0] ?? "?"}°`, { s: 13, w: 700, c: "#b45309" }) +
      t(35, 146, `B: ${ns[1] ?? "?"}°`, { s: 13, w: 700, c: "#1d4ed8" }) +
      t(325, 146, "C: ?", { s: 14, w: 800, c: "#dc2626" }) +
      t(180, 166, "三角形內角和 = 180°", { s: 12, w: 700, c: "#475569" })
    );
  };

  // S1-10: Triangular prisms
  MD.GEN["S1-10"] = function (item) {
    const ns = numsOf(item.q);
    const isTsa = /Surface Area/i.test(item.q);
    return svg(420, 175,
      `<polygon points="85,135 165,135 85,65" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2.5"/>` +
      `<polygon points="85,65 255,35 335,105 165,135" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2"/>` +
      `<line x1="255" y1="35" x2="255" y2="105" stroke="#93c5fd" stroke-width="2" stroke-dasharray="4 3"/>` +
      `<line x1="255" y1="105" x2="335" y2="105" stroke="#1d4ed8" stroke-width="2"/>` +
      rect(85, 122, 13, 13, "none", "#1d4ed8", 0) +
      t(62, 102, `${ns[0] ?? "?"}`, { s: 13, w: 700, c: "#1d4ed8" }) +
      t(125, 152, `${ns[1] ?? "?"}`, { s: 13, w: 700, c: "#1d4ed8" }) +
      t(268, 132, `長 ${isTsa ? ns[3] ?? "?" : ns[2] ?? "?"} cm`, { s: 12, w: 700, c: "#b45309" }) +
      t(210, 168, isTsa ? "求：直立三角柱總表面面積 = ? cm²" : "求：直立三角柱體積 = ? cm³", { s: 12, w: 700, c: "#dc2626" })
    );
  };

  // S1-11: Coordinates & transformations
  MD.GEN["S1-11"] = function (item) {
    const pts = [...item.q.matchAll(/\((-?\d+)\s*,\s*(-?\d+)\)/g)].map(m => [Number(m[1]), Number(m[2])]);
    const X = v => 180 + Math.max(-12, Math.min(12, v)) * 10;
    const Y = v => 95 - Math.max(-8, Math.min(8, v)) * 9;
    let o = line(30, 95, 330, 95, "#334155", 2, 'marker-end="url(#mdArr)"') +
            line(180, 175, 180, 16, "#334155", 2, 'marker-end="url(#mdArr)"') +
            t(338, 100, "x", { s: 12, w: 700 }) + t(180, 11, "y", { s: 12, w: 700 });
    if (pts.length >= 2) {
      o += line(X(pts[0][0]), Y(pts[0][1]), X(pts[1][0]), Y(pts[1][1]), "#0284c7", 2.5, 'stroke-dasharray="4 3"');
      o += `<circle cx="${X(pts[0][0])}" cy="${Y(pts[0][1])}" r="5" fill="#dc2626"/>` + t(X(pts[0][0]) + 28, Y(pts[0][1]) - 6, `(${pts[0][0]},${pts[0][1]})`, { s: 11, w: 700, c: "#dc2626" });
      o += `<circle cx="${X(pts[1][0])}" cy="${Y(pts[1][1])}" r="5" fill="#2563eb"/>` + t(X(pts[1][0]) + 28, Y(pts[1][1]) + 14, `(${pts[1][0]},${pts[1][1]})`, { s: 11, w: 700, c: "#2563eb" });
      o += t(180, 188, "求：兩點距離 = ?", { s: 12, w: 700, c: "#dc2626" });
    } else if (pts.length === 1) {
      const p = pts[0];
      const op = /reflect/i.test(item.q) ? "沿 x 軸反射" : "繞原點逆時針轉 90°";
      o += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" fill="#dc2626"/>` + t(X(p[0]), Y(p[1]) - 10, `(${p[0]}, ${p[1]})`, { s: 12, w: 700, c: "#dc2626" });
      o += t(180, 188, `${op} → 新坐標 = (?, ?)`, { s: 12, w: 700, c: "#1d4ed8" });
    } else return null;
    return svg(360, 196, o);
  };

  // S1-12: Linear equations in two unknowns & graphs
  MD.GEN["S1-12"] = function (item) {
    const mEq = item.q.match(/([yx]\s*=\s*[^.(]+|[\d]+x\s*\+\s*[\d]+y\s*=\s*\d+)/i);
    return svg(380, 165,
      line(30, 128, 220, 128, "#334155", 2, 'marker-end="url(#mdArr)"') +
      line(75, 152, 75, 22, "#334155", 2, 'marker-end="url(#mdArr)"') +
      line(45, 118, 200, 38, "#0284c7", 3) +
      `<circle cx="148" cy="65" r="5" fill="#dc2626"/>` +
      t(305, 58, "直線方程", { s: 13, w: 700, c: "#0369a1" }) +
      rect(232, 70, 138, 42, "#e0f2fe", "#0284c7", 8) +
      t(301, 96, mEq ? mEq[1].trim() : "ax + by = c", { s: 13, w: 700, c: "#075985" }) +
      t(301, 136, /x-intercept/i.test(item.q) ? "代 y = 0 求 x 截距" : "代入已知坐標求 k = ?", { s: 12, w: 700, c: "#dc2626" })
    );
  };

  // S1-13: Ratio & continued ratio
  MD.GEN["S1-13"] = function (item) {
    const q = item.q;
    const mShare = q.match(/\$(\d+).*?(\d+)\s*:\s*(\d+)\s*:\s*(\d+)/);
    if (mShare) {
      const a = Number(mShare[2]), b = Number(mShare[3]), c = Number(mShare[4]);
      return svg(460, 125,
        MD.barSplit(30, 26, 400, 42, [
          { v: a, label: `${a} 份`, fill: "#93c5fd" },
          { v: b, label: `${b} 份`, fill: "#86efac" },
          { v: c, label: `${c} 份`, fill: "#fca5a5" }
        ]) +
        t(230, 96, `總金額 = $${mShare[1]}（共 ${a + b + c} 份）`, { s: 13, w: 700, c: "#334155" }) +
        t(230, 116, "求：最大一份 = ? 元", { s: 13, w: 700, c: "#dc2626" })
      );
    }
    const mR = q.match(/a\s*:\s*b\s*=\s*(\d+)\s*:\s*(\d+).*?b\s*:\s*c\s*=\s*(\d+)\s*:\s*(\d+)/i);
    if (mR) {
      return svg(440, 130,
        rect(40, 24, 165, 42, "#e0f2fe", "#0284c7", 8) + t(122, 51, `a : b = ${mR[1]} : ${mR[2]}`, { s: 15, w: 700, c: "#075985" }) +
        rect(235, 24, 165, 42, "#dcfce7", "#16a34a", 8) + t(317, 51, `b : c = ${mR[3]} : ${mR[4]}`, { s: 15, w: 700, c: "#166534" }) +
        t(220, 98, "將 b 化成相同公倍數 → a : b : c = ?", { s: 13, w: 700, c: "#dc2626" })
      );
    }
    return null;
  };

  // S1-14: Stem-and-leaf & class intervals
  MD.GEN["S1-14"] = function (item) {
    const q = item.q;
    const mLeaf = q.match(/row\s+(\d+)\s+has leaves\s+([0-9,\s]+)/i);
    if (mLeaf) {
      return svg(440, 120,
        rect(30, 24, 85, 50, "#e0f2fe", "#0284c7", 6) + t(72, 46, "幹 Stem", { s: 11, c: "#0369a1" }) + t(72, 66, mLeaf[1], { s: 18, w: 800 }) +
        rect(120, 24, 290, 50, "#fef3c7", "#d97706", 6) + t(265, 46, "葉 Leaf", { s: 11, c: "#854d0e" }) + t(265, 66, mLeaf[2].trim(), { s: 17, w: 700 }) +
        t(220, 102, "求：最大值 − 最小值 = ?", { s: 13, w: 700, c: "#dc2626" })
      );
    }
    const mInt = q.match(/(\d+)\s*(?:kg)?\s*[–-]\s*(\d+)\s*(?:kg)?/);
    if (mInt) {
      const a = mInt[1], b = mInt[2];
      return svg(440, 125,
        rect(110, 34, 220, 44, "#bfdbfe", "#1d4ed8", 8) + t(220, 62, `組區間：${a} – ${b}`, { s: 16, w: 800, c: "#1e3a8a" }) +
        t(82, 62, "?", { s: 18, w: 800, c: "#dc2626" }) +
        t(358, 62, "?", { s: 18, w: 800, c: "#dc2626" }) +
        t(220, 104, /class mark/i.test(q) ? "求：組中點 Class mark = ?" : "求：下組界 Lower class boundary = ?", { s: 13, w: 700, c: "#475569" })
      );
    }
    return null;
  };
})();
