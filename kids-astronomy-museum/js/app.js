/**
 * 摸摸科学岛 · 深空展厅主控
 * 吸引屏 / 分龄 / 大厅 / 五展区导航 / 勋章 / 待机归位
 * 返回大厅：单击即回。家长角：长按（见 family.js）。
 */
(() => {
  const IDLE_TIMEOUT_MS = 90000;
  let idleTimer = null, currentZone = null, celebrationShown = false;
  let zoneCleanup = null;
  const earnedBadges = new Set();

  const attractScreen = document.getElementById("attract-screen");
  const startBtn = document.getElementById("start-journey-btn");
  const hubScreen = document.getElementById("hub-screen");
  const activityScreen = document.getElementById("activity-screen");
  const activityMount = document.getElementById("activity-mount");
  const btnHome = document.getElementById("btn-home");
  const brandBadge = document.getElementById("brand-badge");
  const celebrationModal = document.getElementById("celebration-modal");

  document.getElementById("mascot-svg-wrap").innerHTML = SpaceArt.mascotSVG();
  document.getElementById("attract-saturn").innerHTML = SpaceArt.planetSVG("saturn");
  document.getElementById("attract-earth").innerHTML = SpaceArt.planetSVG("earth");
  const icons = SpaceArt.hubIcons();
  Object.keys(icons).forEach((key) => {
    const el = document.getElementById(`hub-art-${key}`);
    if (el) el.innerHTML = icons[key];
  });

  // ---------- 背景星空 + 前景粒子（fx 层在弹窗之下，见 museum.css z 标尺） ----------
  const starCanvas = document.getElementById("starfield-canvas");
  const fxCanvas = document.getElementById("fx-canvas");
  const sCtx = starCanvas.getContext("2d");
  const fCtx = fxCanvas.getContext("2d");
  let stars = [], meteors = [], particles = [];
  function resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    starCanvas.width = innerWidth * dpr; starCanvas.height = innerHeight * dpr;
    fxCanvas.width = innerWidth * dpr; fxCanvas.height = innerHeight * dpr;
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = innerWidth < 600 ? 55 : 95;
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 1.5 + 0.4, phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.006,
    }));
  }
  addEventListener("resize", resizeCanvases);
  resizeCanvases();

  function burstParticles(x, y, count = 16) {
    const px = x > 0 ? x : innerWidth / 2, py = y > 0 ? y : innerHeight / 2;
    const palette = ["#c8a96a", "#f2eee5", "#9aa3b2", "#e8e2d4"];
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const sp = Math.random() * 4.6 + 1.8;
      particles.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
        size: Math.random() * 3.4 + 1.6, color: palette[i % palette.length],
        life: Math.random() * 24 + 22 });
    }
  }
  starCanvas.addEventListener("pointerdown", (e) => {
    meteors.push({ x: e.clientX - 40, y: e.clientY - 20, vx: 6 + Math.random() * 4, vy: 3 + Math.random() * 3, life: 26 });
    burstParticles(e.clientX, e.clientY, 9);
    SpaceAudio.playSparkle(Math.floor(Math.random() * 8));
  });
  (function renderLoop() {
    sCtx.clearRect(0, 0, innerWidth, innerHeight);
    for (const st of stars) {
      st.phase += st.speed;
      sCtx.fillStyle = `rgba(242,238,229,${(0.25 + 0.55 * Math.abs(Math.sin(st.phase))).toFixed(2)})`;
      sCtx.beginPath(); sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2); sCtx.fill();
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      sCtx.strokeStyle = `rgba(200,169,106,${m.life / 26})`; sCtx.lineWidth = 1.6;
      sCtx.beginPath(); sCtx.moveTo(m.x, m.y); sCtx.lineTo(m.x - m.vx * 5, m.y - m.vy * 5); sCtx.stroke();
      m.x += m.vx; m.y += m.vy; if (--m.life <= 0) meteors.splice(i, 1);
    }
    fCtx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life--;
      fCtx.save();
      fCtx.globalAlpha = Math.max(0, p.life / 42);
      fCtx.fillStyle = p.color;
      fCtx.beginPath(); fCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2); fCtx.fill();
      fCtx.restore();
      if (p.life <= 0) particles.splice(i, 1);
    }
    requestAnimationFrame(renderLoop);
  })();

  // ---------- 勋章与导航 ----------
  function updateBadgeUI() {
    document.querySelectorAll(".badge-slot").forEach((slot) =>
      slot.classList.toggle("earned", earnedBadges.has(slot.dataset.zone)));
    ["solar", "daynight", "moon", "rocket", "stars"].forEach((zone) => {
      const check = document.getElementById(`check-${zone}`);
      if (check) check.classList.toggle("show", earnedBadges.has(zone));
    });
  }
  function awardBadge(zoneId) {
    if (earnedBadges.has(zoneId)) return;
    earnedBadges.add(zoneId);
    updateBadgeUI();
    SpaceAudio.playFanfare();
    burstParticles(innerWidth / 2, 76, 26);
    if (earnedBadges.size === 5 && !celebrationShown) {
      celebrationShown = true;
      setTimeout(() => {
        celebrationModal.classList.remove("hidden");
        SpaceAudio.playFanfare();
        burstParticles(innerWidth * 0.3, innerHeight * 0.4, 30);
        burstParticles(innerWidth * 0.7, innerHeight * 0.4, 30);
        SpaceAudio.speak("celebration_all");
      }, 1100);
    }
  }
  function teardownZone() {
    if (zoneCleanup) { try { zoneCleanup(); } catch (e) {} zoneCleanup = null; }
    SpaceAudio.stopSoundscape();
  }
  function goHub(announce = true) {
    teardownZone();
    currentZone = null;
    activityMount.innerHTML = "";
    activityScreen.classList.remove("active");
    hubScreen.classList.add("active");
    hubScreen.scrollTop = 0;
    btnHome.classList.add("hidden");
    brandBadge.classList.remove("hidden");
    if (announce) SpaceAudio.speak("hub_return");
  }
  function openZone(zoneId) {
    teardownZone();
    currentZone = zoneId;
    hubScreen.classList.remove("active");
    activityScreen.classList.add("active");
    activityScreen.scrollTop = 0;
    btnHome.classList.remove("hidden");
    brandBadge.classList.add("hidden");
    zoneCleanup = SpaceActivities.mountZone(zoneId, activityMount, { awardBadge, burstParticles }) || null;
  }
  document.querySelectorAll(".island-card").forEach((card) =>
    card.addEventListener("click", (e) => {
      SpaceAudio.playPop(); burstParticles(e.clientX, e.clientY, 12);
      openZone(card.dataset.target);
    }));
  document.querySelectorAll(".badge-slot").forEach((slot) =>
    slot.addEventListener("click", () => { SpaceAudio.playPop(); openZone(slot.dataset.zone); }));

  // 返回大厅：单击即回（与家长角长按形成对照，儿童可独立操作）
  btnHome.addEventListener("click", () => { SpaceAudio.playPop(); goHub(true); });

  // ---------- 进入流程 ----------
  function enterHubAfterGate() {
    goHub(false);
    SpaceAudio.speak("welcome_enter");
    if (window.MomoFamily) MomoFamily.startSessionTimer();
  }
  function enterFromAttract(e) {
    if (!attractScreen.classList.contains("active")) return;
    SpaceAudio.ensureContext();
    SpaceAudio.playFanfare();
    if (e && e.clientX) burstParticles(e.clientX, e.clientY, 22);
    attractScreen.classList.remove("active");
    if (window.MomoFamily && MomoFamily.needsAgeSelection()) {
      MomoFamily.showAgeScreen(enterHubAfterGate);
      SpaceAudio.speak("请选择年龄段。不同年龄，看到的内容、问题和任务都不一样。");
    } else enterHubAfterGate();
    resetIdleTimer();
  }
  attractScreen.addEventListener("click", enterFromAttract);
  startBtn.addEventListener("click", (e) => { e.stopPropagation(); enterFromAttract(e); });

  function resetKioskToAttract() {
    SpaceAudio.stopSpeech();
    if (window.MomoFamily) { MomoFamily.stopSessionTimer(); MomoFamily.closeParent(); MomoFamily.closeSenses(); MomoFamily.clearAge(); }
    earnedBadges.clear(); celebrationShown = false;
    celebrationModal.classList.add("hidden");
    updateBadgeUI();
    goHub(false);
    attractScreen.classList.add("active");
  }
  function resetIdleTimer() {
    clearTimeout(idleTimer);
    if (!attractScreen.classList.contains("active"))
      idleTimer = setTimeout(resetKioskToAttract, IDLE_TIMEOUT_MS);
  }
  ["pointerdown", "pointermove", "keydown", "touchstart"].forEach((evt) =>
    addEventListener(evt, resetIdleTimer, { passive: true }));

  // ---------- 顶栏 ----------
  document.getElementById("btn-replay-voice").addEventListener("click", () => SpaceAudio.replay());
  const tipKeys = ["tip_0", "tip_1", "tip_2", "tip_3"];
  let tipIdx = 0;
  document.getElementById("mascot-btn").addEventListener("click", (e) => {
    SpaceAudio.playBoing();
    burstParticles(e.clientX, e.clientY, 10);
    SpaceAudio.speak(tipKeys[tipIdx++ % tipKeys.length]);
  });
  const soundIcon = document.getElementById("sound-icon");
  const soundLabel = document.getElementById("sound-label");
  document.getElementById("btn-toggle-sound").addEventListener("click", () => {
    const on = SpaceAudio.toggleSound();
    soundIcon.textContent = on ? "◉" : "○";
    soundLabel.textContent = on ? "声音开" : "已静音";
  });
  const btnFullscreen = document.getElementById("btn-fullscreen");
  const docEl = document.documentElement;
  if (!(docEl.requestFullscreen || docEl.webkitRequestFullscreen)) btnFullscreen.classList.add("hidden");
  btnFullscreen.addEventListener("click", () => {
    SpaceAudio.playPop();
    if (!(document.fullscreenElement || document.webkitFullscreenElement)) {
      (docEl.requestFullscreen || docEl.webkitRequestFullscreen).call(docEl)?.catch?.(() => {});
    } else (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {});
  });
  document.getElementById("btn-reset-kiosk").addEventListener("click", () => {
    SpaceAudio.playPop(); resetKioskToAttract();
  });
  document.getElementById("btn-close-celebration").addEventListener("click", () => {
    SpaceAudio.playPop(); celebrationModal.classList.add("hidden");
  });
  document.getElementById("btn-finish-turn").addEventListener("click", () => {
    SpaceAudio.playPop(); resetKioskToAttract();
  });
  addEventListener("contextmenu", (e) => e.preventDefault());
  updateBadgeUI();
})();
