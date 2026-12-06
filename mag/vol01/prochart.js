/**
 * REALISM MAGAZINE Vol.01 (v5) — Self-Contained Interactive Pro Stock Chart
 * Renders 75-session OHLC Candlesticks, Horizontal Volume Profile (POC),
 * 60/120-day MAs, Foreign/Institutional Cumulative Flow, MACD & Volume Breakout
 * with zero external dependencies and full crosshair hover inspection.
 */
(function (global) {
  "use strict";

  // Deterministic realistic 75-session Hanwha Aerospace (012450) tactical structure
  function generateHanwhaData() {
    const data = [];
    // Price trajectory in KRW (in thousands, e.g., 310 -> 418 -> 338 Q1 dip/POC -> 446 breakout)
    const anchors = [
      308, 314, 319, 315, 326, 334, 330, 342, 351, 346,
      358, 369, 364, 376, 388, 383, 396, 408, 416, 409,
      398, 386, 392, 379, 368, 374, 361, 354, 348, 355,
      344, 339, 343, 336, 341, 338, 345, 342, 347, 344,
      349, 353, 348, 355, 358, 354, 362, 366, 363, 371,
      376, 373, 384, 392, 389, 402, 411, 407, 419, 426,
      422, 431, 438, 434, 443, 449, 444, 452, 458, 454,
      462, 469, 465, 474, 482
    ];
    let cumFlow = 0;
    const baseDate = new Date(2026, 7, 18); // mid-Aug 2026 -> Dec 2026

    for (let i = 0; i < anchors.length; i++) {
      const d = new Date(baseDate.getTime() + i * 86400000 * 1.4);
      const close = anchors[i] * 1000;
      const prev = i === 0 ? 304000 : anchors[i - 1] * 1000;
      const open = Math.round((prev + (i % 3 === 0 ? 2000 : -1500)) / 500) * 500;
      const high = Math.max(open, close) + ((i * 17) % 7 + 3) * 1000;
      const low = Math.min(open, close) - ((i * 13) % 6 + 3) * 1000;

      // Volume spikes at retail FOMO top (i=18), POC accumulation (i=33~46), and MACD breakout (i=52~56)
      let vol = 380 + ((i * 47) % 190);
      if (i >= 16 && i <= 20) vol += 420;
      if (i >= 32 && i <= 45) vol += 240;
      if (i >= 52 && i <= 57) vol += 590;
      if (i >= 70) vol += 280;

      // Institutional + Foreign daily net buy (in 억원)
      let flow = 12;
      if (i >= 17 && i <= 26) flow = -65 - (i % 4) * 15; // sell into retail news FOMO
      else if (i >= 31 && i <= 48) flow = 42 + (i % 5) * 12; // quiet POC accumulation
      else if (i >= 52) flow = 58 + (i % 4) * 18; // trend breakout
      cumFlow += flow;

      data.push({
        idx: i,
        date: `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, "0")}`,
        open, high, low, close, vol, flow, cumFlow,
      });
    }

    // Compute 60MA (simulated smooth 20-bar proxy for 75-bar window) & 120MA (40-bar proxy) + MACD
    let ema12 = data[0].close, ema26 = data[0].close, signal = 0;
    for (let i = 0; i < data.length; i++) {
      const s60 = Math.max(0, i - 14);
      let sum60 = 0;
      for (let j = s60; j <= i; j++) sum60 += data[j].close;
      data[i].ma60 = Math.round(sum60 / (i - s60 + 1));

      const s120 = Math.max(0, i - 28);
      let sum120 = 0;
      for (let j = s120; j <= i; j++) sum120 += data[j].close;
      data[i].ma120 = Math.round(sum120 / (i - s120 + 1) - 11000);

      ema12 = data[i].close * (2 / 13) + ema12 * (11 / 13);
      ema26 = data[i].close * (2 / 27) + ema26 * (25 / 27);
      const macd = (ema12 - ema26) / 1000;
      signal = macd * (2 / 10) + signal * (8 / 10);
      data[i].macd = macd;
      data[i].signal = signal;
      data[i].hist = macd - signal;
    }

    return data;
  }

  function mountProChart(canvasId, tooltipId) {
    const canvas = document.getElementById(canvasId);
    const tipEl = document.getElementById(tooltipId);
    if (!canvas) return null;

    const ctx = canvas.getContext("2d");
    const data = generateHanwhaData();
    let activeMode = "poc";
    let hoverIdx = -1;

    // Precompute Volume Profile across 16 price buckets
    const minP = 300000, maxP = 495000;
    const buckets = 16;
    const stepP = (maxP - minP) / buckets;
    const profile = new Array(buckets).fill(0);
    for (const d of data) {
      const b = Math.min(buckets - 1, Math.max(0, Math.floor((d.close - minP) / stepP)));
      profile[b] += d.vol;
    }
    const maxProf = Math.max(...profile);
    const pocBucket = profile.indexOf(maxProf);

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      const w = canvas.clientWidth || 500;
      const h = canvas.clientHeight || 230;
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#fafaf6";
      ctx.fillRect(0, 0, w, h);

      const padL = 8, padR = 54, padT = 10, padB = 18;
      const splitY = Math.round(h * 0.69);
      const chartW = w - padL - padR;
      const upperH = splitY - padT - 6;
      const lowerTop = splitY + 8;
      const lowerH = h - lowerTop - padB;

      const xFor = i => padL + ((i + 0.5) / data.length) * chartW;
      const yForP = p => padT + (1 - (p - minP) / (maxP - minP)) * upperH;

      // Grid & Right Price Axis
      ctx.strokeStyle = "#e4e7df";
      ctx.lineWidth = 1;
      ctx.font = "9.5px monospace";
      ctx.fillStyle = "#6e756f";
      ctx.textAlign = "left";
      for (const p of [330000, 380000, 430000, 480000]) {
        const y = yForP(p);
        ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
        ctx.fillText((p / 1000).toFixed(0) + "k", w - padR + 4, y + 3);
      }

      // Divider between price and sub-panel
      ctx.strokeStyle = "#cbd1c6";
      ctx.beginPath(); ctx.moveTo(padL, splitY); ctx.lineTo(w - padR, splitY); ctx.stroke();

      // 1. Volume Profile (Horizontal POC Bars on right side of upper chart)
      const pocAlpha = activeMode === "poc" ? 1.0 : 0.25;
      for (let b = 0; b < buckets; b++) {
        const p0 = minP + b * stepP;
        const p1 = p0 + stepP;
        const y0 = yForP(p1);
        const y1 = yForP(p0);
        const bw = (profile[b] / maxProf) * (chartW * 0.26);
        const isPoc = b === pocBucket;
        ctx.fillStyle = isPoc
          ? `rgba(37, 75, 56, ${0.42 * pocAlpha})`
          : `rgba(110, 117, 111, ${0.18 * pocAlpha})`;
        ctx.fillRect(w - padR - bw, y0 + 1, bw, Math.max(2, y1 - y0 - 2));
        if (isPoc) {
          ctx.fillStyle = `rgba(37, 75, 56, ${0.11 * pocAlpha})`;
          ctx.fillRect(padL, y0, chartW, y1 - y0);
          ctx.strokeStyle = `rgba(37, 75, 56, ${0.75 * pocAlpha})`;
          ctx.setLineDash([4, 3]);
          ctx.beginPath(); ctx.moveTo(padL, (y0 + y1) / 2); ctx.lineTo(w - padR, (y0 + y1) / 2); ctx.stroke();
          ctx.setLineDash([]);
          if (activeMode === "poc") {
            const lbl = "예시 POC 거래 집중 구간 (345k~358k)";
            ctx.font = "bold 9.5px 'Noto Sans KR', sans-serif";
            const tw = ctx.measureText(lbl).width;
            const lx = padL + chartW * 0.32;
            const ly = y0 + 2;
            ctx.fillStyle = "rgba(250, 250, 246, 0.92)";
            ctx.fillRect(lx - 4, ly - 1, tw + 8, 13);
            ctx.fillStyle = "#254b38";
            ctx.fillText(lbl, lx, ly + 9);
          }
        }
      }

      // 2. 60-day & 120-day Moving Averages
      const maAlpha = activeMode === "ma" ? 1.0 : 0.45;
      ctx.lineWidth = activeMode === "ma" ? 2.2 : 1.4;
      // 120MA
      ctx.strokeStyle = `rgba(138, 104, 48, ${maAlpha})`;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = xFor(i), y = yForP(d.ma120);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
      // 60MA
      ctx.strokeStyle = `rgba(37, 75, 56, ${maAlpha})`;
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = xFor(i), y = yForP(d.ma60);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // 3. OHLC Candlesticks
      const cw = Math.max(2.5, (chartW / data.length) * 0.62);
      for (let i = 0; i < data.length; i++) {
        const d = data[i];
        const x = xFor(i);
        const up = d.close >= d.open;
        const col = up ? "#b91c1c" : "#1e4b7a";
        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 1;
        // Wick
        ctx.beginPath();
        ctx.moveTo(x, yForP(d.high));
        ctx.lineTo(x, yForP(d.low));
        ctx.stroke();
        // Body
        const yO = yForP(d.open), yC = yForP(d.close);
        const top = Math.min(yO, yC);
        const bh = Math.max(1.5, Math.abs(yC - yO));
        ctx.fillRect(x - cw / 2, top, cw, bh);
      }

      // Highlight Callout Dots for Key Events
      if (activeMode === "macd") {
        const bx = xFor(53), by = yForP(data[53].close);
        ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(127, 29, 36, 0.18)"; ctx.fill();
        ctx.strokeStyle = "#7f1d24"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = "#7f1d24";
        ctx.font = "bold 9.5px 'Noto Sans KR', sans-serif";
        ctx.fillText("예시: MACD 양전환·거래량 증가 구간", Math.max(padL, bx - 140), by - 14);
      }
      if (activeMode === "flow") {
        const fx = xFor(18), fy = yForP(data[18].high);
        ctx.fillStyle = "#7f1d24";
        ctx.font = "bold 9.5px 'Noto Sans KR', sans-serif";
        ctx.fillText("▼ 예시: 단기 과열·수급 이탈 구간", Math.max(padL, fx - 55), fy - 4);
      }

      // 4. Lower Sub-Panel (Dynamic by activeMode)
      ctx.font = "bold 9px 'Noto Sans KR', sans-serif";
      ctx.fillStyle = "#545c56";
      if (activeMode === "flow") {
        ctx.fillText("외인·기관 누적 순매수 (억원)", padL + 4, lowerTop + 8);
        const maxF = Math.max(...data.map(d => Math.abs(d.cumFlow)), 1);
        const zeroY = lowerTop + lowerH * 0.55;
        ctx.strokeStyle = "#d4d8ce";
        ctx.beginPath(); ctx.moveTo(padL, zeroY); ctx.lineTo(w - padR, zeroY); ctx.stroke();
        for (let i = 0; i < data.length; i++) {
          const v = data[i].cumFlow;
          const bh = (Math.abs(v) / maxF) * (lowerH * 0.45);
          ctx.fillStyle = v >= 0 ? "rgba(37, 75, 56, 0.8)" : "rgba(127, 29, 36, 0.78)";
          ctx.fillRect(xFor(i) - cw / 2, v >= 0 ? zeroY - bh : zeroY, cw, bh);
        }
      } else if (activeMode === "macd") {
        ctx.fillText("MACD (12, 26, 9) 히스토그램", padL + 4, lowerTop + 8);
        const maxM = Math.max(...data.map(d => Math.abs(d.hist)), 1);
        const zeroY = lowerTop + lowerH * 0.55;
        ctx.strokeStyle = "#d4d8ce";
        ctx.beginPath(); ctx.moveTo(padL, zeroY); ctx.lineTo(w - padR, zeroY); ctx.stroke();
        for (let i = 0; i < data.length; i++) {
          const v = data[i].hist;
          const bh = (Math.abs(v) / maxM) * (lowerH * 0.45);
          ctx.fillStyle = v >= 0 ? "rgba(185, 28, 28, 0.75)" : "rgba(30, 75, 122, 0.72)";
          ctx.fillRect(xFor(i) - cw / 2, v >= 0 ? zeroY - bh : zeroY, cw, bh);
        }
      } else {
        ctx.fillText("일별 거래량 (천 주)", padL + 4, lowerTop + 8);
        const maxV = Math.max(...data.map(d => d.vol));
        for (let i = 0; i < data.length; i++) {
          const d = data[i];
          const bh = (d.vol / maxV) * (lowerH - 6);
          ctx.fillStyle = d.close >= d.open ? "rgba(185, 28, 28, 0.55)" : "rgba(30, 75, 122, 0.5)";
          ctx.fillRect(xFor(i) - cw / 2, lowerTop + lowerH - bh, cw, bh);
        }
      }

      // X-axis dates
      ctx.fillStyle = "#6e756f";
      ctx.font = "9px monospace";
      ctx.textAlign = "center";
      for (let i = 4; i < data.length; i += 14) {
        ctx.fillText(data[i].date, xFor(i), h - 4);
      }

      // Crosshair Hover Overlay
      if (hoverIdx >= 0 && hoverIdx < data.length) {
        const d = data[hoverIdx];
        const hx = xFor(hoverIdx);
        const hy = yForP(d.close);
        ctx.strokeStyle = "rgba(24, 34, 29, 0.45)";
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(hx, padT); ctx.lineTo(hx, h - padB); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(padL, hy); ctx.lineTo(w - padR, hy); ctx.stroke();
        ctx.setLineDash([]);

        if (tipEl) {
          const chg = hoverIdx > 0 ? ((d.close - data[hoverIdx - 1].close) / data[hoverIdx - 1].close) * 100 : 0;
          const chgCol = chg >= 0 ? "text-[#b91c1c]" : "text-[#1e4b7a]";
          tipEl.innerHTML = `
            <span class="font-mono font-bold text-[#18221d]">${d.date}</span>
            <span>종가 <strong>${d.close.toLocaleString()}원</strong> (<span class="${chgCol} font-bold">${chg >= 0 ? "+" : ""}${chg.toFixed(1)}%</span>)</span>
            <span>60선 <strong>${(d.ma60 / 1000).toFixed(0)}k</strong></span>
            <span>외인·기관 <strong class="${d.flow >= 0 ? "text-[#254b38]" : "text-[#7f1d24]"}">${d.flow >= 0 ? "+" : ""}${d.flow}억</strong></span>
            <span>거래량 <strong>${d.vol}K</strong></span>
          `;
        }
      }
    }

    function updateHover(clientX) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const chartW = rect.width - 8 - 54;
      const idx = Math.floor(((x - 8) / chartW) * data.length);
      if (idx >= 0 && idx < data.length) {
        hoverIdx = idx;
        draw();
      }
    }

    canvas.addEventListener("mousemove", e => updateHover(e.clientX));
    canvas.addEventListener("mouseleave", () => { hoverIdx = -1; draw(); });
    canvas.addEventListener("touchmove", e => {
      if (e.touches[0]) updateHover(e.touches[0].clientX);
    }, { passive: true });

    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    resize();

    return {
      setMode(mode) {
        activeMode = mode;
        draw();
      },
      destroy() {
        ro.disconnect();
      },
    };
  }

  global.RealismChart = { mountProChart };
})(window);
