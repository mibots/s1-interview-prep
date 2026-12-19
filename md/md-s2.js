/* Unit-specific question diagram generators for S2-01 to S2-14 (Traditional Chinese 書面語, never reveal final answer). */
(function () {
  const MD = window.MD;
  const svg = MD.svg, t = MD.t, rect = MD.rect, line = MD.line, arrow = MD.arrow;
  const numsOf = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);

  // S2-01: Direct & inverse proportion
  MD.GEN["S2-01"] = function (item) {
    const q = item.q;
    const ns = numsOf(q);
    if (ns.length < 3) return null;
    if (/inverse|pump/i.test(q)) {
      return svg(440, 125,
        rect(25, 28, 175, 52, "#e0f2fe", "#0284c7", 8) + t(112, 50, `${ns[0]} 部水泵`, { s: 14, w: 700, c: "#075985" }) + t(112, 70, `需要 ${ns[1]} 小時`, { s: 13 }) +
        arrow(205, 54, 240, 54) +
        rect(245, 28, 170, 52, "#fef3c7", "#d97706", 8) + t(330, 50, `${ns[2]} 部水泵`, { s: 14, w: 700, c: "#b45309" }) + t(330, 70, "需要 ? 小時", { s: 14, w: 800, c: "#dc2626" }) +
        t(220, 108, "反比例：水泵數 × 時間 = 常數", { s: 12, c: "#475569" })
      );
    }
    return svg(440, 125,
      rect(25, 28, 175, 52, "#dbeafe", "#2563eb", 8) + t(112, 50, `x = ${ns[1]}`, { s: 14, w: 700, c: "#1d4ed8" }) + t(112, 70, `y = ${ns[0]}`, { s: 14, w: 700 }) +
      arrow(205, 54, 240, 54) +
      rect(245, 28, 170, 52, "#fef3c7", "#d97706", 8) + t(330, 50, `x = ${ns[2]}`, { s: 14, w: 700, c: "#b45309" }) + t(330, 70, "y = ?", { s: 15, w: 800, c: "#dc2626" }) +
      t(220, 108, "正比例：y / x = 常數 k", { s: 12, c: "#475569" })
    );
  };

  // S2-02: Algebraic identities & factorization
  MD.GEN["S2-02"] = function (item) {
    const q = item.q;
    const mExp = q.match(/:\s*([^.]+)|Expand\s+([^u]+)/i);
    const expr = (mExp ? (mExp[1] || mExp[2]) : "").trim();
    const isFactor = /Factoriz/i.test(q);
    return svg(440, 125,
      rect(28, 28, 240, 50, "#e0f2fe", "#0284c7", 8) + t(148, 59, expr || "x² − b²", { s: 18, w: 800, c: "#075985" }) +
      arrow(274, 53, 308, 53) +
      rect(314, 28, 98, 50, "#fef3c7", "#d97706", 8) + t(363, 59, isFactor ? "( )( )" : "展開式", { s: 15, w: 800, c: "#b45309" }) +
      t(220, 104, isFactor ? "運用恆等式或十字相乘法因式分解" : "運用完全平方恆等式 (a+b)² = a² + 2ab + b²", { s: 12, c: "#475569" })
    );
  };

  // S2-03: Algebraic fractions & change of subject
  MD.GEN["S2-03"] = function (item) {
    const q = item.q;
    if (/subject/i.test(q)) {
      const m = q.match(/formula\s+([^.]+)/i);
      return svg(440, 125,
        rect(30, 28, 175, 50, "#e0f2fe", "#0284c7", 8) + t(117, 59, m ? m[1].trim() : "y = ax + b", { s: 16, w: 800, c: "#075985" }) +
        arrow(212, 53, 258, 53) +
        rect(264, 28, 145, 50, "#dcfce7", "#16a34a", 8) + t(336, 59, "x = ?", { s: 17, w: 800, c: "#166534" }) +
        t(220, 104, "主項變換：把 x 單獨留在等號左邊", { s: 12, c: "#475569" })
      );
    }
    const mF = q.match(/\(([^)]+)\)\s*\/\s*\(([^)]+)\)/);
    return svg(420, 135,
      t(160, 44, mF ? mF[1] : "x² − a²", { s: 17, w: 800, c: "#075985" }) +
      line(90, 56, 230, 56, "#334155", 3) +
      t(160, 82, mF ? mF[2] : "x − a", { s: 17, w: 800, c: "#075985" }) +
      t(258, 62, "=", { s: 22, w: 800 }) +
      rect(280, 32, 95, 48, "#fef3c7", "#d97706", 8) + t(327, 62, "?", { s: 20, w: 800, c: "#b45309" }) +
      t(210, 118, "先將分子因式分解，再約去公因式", { s: 12, c: "#475569" })
    );
  };

  // S2-04: Linear inequalities
  MD.GEN["S2-04"] = function (item) {
    const m = item.q.match(/inequality\s+([^f]+?)\s+for/i);
    return svg(440, 135,
      rect(35, 22, 265, 46, "#e0f2fe", "#0284c7", 8) + t(167, 51, m ? m[1].trim() : "ax + b < c", { s: 17, w: 800, c: "#075985" }) +
      arrow(306, 45, 338, 45) +
      rect(344, 22, 65, 46, "#fef3c7", "#d97706", 8) + t(376, 51, "x ?", { s: 16, w: 800, c: "#b45309" }) +
      line(40, 96, 400, 96, "#334155", 2.5, 'marker-end="url(#mdArr)"') +
      t(220, 122, "注意：兩邊同乘或同除負數時，不等號方向必須反轉", { s: 12, w: 600, c: "#dc2626" })
    );
  };

  // S2-05: Simultaneous equations
  MD.GEN["S2-05"] = function (item) {
    const m = item.q.match(/equations:\s*([^a]+?)\s+and\s+([^.]+)/i);
    return svg(440, 140,
      rect(30, 22, 200, 40, "#e0f2fe", "#0284c7", 8) + t(130, 48, `① ${m ? m[1].trim() : "ax + y = c"}`, { s: 14, w: 700, c: "#075985" }) +
      rect(30, 72, 200, 40, "#dcfce7", "#16a34a", 8) + t(130, 98, `② ${m ? m[2].trim() : "bx − y = d"}`, { s: 14, w: 700, c: "#166534" }) +
      arrow(238, 66, 276, 66) +
      rect(282, 40, 130, 52, "#fef3c7", "#d97706", 8) + t(347, 72, "(x, y) = (?, ?)", { s: 14, w: 800, c: "#b45309" }) +
      t(220, 132, "提示：可用加減消元法或代入法求解", { s: 12, c: "#475569" })
    );
  };

  // S2-06: Measurement errors
  MD.GEN["S2-06"] = function (item) {
    const q = item.q;
    const ns = numsOf(q);
    const val = /scale interval/i.test(q) ? ns[1] : ns[0];
    const step = /scale interval/i.test(q) ? ns[0] : ns[1];
    return svg(440, 135,
      line(40, 68, 400, 68, "#334155", 2.5) +
      line(110, 52, 110, 84, "#dc2626", 2.5) + line(220, 46, 220, 90, "#0284c7", 3) + line(330, 52, 330, 84, "#dc2626", 2.5) +
      t(110, 104, "下限 ?", { s: 12, w: 700, c: "#dc2626" }) +
      t(220, 34, `量度值 ${val ?? "?"}（刻度間距 ${step ?? "?"}）`, { s: 13, w: 700, c: "#0369a1" }) +
      t(330, 104, "上限 ?", { s: 12, w: 700, c: "#dc2626" }) +
      t(220, 126, "最大絕對誤差 = ½ × 刻度間距", { s: 12, c: "#475569" })
    );
  };

  // S2-07: Integral indices & scientific notation
  MD.GEN["S2-07"] = function (item) {
    const q = item.q;
    const mSci = q.match(/When\s+([\d.]+)\s+is written/i);
    if (mSci) {
      return svg(440, 125,
        rect(25, 28, 150, 50, "#e0f2fe", "#0284c7", 8) + t(100, 59, mSci[1], { s: 17, w: 800, c: "#075985" }) +
        arrow(182, 53, 228, 53) +
        rect(234, 28, 180, 50, "#fef3c7", "#d97706", 8) + t(324, 59, "A × 10ⁿ (n = ?)", { s: 15, w: 800, c: "#b45309" }) +
        t(220, 104, "科學記數法：1 ≤ A < 10，數小數點移動位數", { s: 12, c: "#475569" })
      );
    }
    const mExpr = q.match(/(?:Evaluate|Simplify)\s+([^a]+?)(?:\s+as\b|\s+using\b|\.)/i);
    return svg(440, 120,
      rect(25, 28, 275, 48, "#e0f2fe", "#0284c7", 8) + t(162, 58, mExpr ? mExpr[1].trim() : "指數運算", { s: 16, w: 800, c: "#075985" }) +
      t(318, 58, "=", { s: 20, w: 800 }) +
      rect(336, 28, 76, 48, "#fef3c7", "#d97706", 8) + t(374, 58, "?", { s: 20, w: 800, c: "#b45309" }) +
      t(220, 102, "提示：a⁰ = 1，a⁻ⁿ = 1/aⁿ", { s: 12, c: "#475569" })
    );
  };

  // S2-08: Polygons & exterior angle theorem
  MD.GEN["S2-08"] = function (item) {
    const q = item.q;
    const ns = numsOf(q);
    if (/exterior angle ∠ACD/i.test(q)) {
      return svg(400, 175,
        `<polygon points="55,135 245,135 125,35" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>` +
        line(245, 135, 345, 135, "#334155", 2.5) +
        t(125, 24, `A: ${ns[0] ?? "?"}°`, { s: 13, w: 700, c: "#b45309" }) +
        t(42, 140, `B: ${ns[1] ?? "?"}°`, { s: 13, w: 700, c: "#1d4ed8" }) +
        t(278, 120, "?", { s: 18, w: 800, c: "#dc2626" }) +
        t(355, 140, "D", { s: 12, w: 700 }) + t(242, 152, "C", { s: 12, w: 700 }) +
        t(200, 168, "外角定理：∠ACD = ∠A + ∠B", { s: 12, w: 700, c: "#475569" })
      );
    }
    const n = ns[0] || 6;
    const cx = 190, cy = 84, r = 56;
    const sides = Math.min(10, Math.max(5, Math.round(n)));
    const pts = Array.from({ length: sides }, (_, i) => {
      const ang = -Math.PI / 2 + i * 2 * Math.PI / sides;
      return `${(cx + r * Math.cos(ang)).toFixed(1)},${(cy + r * Math.sin(ang)).toFixed(1)}`;
    }).join(" ");
    return svg(380, 175,
      `<polygon points="${pts}" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>` +
      t(cx, cy + 5, `n = ${n} 邊`, { s: 13, w: 700, c: "#075985" }) +
      t(cx, 162, /exterior/i.test(q) ? "每個外角 = 360° ÷ n = ?" : "內角和 = (n − 2) × 180° = ?", { s: 12, w: 700, c: "#dc2626" })
    );
  };

  // S2-09: Similar triangles (DE // BC)
  MD.GEN["S2-09"] = function (item) {
    const ns = numsOf(item.q);
    return svg(360, 195,
      `<polygon points="180,24 65,165 295,165" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>` +
      line(122, 95, 238, 95, "#dc2626", 2.5) +
      t(180, 16, "A", { s: 12, w: 700 }) + t(106, 98, "D", { s: 12, w: 700 }) + t(252, 98, "E", { s: 12, w: 700 }) +
      t(50, 170, "B", { s: 12, w: 700 }) + t(310, 170, "C", { s: 12, w: 700 }) +
      t(128, 60, `AD=${ns[0] ?? "?"}`, { s: 11, w: 700, c: "#0369a1" }) +
      t(68, 134, `DB=${ns[1] ?? "?"}`, { s: 11, w: 700, c: "#0369a1" }) +
      t(180, 88, `DE=${ns[2] ?? "?"}`, { s: 11, w: 700, c: "#dc2626" }) +
      t(180, 184, "DE ∥ BC（相似 △）→ BC = ?", { s: 12, w: 700, c: "#dc2626" })
    );
  };

  // S2-10: Pythagoras' theorem
  MD.GEN["S2-10"] = function (item) {
    const q = item.q;
    const ns = numsOf(q);
    if (/ladder/i.test(q)) {
      return svg(340, 190,
        line(80, 22, 80, 158, "#475569", 5) + line(45, 158, 280, 158, "#475569", 3) +
        line(80, 38, 195, 158, "#d97706", 4.5) +
        rect(80, 144, 14, 14, "none", "#0284c7", 0) +
        t(44, 96, "高 = ?", { s: 13, w: 700, c: "#dc2626" }) +
        t(138, 178, `${ns[1] ?? "?"} cm`, { s: 12, w: 700, c: "#0369a1" }) +
        t(178, 92, `梯 ${ns[0] ?? "?"} cm`, { s: 12, w: 700, c: "#b45309" })
      );
    }
    return svg(340, 190,
      `<polygon points="75,155 245,155 75,35" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>` +
      rect(75, 141, 14, 14, "none", "#0284c7", 0) +
      t(42, 98, `a=${ns[0] ?? "?"}`, { s: 13, w: 700, c: "#0369a1" }) +
      t(160, 176, `b=${ns[1] ?? "?"}`, { s: 13, w: 700, c: "#0369a1" }) +
      t(192, 86, "c = ?", { s: 15, w: 800, c: "#dc2626" })
    );
  };

  // S2-11: Sectors & cylinders
  MD.GEN["S2-11"] = function (item) {
    const q = item.q;
    const ns = numsOf(q);
    if (/sector/i.test(q)) {
      return svg(360, 175,
        `<path d="M135,125 L135,35 A90,90 0 0,1 225,125 Z" fill="#fef3c7" stroke="#b45309" stroke-width="3"/>` +
        t(110, 82, `r=${ns[1] ?? "?"}`, { s: 12, w: 700, c: "#b45309" }) +
        t(156, 112, `${ns[2] ?? "90"}°`, { s: 12, w: 700, c: "#1d4ed8" }) +
        t(180, 160, "求：扇形周界（弧長 + 2r）= ?", { s: 12, w: 700, c: "#dc2626" })
      );
    }
    const isTsa = /Surface Area/i.test(q);
    return svg(360, 180,
      `<ellipse cx="180" cy="48" rx="60" ry="18" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.5"/>` +
      line(120, 48, 120, 132, "#1d4ed8", 2.5) + line(240, 48, 240, 132, "#1d4ed8", 2.5) +
      `<path d="M120,132 A60,18 0 0,0 240,132" fill="none" stroke="#1d4ed8" stroke-width="2.5"/>` +
      line(180, 48, 240, 48, "#dc2626", 2) + t(210, 42, `r=${ns[1] ?? "?"}`, { s: 12, w: 700, c: "#dc2626" }) +
      t(278, 94, `h=${ns[2] ?? "?"}`, { s: 12, w: 700, c: "#1d4ed8" }) +
      t(180, 168, isTsa ? "求：圓柱體總表面面積 = ? cm²" : "求：圓柱體體積 = ? cm³", { s: 12, w: 700, c: "#dc2626" })
    );
  };

  // S2-12: Trigonometric ratios
  MD.GEN["S2-12"] = function (item) {
    const ns = numsOf(item.q);
    const fn = (item.q.match(/\b(sin|cos|tan)\b/i) || ["?", "?"])[0];
    return svg(380, 185,
      `<polygon points="75,148 275,148 275,36" fill="#e0f2fe" stroke="#0284c7" stroke-width="2.5"/>` +
      rect(261, 134, 14, 14, "none", "#0284c7", 0) +
      t(118, 138, "θ", { s: 15, w: 800, c: "#dc2626" }) +
      t(316, 94, `對邊 ${ns[1] ?? "?"}`, { s: 12, w: 700, c: "#15803d" }) +
      t(175, 168, `鄰邊 ${ns[2] ?? "?"}`, { s: 12, w: 700, c: "#1d4ed8" }) +
      t(150, 78, `斜邊 ${ns[3] ?? "?"}`, { s: 12, w: 700, c: "#b45309" }) +
      t(190, 22, `求：${fn} θ = ?`, { s: 14, w: 800, c: "#dc2626" })
    );
  };

  // S2-13: Simple / compound interest & successive change
  MD.GEN["S2-13"] = function (item) {
    const q = item.q;
    const ns = numsOf(q);
    if (/interest/i.test(q)) {
      const isComp = /compound/i.test(q);
      return svg(440, 130,
        rect(25, 30, 128, 52, "#dbeafe", "#2563eb", 8) + t(89, 53, "本金 Principal", { s: 11, c: "#1e40af" }) + t(89, 73, `$${ns[0] ?? "?"}`, { s: 15, w: 800 }) +
        arrow(158, 56, 268, 56) + t(213, 44, `${ns[1] ?? "?"}% · ${ns[2] ?? "?"} 年`, { s: 12, w: 700, c: "#15803d" }) +
        rect(274, 30, 140, 52, "#fef3c7", "#d97706", 8) + t(344, 53, isComp ? "複利息 CI" : "單利息 SI", { s: 11, c: "#854d0e" }) + t(344, 73, "= ?", { s: 16, w: 800, c: "#dc2626" }) +
        t(220, 112, isComp ? "公式：A = P(1 + r)ⁿ，CI = A − P" : "公式：I = P × r × t", { s: 12, c: "#475569" })
      );
    }
    return svg(440, 130,
      rect(20, 32, 100, 50, "#dbeafe", "#2563eb", 8) + t(70, 63, `$${ns[0] ?? "?"}`, { s: 16, w: 800 }) +
      arrow(125, 57, 175, 57) + t(150, 44, `+${ns[1] ?? "?"}%`, { s: 12, w: 700, c: "#15803d" }) +
      rect(180, 32, 82, 50, "#fef3c7", "#d97706", 8) + t(221, 63, "?", { s: 17, w: 800 }) +
      arrow(267, 57, 317, 57) + t(292, 44, `−${ns[2] ?? "?"}%`, { s: 12, w: 700, c: "#dc2626" }) +
      rect(322, 32, 96, 50, "#dcfce7", "#16a34a", 8) + t(370, 63, "最終價 ?", { s: 14, w: 800, c: "#15803d" }) +
      t(220, 110, "連續百分變化：基數每次不同", { s: 12, c: "#475569" })
    );
  };

  // S2-14: Median & probability
  MD.GEN["S2-14"] = function (item) {
    const q = item.q;
    if (/probability|pouch/i.test(q)) {
      const mR = q.match(/(\d+)\s*red/i), mB = q.match(/(\d+)\s*blue/i), mG = q.match(/(\d+)\s*green/i);
      const r = Number(mR ? mR[1] : 1), b = Number(mB ? mB[1] : 1), g = Number(mG ? mG[1] : 1);
      return svg(440, 125,
        MD.barSplit(30, 28, 380, 42, [
          { v: r, label: `紅 ${r}`, fill: "#fca5a5" },
          { v: b, label: `藍 ${b}`, fill: "#93c5fd" },
          { v: g, label: `綠 ${g}`, fill: "#86efac" }
        ]) +
        t(220, 102, `總數 = ${r + b + g}　｜　概率 P = 有利結果 ÷ 總結果 = ?`, { s: 12, w: 700, c: "#dc2626" })
      );
    }
    const ns = numsOf(q);
    return svg(440, 120,
      ns.slice(0, 8).map((v, i, arr) => {
        const w = Math.min(54, Math.floor(380 / arr.length) - 6);
        const x = 220 - arr.length * (w + 6) / 2 + i * (w + 6) + 3;
        return rect(x, 30, w, 46, "#e0f2fe", "#0284c7", 6) + t(x + w / 2, 59, String(v), { s: 15, w: 700, c: "#075985" });
      }).join("") +
      t(220, 104, "先由小至大排列 → 找正中位置（中位數 = ?）", { s: 12, w: 700, c: "#dc2626" })
    );
  };
})();
