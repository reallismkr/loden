/**
 * OneClip Studio — Post-Download Thank-You & 30-Second 1080p Video Install Guide Modal
 * Triggered ONLY on manual PC Full Edition ZIP downloads (never on Chrome Web Store 1-click links).
 */
(function () {
  "use strict";

  const CONFIG = {
    enabled: window.ONECLIP_INSTALL_MODAL_ENABLED !== false,
    defaultDownloadHref: "./downloads/OneClip_Studio_PC_Full_v4.3.zip",
    videoVersion: "4.3.6",
    extensionsUrl: "chrome://extensions",
    triggerSelector: 'a[href*="OneClip_Studio_PC_Full_v4.3.zip"]:not([data-oc-retry-dl])',
  };

  if (!CONFIG.enabled) return;

  const VIDEO_BY_LANG = {
    ko: "./assets/OneClip_Install_Guide_KO_1080p.mp4?v=" + CONFIG.videoVersion,
    en: "./assets/OneClip_Install_Guide_EN_1080p.mp4?v=" + CONFIG.videoVersion,
    ja: "./assets/OneClip_Install_Guide_JA_1080p.mp4?v=" + CONFIG.videoVersion,
    es: "./assets/OneClip_Install_Guide_ES_1080p.mp4?v=" + CONFIG.videoVersion,
  };

  const I18N = {
    ko: {
      title: "🎉 다운로드해 주셔서 감사합니다!",
      sub: "파일이 자동으로 내려받아지고 있어요. 아래 영상을 보며 딱 30초만 따라 하시면 바로 시작됩니다.",
      retryPrefix: "다운로드가 자동으로 시작되지 않나요?",
      retryBtn: "다시 다운로드",
      copyBtn: "📋 chrome://extensions 주소 복사",
      copiedBtn: "✓ 복사됨! 크롬 주소창에 붙여넣기 하세요",
      closeBtn: "닫기",
    },
    en: {
      title: "🎉 Thank you for downloading!",
      sub: "Your file is downloading automatically. Watch the 30-second video below to get started right away.",
      retryPrefix: "Download didn't start automatically?",
      retryBtn: "Download again",
      copyBtn: "📋 Copy chrome://extensions",
      copiedBtn: "✓ Copied! Paste it into Chrome's address bar",
      closeBtn: "Close",
    },
    ja: {
      title: "🎉 ダウンロードありがとうございます！",
      sub: "ファイルのダウンロードが自動で始まりました。下の動画を見ながら30秒進めるだけですぐ使えます。",
      retryPrefix: "ダウンロードが自動で始まりませんか？",
      retryBtn: "再ダウンロード",
      copyBtn: "📋 chrome://extensions をコピー",
      copiedBtn: "✓ コピー完了！Chromeのアドレスバーに貼り付けてください",
      closeBtn: "閉じる",
    },
    es: {
      title: "🎉 ¡Gracias por descargar!",
      sub: "Tu archivo se está descargando automáticamente. Mira este video de 30 segundos para empezar ahora mismo.",
      retryPrefix: "¿La descarga no comenzó automáticamente?",
      retryBtn: "Descargar de nuevo",
      copyBtn: "📋 Copiar chrome://extensions",
      copiedBtn: "✓ ¡Copiado! Pégalo en la barra de Chrome",
      closeBtn: "Cerrar",
    },
  };

  function getLang() {
    try {
      const qs = new URLSearchParams(window.location.search).get("lang");
      const raw = (
        localStorage.getItem("oneclip_lang") ||
        document.documentElement.lang ||
        qs ||
        "ko"
      ).toLowerCase();
      if (raw.startsWith("en")) return "en";
      if (raw.startsWith("ja")) return "ja";
      if (raw.startsWith("es")) return "es";
      if (raw.startsWith("ko")) return "ko";
      return "en";
    } catch (_) {
      return "ko";
    }
  }

  function injectStyles() {
    if (document.getElementById("ocIgModalStyle")) return;
    const style = document.createElement("style");
    style.id = "ocIgModalStyle";
    style.textContent = `
      .oc-ig-backdrop {
        position: fixed; inset: 0; z-index: 9990;
        display: none; align-items: center; justify-content: center; padding: 16px;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
      }
      .oc-ig-backdrop.open { display: flex; }
      .oc-ig-dialog {
        width: min(860px, 94vw); max-height: 92vh;
        display: flex; flex-direction: column; overflow: hidden;
        border-radius: 24px;
        background: var(--card-bg, rgba(255, 255, 255, 0.92));
        border: 1px solid var(--card-border, rgba(15, 23, 42, 0.14));
        box-shadow: 0 28px 72px rgba(15, 23, 42, 0.36);
        backdrop-filter: blur(28px) saturate(180%);
        -webkit-backdrop-filter: blur(28px) saturate(180%);
        color: var(--text, #0f172a);
        font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        animation: ocIgPop 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      html[data-theme="dark"] .oc-ig-dialog {
        background: rgba(15, 23, 42, 0.92);
        border-color: rgba(255, 255, 255, 0.16);
      }
      @keyframes ocIgPop {
        from { opacity: 0; transform: translateY(10px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .oc-ig-head {
        position: relative; padding: 20px 50px 14px 22px;
        border-bottom: 1px solid var(--card-border, rgba(15, 23, 42, 0.10));
        flex-shrink: 0;
      }
      .oc-ig-title {
        font-size: 20px; font-weight: 900; letter-spacing: -0.025em;
        line-height: 1.3; margin: 0 0 6px;
      }
      .oc-ig-sub {
        font-size: 13.8px; color: var(--muted, #475569);
        line-height: 1.55; margin: 0 0 8px; word-break: keep-all;
      }
      .oc-ig-retry-row {
        font-size: 12.2px; color: var(--muted, #475569);
        display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
      }
      .oc-ig-retry-link {
        color: var(--accent, #2563eb); font-weight: 800; text-decoration: underline;
        cursor: pointer;
      }
      .oc-ig-x {
        position: absolute; top: 16px; right: 16px;
        width: 32px; height: 32px; border-radius: 50%;
        border: 1px solid var(--card-border, rgba(15, 23, 42, 0.14));
        background: var(--card-hover, rgba(255, 255, 255, 0.72));
        color: var(--text, #0f172a); font-size: 16px; font-weight: 800;
        display: grid; place-items: center; cursor: pointer;
      }
      html[data-theme="dark"] .oc-ig-x { background: rgba(255, 255, 255, 0.10); }
      .oc-ig-x:hover { border-color: var(--accent, #2563eb); color: var(--accent, #2563eb); }

      .oc-ig-body {
        flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 16px 20px; background: rgba(15, 23, 42, 0.035);
        display: flex; align-items: center; justify-content: center;
      }
      html[data-theme="dark"] .oc-ig-body { background: rgba(0, 0, 0, 0.28); }
      .oc-ig-video-wrap {
        width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden;
        border: 1px solid var(--card-border, rgba(15, 23, 42, 0.12));
        background: #0b1120;
        box-shadow: 0 12px 32px rgba(15, 23, 42, 0.18);
      }
      .oc-ig-video {
        display: block; width: 100%; height: 100%; object-fit: contain;
        background: #0b1120;
      }

      .oc-ig-foot {
        padding: 14px 20px; flex-shrink: 0;
        border-top: 1px solid var(--card-border, rgba(15, 23, 42, 0.10));
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
      }
      .oc-ig-copy {
        flex: 1; padding: 12px 16px; border-radius: 13px; border: none;
        background: var(--accent, #2563eb); color: #fff;
        font-size: 13.8px; font-weight: 850; cursor: pointer; font-family: inherit;
        box-shadow: 0 8px 20px var(--accent-glow, rgba(37, 99, 235, 0.28));
        transition: transform 0.14s ease, background 0.16s ease;
      }
      .oc-ig-copy:hover { transform: translateY(-1px); }
      .oc-ig-copy.copied {
        background: var(--green, #059669);
        box-shadow: 0 8px 20px rgba(5, 150, 105, 0.30);
      }
      .oc-ig-close {
        padding: 12px 20px; border-radius: 13px;
        border: 1px solid var(--card-border, rgba(15, 23, 42, 0.14));
        background: var(--card-hover, rgba(255, 255, 255, 0.78));
        color: var(--text, #0f172a); font-size: 13.8px; font-weight: 800;
        cursor: pointer; font-family: inherit; white-space: nowrap;
      }
      html[data-theme="dark"] .oc-ig-close { background: rgba(255, 255, 255, 0.09); }
      .oc-ig-close:hover { border-color: var(--accent, #2563eb); color: var(--accent, #2563eb); }

      @media (max-width: 768px) {
        .oc-ig-backdrop { padding: 10px; }
        .oc-ig-dialog { width: min(860px, 94vw); max-height: 93vh; border-radius: 20px; }
        .oc-ig-head { padding: 16px 42px 12px 16px; }
        .oc-ig-title { font-size: 17px; }
        .oc-ig-sub { font-size: 13px; }
        .oc-ig-body { padding: 12px 14px; }
        .oc-ig-foot { padding: 12px 14px; flex-direction: column; align-items: stretch; gap: 8px; }
        .oc-ig-copy, .oc-ig-close { width: 100%; text-align: center; font-size: 13px; padding: 11px 12px; }
      }
    `;
    document.head.appendChild(style);
  }

  let backdrop = null;
  let copyTimer = null;

  function ensureModal() {
    if (backdrop) return;
    injectStyles();

    backdrop = document.createElement("div");
    backdrop.id = "ocInstallGuideModal";
    backdrop.className = "oc-ig-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.setAttribute("data-i18n-skip", "1");

    backdrop.innerHTML = `
      <div class="oc-ig-dialog">
        <div class="oc-ig-head">
          <h3 class="oc-ig-title" id="ocIgTitle"></h3>
          <p class="oc-ig-sub" id="ocIgSub"></p>
          <div class="oc-ig-retry-row">
            <span id="ocIgRetryPrefix"></span>
            <a id="ocIgRetryLink" class="oc-ig-retry-link" href="${CONFIG.defaultDownloadHref}" download data-oc-retry-dl="1"></a>
          </div>
          <button type="button" class="oc-ig-x" id="ocIgCloseX" aria-label="Close">×</button>
        </div>
        <div class="oc-ig-body">
          <div class="oc-ig-video-wrap">
            <video id="ocIgVideo" class="oc-ig-video" autoplay loop muted playsinline controls preload="metadata"></video>
          </div>
        </div>
        <div class="oc-ig-foot">
          <button type="button" class="oc-ig-copy" id="ocIgCopyBtn"></button>
          <button type="button" class="oc-ig-close" id="ocIgCloseBtn"></button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    backdrop.querySelector("#ocIgCloseX").addEventListener("click", closeModal);
    backdrop.querySelector("#ocIgCloseBtn").addEventListener("click", closeModal);
    backdrop.querySelector("#ocIgCopyBtn").addEventListener("click", copyExtensionsUrl);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop && backdrop.classList.contains("open")) {
        closeModal();
      }
    });
  }

  function renderContent(downloadHref) {
    const lang = getLang();
    const t = I18N[lang] || I18N.ko;
    backdrop.querySelector("#ocIgTitle").textContent = t.title;
    backdrop.querySelector("#ocIgSub").textContent = t.sub;
    backdrop.querySelector("#ocIgRetryPrefix").textContent = t.retryPrefix;
    const retryLink = backdrop.querySelector("#ocIgRetryLink");
    retryLink.textContent = "[" + t.retryBtn + "]";
    retryLink.setAttribute("href", downloadHref || CONFIG.defaultDownloadHref);

    const copyBtn = backdrop.querySelector("#ocIgCopyBtn");
    copyBtn.classList.remove("copied");
    copyBtn.textContent = t.copyBtn;
    backdrop.querySelector("#ocIgCloseBtn").textContent = t.closeBtn;

    const video = backdrop.querySelector("#ocIgVideo");
    const targetSrc = VIDEO_BY_LANG[lang] || VIDEO_BY_LANG.ko;
    if (video) {
      if (video.getAttribute("data-src") !== targetSrc) {
        video.setAttribute("data-src", targetSrc);
        video.src = targetSrc;
        video.load();
      }
      video.currentTime = 0;
      video.muted = true;
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  function sanitizeDownloadHref(href) {
    const raw = String(href || "").trim();
    if (!raw || raw.startsWith("//") || raw.startsWith("/\\")) {
      return CONFIG.defaultDownloadHref;
    }
    try {
      const u = new URL(raw, window.location.href || window.location.origin);
      if ((u.protocol === "https:" || u.protocol === "http:") && u.origin === window.location.origin) {
        return u.href;
      }
    } catch (_) {}
    return CONFIG.defaultDownloadHref;
  }

  function openModal(downloadHref) {
    ensureModal();
    if (copyTimer) {
      clearTimeout(copyTimer);
      copyTimer = null;
    }
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    renderContent(sanitizeDownloadHref(downloadHref));
  }

  function closeModal() {
    if (!backdrop) return;
    const video = backdrop.querySelector("#ocIgVideo");
    if (video) {
      try {
        video.pause();
        video.currentTime = 0;
      } catch (_) {}
    }
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  async function copyExtensionsUrl() {
    const t = I18N[getLang()] || I18N.ko;
    const copyBtn = backdrop.querySelector("#ocIgCopyBtn");
    try {
      await navigator.clipboard.writeText(CONFIG.extensionsUrl);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = CONFIG.extensionsUrl;
      ta.style.cssText = "position:fixed;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    copyBtn.classList.add("copied");
    copyBtn.textContent = t.copiedBtn;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.classList.remove("copied");
      copyBtn.textContent = (I18N[getLang()] || I18N.ko).copyBtn;
    }, 2800);
  }

  function bindTriggers() {
    document.addEventListener("click", (e) => {
      if (window.ONECLIP_INSTALL_MODAL_ENABLED === false) return;
      const link = e.target && e.target.closest ? e.target.closest(CONFIG.triggerSelector) : null;
      if (!link) return;
      // Do NOT preventDefault: let native ZIP download start immediately while opening the modal
      const href = link.getAttribute("href") || CONFIG.defaultDownloadHref;
      openModal(href);
    });
  }

  window.OneClipInstallGuideModal = {
    open: openModal,
    close: closeModal,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindTriggers);
  } else {
    bindTriggers();
  }
})();
