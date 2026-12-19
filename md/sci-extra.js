/* Extra Science SVG diagrams so all 29/29 Science questions have bilingual diagrams (書面語). */
(function () {
  const MD = window.MD;
  const svg = (w, h, inner) => MD.svg(w, h, inner);
  const t = MD.t, rect = MD.rect, line = MD.line, arrow = MD.arrow;

  window.SCI_EXTRA = {
    "sci-chem-1": {
      cap: "冰浮在水面：冰的密度 (0.92 g/cm³) 低於水 (1.0 g/cm³)",
      svg: svg(520, 210,
        rect(20, 25, 220, 165, "#eff6ff", "#3b82f6", 10) +
        t(130, 48, "冰（固態）Ice", { s: 14, w: 700, c: "#1d4ed8" }) +
        // Hexagonal spaced ice molecules
        `<g fill="#60a5fa" stroke="#1e3a8a" stroke-width="1.5">
          <circle cx="95" cy="80" r="10"/><circle cx="165" cy="80" r="10"/>
          <circle cx="65" cy="120" r="10"/><circle cx="195" cy="120" r="10"/>
          <circle cx="95" cy="160" r="10"/><circle cx="165" cy="160" r="10"/>
        </g>` +
        `<g stroke="#93c5fd" stroke-width="2" stroke-dasharray="4 3">
          <line x1="95" y1="80" x2="165" y2="80"/><line x1="165" y1="80" x2="195" y2="120"/>
          <line x1="195" y1="120" x2="165" y2="160"/><line x1="165" y1="160" x2="95" y2="160"/>
          <line x1="95" y1="160" x2="65" y2="120"/><line x1="65" y1="120" x2="95" y2="80"/>
        </g>` +
        t(130, 125, "空隙較大", { s: 12, w: 700, c: "#1e40af" }) +
        t(130, 180, "密度 ≈ 0.92 g/cm³（較小）", { s: 12, w: 600, c: "#1d4ed8" }) +

        rect(280, 25, 220, 165, "#dbeafe", "#0284c7", 10) +
        t(390, 48, "水（液態）Water", { s: 14, w: 700, c: "#0369a1" }) +
        // Tighter packed water molecules
        `<g fill="#0284c7" stroke="#0c4a6e" stroke-width="1.5">
          <circle cx="345" cy="88" r="10"/><circle cx="385" cy="84" r="10"/><circle cx="425" cy="92" r="10"/>
          <circle cx="330" cy="118" r="10"/><circle cx="368" cy="115" r="10"/><circle cx="408" cy="120" r="10"/><circle cx="445" cy="114" r="10"/>
          <circle cx="350" cy="146" r="10"/><circle cx="390" cy="148" r="10"/><circle cx="428" cy="144" r="10"/>
        </g>` +
        t(390, 180, "密度 = 1.0 g/cm³（較大）", { s: 12, w: 600, c: "#0369a1" }) +
        t(260, 112, "浮", { s: 14, w: 800, c: "#0284c7" })
      )
    },

    "sci-chem-3": {
      cap: "酸鹼值標度 (pH 0–14) 與石蕊試紙測試 pH Scale & Litmus Test",
      svg: (() => {
        const phColors = [
          "#c0392b", "#e74c3c", "#e67e22", "#f39c12", "#f1c40f",
          "#d4e157", "#8bc34a", "#2ecc71", "#26a69a", "#00bcd4",
          "#2196f3", "#3f51b5", "#5e35b1", "#7b1fa2", "#4a148c"
        ];
        const cellW = 38, startX = 35, barY = 78, barH = 44;
        const blocks = phColors.map((c, i) => {
          const x = startX + i * cellW;
          const textColor = (i >= 4 && i <= 6) ? "#1e293b" : "#ffffff";
          return rect(x, barY, cellW - 2, barH, c, "none", 5) +
            t(x + (cellW - 2) / 2, barY + 28, String(i), { s: 15, w: 800, c: textColor });
        }).join("");

        const examples = [
          { ph: 1, y: 154, dx: -14, zh: "胃酸", en: "Stomach acid", c: "#b91c1c" },
          { ph: 2, y: 194, dx: 0, zh: "檸檬汁", en: "Lemon", c: "#c2410c" },
          { ph: 3, y: 154, dx: 12, zh: "白醋", en: "Vinegar", c: "#b45309" },
          { ph: 7, y: 162, dx: 0, zh: "純水", en: "Pure water", c: "#15803d" },
          { ph: 10, y: 154, dx: 0, zh: "肥皂水", en: "Soap", c: "#1d4ed8" },
          { ph: 13, y: 194, dx: 0, zh: "漂白水", en: "Bleach", c: "#6b21a8" }
        ];
        const exMarks = examples.map(ex => {
          const cx = startX + ex.ph * cellW + (cellW - 2) / 2;
          return line(cx, barY + barH + 3, cx, ex.y - 16, ex.c, 2) +
            `<circle cx="${cx}" cy="${barY + barH + 3}" r="3.5" fill="${ex.c}"/>` +
            t(cx + ex.dx, ex.y, ex.zh, { s: 12, w: 700, c: ex.c }) +
            t(cx + ex.dx, ex.y + 14, ex.en, { s: 10, w: 500, c: "#475569" });
        }).join("");

        // Litmus paper strip helper
        const strip = (x, y, fill, stroke, lbl) =>
          rect(x, y, 52, 22, fill, stroke, 3) +
          t(x + 26, y + 15, lbl, { s: 10, w: 700, c: "#fff" });

        return svg(640, 310,
          // Title
          t(320, 24, "pH 值標度 (pH Scale 0–14)", { s: 17, w: 800, c: "#0f172a" }) +

          // Region brackets above bar
          rect(startX, 38, cellW * 7 - 2, 28, "#fee2e2", "#ef4444", 6) +
          t(startX + (cellW * 7 - 2) / 2, 57, "← 越左越酸　酸性 Acid (0–6)", { s: 13, w: 700, c: "#b91c1c" }) +

          rect(startX + cellW * 7, 38, cellW - 2, 28, "#dcfce7", "#16a34a", 6) +
          t(startX + cellW * 7 + (cellW - 2) / 2, 57, "中性", { s: 12, w: 700, c: "#15803d" }) +

          rect(startX + cellW * 8, 38, cellW * 7 - 2, 28, "#ede9fe", "#7c3aed", 6) +
          t(startX + cellW * 8 + (cellW * 7 - 2) / 2, 57, "鹼性 Alkali (8–14)　越右越鹼 →", { s: 13, w: 700, c: "#5b21b6" }) +

          // 15 colour blocks
          blocks +

          // Example markers
          exMarks +

          // Litmus test card
          rect(25, 222, 590, 76, "#f8fafc", "#cbd5e1", 10) +
          t(320, 244, "石蕊試紙測試 Litmus Paper Test（切勿品嚐！）", { s: 13, w: 800, c: "#1e293b" }) +

          // Acid litmus
          rect(42, 254, 185, 34, "#fff", "#fca5a5", 6) +
          strip(50, 260, "#3b82f6", "#1d4ed8", "藍試紙") +
          t(118, 276, "→", { s: 16, w: 800, c: "#b91c1c" }) +
          strip(134, 260, "#ef4444", "#b91c1c", "變紅") +
          t(206, 275, "酸性", { s: 12, w: 700, c: "#b91c1c" }) +

          // Neutral note
          rect(237, 254, 166, 34, "#fff", "#86efac", 6) +
          t(320, 275, "中性：紅藍試紙皆不變色", { s: 11, w: 700, c: "#15803d" }) +

          // Alkali litmus
          rect(413, 254, 185, 34, "#fff", "#c4b5fd", 6) +
          strip(421, 260, "#ef4444", "#b91c1c", "紅試紙") +
          t(489, 276, "→", { s: 16, w: 800, c: "#1d4ed8" }) +
          strip(505, 260, "#3b82f6", "#1d4ed8", "變藍") +
          t(577, 275, "鹼性", { s: 12, w: 700, c: "#1d4ed8" })
        );
      })()
    },

    "sci-chem-4": {
      cap: "分離食鹽與沙粒：溶解 → 過濾 → 蒸發結晶",
      svg: svg(580, 175,
        rect(12, 22, 155, 128, "#e0f2fe", "#0284c7", 10) +
        t(90, 44, "① 溶解 Dissolve", { s: 13, w: 700, c: "#075985" }) +
        rect(50, 58, 80, 58, "#fff", "#475569", 4) +
        rect(52, 82, 76, 32, "#bae6fd", "none", 2) +
        `<circle cx="72" cy="106" r="4" fill="#92400e"/><circle cx="92" cy="108" r="4" fill="#92400e"/><circle cx="110" cy="105" r="4" fill="#92400e"/>` +
        t(90, 136, "加水：鹽溶、沙不溶", { s: 12, c: "#0f172a" }) +

        arrow(172, 86, 206, 86) +

        rect(212, 22, 155, 128, "#fef9c3", "#ca8a04", 10) +
        t(290, 44, "② 過濾 Filter", { s: 13, w: 700, c: "#854d0e" }) +
        `<polygon points="260,60 320,60 290,96" fill="#fff" stroke="#64748b" stroke-width="2"/>` +
        `<circle cx="290" cy="76" r="4" fill="#92400e"/><circle cx="280" cy="70" r="3" fill="#92400e"/>` +
        line(290, 96, 290, 118, "#0284c7", 3) +
        t(290, 136, "沙留濾紙、鹽水濾出", { s: 12, c: "#0f172a" }) +

        arrow(372, 86, 406, 86) +

        rect(412, 22, 155, 128, "#dcfce7", "#16a34a", 10) +
        t(490, 44, "③ 蒸發 Evaporate", { s: 13, w: 700, c: "#166534" }) +
        `<path d="M450,92 Q490,118 530,92 Z" fill="#fff" stroke="#475569" stroke-width="2"/>` +
        `<path d="M472,82 Q476,72 472,64" fill="none" stroke="#64748b" stroke-width="2"/>` +
        `<path d="M490,82 Q494,72 490,64" fill="none" stroke="#64748b" stroke-width="2"/>` +
        `<path d="M508,82 Q512,72 508,64" fill="none" stroke="#64748b" stroke-width="2"/>` +
        t(490, 136, "加熱水分蒸發得純鹽", { s: 12, c: "#0f172a" })
      )
    },

    "sci-method-1": {
      cap: "公平測試 Fair Test：只改變一個變因，其餘保持不變",
      svg: svg(560, 185,
        rect(15, 18, 165, 145, "#fef3c7", "#d97706", 10) +
        t(97, 45, "改變的變因", { s: 14, w: 700, c: "#b45309" }) +
        t(97, 66, "Independent Variable", { s: 11, c: "#92400e" }) +
        rect(30, 82, 135, 58, "#fff", "#f59e0b", 6) +
        t(97, 108, "水溫", { s: 15, w: 700, c: "#0f172a" }) +
        t(97, 128, "（熱水 / 溫水 / 冷水）", { s: 11, c: "#475569" }) +

        rect(197, 18, 165, 145, "#dcfce7", "#16a34a", 10) +
        t(280, 45, "測量的變因", { s: 14, w: 700, c: "#166534" }) +
        t(280, 66, "Dependent Variable", { s: 11, c: "#15803d" }) +
        rect(212, 82, 135, 58, "#fff", "#22c55e", 6) +
        t(280, 108, "溶解所需時間", { s: 14, w: 700, c: "#0f172a" }) +
        t(280, 128, "（秒 / 分鐘）", { s: 11, c: "#475569" }) +

        rect(380, 18, 165, 145, "#e0f2fe", "#0284c7", 10) +
        t(462, 45, "不變的變因", { s: 14, w: 700, c: "#075985" }) +
        t(462, 66, "Controlled Variables", { s: 11, c: "#0369a1" }) +
        rect(395, 82, 135, 58, "#fff", "#38bdf8", 6) +
        t(462, 100, "• 糖的分量與大小", { s: 11, c: "#0f172a" }) +
        t(462, 117, "• 水的分量相同", { s: 11, c: "#0f172a" }) +
        t(462, 134, "• 攪拌次數相同", { s: 11, c: "#0f172a" })
      )
    },

    "sci-phy-1": {
      cap: "聲音需要介質傳播：太空是真空，沒有粒子傳遞振動",
      svg: svg(540, 175,
        rect(15, 20, 245, 135, "#e0f2fe", "#0284c7", 10) +
        t(137, 44, "地球（有空氣）Earth", { s: 13, w: 700, c: "#075985" }) +
        t(45, 105, "🗣️", { s: 32 }) +
        `<g fill="#0284c7">
          <circle cx="95" cy="95" r="4"/><circle cx="110" cy="85" r="4"/><circle cx="115" cy="108" r="4"/>
          <circle cx="135" cy="92" r="4"/><circle cx="150" cy="106" r="4"/><circle cx="168" cy="88" r="4"/><circle cx="185" cy="100" r="4"/>
        </g>` +
        t(222, 105, "👂", { s: 30 }) +
        t(137, 140, "粒子振動傳聲 → 聽得到", { s: 12, w: 600, c: "#0369a1" }) +

        rect(280, 20, 245, 135, "#0f172a", "#475569", 10) +
        t(402, 44, "太空（真空 Vacuum）Space", { s: 13, w: 700, c: "#f8fafc" }) +
        t(315, 105, "👨‍🚀", { s: 32 }) +
        t(402, 98, "✕ 沒有粒子 ✕", { s: 14, w: 700, c: "#fca5a5" }) +
        t(490, 105, "👩‍🚀", { s: 32 }) +
        t(402, 140, "無法傳聲 → 須用無線電", { s: 12, w: 600, c: "#cbd5e1" })
      )
    },

    "sci-chem-5": {
      cap: "鐵生鏽的條件與防鏽方法 Rusting & Prevention",
      svg: svg(540, 180,
        rect(15, 25, 250, 130, "#fee2e2", "#dc2626", 10) +
        t(140, 50, "鐵生鏽必要條件", { s: 14, w: 700, c: "#991b1b" }) +
        rect(35, 68, 62, 36, "#94a3b8", "#334155", 6) + t(66, 91, "鐵 Fe", { s: 12, w: 700, c: "#fff" }) +
        t(108, 91, "+", { s: 16, w: 800, c: "#991b1b" }) +
        rect(120, 68, 62, 36, "#60a5fa", "#1d4ed8", 6) + t(151, 91, "水 H₂O", { s: 12, w: 700, c: "#fff" }) +
        t(192, 91, "+", { s: 16, w: 800, c: "#991b1b" }) +
        rect(202, 68, 50, 36, "#f87171", "#b91c1c", 6) + t(227, 91, "氧 O₂", { s: 12, w: 700, c: "#fff" }) +
        t(140, 134, "→ 缺一不可，否則不會生鏽", { s: 12, w: 600, c: "#7f1d1d" }) +

        rect(290, 25, 235, 130, "#dcfce7", "#16a34a", 10) +
        t(407, 50, "防鏽方法 Prevention", { s: 14, w: 700, c: "#166534" }) +
        t(315, 82, "✓ 油漆（隔絕空氣與水分）", { s: 12, a: "start", c: "#0f172a" }) +
        t(315, 108, "✓ 塗油 / 潤滑劑（單車鏈）", { s: 12, a: "start", c: "#0f172a" }) +
        t(315, 134, "✓ 鍍鋅 / 使用不鏽鋼", { s: 12, a: "start", c: "#0f172a" })
      )
    },

    "sci-chem-6": {
      cap: "物理變化 vs 化學變化 Physical vs Chemical Change",
      svg: svg(540, 185,
        rect(15, 20, 245, 145, "#e0f2fe", "#0284c7", 10) +
        t(137, 46, "物理變化 Physical Change", { s: 13, w: 700, c: "#075985" }) +
        t(137, 74, "沒有產生新物質", { s: 13, w: 700, c: "#0369a1" }) +
        t(137, 96, "通常可逆（能還原）", { s: 12, c: "#334155" }) +
        rect(38, 112, 198, 36, "#fff", "#38bdf8", 6) +
        t(137, 135, "例子：冰融化成水 🧊→💧", { s: 12, w: 600, c: "#0f172a" }) +

        rect(280, 20, 245, 145, "#ffedd5", "#ea580c", 10) +
        t(402, 46, "化學變化 Chemical Change", { s: 13, w: 700, c: "#9a3412" }) +
        t(402, 74, "產生全新物質", { s: 13, w: 700, c: "#c2410c" }) +
        t(402, 96, "通常不可逆（難還原）", { s: 12, c: "#334155" }) +
        rect(303, 112, 198, 36, "#fff", "#fb923c", 6) +
        t(402, 135, "例子：燃燒紙張、鐵生鏽 🔥", { s: 12, w: 600, c: "#0f172a" })
      )
    },

    "sci-chem-7": {
      cap: "空氣成分比例 Composition of Air",
      svg: svg(540, 155,
        t(270, 26, "空氣成分比例（體積百分比）", { s: 14, w: 700, c: "#0f172a" }) +
        MD.barSplit(30, 44, 480, 44, [
          { v: 78, label: "氮氣 N₂ 78%", fill: "#93c5fd" },
          { v: 21, label: "氧 21%", fill: "#86efac" },
          { v: 1, label: "", fill: "#fde047" }
        ]) +
        line(507, 88, 507, 112, "#ca8a04", 2) +
        t(495, 128, "其他氣體約 1%", { s: 12, a: "end", w: 600, c: "#854d0e" }) +
        t(495, 144, "（二氧化碳 CO₂ 約 0.04%）", { s: 12, a: "end", c: "#475569" }) +
        t(30, 128, "含量最多：氮氣 Nitrogen (78%)", { s: 12, a: "start", w: 600, c: "#1d4ed8" }) +
        t(30, 144, "維持呼吸與燃燒：氧氣 Oxygen (21%)", { s: 12, a: "start", c: "#15803d" })
      )
    },

    "sci-bio-4": {
      cap: "運動時心跳與呼吸加快的過程",
      svg: svg(580, 130,
        rect(12, 32, 120, 62, "#fef3c7", "#d97706", 10) +
        t(72, 59, "劇烈運動", { s: 13, w: 700, c: "#92400e" }) +
        t(72, 79, "肌肉耗能增加", { s: 11, c: "#78350f" }) +
        arrow(135, 63, 158, 63) +
        rect(162, 32, 125, 62, "#fee2e2", "#dc2626", 10) +
        t(224, 59, "需要更多", { s: 13, w: 700, c: "#991b1b" }) +
        t(224, 79, "氧氣 O₂ 與葡萄糖", { s: 11, c: "#7f1d1d" }) +
        arrow(290, 63, 313, 63) +
        rect(317, 32, 125, 62, "#e0f2fe", "#0284c7", 10) +
        t(379, 59, "心跳與呼吸", { s: 13, w: 700, c: "#075985" }) +
        t(379, 79, "變得更快更深", { s: 11, c: "#0369a1" }) +
        arrow(445, 63, 468, 63) +
        rect(472, 32, 96, 62, "#dcfce7", "#16a34a", 10) +
        t(520, 59, "加快輸送 O₂", { s: 12, w: 700, c: "#166534" }) +
        t(520, 79, "並排走 CO₂", { s: 11, c: "#15803d" })
      )
    },

    "sci-bio-6": {
      cap: "酵素活性與溫度的關係（約 37°C 最高）",
      svg: svg(460, 210,
        arrow(55, 170, 420, 170) +
        arrow(55, 170, 55, 22) +
        t(395, 195, "溫度 Temperature (°C)", { s: 12, w: 600, c: "#334155" }) +
        t(55, 16, "酵素活性", { s: 12, w: 600, c: "#334155" }) +
        `<path d="M70,162 Q155,155 245,42 Q305,65 340,168" fill="none" stroke="#0284c7" stroke-width="3.5"/>` +
        line(245, 42, 245, 170, "#16a34a", 2, 'stroke-dasharray="5 4"') +
        `<circle cx="245" cy="42" r="6" fill="#16a34a"/>` +
        t(245, 30, "最適溫度 ≈ 37°C", { s: 12, w: 700, c: "#15803d" }) +
        t(245, 188, "37°C", { s: 12, w: 700, c: "#15803d" }) +
        t(355, 118, "發燒高溫", { s: 12, w: 700, c: "#dc2626" }) +
        t(355, 136, "酵素變性失活", { s: 11, c: "#b91c1c" }) +
        arrow(320, 128, 295, 108, "#dc2626")
      )
    },

    "sci-phy-8": {
      cap: "質量 (Mass) 不變，重量 (Weight) 隨引力改變",
      svg: svg(540, 190,
        rect(15, 20, 245, 150, "#e0f2fe", "#0284c7", 10) +
        t(137, 46, "地球 Earth", { s: 14, w: 700, c: "#075985" }) +
        t(137, 82, "🌍", { s: 32 }) +
        t(137, 118, "質量 Mass = 48 kg", { s: 13, w: 700, c: "#0f172a" }) +
        t(137, 146, "重量 Weight ≈ 480 N", { s: 13, w: 700, c: "#0369a1" }) +

        rect(280, 20, 245, 150, "#f1f5f9", "#475569", 10) +
        t(402, 46, "月球 Moon（引力約 1/6）", { s: 14, w: 700, c: "#334155" }) +
        t(402, 82, "🌕", { s: 32 }) +
        t(402, 118, "質量 Mass = 48 kg（不變）", { s: 13, w: 700, c: "#0f172a" }) +
        t(402, 146, "重量 Weight ≈ 80 N（變輕）", { s: 13, w: 700, c: "#dc2626" })
      )
    },

    "sci-bio-7": {
      cap: "細胞分裂 Cell Division：1 → 2 → 4，促進生長及修復傷口",
      svg: svg(520, 160,
        `<circle cx="75" cy="78" r="32" fill="#fbcfe8" stroke="#db2777" stroke-width="2.5"/>` +
        `<circle cx="75" cy="78" r="10" fill="#9d174d"/>` +
        t(75, 132, "1 個母細胞", { s: 12, w: 700, c: "#9d174d" }) +
        arrow(120, 78, 170, 78) + t(145, 68, "分裂", { s: 12, c: "#475569" }) +

        `<circle cx="235" cy="52" r="24" fill="#fbcfe8" stroke="#db2777" stroke-width="2.5"/><circle cx="235" cy="52" r="7" fill="#9d174d"/>` +
        `<circle cx="235" cy="104" r="24" fill="#fbcfe8" stroke="#db2777" stroke-width="2.5"/><circle cx="235" cy="104" r="7" fill="#9d174d"/>` +
        t(235, 146, "2 個細胞", { s: 12, w: 700, c: "#9d174d" }) +
        arrow(272, 78, 322, 78) + t(297, 68, "再分裂", { s: 12, c: "#475569" }) +

        `<circle cx="385" cy="48" r="19" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/><circle cx="385" cy="48" r="5" fill="#9d174d"/>` +
        `<circle cx="430" cy="48" r="19" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/><circle cx="430" cy="48" r="5" fill="#9d174d"/>` +
        `<circle cx="385" cy="96" r="19" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/><circle cx="385" cy="96" r="5" fill="#9d174d"/>` +
        `<circle cx="430" cy="96" r="19" fill="#fbcfe8" stroke="#db2777" stroke-width="2"/><circle cx="430" cy="96" r="5" fill="#9d174d"/>` +
        t(407, 136, "4 個細胞 → 長高 / 癒合", { s: 12, w: 700, c: "#9d174d" })
      )
    },

    "sci-bio-8": {
      cap: "洋蔥表皮細胞：滴加碘液染色後，細胞核更清晰可見",
      svg: svg(540, 175,
        rect(15, 22, 235, 135, "#f8fafc", "#94a3b8", 10) +
        t(132, 44, "染色前（未加碘液）", { s: 13, w: 700, c: "#475569" }) +
        rect(45, 58, 175, 76, "#fff", "#cbd5e1", 4) +
        line(103, 58, 103, 134, "#cbd5e1", 1.5) + line(162, 58, 162, 134, "#cbd5e1", 1.5) +
        `<circle cx="74" cy="96" r="8" fill="#f1f5f9" stroke="#cbd5e1"/><circle cx="132" cy="96" r="8" fill="#f1f5f9" stroke="#cbd5e1"/><circle cx="191" cy="96" r="8" fill="#f1f5f9" stroke="#cbd5e1"/>` +
        t(132, 150, "透明難辨認細胞核", { s: 11, c: "#64748b" }) +

        arrow(256, 90, 284, 90) +

        rect(290, 22, 235, 135, "#fef9c3", "#ca8a04", 10) +
        t(407, 44, "染色後（加碘液）", { s: 13, w: 700, c: "#854d0e" }) +
        rect(320, 58, 175, 76, "#fef08a", "#a16207", 4) +
        line(378, 58, 378, 134, "#a16207", 2) + line(437, 58, 437, 134, "#a16207", 2) +
        `<circle cx="349" cy="96" r="9" fill="#92400e"/><circle cx="407" cy="96" r="9" fill="#92400e"/><circle cx="466" cy="96" r="9" fill="#92400e"/>` +
        t(407, 150, "細胞核染成深啡色，清晰可見", { s: 11, w: 700, c: "#78350f" })
      )
    }
  };
})();
