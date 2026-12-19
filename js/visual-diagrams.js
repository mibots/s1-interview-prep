/* S1 Admission Interview Prep Studio — HiDPI GIF Catalog & Quantitative SVG Visual Matcher */
(function (W) {
  'use strict';

  function mkGif(id, domain, titleZh, titleEn, keyFormula, takeawayZh, takeawayEn, caps) {
    return {
      id: id, type: 'gif', domain: domain, titleZh: titleZh, titleEn: titleEn,
      gif: 'assets/gifs/' + id + '.gif',
      steps: [0, 1, 2, 3].map(function (i) {
        return { step: i + 1, img: 'assets/gifs/frames/' + id + '_step' + (i + 1) + '.png', captionZh: caps[i][0], captionEn: caps[i][1] };
      }),
      keyFormula: keyFormula, interviewTakeawayZh: takeawayZh, interviewTakeawayEn: takeawayEn
    };
  }
  var C = {};
  var MORE = [
    ['sci_density_ice', 'science', '冰浮於水與結冰膨脹', 'Ice Density & Freezing Expansion', 'ρ_ice = 0.917 g/cm³ < ρ_water = 1.000 g/cm³  (91.7% submerged)',
      '水結冰時氫鍵形成開放式六角晶格，體積膨脹約 9%，密度降至 0.917 g/cm³ 故浮於水面（91.7% 浸入水中）。', 'Hydrogen bonds lock H₂O into an open hexagonal lattice on freezing (+9% volume), lowering density to 0.917 g/cm³.',
      [['冰密度 (0.917) 小於液態水 (1.000)，故浮於水面。', 'Ice (0.917 g/cm³) is less dense than water (1.000 g/cm³).'], ['浮力平衡 F_B = W，恰有 91.7% 體積浸入水面以下。', 'At buoyancy equilibrium, 91.7% of ice volume is submerged.'], ['氫鍵把水分子撐開成六角晶格，中間留有空隙。', 'Hydrogen bonds form an open hexagonal lattice with central voids.'], ['結冰膨脹約 9% 會撐裂密封玻璃樽；湖面冰層則隔熱護魚。', '~9% expansion bursts sealed bottles while lake ice insulates fish.']]],
    ['sci_refraction_straw', 'science', '光的折射與吸管視深錯覺', "Snell's Law & Apparent Depth", 'n₁ sin θ₁ = n₂ sin θ₂   (Water 1.33 → Air 1.00: θ₂ > θ₁, d\' ≈ 0.75 d)',
      '光由水中物體射入空氣時速度加快並偏離法線；人眼將折射線反向延伸，看到較淺的虛像（箭咀必由物體指向眼睛！）。', 'Rays from submerged tip O bend AWAY from the normal entering air; backward virtual rays meet at shallower image I.',
      [['斜插水中的吸管水面下部分看似向上彎折變淺。', 'A tilted straw in water appears bent upward below the surface.'], ['真實光線由水中尖端 O 射向水面（切忌畫成眼睛射出光線！）。', 'Real light rays travel strictly FROM submerged tip O toward the eye.'], ['由水 (n=1.33) 入空氣 (n=1.00)，折射角 θ₂ 大於入射角 θ₁。', 'Entering air from water, rays speed up and bend away from normal.'], ['虛線反向延伸交匯成較淺虛像 I，視深約為實深的 75%。', 'Backward virtual rays intersect at shallower image I (d\' ≈ 0.75 d).']]],
    ['sci_series_parallel', 'science', '串聯與並聯電路比較', 'Series vs Parallel Circuits', 'Series: I=I₁=I₂, V=V₁+V₂ | Parallel: V=V₁=V₂, I=I₁+I₂',
      '家居電路採用並聯：每件電器均獲完整 220V 電壓且可獨立開關；即使一盞燈燒斷，其餘支路仍正常運作。', 'Home wiring uses parallel branches so every appliance gets full 220V and works independently even if one bulb blows.',
      [['串聯只有單一迴路；並聯分為多條獨立支路連向電源。', 'Series has one loop; Parallel has independent branches across source V.'], ['串聯分壓較暗；並聯各支路獲完整電源電壓維持全亮。', 'Series splits voltage; Parallel gives full source voltage to each branch.'], ['L₁ 燒斷時：串聯全組熄滅；並聯支路 2 的 L₂ 照常發亮！', 'If L₁ breaks: Series goes all dark, while Parallel keeps L₂ lit!'], ['家居照明與插座全用並聯，確保 220V 電壓及獨立控制。', 'Household 220V circuits use parallel wiring for independent control.']]],
    ['sci_convection_ac', 'science', '冷氣高裝與暖爐低放：對流原理', 'Room Convection: AC High vs Heater Low', 'Cold air: V↓ ⇒ ρ↑ (Sinks ↓)  |  Warm air: V↑ ⇒ ρ↓ (Rises ↑)',
      '冷空氣收縮密度較高而下沉，熱空氣膨脹密度較低而上升；冷氣裝高處、暖爐放低處才能推動全屋空氣對流循環。', 'Cooled air contracts (higher density) and sinks; heated air expands (lower density) and rises, driving room convection.',
      [['冷氣機安裝在近天花高處，暖爐則放在地面低處。', 'AC units are mounted high; heaters are placed low on the floor.'], ['冷空氣收縮密度增而下沉 ↓；熱空氣膨脹密度減而上升 ↑。', 'Dense cold air sinks ↓ while less dense warm air rises ↑.'], ['冷降熱升互相替補，形成覆蓋全屋的自然對流循環。', 'Sinking cool air and rising warm air form a full-room convection loop.'], ['若冷氣裝低處，冷空氣只積聚腳邊，上半部依然悶熱！', 'An AC placed low traps cold air near the floor, leaving upper air hot.']]],
    ['sci_fire_triangle', 'science', '燃燒三角與三大滅火原理', 'Fire Triangle & Extinguishing Principles', 'Fuel + Oxygen (O₂) + Heat → Combustion',
      '滅火只需移除燃燒三角任一條件；油鍋起火絕不可潑水（水沉底汽化膨脹 ~1700 倍炸散熱油），應關火並蓋上煲蓋隔氧！', 'Remove any 1 side of the Fire Triangle to stop fire; NEVER pour water on burning oil—turn off heat and cover with a lid!',
      [['燃燒必須同時具備燃料、氧氣及達着火點的高溫。', 'Burning needs Fuel, Oxygen, and Heat above ignition temperature.'], ['噴水降溫或煲蓋隔氧均可破壞燃燒三角而滅火。', 'Cooling with water or smothering O₂ breaks one side of the triangle.'], ['開闢山火防火帶或關煤氣掣則是從源頭移除燃料。', 'Cutting a firebreak or shutting the gas valve removes Fuel.'], ['油鍋火潑水會令水沉底瞬間汽化炸成火球！必須蓋煲蓋隔氧。', 'Water sinks under hot oil and flash-boils violently; smother with a lid!']]],
    ['sci_states_particles', 'science', '物質三態粒子模型、潛熱與凝結', 'Particle Model, Latent Heat & Condensation', 'Solid (Lattice vibration) → Liquid (Random sliding) → Gas (Fast & far)',
      '熔解與沸騰時吸收「潛熱」破壞粒子引力，期間溫度維持不變；凍飲杯外壁水珠是空氣中水蒸氣遇冷放熱「凝結」而成。', 'Latent heat breaks intermolecular bonds at constant temperature; droplets outside cold cups come from air water vapour condensing.',
      [['固體規則排列原位振動；液體緊密可滑動；氣體極遠高速碰撞。', 'Solid vibrates in lattice; liquid slides closely; gas flies far apart.'], ['氣體間距極大可被壓縮；固體和液體幾乎不可壓縮。', 'Large spacing makes gases compressible unlike solids and liquids.'], ['0°C 熔解與 100°C 沸騰吸收潛熱克服引力，溫度不變。', 'Melting and boiling absorb latent heat at constant temperature plateaus.'], ['凍飲杯外壁水珠是空氣中無色水蒸氣遇冷凝結，非杯內滲漏。', 'Warm humid air condenses on the cold outer cup wall into droplets.']]],
    ['sci_osmosis_cell', 'science', '滲透作用與水勢：醃青瓜與浸菜', 'Osmosis & Water Potential in Cells', 'Net H₂O Flow: High Water Potential (Dilute) → Low Water Potential (Conc.)',
      '水分子穿過差異透性膜由高水勢向低水勢淨移動：濃鹽水令青瓜細胞失水變軟；清水令軟菜吸水產生膨壓恢復挺身。', 'Water moves across a differentially permeable membrane from high to low water potential: salt shrinks cells; pure water restores turgor.',
      [['差異透性膜微孔只許細小水分子通過，阻擋大溶質粒子。', 'Membrane pores let small H₂O pass while blocking larger solute ions.'], ['水分子由高水勢（稀）向低水勢（濃）產生淨移動。', 'Net H₂O osmosis flows from high to low water potential.'], ['鹽醃青瓜外圍水勢低，細胞液泡失水令青瓜變軟出水。', 'Concentrated salt draws water out of cucumber vacuoles by osmosis.'], ['清水水勢高，軟菜吸水壓向細胞壁產生膨壓恢復爽脆。', 'Pure water enters plant cells, building turgor against rigid cell walls.']]],
    ['sci_photosynthesis_resp', 'science', '光合作用與呼吸作用日夜氣體交換', 'Photosynthesis vs Respiration (Day & Night)', '6CO₂ + 6H₂O —(Light, Chlorophyll)→ C₆H₁₂O₆ + 6O₂',
      '植物日夜 24 小時皆進行呼吸作用！日間因光合速率遠大於呼吸速率故淨放 O₂；夜間無光只進行呼吸作用故淨放 CO₂。', 'Plants respire 24h/day! Daytime photosynthesis exceeds respiration (net O₂ out); at night only respiration occurs (net CO₂ out).',
      [['葉綠體吸收陽光將 CO₂ 和水合成葡萄糖並釋出 O₂。', 'Chloroplasts use light to convert CO₂ and water into glucose and O₂.'], ['呼吸作用日夜 24 小時不停進行，分解葡萄糖釋放能量。', 'Aerobic respiration runs 24 hours a day to release cellular energy.'], ['日間兩者同時進行，光合速率遠大於呼吸 ⇒ 淨吸 CO₂ 放 O₂。', 'Daytime photosynthesis outpaces respiration → net CO₂ in, O₂ out.'], ['夜間無光停止光合，只剩呼吸作用 ⇒ 淨吸 O₂ 放 CO₂。', 'At night photosynthesis stops → respiration gives net O₂ in, CO₂ out.']]],
    ['sci_acid_alkali_ph', 'science', '酸鹼度 pH 0–14 標尺與中和作用', 'pH Scale & Neutralisation',
      'Acid + Alkali → Salt + Water   (pH < 7 Acidic | pH 7 Neutral | pH > 7 Alkaline)',
      '不可品嚐未知液體！應用石蕊試紙或通用指示劑測 pH；胃藥(弱鹼)中和胃酸，蜜蜂螫(酸)塗小蘇打，黃蜂螫(鹼)塗白醋。',
      'Use indicators/pH paper (never taste!); antacids neutralise stomach HCl, baking soda treats acidic bee stings, vinegar treats alkaline wasp stings.',
      [['pH 0–14 色譜：<7 酸性、=7 純水中性、>7 鹼性。', 'pH 0–14 scale: <7 acidic, 7 neutral pure water, >7 alkaline.'],
       ['酸加鹼發生中和作用生成鹽和水，令 pH 移向 7。', 'Acid + Alkali → Salt + Water neutralises pH toward 7.'],
       ['蜜蜂毒液呈酸性，可用弱鹼性小蘇打糊中和止痛。', 'Acidic bee venom is neutralised safely with weak-alkali baking soda.'],
       ['黃蜂毒液呈鹼性，需改用弱酸性白醋中和！', 'Alkaline wasp venom is neutralised with weak-acid vinegar.']]],
    ['sci_pressure_force_area', 'science', '壓強公式 P = F / A 與大氣壓強', 'Pressure (P = F / A) & Atmospheric Pressure',
      'P = F / A  (1 Pa = 1 N/m²)  |  Straw: P_atm (101.3 kPa) > P_inside',
      '相同力下增大接觸面積可減小壓強（闊書包帶）；縮小面積則產生極大壓強（利刀刃）。吸管飲水是由外部大氣壓強推水上升！',
      'Larger area reduces pressure (snowshoes/straps); tiny area maximises pressure (knife). Atmospheric pressure pushes drink up a straw!',
      [['壓強 P = F / A：闊書包帶增大面積 A 以減低肩膀壓強。', 'Wide straps increase Area A to reduce Pressure P = F / A.'],
       ['利刀刃面積極微，只需小力即可產生數百萬 Pa 壓強切物。', 'A razor edge has tiny Area A, creating huge cutting pressure.'],
       ['吸氣令吸管內氣壓下降 (P_in < P_atm)。', 'Sucking removes air inside the straw so P_inside drops below P_atm.'],
       ['外部大氣壓強壓向液面，把飲品「推」上吸管！', 'External atmospheric pressure on the liquid surface pushes drink up!']]],
    ['sci_heat_transfer_3ways', 'science', '傳導、對流、輻射與保溫瓶設計', 'Conduction, Convection, Radiation & Vacuum Flask',
      'Conduction (Solids) | Convection (Fluids) | Radiation (IR Waves in Vacuum)',
      '金屬靠自由電子快傳導，羽絨困住空氣隔熱；流體靠密度差對流；紅外線輻射可穿真空（黑吸銀反）。保溫瓶以真空＋鍍銀阻截三者。',
      'Conduction in solids, convection in fluids, IR radiation across vacuum; a vacuum flask blocks all three via vacuum + silvered walls.',
      [['傳導：金屬自由電子導熱快；羽絨困住靜止空氣隔熱。', 'Metals conduct fast; trapped still air in down jackets insulates.'],
       ['對流：只發生於液體與氣體，固體及真空不能對流。', 'Convection occurs only in fluids via density circulation.'],
       ['輻射：紅外線電磁波無需介質穿越真空；黑面吸熱、銀面反射。', 'IR radiation crosses vacuum; matte black absorbs, shiny silver reflects.'],
       ['保溫瓶：真空夾層杜絕傳導對流，鍍銀內壁反射熱輻射！', 'Vacuum flask: vacuum stops conduction/convection; silver reflects IR.']]],
    ['sci_fair_test_variables', 'science', '公平測試與三大實驗變項', 'Scientific Inquiry: Fair Test & 3 Variables',
      'Change ONLY 1 Independent Variable → Measure Dependent Variable (with units)',
      '公平測試鐵律：每次只改變唯一「獨立變項」，量度「應變項（連單位）」，保持所有「控制變項」相同，並重複 3 次取平均值減誤差！',
      'Fair Test rule: change ONLY ONE independent variable, measure the dependent variable with units, fix all controlled variables, and average 3 trials.',
      [['每次只改唯一獨立變項（如水溫 20°C / 50°C / 80°C）。', 'Change ONLY ONE independent variable across setups.'],
       ['定量量度應變項並標明單位（如完全溶解所需秒數 s）。', 'Measure the dependent variable quantitatively with proper units.'],
       ['所有控制變項保持相同（水量 150 mL、方糖 5 g、不攪拌）。', 'Keep all controlled variables strictly identical across trials.'],
       ['設對照實驗作基準，每組重複 3 次取平均值減隨機誤差。', 'Include a control setup and repeat 3 times to compute a reliable mean.']]],
    ['math_pct_change_trap', 'math', '連續百分數陷阱：先加 20% 再減 20%', 'Successive Percentage Trap (+20% then −20% = −4%)',
      '100 × (1 + 0.20) × (1 − 0.20) = 120 × 0.80 = 96  (Net −4% ≠ 0%!)',
      '兩次百分數的「基數」不同！第二次減 20% 是按擴大後的 $120 計算 (−$24)，故 (1+r)(1−r) = 1 − r² < 1，淨跌 4%！',
      'Percentages act on shifting bases! −20% of 120 subtracts 24, giving 96 (−4%); algebraically (1+r)(1−r) = 1 − r² < 1.',
      [['直覺誤以為 +20% 與 −20% 抵消，其實兩次基數不同！', '+20% and −20% do not cancel because the second base is larger.'],
       ['$100 先加 20% 變 $120；再按 $120 減 20% (−$24) 得 $96！', '$100 → $120 (+$20), then 20% off $120 subtracts $24 → $96!'],
       ['幾何證明：10×10=100 正方形變為 12×8=96 長方形（少 4 格）。', '10×10 = 100 square morphs into a 12×8 = 96 rectangle (−4 units).'],
       ['通式 (1+r)(1−r) = 1−r² < 1，先減後加同樣淨跌 4%！', '(1+r)(1−r) = 1−r² < 1 regardless of order (0.8×1.2 = 0.96).']]],
    ['math_fraction_remainder', 'math', '餘下分數棒形圖與逆向推算', 'Fraction of Remainder Bar Model',
      'Unread = (1 − 1/3) × (1 − 1/2) = 1/3  ⇒  Total = Remaining ÷ (1/3)',
      '切忌把不同單位「1」的分數直接相加 (1/3 + 1/2 ✗)！次天看「餘下 2/3」的 1/2 即全書 1/3，用逆向推算或棒形圖秒解。',
      'Never add fractions of different wholes! 1/2 of the 2/3 remainder equals 1/3 of the whole; work backwards cleanly.',
      [['先畫全書總長棒形圖，認清每個分數所屬的基準。', 'Draw an aligned whole-bar model to track each fraction base.'],
       ['首天佔全書 1/3，餘下部分佔全書 1 − 1/3 = 2/3。', 'After 1/3 on Day 1, the remainder is 2/3 of the whole.'],
       ['次天佔「餘下 2/3」的 1/2 (= 全書 1/3)，剩最後 1/3。', '1/2 of the 2/3 remainder is 1/3, leaving the final 1/3.'],
       ['逆向推算：最後剩餘量 ÷ (1/2) ÷ (2/3) = 原來總量 × 1（3 倍剩餘量）！', 'Working backwards restores the remainder first, then the whole!']]],
    ['math_bicycles_tricycles', 'math', '單車與三輪車：假設法 vs 聯立方程', 'Bicycles & Tricycles: Assumption vs Simultaneous Equations',
      'Tricycles = (46 − 20×2) ÷ (3 − 2) = 6,  Bicycles = 20 − 6 = 14',
      '先用小六假設法（假設 20 架全為 2 輪單車共 40 輪，多出 6 輪即 6 架三輪車），再補上中一二元一次方程組與雙重驗算！',
      'Pair the intuitive assumption method (20×2=40, +6 extra wheels → 6 tricycles) with S1 simultaneous equations (x+y=20, 2x+3y=46).',
      [['共 20 架車、46 個車輪：求 2 輪單車與 3 輪三輪車各幾架。', '20 vehicles (2-wheel & 3-wheel) have 46 wheels in total.'],
       ['假設全為單車：20×2 = 40 輪，比實際少計 46−40 = 6 輪。', 'Assuming 20 bicycles gives 40 wheels—6 wheels short of 46.'],
       ['每換入 1 架三輪車多 1 輪 ⇒ 三輪車 6 架、單車 14 架！', 'Each tricycle adds +1 wheel → 6 tricycles and 14 bicycles.'],
       ['聯立方程 x+y=20, 2x+3y=46 消元得 y=6, x=14，驗算 14×2+6×3=46 ✓。', 'Simultaneous equations confirm y=6, x=14 (28+18=46 wheels ✓).']]],
    ['math_hexagon_honeycomb', 'math', '為何蜂巢是正六邊形？密鋪與等周定理', 'Why Honeycombs Are Regular Hexagons',
      'Interior angle θ = (6−2)×180°/6 = 120° (120°×3 = 360°)  |  Min Perimeter for Area = 1',
      '正六邊形內角 120°，3 個共頂點恰為 360° 可無縫密鋪平面（正五邊形 108°×3=324° 留 36° 空隙）；且等面積下周界比正方形及正三角形更短，最省蜂蠟！',
      'Regular hexagons tile with zero gaps (120°×3=360°) and have the shortest perimeter (3.722 vs 4.000 square, 4.559 triangle) per unit area, saving wax!',
      [['蜂巢需同時達成「0 空隙密鋪」及「最少蜂蠟圍最大面積」。', 'Honeycombs require zero-gap tiling and minimum wax perimeter.'],
       ['正六邊形內角 120°，3 個拼合 120°×3 = 360° 完全無縫。', 'Three 120° hexagon angles sum to 360° around every vertex.'],
       ['正五邊形內角 108°，3 個只得 324°，留下 36° 空隙不能密鋪。', 'Three 108° pentagons sum to 324°, leaving an unusable 36° gap.'],
       ['面積同為 1 時，正六邊形周界 3.722 短於正方形 4.000 及三角形 4.559！', 'At Area = 1, hexagon perimeter (3.722) beats square (4.000) & triangle (4.559)!']]]
  ];
  MORE.forEach(function (m) { C[m[0]] = mkGif.apply(null, m); });

  function svgWrap(hdr, body, foot) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 340" style="width:100%;height:auto;border-radius:12px;background:#F8FAFC;border:1.5px solid #CBD5E1;font-family:\'Trebuchet MS\',\'PingFang TC\',sans-serif">' +
      '<rect x="0" y="0" width="920" height="46" rx="10" fill="#0F172A"/><text x="20" y="29" fill="#F8FAFC" font-size="17" font-weight="700">' + hdr + '</text>' +
      body + '<rect x="16" y="286" width="888" height="40" rx="8" fill="#EFF6FF" stroke="#0284C7"/><text x="30" y="312" fill="#0F172A" font-size="15" font-weight="600">' + foot + '</text></svg>';
  }

  function mkSvg(id, dom, tZh, tEn, eq, tkZh, tkEn, body) {
    return { id: id, type: 'svg', domain: dom, titleZh: tZh, titleEn: tEn, svg: svgWrap(tZh + '  |  ' + tEn, body, '★ ' + eq), keyFormula: eq, interviewTakeawayZh: tkZh, interviewTakeawayEn: tkEn };
  }

  var ID_TO_GIF = {
    'sci-chem-1': 'sci_density_ice', 'sci-chem-8': 'sci_density_ice', 'sci-phy-4': 'sci_refraction_straw',
    'sci-phy-2': 'sci_series_parallel', 'sci-phy-3': 'sci_convection_ac', 'sci-chem-2': 'sci_fire_triangle',
    'sci-chem-6': 'sci_states_particles', 'sci-chem-9': 'sci_states_particles', 'sci-bio-3': 'sci_osmosis_cell',
    'sci-bio-1': 'sci_photosynthesis_resp', 'sci-chem-3': 'sci_acid_alkali_ph', 'sci-method-4': 'sci_heat_transfer_3ways',
    'sci-method-1': 'sci_fair_test_variables', 'sci-method-2': 'sci_fair_test_variables', 'sci-method-5': 'sci_fair_test_variables',
    'sci-method-7': 'sci_fair_test_variables', 'sci-method-8': 'sci_fair_test_variables',
    'math-p6-1': 'math_pct_change_trap', 'math-p6-3': 'math_pct_change_trap', 'math-s1-5': 'math_pct_change_trap',
    'math-p6-4': 'math_fraction_remainder', 'math-s2-2': 'math_bicycles_tricycles', 'math-s2-5': 'math_hexagon_honeycomb'
  };

  function matchInlineSvg(qid, txt, isSci) {
    if (/\(-3\)\^|負數.*次方|-3²|\(-3\)²|-3\^4|\(-3\)\^4/.test(txt) || qid === 'math-s1-10') {
      return mkSvg('svg_neg_power', 'math', '括號與負數次方陷阱：(-3)ⁿ vs -3ⁿ', 'Bracket Scope: (-3)ⁿ vs -3ⁿ',
        '(-3)² = (-3)×(-3) = +9 ,  -3² = -(3×3) = -9  |  (-3)⁴ = +81 vs -3⁴ = -81',
        '指數只作用於緊貼它的底數！有括號 (-3)ⁿ 連負號一齊乘（偶次方為正）；無括號 -3ⁿ 先算 3ⁿ 再加負號（永遠為負）！',
        'Exponents bind before unary minus: (-3)⁴ = +81 includes the sign inside brackets, whereas -3⁴ = -(3⁴) = -81!',
        '<rect x="28" y="66" width="418" height="202" rx="12" fill="#ECFDF5" stroke="#16A34A" stroke-width="2"/><text x="48" y="98" fill="#15803D" font-size="19" font-weight="700">有括號：底數連負號 (-3)</text><text x="48" y="138" fill="#0F172A" font-size="18">(-3)² = (-3) × (-3) = +9</text><text x="48" y="176" fill="#0F172A" font-size="18">(-3)⁴ = (-3)×(-3)×(-3)×(-3) = +81</text><text x="48" y="218" fill="#15803D" font-size="16">負負得正：偶數次方結果必為正數 (+)</text>' +
        '<rect x="474" y="66" width="418" height="202" rx="12" fill="#FEF2F2" stroke="#DC2626" stroke-width="2"/><text x="494" y="98" fill="#DC2626" font-size="19" font-weight="700">無括號：次方先算，負號最後加</text><text x="494" y="138" fill="#0F172A" font-size="18">-3² = -(3 × 3) = -9   (≠ +9!)</text><text x="494" y="176" fill="#0F172A" font-size="18">-3⁴ = -(3 × 3 × 3 × 3) = -81</text><text x="494" y="218" fill="#DC2626" font-size="16">陷阱：次方優先級高於單目負號！</text>');
    }
    if (/鹽.*濃度|salt.*concentration|20%.*鹽|溶質.*溶液|沙.*鹽|salt.*sand/.test(txt) || qid === 'sci-chem-4') {
      return mkSvg('svg_salt_conc', isSci ? 'science' : 'math', '溶液濃度公式與鹽沙分離', 'Solution Concentration & Salt Purification',
        '濃度 % = 溶質 ÷ (溶質 + 溶劑) × 100%  |  25g 鹽 + 100g 水 = 25/125 = 20% (≠ 25%!)',
        '分母是「溶液總質量（鹽＋水）」而非只計水！分離鹽和沙四步曲：加水溶解 → 過濾留沙 → 蒸發結晶得純鹽。',
        'Concentration divides solute by TOTAL solution mass (25 / (25+100) = 20%); separate salt & sand via Dissolve → Filter → Evaporate.',
        '<rect x="28" y="66" width="425" height="202" rx="12" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/><text x="48" y="98" fill="#0284C7" font-size="18" font-weight="700">濃度計算：25 g 食鹽溶於 100 g 水</text><rect x="48" y="122" width="90" height="44" rx="6" fill="#FDE68A" stroke="#D97706"/><text x="93" y="149" text-anchor="middle" font-size="15">鹽 25 g</text><rect x="144" y="122" width="275" height="44" rx="6" fill="#BAE6FD" stroke="#0284C7"/><text x="281" y="149" text-anchor="middle" font-size="15">水 100 g  (總溶液 = 125 g)</text><text x="48" y="206" fill="#0F172A" font-size="17" font-weight="700">濃度 = 25 ÷ (25 + 100) = 25/125 = 20% ✓</text><text x="48" y="242" fill="#DC2626" font-size="15">★ 切忌誤算 25 ÷ 100 = 25% ✗</text>' +
        '<rect x="472" y="66" width="420" height="202" rx="12" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/><text x="492" y="98" fill="#15803D" font-size="18" font-weight="700">分離食鹽與沙粒標準實驗步驟</text><text x="492" y="138" fill="#0F172A" font-size="16">① 溶解 Dissolve：加水攪拌（鹽溶、沙不溶）</text><text x="492" y="176" fill="#0F172A" font-size="16">② 過濾 Filter：沙留在濾紙（濾渣），鹽水穿過（濾液）</text><text x="492" y="214" fill="#0F172A" font-size="16">③ 蒸發結晶 Evaporate：加熱濾液蒸發水分得食鹽晶體</text>');
    }
    if (/畢氏定理|pythagoras|梯子|6-8-10|3-4-5|5-12-13/.test(txt) || qid === 'math-s2-1') {
      return mkSvg('svg_pythagoras', 'math', '畢氏定理直角三角形幾何證明', "Pythagoras' Theorem (a² + b² = c²)",
        'a² + b² = c²   (5² + 12² = 13² ⇒ h = 12 m  |  6² + 8² = 36 + 64 = 100 = 10²)',
        '認清斜邊 c（直角對面最長邊）！熟記三大畢氏數組：(3,4,5)、(6,8,10)、(5,12,13)，口試可秒答無需慢慢開方。',
        'Identify hypotenuse c opposite 90°! Memorise triples (3,4,5), (6,8,10), and (5,12,13) for instant mental calculation.',
        '<polygon points="120,250 120,85 260,250" fill="#DBEAFE" stroke="#0284C7" stroke-width="4"/><rect x="120" y="230" width="20" height="20" fill="none" stroke="#0F172A" stroke-width="2"/><text x="62" y="175" fill="#0284C7" font-size="17" font-weight="700">高 b=12m</text><text x="165" y="274" fill="#0F172A" font-size="17" font-weight="700">底 a=5m</text><text x="208" y="162" fill="#DC2626" font-size="17" font-weight="700">斜邊 c=13m</text>' +
        '<rect x="360" y="72" width="528" height="192" rx="12" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2"/><text x="385" y="110" fill="#0F172A" font-size="18" font-weight="700">直角三角形邊長關係：a² + b² = c²</text><text x="385" y="150" fill="#0284C7" font-size="17">• 梯子題：b = √(13² − 5²) = √(169 − 25) = √144 = 12 米</text><text x="385" y="188" fill="#7C3AED" font-size="17">• 倍數組：6² + 8² = 36 + 64 = 100 = 10²  (3:4:5 的兩倍)</text><text x="385" y="226" fill="#15803D" font-size="16">• 必背畢氏數：(3, 4, 5) · (6, 8, 10) · (5, 12, 13) · (8, 15, 17)</text>');
    }
    if (/3:30|3 時 30|時針與分針|clock/.test(txt) || qid === 'math-s1-9') {
      return mkSvg('svg_clock_75', 'math', '時鐘夾角陷阱：3:30 夾角 = 75° (非 90°!)', 'Clock Angle at 3:30 = 75° (Hour Hand Moves!)',
        '每格大格 = 360° ÷ 12 = 30°  |  3:30 時針走半格 (+15°) ⇒ 180° − 105° = 75°',
        '分針指向 6 (180°)，時針並非停在 3 (90°)，而是走了 30/60 = 0.5 大格到 3 與 4 正中間 (90°+15°=105°)，故夾角 = 75°！',
        'At 3:30 the minute hand is at 180° (6) while the hour hand advances half an hour-mark to 105° (3.5×30°), giving 180°−105° = 75°!',
        '<circle cx="175" cy="168" r="96" fill="#FFFFFF" stroke="#0F172A" stroke-width="4"/><line x1="175" y1="168" x2="175" y2="250" stroke="#0284C7" stroke-width="5"/><line x1="175" y1="168" x2="238" y2="185" stroke="#DC2626" stroke-width="6"/><text x="175" y="92" text-anchor="middle" font-size="15">12 (0°)</text><text x="255" y="173" text-anchor="middle" font-size="15">3 (90°)</text><text x="242" y="218" text-anchor="middle" font-size="14" fill="#DC2626">4</text><text x="175" y="260" text-anchor="middle" font-size="15" fill="#0284C7">6 (180°)</text>' +
        '<rect x="330" y="72" width="558" height="192" rx="12" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/><text x="354" y="108" fill="#B45309" font-size="18" font-weight="700">時鐘角度兩步精確計算法</text><text x="354" y="146" fill="#0F172A" font-size="17">1. 分針位置 (30 分 → 指 6)：6 × 30° = 180°</text><text x="354" y="184" fill="#DC2626" font-size="17">2. 時針位置 (3.5 小時)：3 × 30° + 30 min × 0.5°/min = 105°</text><text x="354" y="224" fill="#15803D" font-size="18" font-weight="700">∴ 兩針銳角夾角 = 180° − 105° = 75° ✓（絕非 90°！）</text>');
    }
    if (/摺紙|folded paper|對摺|2\^n|指數定律|laws of indices/.test(txt) || /math-s2-[78]|math-s1-1[123]/.test(qid)) {
      return mkSvg('svg_powers_2n', 'math', '對摺層數 2ⁿ 倍增與指數定律', 'Exponential Doubling (2ⁿ) & Laws of Indices',
        '對摺 n 次層數 = 2ⁿ (2¹⁰ = 1024)  |  aᵐ × aⁿ = aᵐ⁺ⁿ ,  aᵐ ÷ aⁿ = aᵐ⁻ⁿ ,  a⁰ = 1 (a≠0)',
        '每對摺 1 次層數乘 2（指數增長 2ⁿ）；同底數相乘指數相加、相除指數相減，任何非零數的 0 次方恆等於 1！',
        'Each fold doubles layers (2ⁿ: 1, 2, 4, 8, …, 1024 at n=10); multiply same base → add powers, divide → subtract powers, a⁰ = 1.',
        '<rect x="28" y="68" width="420" height="198" rx="12" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/><text x="48" y="100" fill="#0284C7" font-size="18" font-weight="700">摺紙指數倍增：Layers = 2ⁿ</text><text x="48" y="138" fill="#0F172A" font-size="16">n=0: 1 層  |  n=1: 2 層  |  n=2: 4 層  |  n=3: 8 層</text><text x="48" y="176" fill="#0F172A" font-size="16">n=5: 32 層  |  n=8: 256 層  |  n=10: 2¹⁰ = 1,024 層！</text><text x="48" y="216" fill="#1D4ED8" font-size="15">0.1 mm 薄紙若能對摺 20 次：0.1mm × 2²⁰ ≈ 104.9 米！</text>' +
        '<rect x="468" y="68" width="424" height="198" rx="12" fill="#FAF5FF" stroke="#7C3AED" stroke-width="2"/><text x="488" y="100" fill="#7C3AED" font-size="18" font-weight="700">中一／中二核心指數四大定律</text><text x="488" y="138" fill="#0F172A" font-size="16">① aᵐ × aⁿ = aᵐ⁺ⁿ     ② aᵐ ÷ aⁿ = aᵐ⁻ⁿ</text><text x="488" y="176" fill="#0F172A" font-size="16">③ (aᵐ)ⁿ = aᵐˣⁿ       ④ a⁰ = 1  (凡 a ≠ 0，必考陷阱！)</text><text x="488" y="216" fill="#6D28D9" font-size="15">例：(2³ × 2⁴) ÷ 2⁵ + 5⁰ = 2³⁺⁴⁻⁵ + 1 = 2² + 1 = 5 ✓</text>');
    }
    if (/3×3×3|3x3x3|塗色.*正方體|painted.*cube|體積|石頭.*水位/.test(txt) || qid === 'math-p6-7') {
      return mkSvg('svg_cube_3d', 'math', '立體幾何：3×3×3 塗色正方體與排水法體積', '3×3×3 Painted Cube & Water Displacement Volume',
        '3×3×3 (27塊)：3面(角)=8 · 2面(棱)=12 · 1面(面心)=6 · 0面(中心)=1  |  V_石 = 底面積 × Δh',
        '3×3×3 切開 27 塊：角位 8 塊三面有色、棱中 12 塊兩面、面心 6 塊一面、正中心 1 塊零面；不規則石頭體積 = 容器長×闊×水位上升高度。',
        '3×3×3 cube splits into 8 corners (3 faces), 12 edges (2 faces), 6 centres (1 face), 1 core (0 faces); submerged stone V = L×W×Δh.',
        '<rect x="28" y="68" width="435" height="198" rx="12" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/><text x="48" y="100" fill="#B45309" font-size="18" font-weight="700">外表塗色 n×n×n (3×3×3 = 27 小塊) 分類</text><text x="48" y="138" fill="#DC2626" font-size="16">• 3 面塗色（頂點角位）：恆為 8 塊</text><text x="48" y="170" fill="#0284C7" font-size="16">• 2 面塗色（12 條棱中間）：12×(n−2) = 12 塊</text><text x="48" y="202" fill="#15803D" font-size="16">• 1 面塗色（6 個面中心）：6×(n−2)² = 6 塊</text><text x="48" y="234" fill="#64748B" font-size="16">• 0 面塗色（內部核心）：(n−2)³ = 1 塊  (8+12+6+1=27✓)</text>' +
        '<rect x="482" y="68" width="410" height="198" rx="12" fill="#ECFEFF" stroke="#0891B2" stroke-width="2"/><text x="502" y="100" fill="#0E7490" font-size="18" font-weight="700">阿基米德排水法求石頭體積</text><text x="502" y="142" fill="#0F172A" font-size="16">魚缸底面積 A = 30 cm × 20 cm = 600 cm²</text><text x="502" y="180" fill="#0F172A" font-size="16">水位上升 Δh = 12 cm − 10 cm = 2 cm</text><text x="502" y="220" fill="#0E7490" font-size="18" font-weight="700">∴ V_石頭 = 600 × 2 = 1,200 cm³ ✓</text>');
    }
    if (isSci) {
      return mkSvg('svg_sci_inquiry', 'science', '科學因果推理三步曲：現象 → 物理／生物機制 → 結論', 'Scientific Causal Chain Framework',
        '1. 點出核心科學名詞 (Key Term)  →  2. 微觀粒子／力／細胞機制  →  3. 回扣題目生活現象',
        '中一科學面試切忌只答表面現象！先講準確中英科學術語（如慣性 Inertia、摩擦力 Friction、酵素變性 Denaturation、真空無介質），再推導因果鏈。',
        'Always lead with the exact scientific principle (e.g. vacuum lacks medium for sound, lever moment M=F×d, enzyme denaturation >40°C), then link cause to effect.',
        '<rect x="30" y="76" width="268" height="182" rx="12" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/><text x="48" y="112" fill="#0284C7" font-size="18" font-weight="700">Step 1 · 點出科學定律</text><text x="48" y="150" fill="#0F172A" font-size="15">先說核心專有名詞：</text><text x="48" y="180" fill="#334155" font-size="14">• 聲波需介質 / 慣性 / 力矩 F×d</text><text x="48" y="208" fill="#334155" font-size="14">• 生鏽需水+O₂ / 酵素 37°C 活性</text>' +
        '<rect x="326" y="76" width="268" height="182" rx="12" fill="#F0FDF4" stroke="#16A34A" stroke-width="2"/><text x="344" y="112" fill="#15803D" font-size="18" font-weight="700">Step 2 · 解釋微觀機制</text><text x="344" y="150" fill="#0F172A" font-size="15">清楚交代「因為…所以…」：</text><text x="344" y="180" fill="#334155" font-size="14">• 粒子碰撞 / 受力方向 / 濃度梯度</text><text x="344" y="208" fill="#334155" font-size="14">• 對照實驗排除其他干擾因素</text>' +
        '<rect x="622" y="76" width="268" height="182" rx="12" fill="#FFFBEB" stroke="#D97706" stroke-width="2"/><text x="640" y="112" fill="#B45309" font-size="18" font-weight="700">Step 3 · 扣緊生活應用</text><text x="640" y="150" fill="#0F172A" font-size="15">直接回答題目情境並舉例：</text><text x="640" y="180" fill="#334155" font-size="14">• 太空用無線電磁波通訊</text><text x="640" y="208" fill="#334155" font-size="14">• 油漆／塗油隔絕水與氧防鏽</text>');
    }
    return mkSvg('svg_math_logic', 'math', '中一面試數學解題結構：列式 · 關鍵陷阱 · 逆向驗算', 'S1 Oral Math Proof Blueprint',
      '平均速率 = 總路程÷總時間  |  99²−1² = (99+1)(99−1) = 9800  |  同旁內角和 = 180°',
      '口試解數學題高分秘訣：① 先指出常見陷阱（如平均速率不可 (3+6)÷2！）；② 清晰報出算式或設未知數 x；③ 最後代入原題驗算並帶齊單位！',
      'State the hidden trap first (e.g. harmonic mean speed = Total Distance / Total Time = 4 km/h ≠ 4.5), show clean algebra, and verify with units!',
      '<rect x="30" y="76" width="268" height="182" rx="12" fill="#FAF5FF" stroke="#7C3AED" stroke-width="2"/><text x="48" y="112" fill="#7C3AED" font-size="18" font-weight="700">1. 拆解經典口試陷阱</text><text x="48" y="148" fill="#0F172A" font-size="14">• 往返速率 3, 6：2÷(1/3+1/6)=4 km/h</text><text x="48" y="178" fill="#0F172A" font-size="14">• 平方差：a²−b² = (a+b)(a−b)</text><text x="48" y="208" fill="#0F172A" font-size="14">• 平行線同旁內角互補 = 180°−65°</text>' +
      '<rect x="326" y="76" width="268" height="182" rx="12" fill="#EFF6FF" stroke="#0284C7" stroke-width="2"/><text x="344" y="112" fill="#0284C7" font-size="18" font-weight="700">2. 清晰代數／算術推導</text><text x="344" y="148" fill="#0F172A" font-size="14">• 設未知數 x，逐步移項合併</text><text x="344" y="178" fill="#0F172A" font-size="14">• 有向數：負負得正 -(-9)×2 = +18</text><text x="344" y="208" fill="#0F172A" font-size="14">• 按比例分配：先求總份數之和</text>' +
      '<rect x="622" y="76" width="268" height="182" rx="12" fill="#ECFDF5" stroke="#16A34A" stroke-width="2"/><text x="640" y="112" fill="#15803D" font-size="18" font-weight="700">3. 單位核對與代入驗算</text><text x="640" y="148" fill="#0F172A" font-size="14">• 把解代入原題左方 = 右方 ✓</text><text x="640" y="178" fill="#0F172A" font-size="14">• 答句必須讀出正確單位 (cm/°/分鐘)</text><text x="640" y="208" fill="#0F172A" font-size="14">• 主動補充第二種解法加印象分！</text>');
  }

  W.S1_VISUAL_CATALOG = C;
  W.S1_VISUAL_LIST = Object.keys(C).map(function (k) { return C[k]; });

  W.S1_VISUAL_MATCHER = function (q) {
    if (!q) return null;
    if (typeof q === 'string' && C[q]) return C[q];
    var qid = (typeof q === 'string' ? q : (q.id || '')).trim();
    if (C[qid]) return C[qid];
    if (ID_TO_GIF[qid]) return C[ID_TO_GIF[qid]];
    var txt = typeof q === 'string' ? q : [q.id, q.category, q.topic, q.qZh, q.qEn, q.answerZh, q.answerEn].filter(Boolean).join(' ').toLowerCase();
    if (/^(chi|eng)-/.test(qid)) return null;
    var rules = [
      [/冰.*浮|float.*ice|0\.917|結冰.*膨脹/, 'sci_density_ice'],
      [/折射|refraction|吸管.*折|鉛筆.*折|視深|apparent depth/, 'sci_refraction_straw'],
      [/串聯|並聯|series|parallel/, 'sci_series_parallel'],
      [/冷氣.*上方|冷氣.*高|暖爐.*地|air-conditioner.*ceiling|對流.*房間/, 'sci_convection_ac'],
      [/燃燒.*三|fire triangle|油鍋.*水|burning oil/, 'sci_fire_triangle'],
      [/粒子.*三態|particle|潛熱|latent heat|外壁.*水珠|凝結.*杯/, 'sci_states_particles'],
      [/滲透|osmosis|半透膜|差異透性膜|水勢|醃青瓜|植物細胞.*動物細胞/, 'sci_osmosis_cell'],
      [/光合作用|photosynthesis|葉綠素|白天.*晚上.*氣體/, 'sci_photosynthesis_resp'],
      [/酸.*鹼|acid.*alkali|ph\s*[0-9]|石蕊|中和|蜜蜂.*黃蜂/, 'sci_acid_alkali_ph'],
      [/壓強|p\s*=\s*f\s*\/\s*a|書包帶|雪鞋|大氣壓強.*吸管/, 'sci_pressure_force_area'],
      [/傳導.*對流.*輻射|保溫瓶|vacuum flask|棉花.*泡泡紙.*錫紙/, 'sci_heat_transfer_3ways'],
      [/公平測試|fair test|獨立變項|控制變項|independent variable/, 'sci_fair_test_variables'],
      [/加.*20%.*減.*20%|increase.*20%.*decrease.*20%|八折.*九折|加價\s*25%.*減價\s*20%/, 'math_pct_change_trap'],
      [/餘下.*1\/2|remaining.*1\/2|fraction.*remainder/, 'math_fraction_remainder'],
      [/單車.*三輪車|bicycles.*tricycles|46\s*個車輪/, 'math_bicycles_tricycles'],
      [/正六邊形|蜂巢|regular hexagon|honeycomb/, 'math_hexagon_honeycomb']
    ];
    for (var i = 0; i < rules.length; i++) {
      if (rules[i][0].test(txt)) return C[rules[i][1]];
    }
    var isSci = /^sci/.test(qid) || /物理|化學|生物|科學|physics|chemistry|biology|science|concentration|鹽水/.test(txt);
    var isMath = /^math/.test(qid) || /計算|方程|幾何|角|面積|速率|比例|分數|次方|正方體|摺紙|math|angle|cube|clock|salt|fold|pythagoras|\^|²|³|⁴|%|3:30|3×3×3/.test(txt);
    return (isSci || isMath) ? matchInlineSvg(qid, txt, isSci) : null;
  };
})(typeof window !== 'undefined' ? window : this);
