/**
 * REALISM MAGAZINE Vol.01 (v5) — Zero-Dependency True 360° Interactive 3D Cutaway Engine
 * Supports full 360° yaw + pitch free orbit, wheel/pinch zoom, X-Ray skin cutaway slider,
 * 3D projected interactive hotspot pins, and real-time 0.1s sequential ignition simulation.
 */
(function (global) {
  "use strict";

  // 3D Vector & Matrix helpers
  function rotPoint(p, rx, ry) {
    // Rotate around Y (yaw) then X (pitch)
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = p[0] * cy + p[2] * sy;
    const z1 = -p[0] * sy + p[2] * cy;
    const y1 = p[1];

    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y1 * cx - z1 * sx;
    const z2 = y1 * sx + z1 * cx;
    return [x1, y2, z2];
  }

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ];
  }
  function norm(v) {
    const l = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  function shadeColor(hex, intensity, alpha) {
    const c = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * intensity)));
    const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * intensity)));
    const b = Math.min(255, Math.max(0, Math.round((c & 255) * intensity)));
    return `rgba(${r},${g},${b},${alpha})`;
  }

  // Primitive geometry builders
  function addBox(faces, cx, cy, cz, sx, sy, sz, color, layer, stroke) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const v = [
      [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz],
      [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz],
      [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz],
    ];
    const quads = [
      [0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1],
      [2, 6, 7, 3], [0, 3, 7, 4], [1, 5, 6, 2],
    ];
    for (const q of quads) {
      faces.push({ pts: q.map(i => v[i]), color, layer: layer || "core", stroke: stroke || null });
    }
  }

  function addCylinderX(faces, x0, x1, cy, cz, r0, r1, segs, color, layer, stroke) {
    const ring0 = [], ring1 = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      ring0.push([x0, cy + ca * r0, cz + sa * r0]);
      ring1.push([x1, cy + ca * r1, cz + sa * r1]);
    }
    for (let i = 0; i < segs; i++) {
      const ni = (i + 1) % segs;
      faces.push({
        pts: [ring0[i], ring1[i], ring1[ni], ring0[ni]],
        color, layer: layer || "core", stroke: stroke || null,
      });
    }
    faces.push({ pts: ring0.slice().reverse(), color, layer: layer || "core", stroke: stroke || null });
    faces.push({ pts: ring1, color, layer: layer || "core", stroke: stroke || null });
  }

  function addCylinderZ(faces, cx, cy, z0, z1, r0, r1, segs, color, layer, stroke) {
    const ring0 = [], ring1 = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      ring0.push([cx + ca * r0, cy + sa * r0, z0]);
      ring1.push([cx + ca * r1, cy + sa * r1, z1]);
    }
    for (let i = 0; i < segs; i++) {
      const ni = (i + 1) % segs;
      faces.push({
        pts: [ring0[i], ring0[ni], ring1[ni], ring1[i]],
        color, layer: layer || "core", stroke: stroke || null,
      });
    }
    faces.push({ pts: ring0.slice().reverse(), color, layer: layer || "core", stroke: stroke || null });
    faces.push({ pts: ring1, color, layer: layer || "core", stroke: stroke || null });
  }

  // =========================================================================
  // MODEL 1: KF-21 BORAMAE 3D STEALTH CUTAWAY
  // =========================================================================
  function buildKF21() {
    const faces = [];

    // --- OUTER STEALTH SKIN (layer: 'skin', responds to X-Ray opacity slider) ---
    // Nose radome (chined stealth cone)
    addCylinderX(faces, 2.55, 3.65, 0.0, 0.0, 0.34, 0.03, 8, "#4b555a", "skin", "#6b777d");
    // Forward fuselage
    addBox(faces, 1.55, 0.02, 0.0, 2.0, 0.54, 0.72, "#596469", "skin", "#77848a");
    // Center fuselage stealth body
    addBox(faces, -0.35, 0.0, 0.0, 1.9, 0.56, 1.18, "#525c61", "skin", "#707d83");
    // Rear engine nacelle shroud
    addBox(faces, -1.95, 0.0, 0.0, 1.35, 0.50, 1.06, "#495257", "skin", "#677378");

    // Bubble canopy (translucent gold-tinted stealth glass)
    addBox(faces, 1.52, -0.36, 0.0, 1.15, 0.28, 0.42, "#9bc2cf", "glass", "#d7eef5");

    // Swept Trapezoidal Stealth Main Wings (Left & Right)
    for (const s of [-1, 1]) {
      const topY = 0.02, botY = 0.09;
      const wPtsTop = [
        [0.55, topY, s * 0.55],
        [-0.95, topY, s * 0.55],
        [-1.35, topY, s * 2.55],
        [-0.75, topY, s * 2.55],
      ];
      const wPtsBot = wPtsTop.map(p => [p[0], botY, p[2]]);
      faces.push({ pts: s > 0 ? wPtsTop : wPtsTop.slice().reverse(), color: "#5e6a70", layer: "skin", stroke: "#839299" });
      faces.push({ pts: s > 0 ? wPtsBot.slice().reverse() : wPtsBot, color: "#444d52", layer: "skin", stroke: "#68747a" });
      // Wingtip stealth edge
      faces.push({ pts: [wPtsTop[2], wPtsTop[3], wPtsBot[3], wPtsBot[2]], color: "#3d464a", layer: "skin" });

      // Canted Twin Vertical Tails (Stealth V-Angle)
      const tail = [
        [-1.35, -0.18, s * 0.42],
        [-2.45, -0.18, s * 0.48],
        [-2.70, -1.08, s * 0.92],
        [-2.05, -1.08, s * 0.85],
      ];
      faces.push({ pts: tail, color: "#505a5f", layer: "skin", stroke: "#7a888f" });
      faces.push({ pts: tail.slice().reverse(), color: "#434c50", layer: "skin", stroke: "#6a767c" });

      // Horizontal Stabilators
      const stab = [
        [-1.75, 0.04, s * 0.52],
        [-2.55, 0.04, s * 0.52],
        [-2.75, 0.06, s * 1.48],
        [-2.20, 0.06, s * 1.48],
      ];
      faces.push({ pts: s > 0 ? stab : stab.slice().reverse(), color: "#556066", layer: "skin", stroke: "#7d8b92" });
      faces.push({ pts: s > 0 ? stab.slice().reverse() : stab, color: "#414a4f", layer: "skin" });
    }

    // --- INTERNAL CUTAWAY ENGINEERING CORE (always crisp & luminous) ---
    // ① AESA 1,088 T/R Radar Array (Golden phased-array dish in nose)
    addCylinderX(faces, 2.52, 2.74, 0.0, 0.0, 0.27, 0.25, 10, "#d4a843", "core", "#fff0be");
    addCylinderX(faces, 2.74, 2.82, 0.0, 0.0, 0.20, 0.16, 10, "#f2c95d", "core", "#ffffff");

    // Cockpit pilot seat & HUD console
    addBox(faces, 1.48, -0.16, 0.0, 0.55, 0.24, 0.26, "#2c3832", "core", "#63786d");

    // ② Twin S-Duct Air Intakes (curved radar-blocking channels)
    for (const s of [-1, 1]) {
      addBox(faces, 0.72, 0.04, s * 0.44, 0.95, 0.26, 0.24, "#254b38", "core", "#599978");
      addBox(faces, -0.12, 0.04, s * 0.34, 0.85, 0.26, 0.24, "#1e3f2f", "core", "#4d8769");
    }

    // ③ Twin GE F414-GE-400K Turbofan Engines + Titanium Firewall Bulkhead
    for (const s of [-1, 1]) {
      // Compressor & Turbine body
      addCylinderX(faces, -2.55, -0.65, 0.02, s * 0.28, 0.20, 0.21, 10, "#b86b35", "core", "#e8a56d");
      // Exhaust nozzle
      addCylinderX(faces, -2.92, -2.55, 0.02, s * 0.28, 0.16, 0.20, 10, "#383e42", "core", "#78838a");
      // Afterburner internal glow
      addCylinderX(faces, -3.00, -2.84, 0.02, s * 0.28, 0.12, 0.14, 8, "#d95b26", "core", "#ffb870");
    }
    // Titanium Firewall Bulkhead between twin engines
    addBox(faces, -1.65, 0.02, 0.0, 1.75, 0.38, 0.05, "#8f1f27", "core", "#e06c75");

    // ④ Block-3 Ventral Internal Weapons Bay Structural Frame
    addBox(faces, -0.15, 0.27, 0.0, 1.55, 0.07, 0.66, "#7f1d24", "core", "#f5a3a9");

    // ⑤ 4x MBDA Meteor BVRAAM Semi-Recessed Missiles
    const mOffsets = [-0.26, -0.09, 0.09, 0.26];
    for (const mz of mOffsets) {
      addCylinderX(faces, -0.82, 0.58, 0.35, mz, 0.045, 0.045, 6, "#eaeae4", "core", "#9da39e");
      addCylinderX(faces, 0.58, 0.74, 0.35, mz, 0.045, 0.008, 6, "#7f1d24", "core", "#c44b54");
    }

    const hotspots = [
      { id: 1, pos: [2.75, -0.12, 0], label: "AESA 1,088 T/R", desc: "한화시스템 국산 능동위상배열 레이더 — 블록2 GaN 전환 대비 냉각·전력 1.5배 여유 설계" },
      { id: 2, pos: [0.55, 0.02, 0.58], label: "S-덕트 블로커", desc: "정면 레이더 반사파(RCS) 주범인 엔진 팬 블레이드를 굴곡진 S-덕트로 차폐" },
      { id: 3, pos: [-1.75, -0.18, 0.32], label: "GE F414 쌍발·격벽", desc: "쌍발 엔진 중앙 티타늄 방화 격벽 배치 — 1기 피격 시에도 안전 귀환" },
      { id: 4, pos: [-0.15, 0.34, 0.42], label: "블록3 내부무장창", desc: "연료·배관을 외곽으로 우회 설계해 기체 재설계 없이 블록3 내부무장창 개조 가능" },
      { id: 5, pos: [0.15, 0.42, -0.32], label: "MBDA 미티어 4발", desc: "미국 ITAR 통제를 우회한 유럽 램제트 공대공 미사일(사거리 200km+) 독자 통합" },
    ];

    return { faces, hotspots, defaultRx: 0.36, defaultRy: -0.62, scale: 82 };
  }

  // =========================================================================
  // MODEL 2: JOSEON SINGIJEON (MUNJONG HWACHA) 3D CUTAWAY
  // =========================================================================
  function buildSingijeon() {
    const faces = [];

    // --- WOODEN CART FRAME & ELEVATION MECHANISM ---
    // Two long wooden pulling shafts
    for (const s of [-1, 1]) {
      addBox(faces, 0.35, 0.48, s * 0.62, 3.3, 0.12, 0.12, "#6e4e2e", "core", "#946f48");
      // Upright launcher support posts
      addBox(faces, -0.32, -0.05, s * 0.62, 0.14, 0.98, 0.14, "#5d4024", "core", "#87633e");
      addBox(faces, 0.45, 0.18, s * 0.62, 0.12, 0.52, 0.12, "#5d4024", "core", "#87633e");
    }
    // Crossbars & axle
    addBox(faces, -0.30, 0.48, 0.0, 0.24, 0.16, 1.75, "#4a331d", "core", "#735334");
    addBox(faces, 0.72, 0.48, 0.0, 0.14, 0.10, 1.28, "#5d4024", "core", "#87633e");
    addBox(faces, 1.55, 0.48, 0.0, 0.14, 0.10, 1.28, "#5d4024", "core", "#87633e");

    // Two Large Iron-Rimmed Spoked Wooden Wheels
    for (const s of [-1, 1]) {
      const wz = s * 0.92;
      // Wheel hub
      addCylinderZ(faces, -0.30, 0.48, wz - 0.10, wz + 0.10, 0.16, 0.16, 8, "#3e2b18", "core", "#6b4c2d");
      // 12 Wheel Rim Segments & Spokes
      const segs = 12, R = 0.76;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const x0 = -0.30 + Math.cos(a0) * R, y0 = 0.48 + Math.sin(a0) * R;
        const x1 = -0.30 + Math.cos(a1) * R, y1 = 0.48 + Math.sin(a1) * R;
        const ix0 = -0.30 + Math.cos(a0) * (R - 0.11), iy0 = 0.48 + Math.sin(a0) * (R - 0.11);
        const ix1 = -0.30 + Math.cos(a1) * (R - 0.11), iy1 = 0.48 + Math.sin(a1) * (R - 0.11);
        faces.push({
          pts: [[x0, y0, wz - 0.06], [x1, y1, wz - 0.06], [ix1, iy1, wz - 0.06], [ix0, iy0, wz - 0.06]],
          color: "#543a20", layer: "core", stroke: "#2b1d10",
        });
        faces.push({
          pts: [[x0, y0, wz + 0.06], [ix0, iy0, wz + 0.06], [ix1, iy1, wz + 0.06], [x1, y1, wz + 0.06]],
          color: "#4a331c", layer: "core", stroke: "#2b1d10",
        });
        // Iron tire outer band
        faces.push({
          pts: [[x0, y0, wz - 0.06], [x0, y0, wz + 0.06], [x1, y1, wz + 0.06], [x1, y1, wz - 0.06]],
          color: "#2c3033", layer: "core", stroke: "#586066",
        });
        // Spoke every 2nd segment
        if (i % 2 === 0) {
          faces.push({
            pts: [[-0.30, 0.48, wz - 0.03], [ix0, iy0, wz - 0.03], [ix0, iy0, wz + 0.03], [-0.30, 0.48, wz + 0.03]],
            color: "#7a5735", layer: "core",
          });
        }
      }
    }

    // --- 100-SLOT MODULAR ROCKET LAUNCHER BOX (신기전기, tilted upward at 22 deg) ---
    // Outer wooden box casing (layer: 'skin' so X-Ray peels it open!)
    const tilt = (x, y, z) => {
      const ang = -0.36; // tilted upward toward -X
      const cx = -0.15, cy = -0.35;
      const dx = x - cx, dy = y - cy;
      return [cx + dx * Math.cos(ang) - dy * Math.sin(ang), cy + dx * Math.sin(ang) + dy * Math.cos(ang), z];
    };
    const boxRaw = [];
    addBox(boxRaw, -0.15, -0.35, 0.0, 1.38, 0.96, 1.18, "#7d5732", "skin", "#a6794d");
    for (const f of boxRaw) {
      faces.push({ pts: f.pts.map(p => tilt(p[0], p[1], p[2])), color: f.color, layer: "skin", stroke: f.stroke });
    }

    // Internal 5x5 representative grid of 100-shot Singijeon rockets + Hanji propellant chambers + sequential fuse
    const rocketRows = 5, rocketCols = 5;
    for (let r = 0; r < rocketRows; r++) {
      for (let c = 0; c < rocketCols; c++) {
        const ry = -0.70 + r * 0.175;
        const rz = -0.44 + c * 0.22;
        const tmp = [];
        // Bamboo rocket shaft protruding out the front (-X)
        addCylinderX(tmp, -1.65, 0.52, ry, rz, 0.022, 0.022, 5, "#c9a66b", "core", "#8c6d3b");
        // Layered Hanji paper propellant chamber (약통) inside the box
        addCylinderX(tmp, -1.18, -0.62, ry, rz, 0.055, 0.052, 6, "#d9cfc1", "core", "#7f1d24");
        // Iron arrowhead tip
        addCylinderX(tmp, -1.82, -1.65, ry, rz, 0.006, 0.036, 5, "#3a4045", "core", "#9da5ab");
        for (const f of tmp) {
          faces.push({
            pts: f.pts.map(p => tilt(p[0], p[1], p[2])),
            color: f.color,
            layer: "core",
            stroke: f.stroke,
            rocketRow: r,
          });
        }
      }
    }

    // Top-mounted Daesingijeon (2-stage timed warhead cutaway) for clear engineering view
    const topTmp = [];
    addCylinderX(topTmp, -1.75, 0.85, -1.04, 0.0, 0.038, 0.038, 6, "#b58d4c", "core", "#735425");
    // Large Hanji propellant chamber (약통)
    addCylinderX(topTmp, -1.10, -0.15, -1.04, 0.0, 0.11, 0.10, 8, "#e3d8c8", "core", "#254b38");
    // 2-Stage Paper Bomb Warhead (발화통) at tip
    addCylinderX(topTmp, -1.62, -1.12, -1.04, 0.0, 0.14, 0.12, 8, "#8f1f27", "core", "#f2a7ad");
    for (const f of topTmp) {
      faces.push({ pts: f.pts.map(p => tilt(p[0], p[1], p[2])), color: f.color, layer: "core", stroke: f.stroke });
    }

    // Rear 10-Row Zigzag Ignition Fuse Panel (도화선 연쇄 점화판)
    const fuseTmp = [];
    addBox(fuseTmp, 0.56, -0.35, 0.0, 0.06, 0.82, 0.98, "#8a6830", "core", "#f0d499");
    for (const f of fuseTmp) {
      faces.push({ pts: f.pts.map(p => tilt(p[0], p[1], p[2])), color: f.color, layer: "core", stroke: f.stroke });
    }

    const hotspots = [
      { id: 1, pos: tilt(-0.15, -0.35, 0.65), label: "100발 모듈 포드", desc: "5분 만에 신기전기(100발)를 들어내고 사전총통기(200발)로 교체하는 세계 최초 모듈화 화포" },
      { id: 2, pos: tilt(-0.60, -1.08, 0.0), label: "한지 압착 약통", desc: "쇠통 대신 한지를 아교로 다층 압착해 무게를 1/5로 줄이고 바닥 노즐로 반작용 추력 극대화" },
      { id: 3, pos: tilt(-1.42, -1.12, 0.0), label: "2단 발화통(시한폭탄)", desc: "추진 화약이 다 타는 순간 도화선이 앞쪽 종이 폭탄으로 옮겨붙어 적진 상공에서 공중 폭발" },
      { id: 4, pos: tilt(0.62, -0.32, 0.35), label: "0.1초 시차 도화선", desc: "10줄 도화선을 지그재그로 연결해 0.1초 간격으로 10발씩 연속 발사 — 반동 전복 완벽 차단" },
    ];

    return { faces, hotspots, defaultRx: 0.28, defaultRy: 0.58, scale: 80 };
  }

  // =========================================================================
  // INTERACTIVE 3D VIEWER CONTROLLER
  // =========================================================================
  function mountViewer(containerId, modelType) {
    const root = document.getElementById(containerId);
    if (!root) return null;

    const model = modelType === "kf21" ? buildKF21() : buildSingijeon();
    const isSingijeon = modelType === "singijeon";

    root.innerHTML = `
      <div class="relative w-full h-full select-none overflow-hidden bg-[#131917] border-2 border-[#254b38] shadow-md" style="touch-action:none;">
        <canvas class="w-full h-full block cursor-grab active:cursor-grabbing"></canvas>

        <!-- Top HUD -->
        <div class="absolute top-2 left-2 right-2 flex items-center justify-between gap-2 pointer-events-none">
          <div class="flex items-center gap-1.5 px-2.5 py-1 bg-[#18221d]/88 border border-[#3d574a] text-white text-[10.5px] font-mono">
            <span>🔄 상하좌우 360° 드래그</span>
            <span class="text-[#a8c9b5] font-bold" data-role="angles">Y:0° P:0°</span>
          </div>
          <div class="flex items-center gap-1 pointer-events-auto">
            ${isSingijeon ? `<button data-role="fire" class="px-2.5 py-1 bg-[#7f1d24] hover:bg-[#9c252e] text-white text-[10.5px] font-bold shadow cursor-pointer transition">🔥 0.1초 연쇄점화</button>` : ""}
            <button data-role="auto" class="px-2 py-1 bg-[#f4f3ee]/92 hover:bg-white text-[#18221d] text-[10.5px] font-bold shadow cursor-pointer transition">⏸ 자동회전</button>
            <button data-role="reset" class="px-2 py-1 bg-[#18221d]/88 hover:bg-[#254b38] text-white text-[10.5px] font-bold border border-[#3d574a] cursor-pointer transition">↺ 정면</button>
          </div>
        </div>

        <!-- Bottom Controls: X-Ray Cutaway Slider + Hotspot Info -->
        <div class="absolute bottom-2 left-2 right-2 flex flex-col gap-1.5 pointer-events-none">
          <div data-role="tooltip" class="hidden px-3 py-1.5 bg-[#f4f3ee]/95 border-l-4 border-[#7f1d24] text-[#18221d] text-[11px] leading-snug shadow-lg pointer-events-auto"></div>
          <div class="flex items-center justify-between gap-3 px-3 py-1.5 bg-[#18221d]/88 border border-[#3d574a] text-white text-[10.5px] pointer-events-auto">
            <label class="flex items-center gap-2 flex-1">
              <span class="font-bold text-[#d5e0d7] whitespace-nowrap">🔬 X-Ray 외피 투과</span>
              <input data-role="xray" type="range" min="12" max="96" value="38" class="w-full accent-[#254b38] cursor-pointer" />
              <span data-role="xrayVal" class="font-mono text-[#d5e0d7] w-8 text-right">38%</span>
            </label>
            <span class="text-[10px] text-[#9eb0a5] hidden sm:inline whitespace-nowrap">휠: 확대/축소 · 핀 클릭: 해설</span>
          </div>
        </div>
      </div>
    `;

    const canvas = root.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const anglesEl = root.querySelector('[data-role="angles"]');
    const xraySlider = root.querySelector('[data-role="xray"]');
    const xrayValEl = root.querySelector('[data-role="xrayVal"]');
    const autoBtn = root.querySelector('[data-role="auto"]');
    const resetBtn = root.querySelector('[data-role="reset"]');
    const fireBtn = root.querySelector('[data-role="fire"]');
    const tooltipEl = root.querySelector('[data-role="tooltip"]');

    let rx = model.defaultRx;
    let ry = model.defaultRy;
    let zoom = 1.0;
    let skinAlpha = 0.38;
    let autoRotate = true;
    let dragging = false;
    let lastX = 0, lastY = 0;
    let activePinId = null;
    let fireTime = -1;
    let rafId = null;
    let destroyed = false;
    let projectedPins = [];

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    const lightDir = norm([0.45, -0.75, 0.55]);

    function draw(ts) {
      if (destroyed) return;
      const w = canvas.clientWidth || 400;
      const h = canvas.clientHeight || 260;

      if (autoRotate && !dragging) {
        ry += 0.0065;
      }

      // Clean dark blueprint engineering grid background
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, "#1f2b26");
      grad.addColorStop(1, "#0f1512");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle CAD grid lines
      ctx.strokeStyle = "rgba(168, 201, 181, 0.06)";
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 28) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
      }
      for (let gy = 0; gy < h; gy += 28) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
      }

      const cx = w * 0.5;
      const cy = h * 0.49;
      const fov = 7.5;
      const baseScale = Math.min(w, h) * 0.25 * (model.scale / 80) * zoom;

      // Project & Z-sort all faces
      const renderList = [];
      const elapsedFire = fireTime > 0 ? (ts - fireTime) / 1000 : -1;
      if (elapsedFire > 2.2) fireTime = -1;

      for (const f of model.faces) {
        let offsetX = 0, offsetY = 0;
        let sparkActive = false;
        if (isSingijeon && elapsedFire >= 0 && typeof f.rocketRow === "number") {
          const rowDelay = f.rocketRow * 0.22;
          if (elapsedFire > rowDelay) {
            const dt = elapsedFire - rowDelay;
            const slide = Math.min(2.2, dt * 3.8);
            offsetX = -slide * Math.cos(0.36);
            offsetY = -slide * Math.sin(0.36);
            if (dt < 0.45) sparkActive = true;
          }
        }

        const rPts = f.pts.map(p => rotPoint([p[0] + offsetX, p[1] + offsetY, p[2]], rx, ry));
        let avgZ = 0;
        for (const p of rPts) avgZ += p[2];
        avgZ /= rPts.length;

        const e1 = sub(rPts[1], rPts[0]);
        const e2 = sub(rPts[2], rPts[0]);
        const n = norm(cross(e1, e2));
        const ndl = Math.abs(dot(n, lightDir));
        const intensity = 0.42 + 0.68 * ndl;

        const proj = rPts.map(p => {
          const persp = fov / (fov + p[2] + 3.8);
          return [cx + p[0] * baseScale * persp, cy + p[1] * baseScale * persp];
        });

        renderList.push({
          proj,
          avgZ,
          color: sparkActive ? "#ff8c2b" : f.color,
          stroke: f.stroke,
          intensity,
          layer: f.layer,
        });
      }

      // Painter's sort: draw back-to-front (largest Z first)
      renderList.sort((a, b) => b.avgZ - a.avgZ);

      for (const item of renderList) {
        let alpha = 0.96;
        if (item.layer === "skin") alpha = skinAlpha;
        else if (item.layer === "glass") alpha = Math.max(0.28, skinAlpha * 0.72);

        ctx.beginPath();
        ctx.moveTo(item.proj[0][0], item.proj[0][1]);
        for (let i = 1; i < item.proj.length; i++) {
          ctx.lineTo(item.proj[i][0], item.proj[i][1]);
        }
        ctx.closePath();
        ctx.fillStyle = shadeColor(item.color, item.intensity, alpha);
        ctx.fill();
        if (item.stroke) {
          ctx.strokeStyle = shadeColor(item.stroke, 1.0, Math.min(0.85, alpha + 0.25));
          ctx.lineWidth = item.layer === "skin" ? 0.8 : 1.0;
          ctx.stroke();
        }
      }

      // KF-21 subtle radar scan pulse ring in front of nose when X-Ray active
      if (!isSingijeon) {
        const pulse = (Math.sin(ts * 0.005) + 1) * 0.5;
        const rp = rotPoint([3.55, 0, 0], rx, ry);
        const persp = fov / (fov + rp[2] + 3.8);
        const px = cx + rp[0] * baseScale * persp;
        const py = cy + rp[1] * baseScale * persp;
        ctx.beginPath();
        ctx.arc(px, py, 8 + pulse * 14, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(242, 201, 93, ${0.42 - pulse * 0.3})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Project and draw 3D Interactive Hotspot Pins
      projectedPins = model.hotspots.map(hp => {
        const rp = rotPoint(hp.pos, rx, ry);
        const persp = fov / (fov + rp[2] + 3.8);
        return {
          ...hp,
          x: cx + rp[0] * baseScale * persp,
          y: cy + rp[1] * baseScale * persp,
          z: rp[2],
        };
      }).sort((a, b) => b.z - a.z);

      for (const pin of projectedPins) {
        const isActive = pin.id === activePinId;
        ctx.beginPath();
        ctx.arc(pin.x, pin.y, isActive ? 11 : 9, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? "#7f1d24" : "#254b38";
        ctx.fill();
        ctx.strokeStyle = "#f4f3ee";
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px 'Noto Sans KR', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(pin.id), pin.x, pin.y + 0.5);
      }

      const yawDeg = ((Math.round((ry * 180) / Math.PI) % 360) + 360) % 360;
      const pitchDeg = ((Math.round((rx * 180) / Math.PI) % 360) + 360) % 360;
      if (anglesEl) anglesEl.textContent = `Y:${yawDeg}° P:${pitchDeg}°`;

      rafId = requestAnimationFrame(draw);
    }

    // Pointer / Drag / Click-Pin / Wheel handlers
    let downX = 0, downY = 0;
    function onDown(x, y) {
      dragging = true;
      autoRotate = false;
      if (autoBtn) autoBtn.textContent = "▶ 자동회전";
      lastX = downX = x;
      lastY = downY = y;
    }
    function onMove(x, y) {
      if (!dragging) return;
      const dx = x - lastX;
      const dy = y - lastY;
      ry += dx * 0.011;
      rx += dy * 0.011;
      lastX = x;
      lastY = y;
    }
    function onUp(x, y) {
      if (!dragging) return;
      dragging = false;
      if (Math.hypot(x - downX, y - downY) < 6) {
        const rect = canvas.getBoundingClientRect();
        const cxClick = x - rect.left;
        const cyClick = y - rect.top;
        let hit = null;
        for (const pin of projectedPins) {
          if (Math.hypot(pin.x - cxClick, pin.y - cyClick) <= 15) hit = pin;
        }
        if (hit) {
          activePinId = hit.id;
          tooltipEl.innerHTML = `<strong class="text-[#7f1d24]">[${hit.id}] ${hit.label}:</strong> ${hit.desc}`;
          tooltipEl.classList.remove("hidden");
        } else {
          activePinId = null;
          tooltipEl.classList.add("hidden");
        }
      }
    }

    canvas.addEventListener("mousedown", e => { e.stopPropagation(); onDown(e.clientX, e.clientY); });
    window.addEventListener("mousemove", e => onMove(e.clientX, e.clientY));
    window.addEventListener("mouseup", e => onUp(e.clientX, e.clientY));

    canvas.addEventListener("touchstart", e => {
      e.stopPropagation();
      if (e.touches.length === 1) onDown(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener("touchmove", e => {
      if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    canvas.addEventListener("touchend", e => {
      const t = e.changedTouches[0];
      if (t) onUp(t.clientX, t.clientY);
    });

    canvas.addEventListener("wheel", e => {
      e.preventDefault();
      e.stopPropagation();
      zoom = Math.min(1.85, Math.max(0.55, zoom - e.deltaY * 0.001));
    }, { passive: false });

    xraySlider.addEventListener("input", e => {
      e.stopPropagation();
      const v = parseInt(e.target.value, 10);
      skinAlpha = v / 100;
      xrayValEl.textContent = `${v}%`;
    });

    autoBtn.addEventListener("click", e => {
      e.stopPropagation();
      autoRotate = !autoRotate;
      autoBtn.textContent = autoRotate ? "⏸ 자동회전" : "▶ 자동회전";
    });

    resetBtn.addEventListener("click", e => {
      e.stopPropagation();
      rx = model.defaultRx;
      ry = model.defaultRy;
      zoom = 1.0;
    });

    if (fireBtn) {
      fireBtn.addEventListener("click", e => {
        e.stopPropagation();
        fireTime = performance.now();
        skinAlpha = 0.22;
        xraySlider.value = "22";
        xrayValEl.textContent = "22%";
      });
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    rafId = requestAnimationFrame(draw);

    return {
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        ro.disconnect();
      },
    };
  }

  global.Realism3D = { mountViewer };
})(window);
