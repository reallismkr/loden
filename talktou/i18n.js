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
    en:      { "₩0": "$0",     "$4.99": "$4.99" },
    ja:      { "₩0": "¥0",     "$4.99": "$4.99" },
    es:      { "₩0": "$0",     "$4.99": "$4.99" },
    "zh-TW": { "₩0": "NT$0",   "$4.99": "$4.99" },
    pt:      { "₩0": "R$ 0",   "$4.99": "$4.99" },
    de:      { "₩0": "0 €",    "$4.99": "$4.99" },
    th:      { "₩0": "฿0",     "$4.99": "$4.99" },
    ar:      { "₩0": "$0",     "$4.99": "$4.99" },
  };

  window.TALKTOU_LOCALES = window.TALKTOU_LOCALES || {};

  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  const origValMap = new WeakMap();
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

  const DYNAMIC_I18N = {
    en: {
      pts: (n) => `${n} pts`,
      match: (n) => `${n} / 3 matched`,
      saved: (n, arrow) => `Saved (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 Stage ${st} Cleared! Total ${sc} pts · Try the next stage!`,
      clearToast: (st, sc, cb) => `🎉 Stage ${st} Cleared! (${sc} pts · Combo x${cb})`,
      correct: (cb, add) => `✅ Correct! 🔥 x${cb} Combo (+${add} pts)`,
      calcFull: (u, p, m) => `Unit cost ₩${u} · Est. margin ₩${p} (${m}%)`,
      calcSimple: (u) => `Unit landed cost ₩${u} (enter target price for margin %)`,
      fontFeed: (pct) => `🔤 Study font size: ${pct}%`,
      fontVocab: (pct) => `🔤 Vocab font size: ${pct}%`,
      instantTts: (txt) => `🔊 0.00s instant pronunciation: ${txt}`,
      lockedStage: (st) => `🔒 Clear previous stages to unlock Stage ${st}!`,
      timerSet: (t) => `⏱️ Memory game timer set to ${t}.`,
      voicePlay: (g, sp) => `🔊 Playing ${g} voice (${sp}x)`,
      tintSet: (c) => `🎨 Glass tint changed to '${c}'!`,
      myLangSet: (l) => `🌍 My language (UI): ${l} (24 languages supported)`,
      tgLangSet: (l) => `🎯 Partner language: ${l}`,
      crmSet: (t) => `🏷️ Vendor CRM status updated to '${t}'.`,
      toneSet: (t) => `💬 Reply tone set to '${t}'.`,
      negoSet: (t) => `📦 Auto-translated '${t}' negotiation template into chat box!`,
    },
    ja: {
      pts: (n) => `${n}点`,
      match: (n) => `${n} / 3 一致`,
      saved: (n, arrow) => `保存済み (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 Stage ${st} クリア！合計 ${sc}点・次のステージに挑戦しましょう！`,
      clearToast: (st, sc, cb) => `🎉 Stage ${st} クリア！（${sc}点・コンボ x${cb}）`,
      correct: (cb, add) => `✅ 正解！🔥 x${cb} コンボ（+${add}点）`,
      calcFull: (u, p, m) => `1個原価 ₩${u}・予想利益 ₩${p}（${m}%）`,
      calcSimple: (u) => `1個原価 ₩${u}（希望販売価格を入力すると利益率を自動計算）`,
      fontFeed: (pct) => `🔤 学習文字サイズ: ${pct}%`,
      fontVocab: (pct) => `🔤 単語帳文字サイズ: ${pct}%`,
      instantTts: (txt) => `🔊 0.00秒即発音声再生: ${txt}`,
      lockedStage: (st) => `🔒 前のステージをクリアすると Stage ${st} が解放されます！`,
      timerSet: (t) => `⏱️ 暗記ゲームの制限時間を ${t} モードに設定しました。`,
      voicePlay: (g, sp) => `🔊 ${g}ボイス再生中 (${sp}x)`,
      tintSet: (c) => `🎨 ガラスティントを「${c}」に変更しました！`,
      myLangSet: (l) => `🌍 自分の言語 (UI): ${l}（全24言語対応）`,
      tgLangSet: (l) => `🎯 相手の言語: ${l}`,
      crmSet: (t) => `🏷️ 取引先CRMステータスを「${t}」に変更しました。`,
      toneSet: (t) => `💬 返信トーンを「${t}」に設定しました。`,
      negoSet: (t) => `📦 「${t}」交渉テンプレートを入力欄に自動翻訳しました！`,
    },
    th: {
      pts: (n) => `${n} คะแนน`,
      match: (n) => `จับคู่แล้ว ${n} / 3`,
      saved: (n, arrow) => `บันทึกแล้ว (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 ผ่าน Stage ${st} แล้ว! รวม ${sc} คะแนน · ลองด่านถัดไปเลย!`,
      clearToast: (st, sc, cb) => `🎉 ผ่าน Stage ${st} แล้ว! (${sc} คะแนน · คอมโบ x${cb})`,
      correct: (cb, add) => `✅ ถูกต้อง! 🔥 คอมโบ x${cb} (+${add} คะแนน)`,
      calcFull: (u, p, m) => `ต้นทุน/ชิ้น ₩${u} · กำไรคาดการณ์ ₩${p} (${m}%)`,
      calcSimple: (u) => `ต้นทุนนำเข้า/ชิ้น ₩${u} (ใส่ราคาขายเพื่อคำนวณอัตรากำไร)`,
      fontFeed: (pct) => `🔤 ขนาดตัวอักษรเรียนรู้: ${pct}%`,
      fontVocab: (pct) => `🔤 ขนาดตัวอักษรคำศัพท์: ${pct}%`,
      instantTts: (txt) => `🔊 เล่นเสียงเจ้าของภาษาทันที 0.00 วิ: ${txt}`,
      lockedStage: (st) => `🔒 ผ่านด่านก่อนหน้าเพื่อปลดล็อก Stage ${st}!`,
      timerSet: (t) => `⏱️ ตั้งเวลาเกมจำคำศัพท์เป็นโหมด ${t} แล้ว`,
      voicePlay: (g, sp) => `🔊 กำลังเล่นเสียง${g} (${sp}x)`,
      tintSet: (c) => `🎨 เปลี่ยนสีกระจกเป็น '${c}' แล้ว!`,
      myLangSet: (l) => `🌍 ภาษาของฉัน (UI): ${l} (รองรับ 24 ภาษา)`,
      tgLangSet: (l) => `🎯 ภาษาคู่สนทนา: ${l}`,
      crmSet: (t) => `🏷️ เปลี่ยนสถานะ CRM คู่ค้าเป็น '${t}' แล้ว`,
      toneSet: (t) => `💬 ตั้งโทนคำตอบเป็น '${t}' แล้ว`,
      negoSet: (t) => `📦 แปลเทมเพลตต่อรอง '${t}' ลงในช่องแชทแล้ว!`,
    },
    es: {
      pts: (n) => `${n} pts`,
      match: (n) => `${n} / 3 pares`,
      saved: (n, arrow) => `Guardados (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 ¡Nivel ${st} superado! Total ${sc} pts · ¡Prueba el siguiente nivel!`,
      clearToast: (st, sc, cb) => `🎉 ¡Nivel ${st} superado! (${sc} pts · Combo x${cb})`,
      correct: (cb, add) => `✅ ¡Correcto! 🔥 Combo x${cb} (+${add} pts)`,
      calcFull: (u, p, m) => `Costo unitario ₩${u} · Margen est. ₩${p} (${m}%)`,
      calcSimple: (u) => `Costo unitario ₩${u} (ingresa precio de venta para ver el margen)`,
      fontFeed: (pct) => `🔤 Tamaño de fuente: ${pct}%`,
      fontVocab: (pct) => `🔤 Tamaño del vocabulario: ${pct}%`,
      instantTts: (txt) => `🔊 Pronunciación instantánea 0.00s: ${txt}`,
      lockedStage: (st) => `🔒 ¡Supera los niveles anteriores para desbloquear el Nivel ${st}!`,
      timerSet: (t) => `⏱️ Temporizador del juego configurado en ${t}.`,
      voicePlay: (g, sp) => `🔊 Reproduciendo voz ${g} (${sp}x)`,
      tintSet: (c) => `🎨 ¡Tinte de cristal cambiado a '${c}'!`,
      myLangSet: (l) => `🌍 Mi idioma (UI): ${l} (24 idiomas)`,
      tgLangSet: (l) => `🎯 Idioma del contacto: ${l}`,
      crmSet: (t) => `🏷️ Estado CRM actualizado a '${t}'.`,
      toneSet: (t) => `💬 Tono de respuesta configurado en '${t}'.`,
      negoSet: (t) => `📦 ¡Plantilla '${t}' traducida automáticamente al chat!`,
    },
    "zh-TW": {
      pts: (n) => `${n}分`,
      match: (n) => `已配對 ${n} / 3`,
      saved: (n, arrow) => `已儲存 (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 Stage ${st} 通關！總計 ${sc}分 · 挑戰下一關吧！`,
      clearToast: (st, sc, cb) => `🎉 Stage ${st} 通關！（${sc}分 · 連擊 x${cb}）`,
      correct: (cb, add) => `✅ 正確！🔥 x${cb} 連擊（+${add}分）`,
      calcFull: (u, p, m) => `單件成本 ₩${u} · 預估利潤 ₩${p}（${m}%）`,
      calcSimple: (u) => `單件進貨成本 ₩${u}（輸入目標售價自動計算毛利率）`,
      fontFeed: (pct) => `🔤 學習字體大小：${pct}%`,
      fontVocab: (pct) => `🔤 單字本字體大小：${pct}%`,
      instantTts: (txt) => `🔊 0.00秒即時發音播放：${txt}`,
      lockedStage: (st) => `🔒 通關前一關即可自動解鎖 Stage ${st}！`,
      timerSet: (t) => `⏱️ 記憶遊戲限時已切換為 ${t} 模式。`,
      voicePlay: (g, sp) => `🔊 正在播放${g}語音 (${sp}x)`,
      tintSet: (c) => `🎨 玻璃色調已切換為「${c}」！`,
      myLangSet: (l) => `🌍 我的語言 (UI)：${l}（支援 24 種語言）`,
      tgLangSet: (l) => `🎯 對方語言：${l}`,
      crmSet: (t) => `🏷️ 廠商 CRM 狀態已更改為「${t}」。`,
      toneSet: (t) => `💬 回覆語氣已設為「${t}」。`,
      negoSet: (t) => `📦 已將「${t}」議價範本自動翻譯至輸入框！`,
    },
    pt: {
      pts: (n) => `${n} pts`,
      match: (n) => `${n} / 3 pares`,
      saved: (n, arrow) => `Salvos (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 Fase ${st} concluída! Total ${sc} pts · Tente a próxima fase!`,
      clearToast: (st, sc, cb) => `🎉 Fase ${st} concluída! (${sc} pts · Combo x${cb})`,
      correct: (cb, add) => `✅ Correto! 🔥 Combo x${cb} (+${add} pts)`,
      calcFull: (u, p, m) => `Custo unit. ₩${u} · Margem est. ₩${p} (${m}%)`,
      calcSimple: (u) => `Custo unitário ₩${u} (insira preço de venda para ver a margem)`,
      fontFeed: (pct) => `🔤 Tamanho da fonte: ${pct}%`,
      fontVocab: (pct) => `🔤 Fonte do vocabulário: ${pct}%`,
      instantTts: (txt) => `🔊 Pronúncia instantânea 0.00s: ${txt}`,
      lockedStage: (st) => `🔒 Conclua as fases anteriores para desbloquear a Fase ${st}!`,
      timerSet: (t) => `⏱️ Tempo do jogo definido para ${t}.`,
      voicePlay: (g, sp) => `🔊 Reproduzindo voz ${g} (${sp}x)`,
      tintSet: (c) => `🎨 Tom de vidro alterado para '${c}'!`,
      myLangSet: (l) => `🌍 Meu idioma (UI): ${l} (24 idiomas)`,
      tgLangSet: (l) => `🎯 Idioma do contato: ${l}`,
      crmSet: (t) => `🏷️ Status CRM alterado para '${t}'.`,
      toneSet: (t) => `💬 Tom de resposta definido como '${t}'.`,
      negoSet: (t) => `📦 Modelo '${t}' traduzido automaticamente no chat!`,
    },
    de: {
      pts: (n) => `${n} Pkt.`,
      match: (n) => `${n} / 3 Paare`,
      saved: (n, arrow) => `Gespeichert (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 Stufe ${st} geschafft! Gesamt ${sc} Pkt. · Nächste Stufe testen!`,
      clearToast: (st, sc, cb) => `🎉 Stufe ${st} geschafft! (${sc} Pkt. · Kombo x${cb})`,
      correct: (cb, add) => `✅ Richtig! 🔥 x${cb} Kombo (+${add} Pkt.)`,
      calcFull: (u, p, m) => `Stückkosten ₩${u} · Marge ₩${p} (${m}%)`,
      calcSimple: (u) => `Stückkosten ₩${u} (Verkaufspreis für Marge eingeben)`,
      fontFeed: (pct) => `🔤 Schriftgröße: ${pct}%`,
      fontVocab: (pct) => `🔤 Vokabel-Schriftgröße: ${pct}%`,
      instantTts: (txt) => `🔊 0,00s Sofort-Aussprache: ${txt}`,
      lockedStage: (st) => `🔒 Vorherige Stufen abschließen, um Stufe ${st} freizuschalten!`,
      timerSet: (t) => `⏱️ Spielzeit auf ${t} eingestellt.`,
      voicePlay: (g, sp) => `🔊 ${g}-Stimme wird abgespielt (${sp}x)`,
      tintSet: (c) => `🎨 Glastönung auf '${c}' geändert!`,
      myLangSet: (l) => `🌍 Meine Sprache (UI): ${l} (24 Sprachen)`,
      tgLangSet: (l) => `🎯 Partnersprache: ${l}`,
      crmSet: (t) => `🏷️ CRM-Status auf '${t}' geändert.`,
      toneSet: (t) => `💬 Antwortton auf '${t}' gesetzt.`,
      negoSet: (t) => `📦 Vorlage '${t}' automatisch in den Chat übersetzt!`,
    },
    ar: {
      pts: (n) => `${n} نقطة`,
      match: (n) => `تمت مطابقة ${n} / 3`,
      saved: (n, arrow) => `المحفوظات (${n})${arrow || ""}`,
      clearHint: (st, sc) => `🎉 تم اجتياز المرحلة ${st}! المجموع ${sc} نقطة · جرّب المرحلة التالية!`,
      clearToast: (st, sc, cb) => `🎉 تم اجتياز المرحلة ${st}! (${sc} نقطة · كومبو x${cb})`,
      correct: (cb, add) => `✅ صحيح! 🔥 كومبو x${cb} (+${add} نقطة)`,
      calcFull: (u, p, m) => `التكلفة للوحدة ₩${u} · الهامش المتوقع ₩${p} (${m}%)`,
      calcSimple: (u) => `التكلفة للوحدة ₩${u} (أدخل سعر البيع لحساب الهامش)`,
      fontFeed: (pct) => `🔤 حجم خط التعلم: ${pct}%`,
      fontVocab: (pct) => `🔤 حجم خط المفردات: ${pct}%`,
      instantTts: (txt) => `🔊 نطق فوري 0.00ث: ${txt}`,
      lockedStage: (st) => `🔒 أكمل المراحل السابقة لفتح المرحلة ${st}!`,
      timerSet: (t) => `⏱️ تم ضبط مؤقت لعبة الذاكرة على ${t}.`,
      voicePlay: (g, sp) => `🔊 تشغيل الصوت (${g}) بسرعة ${sp}x`,
      tintSet: (c) => `🎨 تم تغيير لون الزجاج إلى '${c}'!`,
      myLangSet: (l) => `🌍 لغتي (الواجهة): ${l} (يدعم 24 لغة)`,
      tgLangSet: (l) => `🎯 لغة الطرف الآخر: ${l}`,
      crmSet: (t) => `🏷️ تم تحديث حالة CRM إلى '${t}'.`,
      toneSet: (t) => `💬 تم ضبط نبرة الرد إلى '${t}'.`,
      negoSet: (t) => `📦 تم ترجمة قالب '${t}' تلقائياً في المحادثة!`,
    },
  };

  function translateDynamic(key, dict, lang) {
    const d = DYNAMIC_I18N[lang];
    if (!d) return null;
    let m;
    if ((m = key.match(/^📍 (\d+\/\d+) · (.+)$/))) {
      const sub = (dict && dict[m[2]]) || m[2];
      return `📍 ${m[1]} · ${sub}`;
    }
    if ((m = key.match(/^([\d,]+)점$/))) return d.pts(m[1]);
    if ((m = key.match(/^(\d+) \/ 3 매칭$/))) return d.match(m[1]);
    if ((m = key.match(/^저장됨 \((\d+)\)( ▾)?$/))) return d.saved(m[1], m[2]);
    if ((m = key.match(/^🎉 Stage (\d+) 클리어! 총 ([\d,]+)점 · 다음 단계를 눌러 도전해 보세요!$/))) return d.clearHint(m[1], m[2]);
    if ((m = key.match(/^🎉 Stage (\d+) 클리어! \(([\d,]+)점 · 콤보 x(\d+)\)$/))) return d.clearToast(m[1], m[2], m[3]);
    if ((m = key.match(/^✅ 정답! 🔥 x(\d+) 콤보 \(\+(\d+)점\)$/))) return d.correct(m[1], m[2]);
    if ((m = key.match(/^개당 입고가 ₩([\d,]+) · 예상 마진 ₩(-?[\d,]+) \((-?[\d.]+)%\)$/))) return d.calcFull(m[1], m[2], m[3]);
    if ((m = key.match(/^개당 원화 입고가 ₩([\d,]+) \(희망 판매가를 입력하면 마진율 자동 계산\)$/))) return d.calcSimple(m[1]);
    if ((m = key.match(/^🔤 학습 글씨 크기: (\d+)%$/))) return d.fontFeed(m[1]);
    if ((m = key.match(/^🔤 단어장 글씨 크기: (\d+)%$/))) return d.fontVocab(m[1]);
    if ((m = key.match(/^🔊 0\.00초 즉발 발음 재생: (.+)$/))) return d.instantTts(m[1]);
    if ((m = key.match(/^🔒 Stage (\d+)는 이전 단계를 클리어하면 자동 해금됩니다!$/))) return d.lockedStage(m[1]);
    if ((m = key.match(/^⏱️ 암기 게임 제한 시간을 (.+) 모드로 설정했습니다\.$/))) return d.timerSet((dict && dict[m[1]]) || m[1]);
    if ((m = key.match(/^🔊 (.+) 보이스 재생 중 \(([\d.]+)x\)$/))) return d.voicePlay((dict && dict[m[1]]) || m[1], m[2]);
    if ((m = key.match(/^🎨 유리 틴트를 '(.+)' 컬러로 변경했습니다!$/))) return d.tintSet((dict && dict[m[1]]) || m[1]);
    if ((m = key.match(/^🌍 내 언어\(UI\): (.+) \(총 24개국 지원\)$/))) return d.myLangSet((dict && dict[m[1]]) || m[1]);
    if ((m = key.match(/^🎯 상대 언어: (.+)$/))) return d.tgLangSet((dict && dict[m[1]]) || m[1]);
    if ((m = key.match(/^🏷️ 업체 CRM 상태를 '(.+)'\(으\)로 변경했습니다\.$/))) return d.crmSet((dict && dict[m[1]]) || m[1]);
    if ((m = key.match(/^💬 내 답장 말투를 '(.+)'로 설정했습니다\.$/))) return d.toneSet((dict && dict[m[1]]) || m[1]);
    if ((m = key.match(/^📦 '(.+)' 네고 문장을 입력창에 자동 변환했습니다!$/))) return d.negoSet((dict && dict[m[1]]) || m[1]);
    return null;
  }

  function translateStr(orig, dict, lang) {
    if (!orig || !KO_RE.test(orig)) return orig;
    const key = normStr(orig);
    if (!key) return orig;
    const translated =
      (PRICE_MAP[lang] && Object.prototype.hasOwnProperty.call(PRICE_MAP[lang], key) ? PRICE_MAP[lang][key] : null) ||
      (dict && Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : null) ||
      translateDynamic(key, dict, lang);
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
      if (el.hasAttribute("data-i18n-value") && "value" in el) {
        const srcVal = el.getAttribute("data-i18n-value") || "";
        if (srcVal) {
          const prevRendered = origValMap.get(el);
          const curVal = el.value;
          if (curVal === srcVal || (prevRendered !== undefined && curVal === prevRendered)) {
            const nextVal = lang === "ko" ? srcVal : translateStr(srcVal, dict, lang);
            origValMap.set(el, nextVal);
            if (curVal !== nextVal) el.value = nextVal;
          }
        }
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
      s.src = `./locales/${encodeURIComponent(lang)}.js?v=20261219d`;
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
    try {
      window.dispatchEvent(new CustomEvent("talktou:langchange", { detail: { lang: safeLang } }));
    } catch (_) {}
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

    const navRight = document.querySelector(".nav-right");
    if (navRight) {
      const themeBar = navRight.querySelector(".theme-bar");
      const menuBtn = navRight.querySelector(".nav-menu-btn");
      if (themeBar) {
        themeBar.insertAdjacentElement("afterend", switcher);
      } else if (menuBtn) {
        navRight.insertBefore(switcher, menuBtn);
      } else {
        navRight.appendChild(switcher);
      }
      return;
    }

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
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
  }

  function reapply() {
    if (isApplying || currentLang === "ko") return;
    isApplying = true;
    try {
      applyDocumentMeta(currentLang);
      applyToSubtree(document.body, currentLang);
    } finally {
      isApplying = false;
    }
  }

  function init() {
    injectStyles();
    mountSwitcher();
    const initial = detectInitialLang();
    updateSwitcherUI(initial);
    startObserver();
    setLanguage(initial, false);
  }

  window.TalktoUI18n = { LANGS, setLanguage, getLanguage: () => currentLang, detectInitialLang, reapply };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
