(() => {
  "use strict";

  const STORAGE_KEY = "talktou_lang";
  const LANGS = [
    { code: "ko",    label: "한국어",   short: "KO",   dir: "ltr" },
    { code: "en",    label: "English",  short: "EN",   dir: "ltr" },
    { code: "ja",    label: "日本語",   short: "JA",   dir: "ltr" },
    { code: "es",    label: "Español",  short: "ES",   dir: "ltr" },
    { code: "zh-TW", label: "繁體中文", short: "繁中", dir: "ltr" },
    { code: "pt",    label: "Português",short: "PT",   dir: "ltr" },
    { code: "de",    label: "Deutsch",  short: "DE",   dir: "ltr" },
    { code: "th",    label: "ไทย",      short: "TH",   dir: "ltr" },
    { code: "ar",    label: "العربية",  short: "AR",   dir: "rtl" },
  ];
  const LANG_MAP = Object.fromEntries(LANGS.map((l) => [l.code, l]));
  const KO_RE = /[가-힣₩]/;
  const ATTRS = ["placeholder", "title", "aria-label", "alt"];

  const PRICE_MAP = {
    en:      { "₩0": "$0",     "₩9,900": "$6.99" },
    ja:      { "₩0": "¥0",     "₩9,900": "¥1,080" },
    es:      { "₩0": "$0",     "₩9,900": "$6.99" },
    "zh-TW": { "₩0": "NT$0",   "₩9,900": "NT$229" },
    pt:      { "₩0": "R$ 0",   "₩9,900": "R$ 34,90" },
    de:      { "₩0": "0 €",    "₩9,900": "6,99 €" },
    th:      { "₩0": "฿0",     "₩9,900": "฿249" },
    ar:      { "₩0": "$0",     "₩9,900": "$6.99" },
  };

  window.TALKTOU_LOCALES = window.TALKTOU_LOCALES || {};

  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  let origTitle = null;
  let origMetaDesc = null;
  let currentLang = "ko";
  let languageRequest = 0;
  let isApplying = false;
  let observer = null;
  let pendingRaf = null;
  const loadingPromises = new Map();

  function normalizeLangTag(raw) {
    if (!raw || typeof raw !== "string") return null;
    const tag = raw.trim().toLowerCase().replace(/_/g, "-");
    if (!tag) return null;
    if (tag === "zh-tw" || tag === "zh-hk" || tag === "zh-mo" || tag.startsWith("zh-hant")) {
      return "zh-TW";
    }
    const base = tag.split("-")[0];
    if (LANG_MAP[base]) return base;
    return null;
  }

  function detectInitialLang() {
    try {
      const urlLang = new URLSearchParams(window.location.search).get("lang");
      const normUrl = normalizeLangTag(urlLang);
      if (normUrl) {
        try { localStorage.setItem(STORAGE_KEY, normUrl); } catch {}
        return normUrl;
      }
    } catch {}
    try {
      const saved = normalizeLangTag(localStorage.getItem(STORAGE_KEY));
      if (saved) return saved;
    } catch {}
    const candidates = [];
    if (Array.isArray(navigator.languages) && navigator.languages.length) {
      candidates.push(...navigator.languages);
    }
    if (navigator.language) candidates.push(navigator.language);
    for (const c of candidates) {
      const matched = normalizeLangTag(c);
      if (matched) return matched;
    }
    return "ko";
  }

  function normStr(s) {
    return String(s).replace(/\s+/g, " ").trim();
  }

  function translateStr(orig, dict, lang) {
    if (!orig || !KO_RE.test(orig)) return orig;
    const key = normStr(orig);
    if (!key) return orig;
    const translated =
      (PRICE_MAP[lang] && Object.prototype.hasOwnProperty.call(PRICE_MAP[lang], key) ? PRICE_MAP[lang][key] : null) ||
      (dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : null);
    if (!translated) return orig;
    const lead = /^\s/.test(orig) ? " " : "";
    const trail = /\s$/.test(orig) ? " " : "";
    return lead + translated + trail;
  }

  function isSkippedNode(node) {
    let el = node.nodeType === 1 ? node : node.parentElement;
    while (el) {
      const tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT") return true;
      if (el.hasAttribute && el.hasAttribute("data-i18n-skip")) return true;
      el = el.parentElement;
    }
    return false;
  }

  function applyToSubtree(root, lang) {
    if (!root) return;
    const dict = lang === "ko" ? null : window.TALKTOU_LOCALES[lang];
    if (lang !== "ko" && !dict) return;

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (isSkippedNode(node)) continue;
      const cur = node.nodeValue || "";
      let entry = origTextMap.get(node);
      if (entry === undefined) {
        if (!KO_RE.test(cur)) continue;
        entry = { source: cur, rendered: cur };
        origTextMap.set(node, entry);
      } else if (cur !== entry.rendered) {
        entry.source = cur;
      }
      const nextVal = lang === "ko" ? entry.source : translateStr(entry.source, dict, lang);
      entry.rendered = nextVal;
      if (cur !== nextVal) node.nodeValue = nextVal;
    }

    const elements = [];
    if (root.nodeType === 1 && !isSkippedNode(root)) elements.push(root);
    if (root.querySelectorAll) {
      root.querySelectorAll("*").forEach((el) => {
        if (!isSkippedNode(el)) elements.push(el);
      });
    }
    for (const el of elements) {
      let savedAttrs = origAttrMap.get(el);
      for (const attr of ATTRS) {
        if (!el.hasAttribute(attr)) continue;
        const cur = el.getAttribute(attr) || "";
        let entry = savedAttrs ? savedAttrs[attr] : undefined;
        if (entry === undefined) {
          if (!KO_RE.test(cur)) continue;
          if (!savedAttrs) {
            savedAttrs = {};
            origAttrMap.set(el, savedAttrs);
          }
          entry = { source: cur, rendered: cur };
          savedAttrs[attr] = entry;
        } else if (cur !== entry.rendered) {
          entry.source = cur;
        }
        const nextVal = lang === "ko" ? entry.source : translateStr(entry.source, dict, lang);
        entry.rendered = nextVal;
        if (cur !== nextVal) el.setAttribute(attr, nextVal);
      }
    }
  }

  function applyDocumentMeta(lang) {
    const meta = LANG_MAP[lang] || LANG_MAP.ko;
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;

    const dict = lang === "ko" ? null : window.TALKTOU_LOCALES[lang];
    if (origTitle === null) origTitle = document.title || "";
    if (origTitle && KO_RE.test(origTitle)) {
      document.title = lang === "ko" ? origTitle : translateStr(origTitle, dict, lang);
    }
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      if (origMetaDesc === null) origMetaDesc = descEl.getAttribute("content") || "";
      if (origMetaDesc && KO_RE.test(origMetaDesc)) {
        descEl.setAttribute("content", lang === "ko" ? origMetaDesc : translateStr(origMetaDesc, dict, lang));
      }
    }
  }

  function loadLocaleScript(lang) {
    if (lang === "ko" || window.TALKTOU_LOCALES[lang]) {
      return Promise.resolve();
    }
    if (loadingPromises.has(lang)) return loadingPromises.get(lang);
    const p = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `./locales/${encodeURIComponent(lang)}.js`;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        loadingPromises.delete(lang);
        s.remove();
        reject(new Error(`Failed to load locale: ${lang}`));
      };
      document.head.appendChild(s);
    });
    loadingPromises.set(lang, p);
    return p;
  }

  async function setLanguage(lang, persist = true) {
    const request = ++languageRequest;
    const safeLang = LANG_MAP[lang] ? lang : "en";
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, safeLang); } catch {}
    }
    try {
      await loadLocaleScript(safeLang);
    } catch (err) {
      if (request !== languageRequest) return;
      console.warn("[TalktoU i18n]", err);
      if (safeLang !== "en") return setLanguage("en", false);
      return;
    }
    if (request !== languageRequest) return;

    const meta = LANG_MAP[safeLang];
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    currentLang = safeLang;
    isApplying = true;
    try {
      applyDocumentMeta(safeLang);
      applyToSubtree(document.body, safeLang);
      updateSwitcherUI(safeLang);
    } finally {
      isApplying = false;
    }
  }

  function injectStyles() {
    if (document.getElementById("oc-i18n-style")) return;
    const style = document.createElement("style");
    style.id = "oc-i18n-style";
    style.textContent = `
      .oc-lang-wrap { position: relative; display: inline-flex; align-items: center; z-index: 1200; flex-shrink: 0; }
      .oc-lang-btn {
        display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 11px;
        border-radius: 999px; border: 1px solid var(--card-border, var(--border, rgba(15,23,42,0.14)));
        background: var(--card-bg, var(--card, rgba(255,255,255,0.75))); color: var(--text, #111827);
        font-family: inherit; font-size: 12.5px; font-weight: 700; cursor: pointer;
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
        transition: background 0.16s ease, border-color 0.16s ease; white-space: nowrap;
      }
      .oc-lang-btn:hover { background: var(--card-hover, rgba(255,255,255,0.92)); border-color: var(--accent, #2563eb); }
      .oc-lang-btn svg { width: 14px; height: 14px; flex-shrink: 0; opacity: 0.85; }
      .oc-lang-menu {
        position: absolute; top: calc(100% + 8px); inset-inline-end: 0; min-width: 162px; padding: 6px;
        border-radius: 16px; border: 1px solid var(--card-border, var(--border, rgba(15,23,42,0.14)));
        background: var(--oc-bg, var(--card, rgba(255,255,255,0.95)));
        box-shadow: 0 16px 40px rgba(15, 23, 42, 0.22);
        backdrop-filter: blur(22px); -webkit-backdrop-filter: blur(22px);
        display: none; flex-direction: column; gap: 2px; z-index: 1500;
      }
      .oc-lang-wrap.open .oc-lang-menu { display: flex; }
      .oc-lang-opt {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%;
        padding: 7px 10px; border: none; border-radius: 10px; background: transparent;
        color: var(--text, #111827); font-family: inherit; font-size: 13px; font-weight: 600;
        cursor: pointer; text-align: start; transition: background 0.12s ease, color 0.12s ease;
      }
      .oc-lang-opt:hover { background: var(--accent-soft, rgba(37, 99, 235, 0.12)); }
      .oc-lang-opt.active { background: var(--accent-soft, rgba(37, 99, 235, 0.16)); color: var(--accent, #2563eb); font-weight: 800; }
      .oc-lang-code { font-size: 11px; opacity: 0.65; font-weight: 700; }
      .oc-privacy-topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 24px; }
      .oc-privacy-topbar .back { margin-bottom: 0 !important; }
      html[dir="rtl"] body { direction: rtl; font-family: "Segoe UI", Tahoma, Arial, "Pretendard Variable", sans-serif; }
      html[dir="rtl"] code, html[dir="rtl"] .price-num { direction: ltr; unicode-bidi: isolate; }
      html[dir="rtl"] .theme-bar { direction: ltr; }
    `;
    document.head.appendChild(style);
  }

  function buildSwitcher() {
    const wrap = document.createElement("div");
    wrap.className = "oc-lang-wrap";
    wrap.setAttribute("data-i18n-skip", "1");

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "oc-lang-btn";
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Language");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="10"></circle><path d="M2 12h20"></path>' +
      '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>' +
      '<span class="oc-lang-current">KO</span>';

    const menu = document.createElement("div");
    menu.className = "oc-lang-menu";
    menu.setAttribute("role", "listbox");

    for (const l of LANGS) {
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className = "oc-lang-opt";
      opt.setAttribute("role", "option");
      opt.dataset.lang = l.code;
      opt.innerHTML = `<span>${l.label}</span><span class="oc-lang-code">${l.short}</span>`;
      opt.addEventListener("click", () => {
        wrap.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
        setLanguage(l.code, true);
      });
      menu.appendChild(opt);
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("open");
      wrap.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        wrap.classList.remove("open");
        btn.setAttribute("aria-expanded", "false");
      }
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    return wrap;
  }

  function updateSwitcherUI(lang) {
    const meta = LANG_MAP[lang] || LANG_MAP.ko;
    document.querySelectorAll(".oc-lang-current").forEach((el) => { el.textContent = meta.short; });
    document.querySelectorAll(".oc-lang-opt").forEach((opt) => {
      const active = opt.dataset.lang === meta.code;
      opt.classList.toggle("active", active);
      opt.setAttribute("aria-selected", String(active));
    });
  }

  function mountSwitcher() {
    if (document.querySelector(".oc-lang-wrap")) return;
    const switcher = buildSwitcher();

    const navInner = document.querySelector(".nav-inner");
    if (navInner) {
      const themeBar = navInner.querySelector(".theme-bar");
      if (themeBar && themeBar.parentNode === navInner) {
        themeBar.insertAdjacentElement("afterend", switcher);
      } else {
        navInner.appendChild(switcher);
      }
      return;
    }

    const topbar = document.querySelector(".topbar");
    if (topbar) {
      const rightGroup = document.createElement("div");
      rightGroup.style.display = "inline-flex";
      rightGroup.style.alignItems = "center";
      rightGroup.style.gap = "8px";
      const themeBar = topbar.querySelector(".theme-bar");
      if (themeBar) {
        topbar.insertBefore(rightGroup, themeBar);
        rightGroup.appendChild(switcher);
        rightGroup.appendChild(themeBar);
      } else {
        topbar.appendChild(switcher);
      }
      return;
    }

    const wrap = document.querySelector(".wrap");
    if (wrap) {
      const back = wrap.querySelector(".back");
      if (back) {
        const bar = document.createElement("div");
        bar.className = "oc-privacy-topbar";
        back.parentNode.insertBefore(bar, back);
        bar.appendChild(back);
        bar.appendChild(switcher);
        return;
      }
    }
  }

  function startObserver() {
    if (observer || !document.body) return;
    observer = new MutationObserver(() => {
      if (isApplying || currentLang === "ko") return;
      if (pendingRaf) return;
      pendingRaf = requestAnimationFrame(() => {
        pendingRaf = null;
        if (isApplying || currentLang === "ko") return;
        isApplying = true;
        try { applyToSubtree(document.body, currentLang); } finally { isApplying = false; }
      });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    injectStyles();
    mountSwitcher();
    const initial = detectInitialLang();
    updateSwitcherUI(initial);
    startObserver();
    setLanguage(initial, false);
  }

  window.TalktoUI18n = { LANGS, setLanguage, getLanguage: () => currentLang, detectInitialLang };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
