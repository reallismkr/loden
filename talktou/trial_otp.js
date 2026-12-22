/**
 * TalktoU — 1-Second Email OTP Free 3-Day Pro Trial Controller (Live API v3.6.13)
 * Powers both #trialModal (index.html) and inline auth card (login.html)
 * Supports 9 languages: ko, en, ja, th, es, zh-TW, pt, de, ar
 */
(function () {
  "use strict";

  const API_BASE = "https://iog-dm-translator-api.iog-dm-translator-api.workers.dev";
  const REQ_OTP_URL = API_BASE + "/api/trial/request-otp";
  const VERIFY_OTP_URL = API_BASE + "/api/trial/verify-otp";

  const I18N = {
    ko: {
      badge: "🎁 카드 등록 0원 · 1초 이메일 인증",
      title: "Pro 3일 무료 체험 키 받기",
      sub: "이메일로 6자리 코드만 인증하면 즉시 Pro 3일 무제한 키(최대 3대)를 발급해 드립니다.",
      emailLabel: "이메일 주소",
      emailPh: "name@example.com",
      btnSend: "이메일로 6자리 코드 받기",
      btnSending: "코드 발송 중...",
      codeLabel: "이메일로 받은 6자리 인증 코드",
      codePh: "6자리 숫자 입력 (예: 123456)",
      codeSentPrefix: "인증 코드를 보냈습니다:",
      btnVerify: "Pro 3일 무료 키 즉시 받기",
      btnVerifying: "인증 확인 중...",
      btnResend: "다시 보내기",
      btnChangeEmail: "이메일 변경",
      doneTitle: "🎉 Pro 3일 무료 키가 발급되었습니다!",
      keyLabel: "발급된 TalktoU Pro 체험 라이선스 키",
      btnCopy: "📋 라이선스 키 복사",
      btnCopied: "✓ 복사 완료!",
      expLabel: "무료 체험 만료 일시",
      doneGuide: "크롬 확장 또는 Windows PC 앱 우측 상단 PRO 버튼에 붙여넣으면 즉시 3일간 무제한(최대 3대)으로 이용하실 수 있습니다. 이메일로도 키를 보내드렸어요!",
      btnDownload: "📥 앱 설치하러 가기",
      close: "닫기",
      errInvalidEmail: "올바른 이메일 주소를 입력해 주세요.",
      errInvalidCode: "6자리 숫자 코드를 정확히 입력해 주세요.",
      errDisposable: "일회용·임시 이메일 주소는 사용할 수 없습니다. 평소 사용하시는 일반 이메일을 입력해 주세요.",
      errClaimed: "이미 Pro 3일 무료 체험 키를 수령하신 이메일입니다.",
      errOtpInvalid: "인증 코드가 일치하지 않습니다.",
      errOtpRemain: (n) => `인증 코드가 일치하지 않습니다. (남은 시도 횟수: ${n}회)`,
      errOtpExpired: "인증 코드가 만료되었거나 잠겼습니다. [다시 보내기]를 눌러 새 코드를 받아 주세요.",
      errRateLimit: "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.",
      errRateLimitSec: (sec) => `요청이 너무 많습니다. 약 ${sec}초 후 다시 시도해 주세요.`,
      errEmailSendFailed: "인증 메일 발송에 실패했습니다. 이메일 주소를 확인한 뒤 잠시 후 다시 시도해 주세요.",
      errServiceUnavailable: "현재 인증 서버가 일시 점검 중입니다. 잠시 후 다시 시도해 주세요.",
      errCopyFailed: "자동 복사에 실패했습니다. 위 라이선스 키를 직접 선택해 복사해 주세요.",
      errNetwork: "서버 연결에 실패했습니다. 잠시 후 다시 시도하거나 talktou@tolog.kr로 문의해 주세요.",
    },
    en: {
      badge: "🎁 No Card Needed · 1-Second Email Verification",
      title: "Get Your Free 3-Day Pro Trial Key",
      sub: "Verify a 6-digit code via email to unlock an instant 3-day unlimited Pro key (up to 3 devices).",
      emailLabel: "Email address",
      emailPh: "name@example.com",
      btnSend: "Send 6-Digit Code to Email",
      btnSending: "Sending code...",
      codeLabel: "6-digit verification code from email",
      codePh: "Enter 6 digits (e.g. 123456)",
      codeSentPrefix: "Verification code sent to:",
      btnVerify: "Get 3-Day Free Pro Key Now",
      btnVerifying: "Verifying...",
      btnResend: "Resend code",
      btnChangeEmail: "Change email",
      doneTitle: "🎉 Your 3-Day Free Pro Key is Ready!",
      keyLabel: "Your TalktoU Pro Trial License Key",
      btnCopy: "📋 Copy License Key",
      btnCopied: "✓ Copied!",
      expLabel: "Trial expires at",
      doneGuide: "Paste this key in the PRO button at the top-right of the Chrome extension or Windows PC app to enjoy 3 days of unlimited Pro (up to 3 devices). We also emailed you a copy!",
      btnDownload: "📥 Download App",
      close: "Close",
      errInvalidEmail: "Please enter a valid email address.",
      errInvalidCode: "Please enter the exact 6-digit numeric code.",
      errDisposable: "Disposable or temporary email addresses are not allowed. Please use a regular email address.",
      errClaimed: "This email address has already claimed the 3-day free Pro trial.",
      errOtpInvalid: "The verification code does not match.",
      errOtpRemain: (n) => `The verification code does not match. (${n} attempts remaining)`,
      errOtpExpired: "The code has expired or been locked. Please click [Resend code] for a new one.",
      errRateLimit: "Too many requests. Please wait a moment and try again.",
      errRateLimitSec: (sec) => `Too many requests. Please wait about ${sec}s and try again.`,
      errEmailSendFailed: "Failed to send the verification email. Please check your address and try again shortly.",
      errServiceUnavailable: "The verification service is temporarily unavailable. Please try again in a moment.",
      errCopyFailed: "Automatic copy failed. Please select and copy the license key above manually.",
      errNetwork: "Could not reach the server. Please try again shortly or contact talktou@tolog.kr.",
    },
    ja: {
      badge: "🎁 カード不要・1秒メール認証",
      title: "Pro 3日間無料キーを受け取る",
      sub: "メールの6桁コードを入力するだけで、3日間無制限のProキー（最大3台）を即時発行します。",
      emailLabel: "メールアドレス",
      emailPh: "name@example.com",
      btnSend: "メールで6桁コードを受け取る",
      btnSending: "送信中...",
      codeLabel: "メールに届いた6桁の認証コード",
      codePh: "6桁の数字を入力（例：123456）",
      codeSentPrefix: "認証コードを送信しました：",
      btnVerify: "Pro 3日間無料キーを即時発行",
      btnVerifying: "確認中...",
      btnResend: "再送信",
      btnChangeEmail: "メール変更",
      doneTitle: "🎉 Pro 3日間無料キーを発行しました！",
      keyLabel: "発行された TalktoU Pro 体験ライセンスキー",
      btnCopy: "📋 ライセンスキーをコピー",
      btnCopied: "✓ コピー完了！",
      expLabel: "無料体験の有効期限",
      doneGuide: "Chrome拡張またはWindows PCアプリ右上のPROボタンに貼り付けると、すぐに3日間無制限（最大3台）でご利用いただけます。メールにもキーをお送りしました！",
      btnDownload: "📥 アプリをインストール",
      close: "閉じる",
      errInvalidEmail: "正しいメールアドレスを入力してください。",
      errInvalidCode: "6桁の数字コードを正しく入力してください。",
      errDisposable: "使い捨てメールアドレスは利用できません。通常のメールアドレスをご入力ください。",
      errClaimed: "このメールアドレスはすでに3日間無料体験を受け取り済みです。",
      errOtpInvalid: "認証コードが一致しません。",
      errOtpRemain: (n) => `認証コードが一致しません。（残り試行回数：${n}回）`,
      errOtpExpired: "認証コードの期限が切れたかロックされました。「再送信」から新しいコードを取得してください。",
      errRateLimit: "リクエストが多すぎます。しばらくしてからもう一度お試しください。",
      errRateLimitSec: (sec) => `リクエストが多すぎます。約${sec}秒後にもう一度お試しください。`,
      errEmailSendFailed: "認証メールの送信に失敗しました。メールアドレスを確認のうえ、しばらくしてから再度お試しください。",
      errServiceUnavailable: "現在認証サービスが一時的に利用できません。しばらくしてからもう一度お試しください。",
      errCopyFailed: "自動コピーに失敗しました。上のライセンスキーを手動で選択してコピーしてください。",
      errNetwork: "サーバーに接続できませんでした。しばらくしてからお試しいただくか talktou@tolog.kr までご連絡ください。",
    },
    th: {
      badge: "🎁 ไม่ต้องผูกบัตร · ยืนยันอีเมลใน 1 วิ",
      title: "รับคีย์ทดลองใช้ Pro ฟรี 3 วัน",
      sub: "ยืนยันรหัส 6 หลักทางอีเมล รับคีย์ Pro ไม่จำกัด 3 วันทันที (ใช้ได้สูงสุด 3 เครื่อง)",
      emailLabel: "ที่อยู่อีเมล",
      emailPh: "name@example.com",
      btnSend: "ส่งรหัส 6 หลักไปยังอีเมล",
      btnSending: "กำลังส่งรหัส...",
      codeLabel: "รหัสยืนยัน 6 หลักที่ได้รับทางอีเมล",
      codePh: "กรอกตัวเลข 6 หลัก (เช่น 123456)",
      codeSentPrefix: "ส่งรหัสยืนยันแล้วไปที่:",
      btnVerify: "รับคีย์ Pro ฟรี 3 วันทันที",
      btnVerifying: "กำลังตรวจสอบ...",
      btnResend: "ส่งรหัสอีกครั้ง",
      btnChangeEmail: "เปลี่ยนอีเมล",
      doneTitle: "🎉 ออกคีย์ Pro ฟรี 3 วันเรียบร้อยแล้ว!",
      keyLabel: "คีย์ทดลองใช้ TalktoU Pro ของคุณ",
      btnCopy: "📋 คัดลอกไลเซนส์คีย์",
      btnCopied: "✓ คัดลอกแล้ว!",
      expLabel: "หมดอายุทดลองใช้",
      doneGuide: "วางคีย์นี้ที่ปุ่ม PRO มุมขวาบนของส่วนขยาย Chrome หรือแอป Windows PC เพื่อใช้งานไม่จำกัด 3 วันทันที (สูงสุด 3 เครื่อง) และเราส่งสำเนาไปที่อีเมลของคุณแล้ว!",
      btnDownload: "📥 ไปติดตั้งแอป",
      close: "ปิด",
      errInvalidEmail: "กรุณากรอกที่อยู่อีเมลให้ถูกต้อง",
      errInvalidCode: "กรุณากรอกรหัสตัวเลข 6 หลักให้ครบถ้วน",
      errDisposable: "ไม่สามารถใช้อีเมลชั่วคราวได้ กรุณาใช้อีเมลปกติของคุณ",
      errClaimed: "อีเมลนี้เคยรับสิทธิ์ทดลองใช้ Pro ฟรี 3 วันไปแล้ว",
      errOtpInvalid: "รหัสยืนยันไม่ถูกต้อง",
      errOtpRemain: (n) => `รหัสยืนยันไม่ถูกต้อง (เหลือโอกาสอีก ${n} ครั้ง)`,
      errOtpExpired: "รหัสหมดอายุหรือถูกล็อก กรุณากด [ส่งรหัสอีกครั้ง]",
      errRateLimit: "มีการส่งคำขอมากเกินไป กรุณารอสักครู่แล้วลองใหม่",
      errRateLimitSec: (sec) => `มีการส่งคำขอมากเกินไป กรุณารอประมาณ ${sec} วินาทีแล้วลองใหม่`,
      errEmailSendFailed: "ส่งอีเมลยืนยันไม่สำเร็จ กรุณาตรวจสอบที่อยู่อีเมลแล้วลองใหม่ในอีกสักครู่",
      errServiceUnavailable: "ระบบยืนยันไม่พร้อมใช้งานชั่วคราว กรุณาลองใหม่อีกครั้งในอีกสักครู่",
      errCopyFailed: "คัดลอกอัตโนมัติไม่สำเร็จ กรุณาเลือกและคัดลอกคีย์ด้านบนด้วยตนเอง",
      errNetwork: "เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ กรุณาลองใหม่หรือติดต่อ talktou@tolog.kr",
    },
    es: {
      badge: "🎁 Sin tarjeta · Verificación en 1 segundo",
      title: "Obtén tu clave Pro gratis de 3 días",
      sub: "Verifica un código de 6 dígitos por correo y recibe al instante tu clave Pro ilimitada por 3 días (hasta 3 dispositivos).",
      emailLabel: "Correo electrónico",
      emailPh: "name@example.com",
      btnSend: "Recibir código de 6 dígitos",
      btnSending: "Enviando código...",
      codeLabel: "Código de 6 dígitos recibido en tu correo",
      codePh: "Ingresa 6 dígitos (ej. 123456)",
      codeSentPrefix: "Código enviado a:",
      btnVerify: "Obtener clave Pro gratis de 3 días",
      btnVerifying: "Verificando...",
      btnResend: "Reenviar código",
      btnChangeEmail: "Cambiar correo",
      doneTitle: "🎉 ¡Tu clave Pro gratis de 3 días está lista!",
      keyLabel: "Clave de prueba TalktoU Pro",
      btnCopy: "📋 Copiar clave de licencia",
      btnCopied: "✓ ¡Copiado!",
      expLabel: "La prueba vence el",
      doneGuide: "Pega esta clave en el botón PRO arriba a la derecha de la extensión de Chrome o la app de Windows PC para disfrutar 3 días ilimitados (hasta 3 dispositivos). ¡También la enviamos a tu correo!",
      btnDownload: "📥 Instalar app",
      close: "Cerrar",
      errInvalidEmail: "Por favor, ingresa un correo electrónico válido.",
      errInvalidCode: "Ingresa el código numérico exacto de 6 dígitos.",
      errDisposable: "No se permiten correos temporales o desechables. Usa un correo habitual.",
      errClaimed: "Este correo ya reclamó la prueba gratuita de 3 días.",
      errOtpInvalid: "El código de verificación no coincide.",
      errOtpRemain: (n) => `El código no coincide. (Intentos restantes: ${n})`,
      errOtpExpired: "El código expiró o se bloqueó. Pulsa [Reenviar código] para pedir uno nuevo.",
      errRateLimit: "Demasiadas solicitudes. Espera un momento e inténtalo de nuevo.",
      errRateLimitSec: (sec) => `Demasiadas solicitudes. Espera unos ${sec} s e inténtalo de nuevo.`,
      errEmailSendFailed: "No se pudo enviar el correo de verificación. Revisa tu dirección e inténtalo de nuevo.",
      errServiceUnavailable: "El servicio de verificación no está disponible temporalmente. Inténtalo más tarde.",
      errCopyFailed: "Error al copiar automáticamente. Selecciona y copia la clave de licencia manualmente.",
      errNetwork: "Error de conexión con el servidor. Inténtalo de nuevo o escribe a talktou@tolog.kr.",
    },
    "zh-TW": {
      badge: "🎁 免綁卡 · 1 秒電子郵件驗證",
      title: "免費領取 Pro 3 天體驗序號",
      sub: "只需透過電子郵件驗證 6 位數驗證碼，立即獲得 3 天無限次 Pro 體驗序號（最多 3 台裝置）。",
      emailLabel: "電子郵件地址",
      emailPh: "name@example.com",
      btnSend: "寄送 6 位數驗證碼",
      btnSending: "寄送中...",
      codeLabel: "信箱收到的 6 位數驗證碼",
      codePh: "請輸入 6 位數字（例：123456）",
      codeSentPrefix: "驗證碼已寄送至：",
      btnVerify: "立即領取 Pro 3 天免費序號",
      btnVerifying: "驗證中...",
      btnResend: "重新寄送",
      btnChangeEmail: "更改信箱",
      doneTitle: "🎉 已成功核發 Pro 3 天免費序號！",
      keyLabel: "您的 TalktoU Pro 體驗授權序號",
      btnCopy: "📋 複製授權序號",
      btnCopied: "✓ 已複製！",
      expLabel: "免費體驗到期時間",
      doneGuide: "將此序號貼上至 Chrome 擴充功能或 Windows PC 版右上角的 PRO 按鈕，即可立即無限暢用 3 天（最多 3 台裝置）。我們也已同步寄送至您的信箱！",
      btnDownload: "📥 前往安裝",
      close: "關閉",
      errInvalidEmail: "請輸入有效的電子郵件地址。",
      errInvalidCode: "請正確輸入 6 位數數字驗證碼。",
      errDisposable: "無法使用免洗或臨時信箱，請改用一般常用電子郵件。",
      errClaimed: "此電子郵件已領取過 Pro 3 天免費體驗。",
      errOtpInvalid: "驗證碼不正確。",
      errOtpRemain: (n) => `驗證碼不正確。（剩餘嘗試次數：${n} 次）`,
      errOtpExpired: "驗證碼已過期或鎖定，請點擊「重新寄送」取得新驗證碼。",
      errRateLimit: "請求過於頻繁，請稍後再試。",
      errRateLimitSec: (sec) => `請求過於頻繁，請於約 ${sec} 秒後再試。`,
      errEmailSendFailed: "驗證郵件寄送失敗，請確認信箱地址後稍後再試。",
      errServiceUnavailable: "驗證服務暫時無法使用，請稍後再試。",
      errCopyFailed: "自動複製失敗，請手動選取上方的授權序號進行複製。",
      errNetwork: "無法連線至伺服器，請稍後再試或來信 talktou@tolog.kr。",
    },
    pt: {
      badge: "🎁 Sem cartão · Verificação em 1 segundo",
      title: "Receba sua chave Pro grátis de 3 dias",
      sub: "Verifique um código de 6 dígitos por e-mail para liberar sua chave Pro ilimitada de 3 dias (até 3 dispositivos).",
      emailLabel: "Endereço de e-mail",
      emailPh: "name@example.com",
      btnSend: "Receber código de 6 dígitos",
      btnSending: "Enviando código...",
      codeLabel: "Código de 6 dígitos enviado por e-mail",
      codePh: "Digite 6 dígitos (ex: 123456)",
      codeSentPrefix: "Código enviado para:",
      btnVerify: "Receber chave Pro grátis agora",
      btnVerifying: "Verificando...",
      btnResend: "Reenviar código",
      btnChangeEmail: "Trocar e-mail",
      doneTitle: "🎉 Sua chave Pro grátis de 3 dias foi emitida!",
      keyLabel: "Sua chave de teste TalktoU Pro",
      btnCopy: "📋 Copiar chave de licença",
      btnCopied: "✓ Copiado!",
      expLabel: "O teste expira em",
      doneGuide: "Cole esta chave no botão PRO no topo direito da extensão Chrome ou do app Windows PC para usar 3 dias ilimitados (até 3 dispositivos). Também enviamos uma cópia por e-mail!",
      btnDownload: "📥 Instalar app",
      close: "Fechar",
      errInvalidEmail: "Digite um endereço de e-mail válido.",
      errInvalidCode: "Digite exatamente o código numérico de 6 dígitos.",
      errDisposable: "E-mails temporários ou descartáveis não são permitidos. Use um e-mail regular.",
      errClaimed: "Este e-mail já resgatou o teste grátis de 3 dias do Pro.",
      errOtpInvalid: "O código de verificação não corresponde.",
      errOtpRemain: (n) => `Código incorreto. (Tentativas restantes: ${n})`,
      errOtpExpired: "Código expirado ou bloqueado. Clique em [Reenviar código] para solicitar um novo.",
      errRateLimit: "Muitas solicitações. Aguarde um momento e tente novamente.",
      errRateLimitSec: (sec) => `Muitas solicitações. Aguarde cerca de ${sec}s e tente novamente.`,
      errEmailSendFailed: "Falha ao enviar o e-mail de verificação. Verifique o endereço e tente novamente.",
      errServiceUnavailable: "O serviço de verificação está temporariamente indisponível. Tente novamente em breve.",
      errCopyFailed: "Falha na cópia automática. Selecione e copie a chave de licença acima manualmente.",
      errNetwork: "Falha ao conectar ao servidor. Tente novamente ou escreva para talktou@tolog.kr.",
    },
    de: {
      badge: "🎁 Ohne Karte · 1-Sekunden-E-Mail-Code",
      title: "3 Tage Pro kostenlos testen",
      sub: "Bestätige kurz einen 6-stelligen E-Mail-Code und erhalte sofort deinen 3-Tage-Pro-Key (bis zu 3 Geräte).",
      emailLabel: "E-Mail-Adresse",
      emailPh: "name@example.com",
      btnSend: "6-stelligen Code per E-Mail senden",
      btnSending: "Code wird gesendet...",
      codeLabel: "6-stelliger Bestätigungscode aus deiner E-Mail",
      codePh: "6 Ziffern eingeben (z. B. 123456)",
      codeSentPrefix: "Code gesendet an:",
      btnVerify: "3-Tage-Pro-Key sofort erhalten",
      btnVerifying: "Wird geprüft...",
      btnResend: "Code erneut senden",
      btnChangeEmail: "E-Mail ändern",
      doneTitle: "🎉 Dein 3-Tage-Pro-Key ist bereit!",
      keyLabel: "Dein TalktoU Pro Test-Lizenzschlüssel",
      btnCopy: "📋 Lizenzschlüssel kopieren",
      btnCopied: "✓ Kopiert!",
      expLabel: "Testzeitraum endet am",
      doneGuide: "Füge diesen Key oben rechts über den PRO-Button in der Chrome-Erweiterung oder Windows-PC-App ein, um 3 Tage unbegrenzt (bis zu 3 Geräte) zu nutzen. Eine Kopie wurde auch per E-Mail gesendet!",
      btnDownload: "📥 App installieren",
      close: "Schließen",
      errInvalidEmail: "Bitte gib eine gültige E-Mail-Adresse ein.",
      errInvalidCode: "Bitte gib den 6-stelligen Zahlencode korrekt ein.",
      errDisposable: "Wegwerf- oder temporäre E-Mail-Adressen sind nicht zulässig. Bitte nutze eine reguläre E-Mail.",
      errClaimed: "Für diese E-Mail-Adresse wurde der 3-Tage-Pro-Test bereits beansprucht.",
      errOtpInvalid: "Der Bestätigungscode stimmt nicht überein.",
      errOtpRemain: (n) => `Falscher Code. (Verbleibende Versuche: ${n})`,
      errOtpExpired: "Der Code ist abgelaufen oder gesperrt. Klicke auf [Code erneut senden].",
      errRateLimit: "Zu viele Anfragen. Bitte warte kurz und versuche es erneut.",
      errRateLimitSec: (sec) => `Zu viele Anfragen. Bitte warte ca. ${sec} Sek. und versuche es erneut.`,
      errEmailSendFailed: "Bestätigungs-E-Mail konnte nicht gesendet werden. Bitte prüfe deine Adresse und versuche es erneut.",
      errServiceUnavailable: "Der Bestätigungsdienst ist vorübergehend nicht verfügbar. Bitte versuche es gleich erneut.",
      errCopyFailed: "Automatisches Kopieren fehlgeschlagen. Bitte markiere und kopiere den Lizenzschlüssel oben manuell.",
      errNetwork: "Verbindung zum Server fehlgeschlagen. Bitte versuche es später oder schreibe an talktou@tolog.kr.",
    },
    ar: {
      badge: "🎁 بدون بطاقة · تحقق بالبريد في ثانية",
      title: "احصل على مفتاح Pro مجاني لـ 3 أيام",
      sub: "أكّد رمزاً من 6 أرقام عبر بريدك لتحصل فوراً على مفتاح Pro غير محدود لـ 3 أيام (حتى 3 أجهزة).",
      emailLabel: "البريد الإلكتروني",
      emailPh: "name@example.com",
      btnSend: "إرسال رمز من 6 أرقام للبريد",
      btnSending: "جاري الإرسال...",
      codeLabel: "رمز التحقق المكون من 6 أرقام من بريدك",
      codePh: "أدخل 6 أرقام (مثال: 123456)",
      codeSentPrefix: "تم إرسال الرمز إلى:",
      btnVerify: "احصل على مفتاح Pro لـ 3 أيام الآن",
      btnVerifying: "جاري التحقق...",
      btnResend: "إعادة الإرسال",
      btnChangeEmail: "تغيير البريد",
      doneTitle: "🎉 تم إصدار مفتاح Pro المجاني لـ 3 أيام!",
      keyLabel: "مفتاح ترخيص TalktoU Pro التجريبي",
      btnCopy: "📋 نسخ مفتاح الترخيص",
      btnCopied: "✓ تم النسخ!",
      expLabel: "تاريخ انتهاء التجربة",
      doneGuide: "الصق هذا المفتاح في زر PRO أعلى يمين إضافة Chrome أو تطبيق Windows PC للاستمتاع بـ 3 أيام غير محدودة (حتى 3 أجهزة). أرسلنا نسخة إلى بريدك أيضاً!",
      btnDownload: "📥 تثبيت التطبيق",
      close: "إغلاق",
      errInvalidEmail: "يرجى إدخال عنوان بريد إلكتروني صحيح.",
      errInvalidCode: "يرجى إدخال الرمز الرقمي المكون من 6 أرقام بدقة.",
      errDisposable: "لا يُسمح بعناوين البريد المؤقتة. يرجى استخدام بريدك العادي.",
      errClaimed: "لقد حصل هذا البريد بالفعل على التجربة المجانية لـ 3 أيام.",
      errOtpInvalid: "رمز التحقق غير متطابق.",
      errOtpRemain: (n) => `رمز التحقق غير متطابق. (المحاولات المتبقية: ${n})`,
      errOtpExpired: "انتهت صلاحية الرمز أو تم قفله. اضغط على [إعادة الإرسال] لطلب رمز جديد.",
      errRateLimit: "طلبات كثيرة جداً. يرجى الانتظار قليلاً ثم المحاولة مجدداً.",
      errRateLimitSec: (sec) => `طلبات كثيرة جداً. يرجى الانتظار نحو ${sec} ثانية ثم المحاولة مجدداً.`,
      errEmailSendFailed: "تعذر إرسال بريد التحقق. يرجى التأكد من صحة البريد الإلكتروني والمحاولة لاحقاً.",
      errServiceUnavailable: "خدمة التحقق غير متاحة مؤقتاً. يرجى المحاولة بعد قليل.",
      errCopyFailed: "فشل النسخ التلقائي. يرجى تحديد مفتاح الترخيص أعلاه ونسخه يدوياً.",
      errNetwork: "تعذر الاتصال بالخادم. يرجى المحاولة لاحقاً أو مراسلتنا عبر talktou@tolog.kr.",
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

  function getUtmPayload() {
    let raw = null;
    try {
      if (window.TalktoUUtm && typeof window.TalktoUUtm.get === "function") {
        raw = window.TalktoUUtm.get();
      } else {
        const s = sessionStorage.getItem("talktou_utm_v1") || localStorage.getItem("talktou_utm_last_v1");
        if (s) raw = JSON.parse(s);
      }
    } catch (_) {}
    const out = {};
    if (raw && typeof raw === "object") {
      if (raw.utm_source) out.utm_source = String(raw.utm_source).slice(0, 64);
      if (raw.utm_medium) out.utm_medium = String(raw.utm_medium).slice(0, 64);
      if (raw.utm_campaign) out.utm_campaign = String(raw.utm_campaign).slice(0, 64);
    }
    try {
      out.source_page = (window.location.pathname || "/").slice(0, 120);
    } catch (_) {}
    return out;
  }

  function trackOtpEvent(name) {
    try {
      if (window.TalktoUUtm && typeof window.TalktoUUtm.track === "function") {
        window.TalktoUUtm.track(name);
      }
    } catch (_) {}
  }

  function formatExpiry(iso, lang) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return String(iso);
      return new Intl.DateTimeFormat(lang === "zh-TW" ? "zh-TW" : lang, {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
      }).format(d);
    } catch (_) {
      return String(iso);
    }
  }

  function mapError(t, status, data) {
    const code = String((data && (data.code || data.error_code || (typeof data.error === "string" ? data.error : ""))) || "").toUpperCase();
    if (code === "DISPOSABLE_EMAIL") return t.errDisposable;
    if (code === "ALREADY_CLAIMED" || code === "ALREADY_USED") return t.errClaimed;
    if (code === "OTP_EXPIRED" || code === "OTP_LOCKED") return t.errOtpExpired;
    if (code === "OTP_INVALID") {
      const rem = data && (data.remaining_attempts ?? data.attempts_left);
      if (typeof rem === "number" && rem >= 0) return t.errOtpRemain(rem);
      return t.errOtpInvalid;
    }
    if (code === "EMAIL_SEND_FAILED") return t.errEmailSendFailed;
    if (code === "SERVICE_UNAVAILABLE" || status === 503) return t.errServiceUnavailable;
    if (code === "RATE_LIMITED" || status === 429) {
      const retry = Number(data && data.retry_after);
      if (Number.isFinite(retry) && retry > 0) return t.errRateLimitSec(Math.ceil(retry));
      return t.errRateLimit;
    }
    if (code === "INVALID_EMAIL") return t.errInvalidEmail;
    return (data && data.message) || t.errNetwork;
  }

  function copyText(text, onOk, onFail) {
    const fallback = () => {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;top:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, text.length);
        const ok = document.execCommand("copy");
        ta.remove();
        if (ok) {
          if (onOk) onOk();
          return true;
        }
        if (onFail) onFail();
        return false;
      } catch (_) {
        if (onFail) onFail();
        return false;
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => {
        if (onOk) onOk();
        return true;
      }).catch(() => fallback());
    }
    return Promise.resolve(fallback());
  }

  function injectStyles() {
    if (document.getElementById("ttTrialOtpStyle")) return;
    const style = document.createElement("style");
    style.id = "ttTrialOtpStyle";
    style.textContent = `
      .tt-otp-backdrop {
        position: fixed; inset: 0; z-index: 9994;
        display: none; align-items: center; justify-content: center; padding: 16px;
        background: rgba(6, 8, 15, 0.70);
        backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
      }
      .tt-otp-backdrop.open { display: flex; }
      .tt-otp-dialog {
        width: min(468px, 94vw); max-height: 92vh; overflow-y: auto;
        border-radius: 26px; padding: 26px 24px 24px; position: relative;
        background: var(--oc-bg, rgba(13, 18, 32, 0.96));
        border: 1.5px solid transparent;
        background-image:
          linear-gradient(175deg, rgba(15, 23, 42, 0.96), var(--oc-bg, rgba(13, 18, 32, 0.98))),
          linear-gradient(135deg, #fb923c 0%, #ec4899 42%, #8b5cf6 74%, #38bdf8 100%);
        background-origin: border-box;
        background-clip: padding-box, border-box;
        box-shadow: 0 28px 72px rgba(0, 0, 0, 0.52);
        color: var(--text, #f8fafc);
      }
      html[data-theme="light"] .tt-otp-dialog {
        background-image:
          linear-gradient(175deg, rgba(255, 255, 255, 0.98), rgba(248, 250, 252, 0.98)),
          linear-gradient(135deg, #fb923c 0%, #ec4899 42%, #8b5cf6 74%, #38bdf8 100%);
      }
      .tt-otp-x {
        position: absolute; top: 14px; right: 14px;
        width: 32px; height: 32px; border-radius: 50%;
        border: 1px solid var(--border); background: var(--surface);
        color: var(--text); font-size: 16px; font-weight: 800;
        display: grid; place-items: center; cursor: pointer;
      }
      html[dir="rtl"] .tt-otp-x { right: auto; left: 14px; }
      .tt-otp-x:hover { border-color: var(--border-glow); color: var(--accent-2); }

      .tt-otp-widget { display: flex; flex-direction: column; gap: 12px; }
      .tt-otp-badge {
        display: inline-flex; align-items: center; align-self: flex-start; gap: 6px;
        padding: 4px 11px; border-radius: 999px; font-size: 11.5px; font-weight: 850;
        background: linear-gradient(135deg, rgba(251,146,60,0.18), rgba(236,72,153,0.20));
        border: 1px solid rgba(244, 114, 182, 0.42); color: var(--text);
      }
      .tt-otp-title { font-size: 21px; font-weight: 900; letter-spacing: -0.025em; line-height: 1.28; margin: 0; }
      .tt-otp-sub { font-size: 13.4px; color: var(--muted); line-height: 1.55; margin: 0; word-break: keep-all; }
      .tt-otp-lbl { display: block; font-size: 12px; font-weight: 750; color: var(--muted); margin-bottom: 5px; }
      .tt-otp-inp {
        width: 100%; padding: 12px 14px; border-radius: 13px;
        background: var(--inp-bg); border: 1px solid var(--border);
        color: var(--text); font-size: 14.5px; outline: none;
        transition: border-color 0.16s ease;
      }
      .tt-otp-inp:focus { border-color: var(--accent); }
      .tt-otp-inp.code-inp {
        text-align: center; font-size: 22px; font-weight: 900; letter-spacing: 0.28em;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      }
      .tt-otp-sent-bar {
        padding: 9px 12px; border-radius: 12px; font-size: 12.2px;
        background: var(--accent-soft); border: 1px solid var(--border-glow); color: var(--text);
        word-break: break-all;
      }
      .tt-otp-btn {
        width: 100%; padding: 13px 16px; border-radius: 13px; border: none;
        background: linear-gradient(135deg, #fb923c 0%, #ec4899 52%, #7c3aed 100%);
        color: #fff; font-size: 14.2px; font-weight: 850; cursor: pointer;
        box-shadow: 0 10px 24px rgba(236, 72, 153, 0.30);
        transition: transform 0.14s ease, opacity 0.14s ease;
      }
      .tt-otp-btn:hover:not(:disabled) { transform: translateY(-1px); }
      .tt-otp-btn:disabled { opacity: 0.62; cursor: not-allowed; }
      .tt-otp-btn.primary {
        background: var(--accent-btn-grad, linear-gradient(135deg, #2563eb 0%, #3b82f6 55%, #4f46e5 100%));
        box-shadow: 0 10px 24px var(--accent-glow);
      }
      .tt-otp-btn.copied { background: var(--green, #059669); box-shadow: 0 8px 20px rgba(5,150,105,0.32); }
      .tt-otp-row-links {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
      }
      .tt-otp-link-btn {
        background: none; border: none; padding: 4px 2px; color: var(--accent-2);
        font-size: 12.4px; font-weight: 750; cursor: pointer; text-decoration: underline;
      }
      .tt-otp-msg {
        display: none; padding: 10px 12px; border-radius: 12px;
        font-size: 12.6px; line-height: 1.5; word-break: keep-all;
      }
      .tt-otp-msg.err { display: block; background: rgba(248, 113, 113, 0.16); border: 1px solid rgba(248,113,113,0.42); color: var(--red, #f87171); }
      .tt-otp-msg.ok  { display: block; background: rgba(52, 211, 153, 0.14); border: 1px solid rgba(52,211,153,0.40); color: var(--green, #34d399); }
      .tt-otp-key-box {
        padding: 15px 14px; border-radius: 15px; text-align: center;
        background: var(--surface); border: 1.5px solid var(--border-glow);
      }
      .tt-otp-key-lbl { font-size: 11.4px; font-weight: 750; color: var(--muted); margin-bottom: 6px; }
      .tt-otp-key-val {
        font-size: 20px; font-weight: 900; letter-spacing: 0.06em; color: var(--accent-2);
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        word-break: break-all; user-select: all; direction: ltr; unicode-bidi: isolate;
      }
      .tt-otp-exp { font-size: 12.2px; color: var(--muted); text-align: center; }
      .tt-otp-exp strong { color: var(--text); }
      .tt-otp-guide {
        padding: 12px 13px; border-radius: 13px; font-size: 12.5px; line-height: 1.58;
        background: var(--accent-soft); border: 1px solid var(--border-glow); color: var(--text);
        word-break: keep-all;
      }
      .tt-otp-dl-link {
        display: block; text-align: center; padding: 11px 14px; border-radius: 12px;
        border: 1px solid var(--border); background: var(--surface); color: var(--text);
        font-size: 13px; font-weight: 800; text-decoration: none;
      }
      .tt-otp-dl-link:hover { border-color: var(--border-glow); color: var(--accent-2); }
    `;
    document.head.appendChild(style);
  }

  function createWidget(container, opts) {
    injectStyles();
    const state = { step: 1, email: "", key: "", expiresAt: "", busy: false, copyTimer: null };
    container.setAttribute("data-i18n-skip", "1");

    const root = document.createElement("div");
    root.className = "tt-otp-widget";
    root.innerHTML = `
      <span class="tt-otp-badge" data-el="badge"></span>
      <h3 class="tt-otp-title" data-el="title"></h3>
      <p class="tt-otp-sub" data-el="sub"></p>

      <div data-step="1">
        <label class="tt-otp-lbl" data-el="emailLabel"></label>
        <input type="email" class="tt-otp-inp" data-el="emailInp" autocomplete="email" />
        <button type="button" class="tt-otp-btn" data-el="btnSend" style="margin-top:10px;"></button>
      </div>

      <div data-step="2" style="display:none;">
        <div class="tt-otp-sent-bar"><span data-el="sentPrefix"></span> <strong data-el="sentEmail"></strong></div>
        <div style="margin-top:10px;">
          <label class="tt-otp-lbl" data-el="codeLabel"></label>
          <input type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" class="tt-otp-inp code-inp" data-el="codeInp" />
        </div>
        <button type="button" class="tt-otp-btn" data-el="btnVerify" style="margin-top:10px;"></button>
        <div class="tt-otp-row-links" style="margin-top:6px;">
          <button type="button" class="tt-otp-link-btn" data-el="btnResend"></button>
          <button type="button" class="tt-otp-link-btn" data-el="btnChangeEmail"></button>
        </div>
      </div>

      <div data-step="3" style="display:none;flex-direction:column;gap:10px;">
        <div class="tt-otp-key-box">
          <div class="tt-otp-key-lbl" data-el="keyLabel"></div>
          <div class="tt-otp-key-val" data-el="keyVal"></div>
        </div>
        <button type="button" class="tt-otp-btn primary" data-el="btnCopy"></button>
        <div class="tt-otp-exp"><span data-el="expLabel"></span>: <strong data-el="expVal"></strong></div>
        <div class="tt-otp-guide" data-el="doneGuide"></div>
        ${opts && opts.showDownloadLink ? '<a class="tt-otp-dl-link" href="./#download" data-el="btnDownload"></a>' : ""}
      </div>

      <div class="tt-otp-msg" data-el="msg" role="status"></div>
    `;
    container.innerHTML = "";
    container.appendChild(root);

    const q = (name) => root.querySelector(`[data-el="${name}"]`);
    const s1 = root.querySelector('[data-step="1"]');
    const s2 = root.querySelector('[data-step="2"]');
    const s3 = root.querySelector('[data-step="3"]');

    function setMsg(kind, text) {
      const m = q("msg");
      if (!text) { m.className = "tt-otp-msg"; m.textContent = ""; return; }
      m.className = "tt-otp-msg " + kind;
      m.textContent = text;
    }

    function renderTexts() {
      const lang = getLang();
      const t = I18N[lang] || I18N.ko;
      q("badge").textContent = t.badge;
      q("title").textContent = state.step === 3 ? t.doneTitle : t.title;
      q("sub").textContent = t.sub;
      q("sub").style.display = state.step === 3 ? "none" : "block";
      q("emailLabel").textContent = t.emailLabel;
      q("emailInp").placeholder = t.emailPh;
      q("btnSend").textContent = state.busy ? t.btnSending : t.btnSend;
      q("codeLabel").textContent = t.codeLabel;
      q("codeInp").placeholder = t.codePh;
      q("sentPrefix").textContent = t.codeSentPrefix;
      q("sentEmail").textContent = state.email;
      q("btnVerify").textContent = state.busy ? t.btnVerifying : t.btnVerify;
      q("btnResend").textContent = t.btnResend;
      q("btnChangeEmail").textContent = t.btnChangeEmail;
      q("keyLabel").textContent = t.keyLabel;
      q("keyVal").textContent = state.key;
      if (!q("btnCopy").classList.contains("copied")) q("btnCopy").textContent = t.btnCopy;
      q("expLabel").textContent = t.expLabel;
      q("expVal").textContent = formatExpiry(state.expiresAt, lang);
      q("doneGuide").textContent = t.doneGuide;
      const dl = q("btnDownload");
      if (dl) dl.textContent = t.btnDownload;

      s1.style.display = state.step === 1 ? "block" : "none";
      s2.style.display = state.step === 2 ? "block" : "none";
      s3.style.display = state.step === 3 ? "flex" : "none";
    }

    async function requestOtp(isResend) {
      if (state.busy) return;
      const lang = getLang();
      const t = I18N[lang] || I18N.ko;
      const email = (isResend ? state.email : q("emailInp").value).trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setMsg("err", t.errInvalidEmail);
        return;
      }
      state.email = email;
      state.busy = true;
      q("btnSend").disabled = true;
      q("btnResend").disabled = true;
      q("btnChangeEmail").disabled = true;
      setMsg("", "");
      renderTexts();
      try {
        const res = await fetch(REQ_OTP_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.assign({ email, lang }, getUtmPayload())),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok === false) {
          setMsg("err", mapError(t, res.status, data));
          return;
        }
        state.step = 2;
        q("codeInp").value = "";
        setMsg("ok", `${t.codeSentPrefix} ${email}`);
        trackOtpEvent("trial_otp_sent");
        renderTexts();
        setTimeout(() => q("codeInp").focus(), 60);
      } catch (_) {
        setMsg("err", t.errNetwork);
      } finally {
        state.busy = false;
        q("btnSend").disabled = false;
        q("btnResend").disabled = false;
        q("btnChangeEmail").disabled = false;
        renderTexts();
      }
    }

    async function verifyOtp() {
      if (state.busy) return;
      const lang = getLang();
      const t = I18N[lang] || I18N.ko;
      const code = (q("codeInp").value || "").replace(/\D/g, "").trim();
      if (code.length !== 6) {
        setMsg("err", t.errInvalidCode);
        return;
      }
      state.busy = true;
      q("btnVerify").disabled = true;
      q("btnResend").disabled = true;
      q("btnChangeEmail").disabled = true;
      setMsg("", "");
      renderTexts();
      try {
        const res = await fetch(VERIFY_OTP_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.assign({ email: state.email, code, lang }, getUtmPayload())),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.ok === false) {
          setMsg("err", mapError(t, res.status, data));
          return;
        }
        state.key = String(data.license_key || data.key || "");
        state.expiresAt = String(data.expires_at || "");
        state.step = 3;
        setMsg("", "");
        trackOtpEvent("trial_otp_verified");
        renderTexts();
      } catch (_) {
        setMsg("err", t.errNetwork);
      } finally {
        state.busy = false;
        q("btnVerify").disabled = false;
        q("btnResend").disabled = false;
        q("btnChangeEmail").disabled = false;
        renderTexts();
      }
    }

    q("btnSend").addEventListener("click", () => requestOtp(false));
    q("emailInp").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); requestOtp(false); } });
    q("btnVerify").addEventListener("click", verifyOtp);
    q("codeInp").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); verifyOtp(); } });
    q("codeInp").addEventListener("input", () => { q("codeInp").value = q("codeInp").value.replace(/\D/g, "").slice(0, 6); });
    q("btnResend").addEventListener("click", () => requestOtp(true));
    q("btnChangeEmail").addEventListener("click", () => {
      if (state.busy) return;
      state.step = 1;
      setMsg("", "");
      renderTexts();
      setTimeout(() => q("emailInp").focus(), 40);
    });
    q("btnCopy").addEventListener("click", () => {
      if (!state.key) return;
      const btn = q("btnCopy");
      copyText(state.key, () => {
        const t = I18N[getLang()] || I18N.ko;
        btn.classList.add("copied");
        btn.textContent = t.btnCopied;
        setMsg("", "");
        trackOtpEvent("trial_key_copied");
        if (state.copyTimer) clearTimeout(state.copyTimer);
        state.copyTimer = setTimeout(() => {
          btn.classList.remove("copied");
          btn.textContent = (I18N[getLang()] || I18N.ko).btnCopy;
        }, 2200);
      }, () => {
        const t = I18N[getLang()] || I18N.ko;
        setMsg("err", t.errCopyFailed);
      });
    });

    window.addEventListener("talktou:langchange", renderTexts);
    renderTexts();

    return {
      focusFirst() {
        if (state.step === 1) setTimeout(() => q("emailInp").focus(), 50);
        else if (state.step === 2) setTimeout(() => q("codeInp").focus(), 50);
      },
      refresh: renderTexts,
    };
  }

  let modalBackdrop = null;
  let modalWidget = null;

  function ensureModal() {
    if (modalBackdrop) return;
    injectStyles();
    modalBackdrop = document.createElement("div");
    modalBackdrop.id = "trialModal";
    modalBackdrop.className = "tt-otp-backdrop";
    modalBackdrop.setAttribute("role", "dialog");
    modalBackdrop.setAttribute("aria-modal", "true");
    modalBackdrop.setAttribute("aria-hidden", "true");
    modalBackdrop.setAttribute("data-i18n-skip", "1");
    modalBackdrop.innerHTML = `
      <div class="tt-otp-dialog">
        <button type="button" class="tt-otp-x" id="btnCloseTrialModal" aria-label="Close">×</button>
        <div id="trialModalBody"></div>
      </div>
    `;
    document.body.appendChild(modalBackdrop);
    modalWidget = createWidget(modalBackdrop.querySelector("#trialModalBody"), { showDownloadLink: false });

    modalBackdrop.addEventListener("click", (e) => { if (e.target === modalBackdrop) closeModal(); });
    modalBackdrop.querySelector("#btnCloseTrialModal").addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalBackdrop && modalBackdrop.classList.contains("open")) closeModal();
    });
  }

  function openModal() {
    ensureModal();
    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    if (modalWidget) {
      modalWidget.refresh();
      modalWidget.focusFirst();
    }
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
  }

  function mountInline(el) {
    if (!el) return null;
    return createWidget(el, { showDownloadLink: true });
  }

  function bindGlobalTriggers() {
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("#btnOpenTrialModal, [data-open-trial-modal]") : null;
      if (!btn) return;
      e.preventDefault();
      openModal();
    });
    const inlineHost = document.getElementById("trialLoginMount");
    if (inlineHost) mountInline(inlineHost);
  }

  window.TalktoUTrialOtp = { openModal, closeModal, mountInline };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindGlobalTriggers);
  } else {
    bindGlobalTriggers();
  }
})();
