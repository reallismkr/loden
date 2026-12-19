/**
 * TalktoU — Shared Shell Controller & Business Legal Footer v3.6.8
 * - Deep Dark Aurora default (data-theme="dark") + Light/Dark toggle
 * - 6-Color Glass Palette SSOT (default / orange / violet / pink / prism / custom)
 * - Mobile drawer toggle
 * - Official IOG business info footer (talktou@tolog.kr)
 */
(function () {
  "use strict";

  const MODE_KEY = "talktou_site_mode";
  const TINT_KEY = "talktou_site_tint";
  const LEGACY_THEME_KEY = "talktou_site_theme";
  const CUSTOM_KEY = "talktou_site_custom_hex";
  const VALID_TINTS = ["default", "orange", "violet", "pink", "prism", "custom"];

  const TALKTOU_BUSINESS_INFO = {
    companyName: "아이오지(IOG)",
    ceoName: "박남주",
    email: "talktou@tolog.kr",
    bizRegNo: "713-27-00909",
    mailOrderNo: "통신판매업 신고 면제 (간이과세자)",
    address: "대전광역시 서구 배재로 55, 203동 204호(도마동, 한화포레나 대전월평공원 2단지)",
    phone: "010-4059-5060",
  };
  window.TALKTOU_BUSINESS_INFO = TALKTOU_BUSINESS_INFO;

  function hexToRgb(hex) {
    const clean = String(hex || "#38bdf8").replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [56, 189, 248];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function normalizeTint(raw) {
    if (raw === "rose" || raw === "rosegold") return "pink";
    if (raw === "mint" || raw === "blue" || raw === "ocean" || raw === "aurora") return "prism";
    if (VALID_TINTS.includes(raw)) return raw;
    return "default";
  }

  function normalizeMode(raw) {
    return raw === "light" ? "light" : "dark";
  }

  function relLuminance(r, g, b) {
    const lin = (v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }

  function contrastRatio(l1, l2) {
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function darkenForContrast(r, g, b, bgLum, minRatio) {
    let cr = r;
    let cg = g;
    let cb = b;
    for (let i = 0; i < 28; i++) {
      if (contrastRatio(relLuminance(cr, cg, cb), bgLum) >= minRatio) break;
      cr = Math.floor(cr * 0.88);
      cg = Math.floor(cg * 0.88);
      cb = Math.floor(cb * 0.88);
    }
    return [cr, cg, cb];
  }

  function applyCustomColor(hex, persist = true) {
    const safe = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(hex || "")) ? hex : "#38bdf8";
    const [r, g, b] = hexToRgb(safe);
    const dr = Math.round(6 + r * 0.085);
    const dg = Math.round(8 + g * 0.085);
    const db = Math.round(14 + b * 0.085);
    const [b2r, b2g, b2b] = darkenForContrast(r, g, b, 1.0, 4.65);
    const [b1r, b1g, b1b] = darkenForContrast(Math.round(b2r * 0.84), Math.round(b2g * 0.84), Math.round(b2b * 0.84), 1.0, 5.4);
    const [lr, lg, lb] = darkenForContrast(r, g, b, 0.941, 4.75);
    const btnA = `rgb(${b1r}, ${b1g}, ${b1b})`;
    const btnB = `rgb(${b2r}, ${b2g}, ${b2b})`;
    const accentLight = `rgb(${lr}, ${lg}, ${lb})`;
    const root = document.documentElement.style;
    root.setProperty("--custom-hex", safe);
    root.setProperty("--custom-r", String(r));
    root.setProperty("--custom-g", String(g));
    root.setProperty("--custom-b", String(b));
    root.setProperty("--custom-dark-bg", `rgb(${dr}, ${dg}, ${db})`);
    root.setProperty("--custom-dark-elev", `rgb(${Math.min(255, dr + 8)}, ${Math.min(255, dg + 8)}, ${Math.min(255, db + 10)})`);
    root.setProperty("--custom-dark-nav", `rgba(${dr}, ${dg}, ${db}, 0.82)`);
    root.setProperty("--custom-dark-oc", `rgba(${Math.min(255, dr + 6)}, ${Math.min(255, dg + 6)}, ${Math.min(255, db + 8)}, 0.94)`);
    root.setProperty("--custom-btn-a", btnA);
    root.setProperty("--custom-btn-b", btnB);
    root.setProperty("--custom-btn-grad", `linear-gradient(135deg, ${btnA} 0%, ${btnB} 100%)`);
    root.setProperty("--custom-accent-light", accentLight);
    document.querySelectorAll('input[type="color"][data-custom-tint]').forEach((inp) => {
      if (inp.value.toLowerCase() !== safe.toLowerCase()) inp.value = safe;
    });
    if (persist) {
      try { localStorage.setItem(CUSTOM_KEY, safe); } catch (_) {}
    }
  }

  function applyMode(mode, persist = true) {
    const safe = normalizeMode(mode);
    document.documentElement.setAttribute("data-theme", safe);
    document.documentElement.classList.toggle("dark-mode", safe === "dark");
    if (persist) {
      try { localStorage.setItem(MODE_KEY, safe); } catch (_) {}
    }
    document.querySelectorAll("[data-toggle-mode]").forEach((btn) => {
      btn.textContent = safe === "dark" ? "☀️" : "🌙";
      btn.setAttribute("aria-pressed", String(safe === "dark"));
    });
  }

  function applyTint(tint, persist = true) {
    const safe = normalizeTint(tint);
    document.documentElement.setAttribute("data-tint", safe);
    if (persist) {
      try {
        localStorage.setItem(TINT_KEY, safe);
        localStorage.setItem(LEGACY_THEME_KEY, safe);
      } catch (_) {}
    }
    document.querySelectorAll("[data-set-tint]").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-set-tint") === safe);
    });
  }

  function renderBusinessFooter() {
    const info = TALKTOU_BUSINESS_INFO;
    const line1 = `상호: ${info.companyName} · 대표자: ${info.ceoName} · 사업자등록번호: ${info.bizRegNo} · 통신판매업신고번호: ${info.mailOrderNo}`;
    const line2 = `사업장 소재지: ${info.address} · 고객센터: ${info.phone} · 이메일: ${info.email}`;
    document.querySelectorAll("[data-tt-biz-line1]").forEach((el) => { el.textContent = line1; });
    document.querySelectorAll("[data-tt-biz-line2]").forEach((el) => { el.textContent = line2; });
  }

  function mountWaveAurora() {
    document.querySelectorAll(".hero-aurora").forEach((el, idx) => {
      if (el.querySelector(".tt-wave-svg")) return;
      const pfx = "ttw" + idx + "_";
      el.innerHTML =
        `<svg class="tt-wave-svg" viewBox="0 0 1600 540" preserveAspectRatio="none" aria-hidden="true">` +
          `<defs>` +
            `<filter id="${pfx}blurSoft" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="24" /></filter>` +
            `<filter id="${pfx}blurSilk" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="11" /></filter>` +
            `<linearGradient id="${pfx}g1" x1="0%" y1="0%" x2="100%" y2="0%">` +
              `<stop offset="0%" style="stop-color:var(--wave-c1);stop-opacity:0" />` +
              `<stop offset="16%" style="stop-color:var(--wave-c1);stop-opacity:0.95" />` +
              `<stop offset="38%" style="stop-color:var(--wave-c2);stop-opacity:0.90" />` +
              `<stop offset="60%" style="stop-color:var(--wave-c3);stop-opacity:0.92" />` +
              `<stop offset="82%" style="stop-color:var(--wave-c4);stop-opacity:0.86" />` +
              `<stop offset="100%" style="stop-color:var(--wave-c5);stop-opacity:0" />` +
            `</linearGradient>` +
            `<linearGradient id="${pfx}g2" x1="100%" y1="0%" x2="0%" y2="0%">` +
              `<stop offset="0%" style="stop-color:var(--wave-c5);stop-opacity:0" />` +
              `<stop offset="18%" style="stop-color:var(--wave-c5);stop-opacity:0.82" />` +
              `<stop offset="44%" style="stop-color:var(--wave-c4);stop-opacity:0.88" />` +
              `<stop offset="68%" style="stop-color:var(--wave-c3);stop-opacity:0.86" />` +
              `<stop offset="88%" style="stop-color:var(--wave-c1);stop-opacity:0.78" />` +
              `<stop offset="100%" style="stop-color:var(--wave-c2);stop-opacity:0" />` +
            `</linearGradient>` +
            `<linearGradient id="${pfx}g3" x1="0%" y1="0%" x2="100%" y2="0%">` +
              `<stop offset="0%" style="stop-color:var(--wave-c2);stop-opacity:0" />` +
              `<stop offset="25%" style="stop-color:var(--wave-c2);stop-opacity:0.72" />` +
              `<stop offset="52%" style="stop-color:var(--wave-c4);stop-opacity:0.78" />` +
              `<stop offset="78%" style="stop-color:var(--wave-c5);stop-opacity:0.76" />` +
              `<stop offset="100%" style="stop-color:var(--wave-c1);stop-opacity:0" />` +
            `</linearGradient>` +
          `</defs>` +
          `<g class="tt-wave-band w1" filter="url(#${pfx}blurSoft)">` +
            `<path d="M-120 220 C 160 75, 420 355, 760 195 C 1080 45, 1340 310, 1720 155" fill="none" stroke="url(#${pfx}g1)" stroke-width="86" stroke-linecap="round" opacity="0.62" />` +
          `</g>` +
          `<g class="tt-wave-band w2" filter="url(#${pfx}blurSoft)">` +
            `<path d="M-140 150 C 220 315, 520 65, 860 230 C 1180 370, 1420 110, 1740 245" fill="none" stroke="url(#${pfx}g2)" stroke-width="74" stroke-linecap="round" opacity="0.54" />` +
          `</g>` +
          `<g class="tt-wave-band w3" filter="url(#${pfx}blurSilk)">` +
            `<path d="M-100 190 C 200 105, 480 295, 820 170 C 1120 60, 1380 265, 1700 140" fill="none" stroke="url(#${pfx}g3)" stroke-width="26" stroke-linecap="round" opacity="0.78" />` +
            `<path d="M-120 245 C 240 165, 560 320, 880 205 C 1180 100, 1440 280, 1720 190" fill="none" stroke="url(#${pfx}g1)" stroke-width="14" stroke-linecap="round" opacity="0.65" />` +
          `</g>` +
        `</svg>`;
    });
  }

  function initThemeImmediately() {
    let savedMode = "dark";
    let savedTint = "default";
    let savedHex = "#38bdf8";
    try {
      const m = localStorage.getItem(MODE_KEY);
      if (m === "light" || m === "dark") savedMode = m;
      const t = localStorage.getItem(TINT_KEY) || localStorage.getItem(LEGACY_THEME_KEY);
      if (t) savedTint = normalizeTint(t);
      const h = localStorage.getItem(CUSTOM_KEY);
      if (h) savedHex = h;
    } catch (_) {}
    applyCustomColor(savedHex, false);
    applyMode(savedMode, false);
    applyTint(savedTint, false);
  }

  function bindShellUI() {
    initThemeImmediately();
    renderBusinessFooter();
    mountWaveAurora();

    document.querySelectorAll("[data-set-tint]").forEach((el) => {
      el.addEventListener("click", (e) => {
        const t = el.getAttribute("data-set-tint");
        if (t === "custom") {
          const inp = el.querySelector('input[type="color"][data-custom-tint]');
          if (inp && inp.value) applyCustomColor(inp.value, true);
          applyTint("custom", true);
          return;
        }
        if (e.target && e.target.tagName === "INPUT") return;
        applyTint(t, true);
      });
    });

    document.querySelectorAll('input[type="color"][data-custom-tint]').forEach((inp) => {
      const onPick = (e) => {
        applyCustomColor(e.target.value, true);
        applyTint("custom", true);
      };
      inp.addEventListener("click", () => {
        if (inp.value) applyCustomColor(inp.value, true);
        applyTint("custom", true);
      });
      inp.addEventListener("input", onPick);
      inp.addEventListener("change", onPick);
    });

    document.querySelectorAll("[data-toggle-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        applyMode(cur === "dark" ? "light" : "dark", true);
      });
    });

    const menuBtn = document.getElementById("navMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    if (menuBtn && drawer) {
      const setOpen = (open) => {
        drawer.classList.toggle("open", open);
        drawer.setAttribute("aria-hidden", String(!open));
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.textContent = open ? "✕" : "☰";
      };
      menuBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpen(!drawer.classList.contains("open"));
      });
      drawer.querySelectorAll("[data-drawer-link]").forEach((a) => {
        a.addEventListener("click", () => setOpen(false));
      });
      document.addEventListener("click", (e) => {
        if (drawer.classList.contains("open") && !drawer.contains(e.target) && !menuBtn.contains(e.target)) {
          setOpen(false);
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && drawer.classList.contains("open")) setOpen(false);
      });
    }
  }

  // Apply theme attributes early before first paint when loaded in <head>
  initThemeImmediately();

  window.TalktoUShell = { applyMode, applyTint, applyCustomColor, renderBusinessFooter, hexToRgb };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindShellUI);
  } else {
    bindShellUI();
  }
})();
