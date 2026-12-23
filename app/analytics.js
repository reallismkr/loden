(() => {
  "use strict";

  // Privacy-first minimal observability (cookieless, zero-PII).
  // 1) Cloudflare Web Analytics: paste your site token below OR enable Auto-Inject in Cloudflare Dashboard.
  const CF_WEB_ANALYTICS_TOKEN = "";
  const UTM_STORAGE_KEY = "oneclip_utm";
  const PROMO_STORAGE_KEY = "oneclip_promo_code";
  const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  const PROMO_LABELS = {
    ins: "🎁 인스타·쓰레드 구독자 전용 혜택 적용됨",
    talktou: "🎁 TalktoU 패밀리 전용 혜택 적용됨",
    tb: "🎁 투데이브리프 구독자 전용 혜택 적용됨",
  };

  function normalizePromo(raw) {
    const code = String(raw || "").trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(PROMO_LABELS, code) ? code : "";
  }

  function capturePromo() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const code = normalizePromo(params.get("promo"));
      if (code) {
        localStorage.setItem(PROMO_STORAGE_KEY, code);
      }
      return code || normalizePromo(localStorage.getItem(PROMO_STORAGE_KEY));
    } catch {
      return "";
    }
  }

  function getPromo() {
    try {
      return normalizePromo(localStorage.getItem(PROMO_STORAGE_KEY));
    } catch {
      return "";
    }
  }

  function clearPromo() {
    try {
      localStorage.removeItem(PROMO_STORAGE_KEY);
    } catch {}
  }

  function captureUtm() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const found = {};
      let hasAny = false;
      for (const k of UTM_KEYS) {
        const v = (params.get(k) || "").trim();
        if (v) {
          found[k] = v.slice(0, 80);
          hasAny = true;
        }
      }
      const promo = normalizePromo(params.get("promo"));
      if (promo) {
        found.promo = promo;
        hasAny = true;
      }
      if (hasAny) {
        found.landing = window.location.pathname;
        found.ts = Date.now();
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(found));
      }
    } catch {}
  }

  function getUtm() {
    try {
      const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function loadCloudflareBeacon() {
    if (!CF_WEB_ANALYTICS_TOKEN) return;
    if (document.querySelector('script[src*="cloudflareinsights.com/beacon.min.js"]')) return;
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_WEB_ANALYTICS_TOKEN, spa: true }));
    document.head.appendChild(s);
  }

  function track(eventName, meta) {
    try {
      const payload = {
        event: String(eventName || ""),
        path: window.location.pathname,
        utm: getUtm(),
        promo: getPromo() || null,
        meta: meta && typeof meta === "object" ? meta : undefined,
        ts: Date.now(),
      };
      window.__ONECLIP_EVENTS = window.__ONECLIP_EVENTS || [];
      if (window.__ONECLIP_EVENTS.length < 50) {
        window.__ONECLIP_EVENTS.push(payload);
      }
    } catch {}
  }

  const detectedPromo = capturePromo();
  captureUtm();
  if (detectedPromo) {
    track("promo_visit", { promo: detectedPromo });
  }
  loadCloudflareBeacon();

  window.oneclipAnalytics = {
    getUtm,
    getPromo,
    clearPromo,
    PROMO_LABELS,
    track,
  };
})();
