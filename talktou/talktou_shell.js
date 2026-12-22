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
  const UTM_SESSION_KEY = "talktou_utm_v1";
  const UTM_LOCAL_KEY = "talktou_utm_last_v1";
  const UTM_TTL_MS = 7 * 24 * 60 * 60 * 1000;
  const EVENT_SESSION_KEY = "talktou_events_v1";
  const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  const VALID_TINTS = ["default", "orange", "violet", "pink", "prism", "custom"];

  function sanitizeUtmVal(raw) {
    return String(raw || "").trim().replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 64);
  }

  function readStoredJson(storage, key) {
    try {
      const raw = storage.getItem(key);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return obj && typeof obj === "object" ? obj : null;
    } catch (_) {
      return null;
    }
  }

  function captureUtm() {
    let fromUrl = null;
    try {
      const params = new URLSearchParams(window.location.search || "");
      const picked = {};
      let hasAny = false;
      UTM_FIELDS.forEach((k) => {
        const v = sanitizeUtmVal(params.get(k));
        if (v) { picked[k] = v; hasAny = true; }
      });
      if (hasAny) {
        picked.landing_path = (window.location.pathname || "/").slice(0, 120);
        picked.ts = Date.now();
        fromUrl = picked;
      }
    } catch (_) {}

    if (fromUrl) {
      try { sessionStorage.setItem(UTM_SESSION_KEY, JSON.stringify(fromUrl)); } catch (_) {}
      try { localStorage.setItem(UTM_LOCAL_KEY, JSON.stringify(fromUrl)); } catch (_) {}
      return fromUrl;
    }

    const fromSess = readStoredJson(sessionStorage, UTM_SESSION_KEY);
    if (fromSess && fromSess.utm_source) return fromSess;

    const fromLocal = readStoredJson(localStorage, UTM_LOCAL_KEY);
    if (fromLocal && fromLocal.utm_source && (!fromLocal.ts || (Date.now() - Number(fromLocal.ts)) <= UTM_TTL_MS)) {
      try { sessionStorage.setItem(UTM_SESSION_KEY, JSON.stringify(fromLocal)); } catch (_) {}
      return fromLocal;
    }
    return {};
  }

  function getUtm() {
    const cur = readStoredJson(sessionStorage, UTM_SESSION_KEY);
    if (cur && cur.utm_source) return cur;
    return captureUtm();
  }

  function trackEvent(eventName, meta) {
    const name = sanitizeUtmVal(eventName);
    if (!name) return;
    const utm = getUtm();
    const rec = {
      event: name,
      page: (window.location.pathname || "/").slice(0, 120),
      ts: Date.now(),
      utm_source: utm.utm_source || "",
      utm_campaign: utm.utm_campaign || "",
    };
    if (meta && typeof meta === "object") {
      Object.keys(meta).slice(0, 6).forEach((k) => {
        rec[k] = String(meta[k] || "").slice(0, 80);
      });
    }
    try {
      const prev = readStoredJson(sessionStorage, EVENT_SESSION_KEY);
      const list = Array.isArray(prev) ? prev : [];
      list.push(rec);
      sessionStorage.setItem(EVENT_SESSION_KEY, JSON.stringify(list.slice(-30)));
    } catch (_) {}
  }

  function bindLightweightTracking() {
    captureUtm();
    trackEvent("page_view");
    document.addEventListener("click", (e) => {
      const target = e.target && e.target.closest ? e.target.closest("a, button") : null;
      if (!target) return;
      const customEvt = target.getAttribute("data-track-event");
      if (customEvt) {
        trackEvent(customEvt, { id: target.id || "" });
        return;
      }
      if (target.id === "btnOpenTrialModal" || target.hasAttribute("data-open-trial-modal")) {
        trackEvent("cta_trial_modal_open", { src: target.getAttribute("data-open-trial-modal") || target.id || "btn" });
        return;
      }
      const href = String(target.getAttribute("href") || "");
      if (href.includes("chromewebstore.google.com/detail/jfblmndajchjoajlclkfodeojjhlangp")) {
        trackEvent("cta_cws_click", { id: target.id || "" });
      } else if (href.includes("TalktoU_Desktop.exe")) {
        trackEvent("cta_desktop_download", { id: target.id || "" });
      } else if (href.includes("buy.polar.sh/")) {
        trackEvent("cta_polar_checkout", { id: target.id || "" });
      }
    }, { passive: true });
  }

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

  function rgbToHsl(r, g, b) {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
      else if (max === gn) h = ((bn - rn) / d + 2) * 60;
      else h = ((rn - gn) / d + 4) * 60;
    }
    return [h, s * 100, l * 100];
  }

  function hslToHex(h, s, l) {
    const hh = ((h % 360) + 360) % 360;
    const sn = Math.max(0, Math.min(100, s)) / 100;
    const ln = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * ln - 1)) * sn;
    const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    const m = ln - c / 2;
    let r = 0, g = 0, b = 0;
    if (hh < 60) { r = c; g = x; }
    else if (hh < 120) { r = x; g = c; }
    else if (hh < 180) { g = c; b = x; }
    else if (hh < 240) { g = x; b = c; }
    else if (hh < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
    return "#" + toHex(r) + toHex(g) + toHex(b);
  }

  function applyCustomColor(hex, persist = true) {
    const safe = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(String(hex || "")) ? hex : "#38bdf8";
    const [r, g, b] = hexToRgb(safe);
    const [h, s, l] = rgbToHsl(r, g, b);
    const ambS = Math.max(58, Math.min(88, s < 18 ? 72 : s));
    const ambL = Math.max(46, Math.min(58, l < 30 || l > 72 ? 54 : l));
    const offsets = [0, 28, -32, 115, -95, 18];
    const ambColors = offsets.map((off) => hslToHex(h + off, ambS, ambL));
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
    root.setProperty("--custom-ceil-1", ambColors[0]);
    root.setProperty("--custom-ceil-2", ambColors[1]);
    root.setProperty("--custom-ceil-3", ambColors[2]);
    ambColors.forEach((col, i) => root.setProperty(`--custom-amb-${i + 1}`, col));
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
      if (el.querySelector(".tt-ceil-orb")) return;
      const pfx = "ttc" + idx + "_";
      el.innerHTML =
        `<div class="tt-ceil-orb o1" aria-hidden="true"></div>` +
        `<div class="tt-ceil-orb o2" aria-hidden="true"></div>` +
        `<div class="tt-ceil-orb o3" aria-hidden="true"></div>` +
        `<svg class="tt-silk-svg" viewBox="0 0 1600 210" preserveAspectRatio="xMidYMin slice" aria-hidden="true">` +
          `<defs>` +
            `<filter id="${pfx}silk" x="-15%" y="-40%" width="130%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>` +
            `<linearGradient id="${pfx}g1" x1="0%" y1="0%" x2="100%" y2="0%">` +
              `<stop offset="0%" style="stop-color:var(--wave-c1);stop-opacity:0" />` +
              `<stop offset="22%" style="stop-color:var(--wave-c1);stop-opacity:0.9" />` +
              `<stop offset="52%" style="stop-color:var(--wave-c2);stop-opacity:0.95" />` +
              `<stop offset="80%" style="stop-color:var(--wave-c3);stop-opacity:0.85" />` +
              `<stop offset="100%" style="stop-color:var(--wave-c3);stop-opacity:0" />` +
            `</linearGradient>` +
            `<linearGradient id="${pfx}g2" x1="100%" y1="0%" x2="0%" y2="0%">` +
              `<stop offset="0%" style="stop-color:var(--wave-c3);stop-opacity:0" />` +
              `<stop offset="28%" style="stop-color:var(--wave-c3);stop-opacity:0.8" />` +
              `<stop offset="65%" style="stop-color:var(--wave-c1);stop-opacity:0.85" />` +
              `<stop offset="100%" style="stop-color:var(--wave-c2);stop-opacity:0" />` +
            `</linearGradient>` +
          `</defs>` +
          `<g class="tt-silk-band s1" filter="url(#${pfx}silk)">` +
            `<path d="M-80 68 C 280 24, 580 112, 920 56 C 1220 12, 1420 96, 1680 48" fill="none" stroke="url(#${pfx}g1)" stroke-width="10" stroke-linecap="round" />` +
          `</g>` +
          `<g class="tt-silk-band s2" filter="url(#${pfx}silk)">` +
            `<path d="M-60 94 C 320 132, 660 36, 1020 88 C 1280 124, 1460 52, 1660 82" fill="none" stroke="url(#${pfx}g2)" stroke-width="6" stroke-linecap="round" opacity="0.82" />` +
          `</g>` +
        `</svg>`;
    });
  }

  function initScrollPillAndAmbient() {
    const floatNav = document.getElementById("floatingSectionNav");
    const ambient = document.getElementById("ttScrollAmbient");
    if (!floatNav && !ambient) return;

    const tabs = floatNav ? Array.from(floatNav.querySelectorAll(".tt-float-tab[data-sec-target]")) : [];
    const sections = tabs.map((tab) => ({
      tab,
      idx: tab.getAttribute("data-sec-idx") || "1",
      el: document.getElementById(tab.getAttribute("data-sec-target") || ""),
    })).filter((s) => s.el);
    if (!sections.length) return;

    let activeIdx = "1";
    let isVisible = false;

    function setActive(idx, scrollTab) {
      if (activeIdx === idx && ambient && ambient.getAttribute("data-sec") === idx) return;
      activeIdx = idx;
      if (ambient) ambient.setAttribute("data-sec", idx);
      if (floatNav) floatNav.setAttribute("data-sec", idx);
      tabs.forEach((t) => {
        const hit = (t.getAttribute("data-sec-idx") || "") === idx;
        t.classList.toggle("active", hit);
        if (hit && scrollTab && window.innerWidth <= 768) {
          try { t.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); } catch (_) {}
        }
      });
    }

    function updateVisibilityAndFallback() {
      const firstRect = sections[0].el.getBoundingClientRect();
      const show = firstRect.top < window.innerHeight * 0.72;
      if (show !== isVisible) {
        isVisible = show;
        if (floatNav) {
          floatNav.classList.toggle("visible", show);
          floatNav.setAttribute("aria-hidden", String(!show));
        }
        if (ambient) ambient.classList.toggle("visible", show);
      }
      if (!show) return;
      const mid = window.innerHeight * 0.42;
      let best = sections[0];
      let bestDist = Infinity;
      for (const s of sections) {
        const r = s.el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) { best = s; bestDist = 0; break; }
        const dist = Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
        if (dist < bestDist) { bestDist = dist; best = s; }
      }
      setActive(best.idx, true);
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        let pick = null;
        let topScore = -1;
        entries.forEach((ent) => {
          if (ent.isIntersecting && ent.intersectionRatio >= topScore) {
            topScore = ent.intersectionRatio;
            pick = ent.target;
          }
        });
        if (pick) {
          const found = sections.find((s) => s.el === pick);
          if (found) setActive(found.idx, true);
        }
      }, { rootMargin: "-30% 0px -46% 0px", threshold: [0, 0.15, 0.4] });
      sections.forEach((s) => io.observe(s.el));
    }

    tabs.forEach((t) => {
      t.addEventListener("click", () => {
        const idx = t.getAttribute("data-sec-idx") || "1";
        setActive(idx, false);
      });
    });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        updateVisibilityAndFallback();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    setActive("1", false);
    updateVisibilityAndFallback();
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
    initScrollPillAndAmbient();
    bindLightweightTracking();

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

  // Apply theme attributes & capture UTM early before first paint when loaded in <head>
  initThemeImmediately();
  captureUtm();

  window.TalktoUUtm = { capture: captureUtm, get: getUtm, track: trackEvent };
  window.TalktoUShell = { applyMode, applyTint, applyCustomColor, renderBusinessFooter, hexToRgb, getUtm, trackEvent };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindShellUI);
  } else {
    bindShellUI();
  }
})();
