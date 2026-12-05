import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const DL_DIR = "C:\\Users\\PARK\\Downloads";
const FFMPEG = "C:\\Users\\PARK\\Documents\\하루성과 자동화\\bin\\ffmpeg.exe";
const WORK_DIR = "D:\\리얼리즘_구독\\magazine\\vol01\\flow_xray";
const CLIPS_DIR = path.join(WORK_DIR, "clips");
const FRAMES_DIR = path.join(WORK_DIR, "frames");
const INIT_IMG = "D:\\리얼리즘_구독\\magazine\\vol01\\assets\\singijeon_cutaway.jpg";
const FINAL_MP4 = "D:\\리얼리즘_구독\\magazine\\vol01\\assets\\singijeon_xray_full.mp4";

fs.mkdirSync(CLIPS_DIR, { recursive: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

function extractEndFrame(mp4Path, outPng) {
  execFileSync(FFMPEG, ["-y", "-sseof", "-0.12", "-i", mp4Path, "-vframes", "1", outPng], { stdio: "ignore" });
  console.log("EXTRACTED_END_FRAME:", outPng);
}

const PROMPTS = [
  {
    name: "clip01_fuse.mp4",
    text: `Exact first-frame visual lock: frame 0.0s must be a pixel-identical match in camera angle, scale, subject position, and lighting to the attached reference image of the Joseon Munjong Hwacha wooden rocket cart and Singijeon cutaway blueprint. Hyper-detailed Blender Cycles PBR 3D military engineering cutaway documentary render in 16:9 widescreen format, dark tactical studio lighting, brushed wood, hemp cord, authentic iron rims, strictly zero human faces.
From 0.0s to 0.6s, maintain the exact framing and lighting of the reference image with subtle atmospheric dust drift so the continuation is completely invisible. At 0.6s, BIG MAGIC TRANSITION (Half-Cutaway Laser Slice): a razor-sharp vertical cyan 3D CAD laser plane sweeps smoothly across the wooden 100-slot rocket launcher box, turning the outer wooden shell half-translucent X-Ray wireframe to expose the intricate 10-row zigzag ignition fuse network at the rear.
From 1.2s to 3.4s, bold amber-gold Korean 3D floating text "0.1초 시차" inside clean minimalist corner brackets appears cleanly in the upper dark space with generous margins. Simultaneously, bright golden-orange ignition sparks zip rapidly along the 10-row zigzag fuse, lighting row 1, row 2, and row 3 in crisp 0.1-second staggered sequence.
From 3.5s to 5.0s, the text and brackets vanish cleanly out of frame. The single physical camera glides smoothly inward toward a crystal-clear close-up of a single layered Hanji paper rocket propellant tube inside the cutaway box, strictly zero text, zero HUD lines, and zero arrows on the final frame.
Sound design: synchronized mechanical and physical Foley SFX only — crisp cyan laser hum, dry sizzling black-powder fuse sparks zipping in rapid staggered clicks. Strictly NO background music, NO speech, NO narration.`
  },
  {
    name: "clip02_chamber.mp4",
    text: `Exact first-frame visual lock: frame 0.0s must be a pixel-identical match in camera angle, scale, subject position, and lighting to the attached reference image showing the close-up of the layered Hanji paper Singijeon propellant chamber inside the cutaway wooden launcher. Hyper-detailed Blender Cycles PBR 3D military engineering cutaway documentary render in 16:9 widescreen format.
From 0.0s to 0.5s, hold exact camera angle, scale, and lighting with live sizzling fuse sparks entering the tube so the continuation is completely invisible. From 0.5s to 1.8s, the single physical camera smoothly glides alongside the cylindrical Hanji propellant tube as a Ballistic Layer Peel + X-Ray Spectrum Morph peels open the multi-layered compressed Korean Hanji paper walls, revealing dense black-powder propellant grains packed tightly inside.
From 1.5s to 3.5s, crisp cyan-gold Korean 3D floating text "지름 6.2cm" appears cleanly above the chamber with generous margins while the black powder ignites into a roaring, swirling high-pressure orange-gold combustion core glowing intensely through the X-Ray cross-section.
From 3.6s to 5.0s, all text and brackets vanish completely. The camera orbits smoothly downward along the glowing X-Ray chamber to frame the narrowed bottom exhaust nozzle clearly centered in the dark studio frame, strictly zero text, zero HUD lines, and zero arrows on screen.
Sound design: synchronized mechanical and physical Foley SFX only — deep pressurized combustion roar building inside the paper tube, crackling thermal expansion. Strictly NO background music, NO speech, NO narration.`
  },
  {
    name: "clip03_nozzle_launch.mp4",
    text: `Exact first-frame visual lock: frame 0.0s must be a pixel-identical match in camera angle, scale, subject position, and lighting to the attached reference image of the glowing X-Ray Singijeon propellant chamber and its narrowed bottom exhaust nozzle. Hyper-detailed Blender Cycles PBR 3D military engineering cutaway documentary render in 16:9 widescreen format.
From 0.0s to 0.5s, maintain the exact framing, lighting, and glowing internal combustion pressure so the continuation is completely invisible. From 0.5s to 2.2s, super-heated orange-white exhaust flame blasts violently downward through the constricted bottom nozzle, visualizing pure reaction thrust as electric-blue aerodynamic pressure arrows briefly trace the high-velocity jet.
From 2.2s to 5.0s, all pressure arrows vanish and the single physical camera pulls smoothly back and upward out of the X-Ray wooden Hwacha box as wave after wave of Singijeon bamboo rockets roar out of the 100-slot launcher in crisp staggered 0.1-second rows, leaving bright golden fire trails streaking into the dark night sky. By 4.0s to 5.0s, the camera locks smoothly onto one long 5.2-meter Daesingijeon rocket soaring steadily upward through the dark sky, strictly zero text, zero HUD lines, and zero arrows on screen.
Sound design: synchronized mechanical and physical Foley SFX only — intense rocket nozzle whoosh, rapid staggered volley of multiple rockets launching into the night air. Strictly NO background music, NO speech, NO narration.`
  },
  {
    name: "clip04_airburst.mp4",
    text: `Exact first-frame visual lock: frame 0.0s must be a pixel-identical match in camera angle, scale, subject position, and lighting to the attached reference image of the long 5.2-meter Joseon Daesingijeon bamboo rocket soaring through the dark night sky with a trailing flame. Hyper-detailed Blender Cycles PBR 3D military engineering cutaway documentary render in 16:9 widescreen format.
From 0.0s to 0.5s, keep the exact camera tracking velocity, framing, and flame glow so the continuation is completely invisible. From 0.5s to 2.5s, the single physical camera glides smoothly forward along the bamboo shaft to the front paper bomb warhead (Balhwatong) as a cyan X-Ray scan turns the casing translucent, revealing the rear propellant finishing burn and transferring a bright golden spark through the timed delay fuse directly into the front explosive chamber.
From 1.4s to 3.3s, bold amber-red Korean 3D floating text "15m 공중폭발" appears cleanly in the dark sky with generous margins, then vanishes completely before 3.5s.
From 3.6s to 5.0s, the front paper bomb warhead detonates high in the dark sky in a breathtaking, clean engineering-documentary radial shockwave ring and brilliant shower of golden-orange sparks, illuminating the dark clouds below, strictly zero text, zero HUD lines, and zero gore.
Sound design: synchronized mechanical and physical Foley SFX only — whistling high-speed bamboo flight, rapid internal fuse spark, then a sharp resonant mid-air detonation boom and crackling embers. Strictly NO background music, NO speech, NO narration.`
  }
];

async function attachStartFrame(page, imgPath) {
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);

  const getStartRect = async () => await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("button")).filter(b => b.getBoundingClientRect().top > window.innerHeight * 0.6 && b.getBoundingClientRect().width > 0);
    const byTxt = btns.find(b => (b.innerText || "").trim() === "시작" || (b.innerText || "").trim() === "Start");
    if (byTxt) { const r = byTxt.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    const swap = btns.find(b => /첫 번째 프레임|swap/i.test(b.getAttribute("aria-label") || ""));
    if (swap) {
      const sr = swap.getBoundingClientRect();
      const leftBtn = btns.find(b => {
        const r = b.getBoundingClientRect();
        return r.right <= sr.left + 8 && sr.left - r.right < 50 && r.width >= 34 && r.width <= 90;
      });
      if (leftBtn) { const r = leftBtn.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    }
    return null;
  });

  const startRect = await getStartRect();
  if (!startRect) throw new Error("ERR_NO_START_SLOT");

  await page.mouse.click(startRect.x, startRect.y, { label: "Open Start Frame picker" });
  await page.waitForTimeout(1000);

  const uploadBtn = await page.evaluate(() => {
    const scope = document.querySelector("[role='dialog'], [data-radix-popper-content-wrapper]") || document;
    const btns = Array.from(scope.querySelectorAll("button"))
      .filter(e => e.getBoundingClientRect().width > 0 && /미디어 업로드|업로드|upload/i.test(e.innerText || e.getAttribute("aria-label") || ""))
      .map(e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    return btns[btns.length - 1] || null;
  });
  if (!uploadBtn) throw new Error("ERR_NO_UPLOAD_BTN");

  const chooserPromise = page.waitForFileChooser({ timeout: 12000 });
  await page.mouse.click(uploadBtn.x, uploadBtn.y, { label: "Click upload" });
  const chooser = await chooserPromise;
  await chooser.setFiles(imgPath);
  console.log("UPLOADED_START_FRAME:", imgPath);

  await page.waitForTimeout(4500);
  for (let i = 0; i < 20; i++) {
    const busy = await page.evaluate(() => /업로드 중|uploading/i.test(document.body.innerText || ""));
    if (!busy) break;
    await page.waitForTimeout(1000);
  }
  await page.waitForTimeout(1000);

  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  const freshRect = await getStartRect();
  await page.mouse.click(freshRect.x, freshRect.y, { label: "Select uploaded frame" });
  await page.waitForTimeout(1200);

  const chosen = await page.evaluate(() => {
    const scope = document.querySelector("[role='dialog'], [data-radix-popper-content-wrapper], [role='listbox']") || document;
    const imgs = Array.from(scope.querySelectorAll("img"))
      .map(im => { const r = im.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), w: Math.round(r.width), top: Math.round(r.top), left: Math.round(r.left) }; })
      .filter(r => r.w >= 32 && r.w <= 110 && r.top > 70 && r.top < 820 && r.left > 180)
      .sort((a, b) => a.top - b.top);
    return imgs[0] || null;
  });
  if (!chosen) throw new Error("ERR_NO_CHOSEN_IMG");
  await page.mouse.click(chosen.x, chosen.y, { label: "Attach frame" });
  await page.waitForTimeout(900);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
}

const task = await taskSpace("Realism Vol01 Singijeon XRay", { profileId: "Profile 1" });
try {
  const page = task.page("p1");
  await page.goto("https://flow.google.com", { timeout: 30000 });
  await page.waitForTimeout(4500);

  // Create new project
  await page.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button, a, div[role='button']"))
      .find(el => /새 프로젝트|New project/i.test(el.innerText || el.getAttribute("aria-label") || ""));
    if (btn) btn.click();
  });
  await page.waitForTimeout(5000);

  // Configure settings: 동영상 · 프레임 · 가로 모드(16:9) · x1 · 5초
  await page.click('button[aria-label="설정 트리거"]', { label: "Open settings" });
  await page.waitForTimeout(900);
  await page.evaluate(() => {
    const clickExact = (targets) => {
      const els = Array.from(document.querySelectorAll("button, [role='tab'], [role='menuitem'], [role='option'], [role='radio']"));
      for (const t of targets) {
        const hit = els.find(e => (e.innerText || "").trim() === t);
        if (hit) { hit.click(); return t; }
      }
      return null;
    };
    clickExact(["동영상", "Video"]);
    clickExact(["프레임", "Frames"]);
    clickExact(["가로 모드", "가로형", "16:9", "Landscape"]);
    clickExact(["x1", "1"]);
  });
  await page.waitForTimeout(600);

  // Set duration slider to 5s
  for (let step = 0; step < 15; step++) {
    const cur = await page.evaluate(() => {
      const trig = document.querySelector('button[aria-label="설정 트리거"]');
      const txt = trig ? trig.innerText.replace(/\s+/g, " ").trim() : "";
      const m = txt.match(/(\d+)초/);
      const slider = document.querySelector('[role="slider"]') || document.querySelector('input[type="range"]');
      if (slider) slider.focus();
      return { txt, sec: m ? parseInt(m[1], 10) : null, hasSlider: !!slider };
    });
    if (cur.sec === 5 || !cur.hasSlider) break;
    await page.keyboard.press(cur.sec > 5 ? "ArrowLeft" : "ArrowRight");
    await page.waitForTimeout(200);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);

  const savedClips = [];
  let currentStartImg = INIT_IMG;

  for (let idx = 0; idx < PROMPTS.length; idx++) {
    const item = PROMPTS[idx];
    console.log(`=== STARTING CLIP ${idx + 1}/4: ${item.name} ===`);
    await attachStartFrame(page, currentStartImg);

    const tb = 'role:textbox[name="무엇을 만들고 싶으신가요?"]';
    await page.click(tb, { label: `Focus prompt ${item.name}` });
    await page.waitForTimeout(300);
    await page.keyboard.down("Control");
    await page.keyboard.press("a");
    await page.keyboard.up("Control");
    await page.keyboard.press("Backspace");
    await page.keyboard.insertText(item.text);
    await page.waitForTimeout(700);

    await page.click('button[aria-label="생성 시작"]', { label: `Generate ${item.name}` });
    await page.waitForTimeout(6000);

    let ready = false;
    for (let attempt = 0; attempt < 48; attempt++) {
      const st = await page.evaluate(() => {
        const badges = Array.from(document.querySelectorAll("div, span, p")).filter(el => (el.innerText || "").trim() === "360p");
        const bodyText = document.body.innerText || "";
        return {
          badges: badges.length,
          hasCaptcha: /captcha|로봇이 아닙니다|verify you are human/i.test(bodyText),
          hasErr: /생성하지 못했습니다|failed to generate|policy|violat/i.test(bodyText)
        };
      });
      if (st.hasCaptcha) throw new Error("CAPTCHA_DETECTED");
      if (st.hasErr) throw new Error("GEN_ERR_" + item.name);
      if (st.badges >= idx + 1) { ready = true; break; }
      await page.waitForTimeout(5000);
    }
    if (!ready) throw new Error("TIMEOUT_" + item.name);

    // Open newest card and download 720p (free upscale) or fallback 360p
    await page.evaluate(() => {
      const badges = Array.from(document.querySelectorAll("div, span, p")).filter(el => (el.innerText || "").trim() === "360p");
      if (badges.length) badges[0].parentElement.click();
    });
    await page.waitForTimeout(3000);

    const beforeFiles = new Set(fs.readdirSync(DL_DIR));
    await page.click('button[aria-label="미디어 다운로드"]', { label: `Download ${item.name}` });
    await page.waitForTimeout(900);
    const dlChoice = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll("[role='menuitem'], button"));
      const opt720 = items.find(el => /720p/i.test(el.innerText || ""));
      if (opt720) { opt720.click(); return "720p"; }
      const opt360 = items.find(el => /360p|원본/i.test(el.innerText || ""));
      if (opt360) { opt360.click(); return "360p"; }
      return null;
    });
    console.log("DL_CHOICE:", dlChoice);

    let newMp4 = null;
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(1500);
      const nowFiles = fs.readdirSync(DL_DIR).filter(f => f.endsWith(".mp4") && !beforeFiles.has(f));
      if (nowFiles.length) {
        nowFiles.sort((a, b) => fs.statSync(path.join(DL_DIR, b)).mtimeMs - fs.statSync(path.join(DL_DIR, a)).mtimeMs);
        newMp4 = path.join(DL_DIR, nowFiles[0]);
        break;
      }
    }
    if (!newMp4) throw new Error("DL_NOT_FOUND_" + item.name);

    const dst = path.join(CLIPS_DIR, item.name);
    fs.copyFileSync(newMp4, dst);
    savedClips.push(dst);
    console.log("SAVED_CLIP:", dst, fs.statSync(dst).size);

    const endPng = path.join(FRAMES_DIR, `end_0${idx + 1}.png`);
    extractEndFrame(dst, endPng);
    currentStartImg = endPng;

    await page.click('button[aria-label="이전 페이지로 이동하는 뒤로 버튼"]', { label: "Back to gallery" });
    await page.waitForTimeout(2000);
  }

  // Seamlessly stitch all 4 clips into final singijeon_xray_full.mp4 (normalized 1280x720 H.264)
  const listTxt = path.join(WORK_DIR, "concat.txt");
  fs.writeFileSync(listTxt, savedClips.map(p => `file '${p.replace(/\\/g, "/")}'`).join("\n"), "utf-8");
  execFileSync(FFMPEG, [
    "-y", "-f", "concat", "-safe", "0", "-i", listTxt,
    "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2",
    "-c:v", "libx264", "-preset", "fast", "-crf", "21", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart",
    FINAL_MP4
  ], { stdio: "ignore" });
  console.log("FINAL_STITCHED_XRAY_MP4:", FINAL_MP4, fs.statSync(FINAL_MP4).size);
} finally {
  // Always close EGO Lite window cleanly after completion to save RAM!
  await task.finish({ keep: [] });
}
