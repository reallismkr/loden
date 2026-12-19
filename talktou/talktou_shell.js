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

  function applyCustomColor(hex, persist = true) {
    const safe = /^#[0-9a-fA-F]{3,6}$/.test(String(hex || "")) ? hex : "#38bdf8";
    const [r, g, b] = hexToRgb(safe);
    const dr = Math.round(6 + r * 0.085);
    const dg = Math.round(8 + g * 0.085);
    const db = Math.round(14 + b * 0.085);
    const br = Math.max(0, Math.round(r * 0.72));
    const bg = Math.max(0, Math.round(g * 0.72));
    const bb = Math.max(0, Math.round(b * 0.72));
    const root = document.documentElement.style;
    root.setProperty("--custom-hex", safe);
    root.setProperty("--custom-r", String(r));
    root.setProperty("--custom-g", String(g));
    root.setProperty("--custom-b", String(b));
    root.setProperty("--custom-dark-bg", `rgb(${dr}, ${dg}, ${db})`);
    root.setProperty("--custom-dark-elev", `rgb(${Math.min(255, dr + 8)}, ${Math.min(255, dg + 8)}, ${Math.min(255, db + 10)})`);
    root.setProperty("--custom-dark-nav", `rgba(${dr}, ${dg}, ${db}, 0.82)`);
    root.setProperty("--custom-dark-oc", `rgba(${Math.min(255, dr + 6)}, ${Math.min(255, dg + 6)}, ${Math.min(255, db + 8)}, 0.94)`);
    root.setProperty("--custom-btn-grad", `linear-gradient(135deg, rgb(${br}, ${bg}, ${bb}) 0%, ${safe} 100%)`);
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
