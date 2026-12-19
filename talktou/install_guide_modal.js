/**
 * TalktoU — Post-Action 1080p Install Video Guide Modal (Windows PC App + Chrome Web Store)
 * Sibling UX to OneClip Studio install_guide_modal.js
 * Supports 9 languages: ko, en, ja, th, es, zh-TW, pt, de, ar
 */
(function () {
  "use strict";

  const VERSION = "20261219e";
  const WIN_DL_URL = "https://github.com/reallismkr/loden/releases/download/talktou-desktop-v3.6.8/TalktoU_Desktop.exe";
  const WIN_SHA256 = "1943523BCE3729D627756567EFFF487E65F99F5158A4FBB15774590F2BAE5D67";
  const CHROME_STORE_URL = "https://chromewebstore.google.com/detail/jfblmndajchjoajlclkfodeojjhlangp";

  const VIDEOS = {
    windows: "./assets/TalktoU_Install_Windows_1080p.mp4?v=" + VERSION,
    chrome: "./assets/TalktoU_Install_Chrome_1080p.mp4?v=" + VERSION,
  };

  const I18N = {
    ko: {
      close: "닫기",
      windows: {
        title: "🖥️ TalktoU PC 앱 다운로드가 시작되었습니다!",
        sub: "실행 시 파란색 Windows 보호 창이 떠도 놀라지 마세요. 아래 2단계만 누르면 바로 열립니다.",
        reassure: "🛡️ 100% 안전한 TalktoU 공식 앱입니다, 걱정하지 마세요! (최초 1회만 확인)",
        retryPrefix: "다운로드가 자동으로 시작되지 않나요?",
        retryBtn: "다시 다운로드",
        primaryBtn: "📋 SHA-256 무결성 해시 복사",
        primaryDone: "✓ SHA-256 복사 완료!",
        steps: [
          { title: "추가 정보 클릭", html: '파란색 창에서 <code class="tt-ig-code">추가 정보(More info)</code> 클릭' },
          { title: "실행 클릭 → 완료", html: '하단에 나타난 <code class="tt-ig-code">실행(Run anyway)</code> 클릭하면 바로 시작됩니다' },
        ],
      },
      chrome: {
        title: "🧩 Chrome 웹 스토어가 새 탭에서 열렸습니다!",
        sub: "아래 3단계와 영상을 따라 3초 만에 설치하고 툴바에 고정해 보세요.",
        reassure: "✨ 가입·카드 등록 없이 매일 번역 100회 + AI 5회 무료로 바로 시작됩니다.",
        retryPrefix: "웹 스토어 탭이 열리지 않았나요?",
        retryBtn: "웹 스토어 다시 열기",
        primaryBtn: "📖 설치 후 3초 가이드 보기 →",
        steps: [
          { title: "Chrome에 추가", html: '스토어에서 <code class="tt-ig-code">Chrome에 추가</code> → <code class="tt-ig-code">확장 프로그램 추가</code>' },
          { title: "퍼즐 아이콘 클릭", html: '우측 상단 <code class="tt-ig-code">🧩 확장 프로그램</code> 아이콘 클릭' },
          { title: "TalktoU 핀 고정", html: '목록에서 <strong>TalktoU</strong> 옆 <code class="tt-ig-code">📌 핀</code>을 눌러 고정' },
        ],
      },
    },
    en: {
      close: "Close",
      windows: {
        title: "🖥️ TalktoU PC App download has started!",
        sub: "If Windows shows a blue SmartScreen popup on first launch, simply follow the 2 steps below.",
        reassure: "🛡️ 100% safe official TalktoU app — no need to worry! (One-time Windows prompt)",
        retryPrefix: "Download didn't start automatically?",
        retryBtn: "Download again",
        primaryBtn: "📋 Copy SHA-256 Checksum",
        primaryDone: "✓ SHA-256 Copied!",
        steps: [
          { title: "Click More info", html: 'Click <code class="tt-ig-code">More info</code> on the blue SmartScreen window' },
          { title: "Click Run anyway", html: 'Click <code class="tt-ig-code">Run anyway</code> at the bottom to launch instantly' },
        ],
      },
      chrome: {
        title: "🧩 Chrome Web Store opened in a new tab!",
        sub: "Install and pin TalktoU to your toolbar in 3 seconds by following the video below.",
        reassure: "✨ Start right away with 100 free translations + 5 AI uses daily — no sign-up.",
        retryPrefix: "Store tab didn't open?",
        retryBtn: "Open Web Store again",
        primaryBtn: "📖 Open 3-Second Quick Guide →",
        steps: [
          { title: "Add to Chrome", html: 'Click <code class="tt-ig-code">Add to Chrome</code> → <code class="tt-ig-code">Add extension</code>' },
          { title: "Click Puzzle icon", html: 'Click the <code class="tt-ig-code">🧩 Extensions</code> icon at top-right' },
          { title: "Pin TalktoU", html: 'Click the <code class="tt-ig-code">📌 Pin</code> icon next to <strong>TalktoU</strong>' },
        ],
      },
    },
    ja: {
      close: "閉じる",
      windows: {
        title: "🖥️ TalktoU PCアプリのダウンロードを開始しました！",
        sub: "初回起動時に青いWindows保護画面が出てもご安心ください。下の2ステップですぐ起動します。",
        reassure: "🛡️ 100%安全なTalktoU公式アプリです。ご心配いりません！（初回のみ表示）",
        retryPrefix: "ダウンロードが自動で始まりませんか？",
        retryBtn: "再ダウンロード",
        primaryBtn: "📋 SHA-256 ハッシュをコピー",
        primaryDone: "✓ SHA-256 コピー完了！",
        steps: [
          { title: "詳細情報をクリック", html: '青い画面で <code class="tt-ig-code">詳細情報</code> をクリック' },
          { title: "実行をクリック", html: '下に表示される <code class="tt-ig-code">実行</code> を押せばすぐ起動します' },
        ],
      },
      chrome: {
        title: "🧩 Chromeウェブストアを新しいタブで開きました！",
        sub: "下の3ステップと動画を見ながら3秒で追加＆ツールバー固定できます。",
        reassure: "✨ 登録・カード不要で毎日翻訳100回＋AI 5回を無料で始められます。",
        retryPrefix: "ストアが開きませんか？",
        retryBtn: "ストアをもう一度開く",
        primaryBtn: "📖 インストール後3秒ガイドを見る →",
        steps: [
          { title: "Chromeに追加", html: '<code class="tt-ig-code">Chromeに追加</code> → <code class="tt-ig-code">拡張機能を追加</code>' },
          { title: "パズルをクリック", html: '右上の <code class="tt-ig-code">🧩 拡張機能</code> アイコンをクリック' },
          { title: "ピンで固定", html: '<strong>TalktoU</strong> 横の <code class="tt-ig-code">📌 ピン</code> をクリックして固定' },
        ],
      },
    },
    th: {
      close: "ปิด",
      windows: {
        title: "🖥️ เริ่มดาวน์โหลดแอป TalktoU PC แล้ว!",
        sub: "หากพบหน้าต่างสีฟ้า Windows SmartScreen ในครั้งแรก ไม่ต้องกังวล ทำตาม 2 ขั้นตอนด้านล่างได้เลย",
        reassure: "🛡️ แอปทางการของ TalktoU ปลอดภัย 100% ไม่ต้องกังวล! (แสดงเพียงครั้งแรก)",
        retryPrefix: "การดาวน์โหลดไม่เริ่มอัตโนมัติ?",
        retryBtn: "ดาวน์โหลดอีกครั้ง",
        primaryBtn: "📋 คัดลอก SHA-256",
        primaryDone: "✓ คัดลอก SHA-256 แล้ว!",
        steps: [
          { title: "คลิกข้อมูลเพิ่มเติม", html: 'คลิก <code class="tt-ig-code">More info (ข้อมูลเพิ่มเติม)</code> บนหน้าต่างสีฟ้า' },
          { title: "คลิกเรียกใช้เลย", html: 'คลิกปุ่ม <code class="tt-ig-code">Run anyway (เรียกใช้ต่อไป)</code> เพื่อเปิดแอปทันที' },
        ],
      },
      chrome: {
        title: "🧩 เปิด Chrome Web Store ในแท็บใหม่แล้ว!",
        sub: "ติดตั้งและปักหมุด TalktoU ภายใน 3 วินาทีตามวิดีโอด้านล่าง",
        reassure: "✨ เริ่มใช้งานฟรีวันละ 100 แปล + AI 5 ครั้ง ไม่ต้องสมัครสมาชิก",
        retryPrefix: "แท็บร้านค้าไม่เปิด?",
        retryBtn: "เปิด Web Store อีกครั้ง",
        primaryBtn: "📖 ดูคู่มือเริ่มต้นใน 3 วินาที →",
        steps: [
          { title: "เพิ่มใน Chrome", html: 'คลิก <code class="tt-ig-code">เพิ่มใน Chrome</code> → <code class="tt-ig-code">เพิ่มส่วนขยาย</code>' },
          { title: "คลิกไอคอนจิ๊กซอว์", html: 'คลิกไอคอน <code class="tt-ig-code">🧩 ส่วนขยาย</code> มุมขวาบน' },
          { title: "ปักหมุด TalktoU", html: 'คลิก <code class="tt-ig-code">📌 ปักหมุด</code> ข้าง <strong>TalktoU</strong>' },
        ],
      },
    },
    es: {
      close: "Cerrar",
      windows: {
        title: "🖥️ ¡Comenzó la descarga de TalktoU para PC!",
        sub: "Si aparece el aviso azul de Windows SmartScreen la primera vez, sigue estos 2 pasos.",
        reassure: "🛡️ App oficial de TalktoU 100% segura, ¡no te preocupes! (Solo la primera vez)",
        retryPrefix: "¿La descarga no comenzó automáticamente?",
        retryBtn: "Descargar de nuevo",
        primaryBtn: "📋 Copiar suma SHA-256",
        primaryDone: "✓ ¡SHA-256 copiado!",
        steps: [
          { title: "Más información", html: 'Haz clic en <code class="tt-ig-code">Más información</code> en la ventana azul' },
          { title: "Ejecutar de todas formas", html: 'Pulsa <code class="tt-ig-code">Ejecutar de todas formas</code> para abrir al instante' },
        ],
      },
      chrome: {
        title: "🧩 ¡Chrome Web Store se abrió en una nueva pestaña!",
        sub: "Instala y fija TalktoU en tu barra en 3 segundos siguiendo el video.",
        reassure: "✨ Empieza gratis con 100 traducciones + 5 usos de IA al día, sin registro.",
        retryPrefix: "¿No se abrió la tienda?",
        retryBtn: "Abrir Web Store de nuevo",
        primaryBtn: "📖 Ver guía rápida de 3 segundos →",
        steps: [
          { title: "Añadir a Chrome", html: 'Pulsa <code class="tt-ig-code">Añadir a Chrome</code> → <code class="tt-ig-code">Añadir extensión</code>' },
          { title: "Icono de puzle", html: 'Haz clic en <code class="tt-ig-code">🧩 Extensiones</code> arriba a la derecha' },
          { title: "Fijar TalktoU", html: 'Pulsa el <code class="tt-ig-code">📌 Pin</code> junto a <strong>TalktoU</strong>' },
        ],
      },
    },
    "zh-TW": {
      close: "關閉",
      windows: {
        title: "🖥️ 已開始下載 TalktoU PC 版！",
        sub: "首次開啟若出現藍色 Windows 保護視窗請放心，依下方 2 步驟即可立即啟動。",
        reassure: "🛡️ 100% 安全的 TalktoU 官方應用程式，請完全放心！（僅首次顯示）",
        retryPrefix: "沒有自動開始下載嗎？",
        retryBtn: "重新下載",
        primaryBtn: "📋 複製 SHA-256 驗證碼",
        primaryDone: "✓ 已複製 SHA-256！",
        steps: [
          { title: "點選「其他資訊」", html: '在藍色視窗點選 <code class="tt-ig-code">其他資訊 (More info)</code>' },
          { title: "點選「仍要執行」", html: '點擊下方 <code class="tt-ig-code">仍要執行 (Run anyway)</code> 立即啟動' },
        ],
      },
      chrome: {
        title: "🧩 已在新分頁開啟 Chrome 線上應用程式商店！",
        sub: "跟著下方 3 步驟與影片，3 秒完成安裝並釘選到工具列。",
        reassure: "✨ 免註冊免綁卡，每日免費翻譯 100 次 + AI 5 次立即開始。",
        retryPrefix: "沒有開啟商店分頁嗎？",
        retryBtn: "重新開啟商店",
        primaryBtn: "📖 查看安裝後 3 秒指南 →",
        steps: [
          { title: "加到 Chrome", html: '點選 <code class="tt-ig-code">加到 Chrome</code> → <code class="tt-ig-code">新增擴充功能</code>' },
          { title: "點選拼圖圖示", html: '點擊右上角 <code class="tt-ig-code">🧩 擴充功能</code> 圖示' },
          { title: "釘選 TalktoU", html: '點擊 <strong>TalktoU</strong> 旁的 <code class="tt-ig-code">📌 釘選</code>' },
        ],
      },
    },
    pt: {
      close: "Fechar",
      windows: {
        title: "🖥️ O download do TalktoU para PC começou!",
        sub: "Se aparecer o aviso azul do Windows na primeira vez, siga os 2 passos abaixo.",
        reassure: "🛡️ App oficial TalktoU 100% seguro, não se preocupe! (Apenas na 1ª vez)",
        retryPrefix: "O download não começou automaticamente?",
        retryBtn: "Baixar novamente",
        primaryBtn: "📋 Copiar SHA-256",
        primaryDone: "✓ SHA-256 copiado!",
        steps: [
          { title: "Mais informações", html: 'Clique em <code class="tt-ig-code">Mais informações</code> na janela azul' },
          { title: "Executar assim mesmo", html: 'Clique em <code class="tt-ig-code">Executar assim mesmo</code> para abrir' },
        ],
      },
      chrome: {
        title: "🧩 A Chrome Web Store abriu em uma nova aba!",
        sub: "Instale e fixe o TalktoU em 3 segundos acompanhando o vídeo abaixo.",
        reassure: "✨ Comece grátis com 100 traduções + 5 usos de IA por dia, sem cadastro.",
        retryPrefix: "A loja não abriu?",
        retryBtn: "Abrir Web Store novamente",
        primaryBtn: "📖 Ver guia rápido de 3 segundos →",
        steps: [
          { title: "Usar no Chrome", html: 'Clique em <code class="tt-ig-code">Usar no Chrome</code> → <code class="tt-ig-code">Adicionar extensão</code>' },
          { title: "Ícone de quebra-cabeça", html: 'Clique em <code class="tt-ig-code">🧩 Extensões</code> no topo direito' },
          { title: "Fixar TalktoU", html: 'Clique no <code class="tt-ig-code">📌 Alfinete</code> ao lado de <strong>TalktoU</strong>' },
        ],
      },
    },
    de: {
      close: "Schließen",
      windows: {
        title: "🖥️ Download der TalktoU PC-App gestartet!",
        sub: "Falls Windows beim ersten Start ein blaues SmartScreen-Fenster zeigt, folge diesen 2 Schritten.",
        reassure: "🛡️ 100% sichere offizielle TalktoU-App – keine Sorge! (Nur beim ersten Start)",
        retryPrefix: "Download nicht automatisch gestartet?",
        retryBtn: "Erneut herunterladen",
        primaryBtn: "📋 SHA-256 kopieren",
        primaryDone: "✓ SHA-256 kopiert!",
        steps: [
          { title: "Weitere Informationen", html: 'Im blauen Fenster auf <code class="tt-ig-code">Weitere Informationen</code> klicken' },
          { title: "Trotzdem ausführen", html: 'Unten auf <code class="tt-ig-code">Trotzdem ausführen</code> klicken' },
        ],
      },
      chrome: {
        title: "🧩 Chrome Web Store wurde in einem neuen Tab geöffnet!",
        sub: "Installiere und pinne TalktoU in 3 Sekunden anhand des Videos unten.",
        reassure: "✨ Starte sofort kostenlos mit 100 Übersetzungen + 5 KI-Nutzungen täglich.",
        retryPrefix: "Store-Tab nicht geöffnet?",
        retryBtn: "Web Store erneut öffnen",
        primaryBtn: "📖 3-Sekunden-Startguide ansehen →",
        steps: [
          { title: "Hinzufügen", html: 'Klicke <code class="tt-ig-code">Hinzufügen</code> → <code class="tt-ig-code">Erweiterung hinzufügen</code>' },
          { title: "Puzzle-Symbol", html: 'Klicke oben rechts auf <code class="tt-ig-code">🧩 Erweiterungen</code>' },
          { title: "TalktoU anpinnen", html: 'Klicke auf <code class="tt-ig-code">📌 Anpinnen</code> neben <strong>TalktoU</strong>' },
        ],
      },
    },
    ar: {
      close: "إغلاق",
      windows: {
        title: "🖥️ بدأ تنزيل تطبيق TalktoU للكمبيوتر!",
        sub: "إذا ظهرت نافذة Windows الزرقاء في المرة الأولى، اتبع الخطوتين التاليتين فقط.",
        reassure: "🛡️ تطبيق TalktoU الرسمي آمن 100%، لا تقلق! (يظهر في المرة الأولى فقط)",
        retryPrefix: "لم يبدأ التنزيل تلقائياً؟",
        retryBtn: "إعادة التنزيل",
        primaryBtn: "📋 نسخ بصمة SHA-256",
        primaryDone: "✓ تم نسخ SHA-256!",
        steps: [
          { title: "مزيد من المعلومات", html: 'اضغط على <code class="tt-ig-code">More info</code> في النافذة الزرقاء' },
          { title: "التشغيل على أي حال", html: 'اضغط على <code class="tt-ig-code">Run anyway</code> لبدء التطبيق فوراً' },
        ],
      },
      chrome: {
        title: "🧩 تم فتح سوق Chrome الإلكتروني في علامة تبويب جديدة!",
        sub: "ثبّت TalktoU في شريط الأدوات خلال 3 ثوانٍ باتباع الفيديو أدناه.",
        reassure: "✨ ابدأ مجاناً بـ 100 ترجمة + 5 استخدامات AI يومياً بدون تسجيل.",
        retryPrefix: "لم تُفتح صفحة المتجر؟",
        retryBtn: "فتح المتجر مرة أخرى",
        primaryBtn: "📖 عرض دليل الـ 3 ثوانٍ →",
        steps: [
          { title: "إضافة إلى Chrome", html: 'اضغط <code class="tt-ig-code">Add to Chrome</code> ثم <code class="tt-ig-code">Add extension</code>' },
          { title: "أيقونة الإضافات", html: 'اضغط على أيقونة <code class="tt-ig-code">🧩</code> في أعلى المتصفح' },
          { title: "تثبيت TalktoU", html: 'اضغط على <code class="tt-ig-code">📌</code> بجانب <strong>TalktoU</strong>' },
        ],
      },
    },
  };

  function getLang() {
    try {
      if (window.TalktoUI18n && typeof window.TalktoUI18n.getLanguage === "function") {
        const g = window.TalktoUI18n.getLanguage();
        if (I18N[g]) return g;
      }
      const raw = (localStorage.getItem("talktou_lang") || document.documentElement.lang || "ko").trim();
      if (I18N[raw]) return raw;
      const base = raw.toLowerCase().split("-")[0];
      if (raw.toLowerCase().startsWith("zh")) return "zh-TW";
      if (I18N[base]) return base;
    } catch (_) {}
    return "ko";
  }

  function injectStyles() {
    if (document.getElementById("ttIgModalStyle")) return;
    const style = document.createElement("style");
    style.id = "ttIgModalStyle";
    style.textContent = `
      .tt-ig-backdrop {
        position: fixed; inset: 0; z-index: 9992;
        display: none; align-items: center; justify-content: center; padding: 16px;
        background: rgba(6, 8, 15, 0.68);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
      }
      .tt-ig-backdrop.open { display: flex; }
      .tt-ig-dialog {
        width: min(860px, 94vw); max-height: 92vh;
        display: flex; flex-direction: column; overflow: hidden;
        border-radius: 24px;
        background: var(--oc-bg, rgba(13, 18, 32, 0.96));
        border: 1px solid var(--border-glow, rgba(96, 165, 250, 0.45));
        box-shadow: 0 28px 72px rgba(0, 0, 0, 0.48);
        color: var(--text, #f8fafc);
        font-family: "Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        animation: ttIgPop 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      @keyframes ttIgPop {
        from { opacity: 0; transform: translateY(10px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .tt-ig-head {
        position: relative; padding: 16px 48px 12px 20px;
        border-bottom: 1px solid var(--border, rgba(255, 255, 255, 0.12));
        flex-shrink: 0;
      }
      .tt-ig-title {
        font-size: 19px; font-weight: 900; letter-spacing: -0.025em;
        line-height: 1.3; margin: 0 0 5px;
      }
      .tt-ig-sub {
        font-size: 13.4px; color: var(--muted, #94a3b8);
        line-height: 1.5; margin: 0 0 8px; word-break: keep-all;
      }
      .tt-ig-reassure {
        display: inline-flex; align-items: center; gap: 6px;
        padding: 5px 12px; border-radius: 999px; margin-bottom: 7px;
        background: rgba(16, 185, 129, 0.16); border: 1px solid rgba(52, 211, 153, 0.42);
        color: var(--green, #34d399); font-size: 12.2px; font-weight: 800; line-height: 1.4;
      }
      .tt-ig-retry-row {
        font-size: 12px; color: var(--muted, #94a3b8);
        display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
      }
      .tt-ig-retry-link {
        color: var(--accent-2, #64d2ff); font-weight: 800; text-decoration: underline; cursor: pointer;
      }
      .tt-ig-x {
        position: absolute; top: 14px; right: 14px;
        width: 32px; height: 32px; border-radius: 50%;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.16));
        background: var(--surface, rgba(255, 255, 255, 0.08));
        color: var(--text, #f8fafc); font-size: 16px; font-weight: 800;
        display: grid; place-items: center; cursor: pointer;
      }
      html[dir="rtl"] .tt-ig-head { padding: 16px 20px 12px 48px; }
      html[dir="rtl"] .tt-ig-x { right: auto; left: 14px; }
      .tt-ig-x:hover { border-color: var(--border-glow, #60a5fa); color: var(--accent-2, #64d2ff); }

      .tt-ig-body {
        flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch;
        padding: 13px 18px 14px; background: rgba(0, 0, 0, 0.16);
        display: flex; flex-direction: column; gap: 11px;
      }
      html[data-theme="light"] .tt-ig-body { background: rgba(15, 23, 42, 0.035); }

      .tt-ig-steps {
        display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
        gap: 8px; flex-shrink: 0;
      }
      .tt-ig-step {
        display: flex; align-items: flex-start; gap: 9px;
        padding: 9px 11px; border-radius: 14px;
        background: var(--surface, rgba(255, 255, 255, 0.06));
        border: 1px solid var(--border, rgba(255, 255, 255, 0.12));
      }
      .tt-ig-step-num {
        width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0;
        background: var(--accent-btn-grad, var(--accent, #2563eb)); color: #fff;
        font-size: 11.5px; font-weight: 900; line-height: 1;
        display: grid; place-items: center; margin-top: 1px;
      }
      .tt-ig-step-txt { min-width: 0; flex: 1; }
      .tt-ig-step-title { font-size: 12.6px; font-weight: 850; color: var(--text, #f8fafc); line-height: 1.3; margin-bottom: 2px; }
      .tt-ig-step-desc { font-size: 11.7px; color: var(--muted, #94a3b8); line-height: 1.45; word-break: keep-all; }
      .tt-ig-step-desc strong { color: var(--text, #f8fafc); font-weight: 800; }
      .tt-ig-code {
        display: inline-block; padding: 0 5px; border-radius: 5px;
        font-size: 10.9px; font-weight: 750; line-height: 1.45;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        background: var(--accent-soft, rgba(59, 130, 246, 0.18));
        color: var(--accent-2, #93c5fd);
      }

      .tt-ig-video-wrap {
        width: 100%; aspect-ratio: 16 / 9; border-radius: 16px; overflow: hidden;
        flex-shrink: 0; border: 1px solid var(--border, rgba(255, 255, 255, 0.14));
        background: #0b1120; box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
      }
      .tt-ig-video { display: block; width: 100%; height: 100%; object-fit: contain; background: #0b1120; }

      .tt-ig-foot {
        padding: 14px 20px; flex-shrink: 0;
        border-top: 1px solid var(--border, rgba(255, 255, 255, 0.12));
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
      }
      .tt-ig-primary {
        flex: 1; padding: 12px 16px; border-radius: 13px; border: none;
        background: var(--accent-btn-grad, linear-gradient(135deg, #2563eb 0%, #3b82f6 55%, #4f46e5 100%));
        color: #fff; font-size: 13.8px; font-weight: 850; cursor: pointer; font-family: inherit;
        text-align: center; text-decoration: none;
        box-shadow: 0 8px 20px var(--accent-glow, rgba(37, 99, 235, 0.30));
        transition: transform 0.14s ease, background 0.16s ease;
      }
      .tt-ig-primary:hover { transform: translateY(-1px); }
      .tt-ig-primary.copied { background: var(--green, #059669); }
      .tt-ig-close {
        padding: 12px 20px; border-radius: 13px;
        border: 1px solid var(--border, rgba(255, 255, 255, 0.16));
        background: var(--surface, rgba(255, 255, 255, 0.08));
        color: var(--text, #f8fafc); font-size: 13.8px; font-weight: 800;
        cursor: pointer; font-family: inherit; white-space: nowrap;
      }
      .tt-ig-close:hover { border-color: var(--border-glow, #60a5fa); color: var(--accent-2, #64d2ff); }

      @media (max-width: 768px) {
        .tt-ig-backdrop { padding: 10px; }
        .tt-ig-dialog { border-radius: 20px; }
        .tt-ig-head { padding: 14px 42px 10px 15px; }
        .tt-ig-title { font-size: 16.5px; }
        .tt-ig-body { padding: 10px 12px; gap: 9px; }
        .tt-ig-foot { padding: 11px 12px; flex-direction: column; align-items: stretch; gap: 8px; }
        .tt-ig-primary, .tt-ig-close { width: 100%; text-align: center; font-size: 13px; padding: 11px 12px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .tt-ig-dialog { animation: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  let backdrop = null;
  let currentMode = "windows";
  let copyTimer = null;

  function ensureModal() {
    if (backdrop) return;
    injectStyles();
    backdrop = document.createElement("div");
    backdrop.id = "ttInstallGuideModal";
    backdrop.className = "tt-ig-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.setAttribute("data-i18n-skip", "1");

    backdrop.innerHTML = `
      <div class="tt-ig-dialog">
        <div class="tt-ig-head">
          <h3 class="tt-ig-title" id="ttIgTitle"></h3>
          <p class="tt-ig-sub" id="ttIgSub"></p>
          <div class="tt-ig-reassure" id="ttIgReassure"></div>
          <div class="tt-ig-retry-row">
            <span id="ttIgRetryPrefix"></span>
            <a id="ttIgRetryLink" class="tt-ig-retry-link" href="#"></a>
          </div>
          <button type="button" class="tt-ig-x" id="ttIgCloseX" aria-label="Close">×</button>
        </div>
        <div class="tt-ig-body">
          <div class="tt-ig-steps" id="ttIgSteps" role="list"></div>
          <div class="tt-ig-video-wrap">
            <video id="ttIgVideo" class="tt-ig-video" autoplay loop muted playsinline controls preload="metadata"></video>
          </div>
        </div>
        <div class="tt-ig-foot">
          <button type="button" class="tt-ig-primary" id="ttIgPrimaryBtn"></button>
          <a class="tt-ig-primary" id="ttIgPrimaryLink" href="./welcome.html" style="display:none;"></a>
          <button type="button" class="tt-ig-close" id="ttIgCloseBtn"></button>
        </div>
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
    backdrop.querySelector("#ttIgCloseX").addEventListener("click", closeModal);
    backdrop.querySelector("#ttIgCloseBtn").addEventListener("click", closeModal);
    backdrop.querySelector("#ttIgPrimaryBtn").addEventListener("click", copySha256);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop && backdrop.classList.contains("open")) closeModal();
    });
    window.addEventListener("talktou:langchange", () => {
      if (backdrop && backdrop.classList.contains("open")) renderContent(currentMode);
    });
  }

  function renderContent(mode) {
    currentMode = mode === "chrome" ? "chrome" : "windows";
    const lang = getLang();
    const pack = I18N[lang] || I18N.ko;
    const t = pack[currentMode] || I18N.ko[currentMode];

    backdrop.querySelector("#ttIgTitle").textContent = t.title;
    backdrop.querySelector("#ttIgSub").textContent = t.sub;
    backdrop.querySelector("#ttIgReassure").textContent = t.reassure;
    backdrop.querySelector("#ttIgRetryPrefix").textContent = t.retryPrefix;
    backdrop.querySelector("#ttIgCloseBtn").textContent = pack.close;

    const retryLink = backdrop.querySelector("#ttIgRetryLink");
    retryLink.textContent = "[" + t.retryBtn + "]";
    if (currentMode === "windows") {
      retryLink.setAttribute("href", WIN_DL_URL);
      retryLink.setAttribute("download", "TalktoU_Desktop.exe");
      retryLink.removeAttribute("target");
      retryLink.removeAttribute("rel");
    } else {
      retryLink.setAttribute("href", CHROME_STORE_URL);
      retryLink.removeAttribute("download");
      retryLink.setAttribute("target", "_blank");
      retryLink.setAttribute("rel", "noopener noreferrer");
    }

    const stepsEl = backdrop.querySelector("#ttIgSteps");
    stepsEl.innerHTML = t.steps
      .map((step, idx) =>
        '<div class="tt-ig-step" role="listitem">' +
          '<span class="tt-ig-step-num" aria-hidden="true">' + (idx + 1) + "</span>" +
          '<div class="tt-ig-step-txt">' +
            '<div class="tt-ig-step-title">' + step.title + "</div>" +
            '<div class="tt-ig-step-desc">' + step.html + "</div>" +
          "</div>" +
        "</div>"
      )
      .join("");

    const primaryBtn = backdrop.querySelector("#ttIgPrimaryBtn");
    const primaryLink = backdrop.querySelector("#ttIgPrimaryLink");
    if (currentMode === "windows") {
      primaryBtn.style.display = "block";
      primaryBtn.classList.remove("copied");
      primaryBtn.textContent = t.primaryBtn;
      primaryLink.style.display = "none";
    } else {
      primaryBtn.style.display = "none";
      primaryLink.style.display = "block";
      primaryLink.textContent = t.primaryBtn;
      primaryLink.href = "./welcome.html?lang=" + encodeURIComponent(lang);
    }

    const video = backdrop.querySelector("#ttIgVideo");
    const targetSrc = VIDEOS[currentMode];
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

  function openModal(mode) {
    ensureModal();
    if (copyTimer) { clearTimeout(copyTimer); copyTimer = null; }
    backdrop.classList.add("open");
    backdrop.setAttribute("aria-hidden", "false");
    renderContent(mode);
  }

  function closeModal() {
    if (!backdrop) return;
    const video = backdrop.querySelector("#ttIgVideo");
    if (video) {
      try { video.pause(); video.currentTime = 0; } catch (_) {}
    }
    backdrop.classList.remove("open");
    backdrop.setAttribute("aria-hidden", "true");
  }

  async function copySha256() {
    const lang = getLang();
    const t = (I18N[lang] || I18N.ko).windows;
    const btn = backdrop.querySelector("#ttIgPrimaryBtn");
    try {
      await navigator.clipboard.writeText(WIN_SHA256);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = WIN_SHA256;
      ta.style.cssText = "position:fixed;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (_) {}
      ta.remove();
    }
    btn.classList.add("copied");
    btn.textContent = t.primaryDone;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      btn.classList.remove("copied");
      btn.textContent = ((I18N[getLang()] || I18N.ko).windows).primaryBtn;
    }, 2400);
  }

  function bindTriggers() {
    document.addEventListener("click", (e) => {
      const trigger = e.target && e.target.closest ? e.target.closest("[data-install-modal]") : null;
      if (!trigger) return;
      // Do NOT preventDefault: native download / new tab opens immediately while modal opens
      const mode = trigger.getAttribute("data-install-modal");
      openModal(mode);
    });
  }

  window.TalktoUInstallGuideModal = { open: openModal, close: closeModal };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindTriggers);
  } else {
    bindTriggers();
  }
})();
