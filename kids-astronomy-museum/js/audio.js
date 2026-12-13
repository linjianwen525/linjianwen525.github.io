/**
 * 摸摸科学岛 · 双轨音频引擎
 * 轨道 A 讲解轨：预录 mp3 优先，系统语音兜底。防抖规则——
 *   同一句 900ms 内重复触发直接忽略；新讲解打断旧讲解（代次令牌，
 *   旧 play() 的迟到 rejection 不再误触发 TTS 兜底，避免双声叠播）。
 * 轨道 B 音效轨：合成音（点按、音阶、抚摸音高、昼夜声景、火箭轰鸣），
 *   与讲解轨互不打断；同类音效限频；讲解播放时声景自动压低（ducking）。
 */
const SpaceAudio = (() => {
  let ctx = null;
  let master = null;      // 音效轨总增益
  let sfxGain = null;
  let sceneGain = null;   // 声景增益（可被讲解 duck）
  let enabled = true;

  // ---- 轨道 A 状态 ----
  const player = new Audio();
  player.preload = "auto";
  let narrationGen = 0;
  let lastKey = "";
  let lastSpeakAt = 0;
  let lastDisplayText = "欢迎来到深空展厅。选择一间展厅，我们从那里开始。";
  let preferredVoice = null;
  let speakingTimer = null;
  let narrating = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 1; sfxGain.connect(master);
      sceneGain = ctx.createGain(); sceneGain.gain.value = 0; sceneGain.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    const zh = voices.filter((v) => /zh/i.test(v.lang) &&
      !/Eddy|Flo|Rocko|Reed|Shelley|Grandma|Grandpa/i.test(v.name));
    preferredVoice =
      zh.find((v) => /Xiaoxiao|Xiaoyi|Tingting|Ting-Ting/i.test(v.name)) ||
      zh.find((v) => v.lang === "zh-CN") || zh[0] || null;
  }
  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function setSpeakingUI(on) {
    narrating = on;
    const avatar = document.getElementById("mascot-btn");
    const wave = document.getElementById("speech-wave");
    if (avatar) avatar.classList.toggle("speaking", on);
    if (wave) wave.classList.toggle("active", on);
    duckScene(on);
  }
  function duckScene(on) {
    if (!ctx || !sceneGain) return;
    const target = on ? sceneLevel * 0.25 : sceneLevel;
    sceneGain.gain.cancelScheduledValues(ctx.currentTime);
    sceneGain.gain.linearRampToValueAtTime(enabled ? target : 0, ctx.currentTime + 0.35);
  }

  player.addEventListener("playing", () => setSpeakingUI(true));
  player.addEventListener("ended", () => setSpeakingUI(false));
  player.addEventListener("pause", () => { if (player.ended) setSpeakingUI(false); });

  function resolve(keyOrText) {
    const m = typeof SpaceVoiceManifest !== "undefined" ? SpaceVoiceManifest : null;
    if (m && m.byKey && m.byKey[keyOrText])
      return { src: m.byKey[keyOrText], text: (m.texts && m.texts[keyOrText]) || keyOrText };
    if (m && m.byText && m.byText[keyOrText])
      return { src: m.byText[keyOrText], text: keyOrText };
    return { src: null, text: keyOrText };
  }

  function fallbackTTS(text, gen) {
    if (gen !== narrationGen) return;
    if (!("speechSynthesis" in window)) { setSpeakingUI(false); return; }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "zh-CN";
      if (preferredVoice) u.voice = preferredVoice;
      u.rate = 0.92; u.pitch = 1.0;
      u.onstart = () => { if (gen === narrationGen) setSpeakingUI(true); };
      u.onend = u.onerror = () => { if (gen === narrationGen) setSpeakingUI(false); };
      setSpeakingUI(true);
      window.speechSynthesis.speak(u);
      clearTimeout(speakingTimer);
      speakingTimer = setTimeout(() => { if (gen === narrationGen) setSpeakingUI(false); },
        Math.max(2600, text.length * 300));
    } catch (e) { setSpeakingUI(false); }
  }

  /**
   * 讲解轨播报。opts.force 绕过防抖（重播按钮用）。
   * 字幕永远即时更新；声音防抖只拦重复触发，不拦新内容。
   */
  function speak(keyOrText, opts = {}) {
    if (!keyOrText) return;
    const now = performance.now();
    const resolved = resolve(keyOrText);
    const el = document.getElementById("speech-text");
    if (el) el.textContent = resolved.text;
    lastDisplayText = resolved.text;

    if (!opts.force && keyOrText === lastKey && now - lastSpeakAt < 900) return; // 防抖
    lastKey = keyOrText; lastSpeakAt = now;
    if (!enabled && !opts.force) return;

    const gen = ++narrationGen;
    clearTimeout(speakingTimer);
    try { player.pause(); } catch (e) {}
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();

    if (resolved.src) {
      player.src = resolved.src;
      try { player.currentTime = 0; } catch (e) {}
      const p = player.play();
      if (p && p.catch) p.catch(() => { if (gen === narrationGen) fallbackTTS(resolved.text, gen); });
    } else {
      fallbackTTS(resolved.text, gen);
    }
  }

  function replay() { playPop(); speak(lastKey || "welcome_enter", { force: true }); }

  function stopSpeech() {
    narrationGen++;
    lastKey = "";
    clearTimeout(speakingTimer);
    try { player.pause(); player.currentTime = 0; } catch (e) {}
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingUI(false);
  }

  // ---- 轨道 B：合成音效（限频，互不打断讲解） ----
  const lastSfxAt = {};
  function sfxAllowed(kind, minGap) {
    const now = performance.now();
    if (lastSfxAt[kind] && now - lastSfxAt[kind] < minGap) return false;
    lastSfxAt[kind] = now;
    return true;
  }
  function tone(freqStart, freqEnd, dur = 0.16, type = "sine", peak = 0.14, dest) {
    if (!enabled || !ensureContext()) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t);
    if (freqEnd !== freqStart)
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g); g.connect(dest || sfxGain);
    osc.start(t); osc.stop(t + dur + 0.03);
  }

  const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0];
  function playPop() { if (sfxAllowed("pop", 60)) tone(440, 680, 0.1, "sine", 0.12); }
  function playBoing() {
    if (!sfxAllowed("boing", 120) || !enabled || !ensureContext()) return;
    const t = ctx.currentTime, osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(500, t + 0.13);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.24);
    osc.frequency.exponentialRampToValueAtTime(450, t + 0.33);
    g.gain.setValueAtTime(0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
    osc.connect(g); g.connect(sfxGain); osc.start(t); osc.stop(t + 0.37);
  }
  /** 音阶第 step 级（星座逐星、庆祝） */
  function playNote(step = 0) {
    const f = SCALE[Math.max(0, Math.min(SCALE.length - 1, step))];
    tone(f, f, 0.42, "triangle", 0.16);
    tone(f * 2, f * 2, 0.3, "sine", 0.05);
  }
  function playSparkle(step = 0) { if (sfxAllowed("sparkle", 70)) playNote(step % SCALE.length); }
  function playBeep(high = false) { tone(high ? 880 : 520, high ? 880 : 520, high ? 0.3 : 0.16, "sine", 0.13); }
  function playFanfare() {
    if (!sfxAllowed("fanfare", 400)) return;
    [0, 2, 4, 7].forEach((s, i) => setTimeout(() => playNote(s), i * 115));
  }
  function playWhoosh() { if (sfxAllowed("whoosh", 150)) tone(240, 640, 0.26, "sine", 0.1); }

  /**
   * 指尖抚摸音高映射：ratio 0=星球顶部（高音）…1=底部（低音），
   * 量化到五声音阶避免刺耳；speed 0..1 控制音量。限频 55ms。
   */
  const PENTA = [880, 783.99, 659.25, 587.33, 523.25, 440, 392, 329.63, 293.66, 261.63];
  let lastPentaIdx = -1;
  function playStroke(ratio, speed = 0.5) {
    if (!sfxAllowed("stroke", 55)) return;
    const idx = Math.max(0, Math.min(PENTA.length - 1, Math.round(ratio * (PENTA.length - 1))));
    if (idx === lastPentaIdx && speed < 0.25) return;
    lastPentaIdx = idx;
    tone(PENTA[idx], PENTA[idx], 0.34, "sine", 0.05 + Math.min(0.11, speed * 0.12));
  }
  function resetStroke() { lastPentaIdx = -1; }

  // ---- 昼夜声景：白天鸟鸣 / 夜晚虫鸣，合成生成，可交叉淡化 ----
  let sceneLevel = 0;        // 当前目标电平（ducking 基准）
  let sceneTimer = null;
  let sceneMode = null;      // 'day' | 'night' | null
  function sceneChirp() {
    if (!ctx || !sceneMode) return;
    if (sceneMode === "day") {
      const base = 2400 + Math.random() * 1400;
      tone(base, base * 1.35, 0.09, "sine", 0.05, sceneGain);
      setTimeout(() => sceneMode === "day" && tone(base * 1.2, base * 0.9, 0.08, "sine", 0.04, sceneGain), 130);
      sceneTimer = setTimeout(sceneChirp, 700 + Math.random() * 1600);
    } else {
      // 虫鸣：高频短脉冲串
      for (let i = 0; i < 5; i++)
        setTimeout(() => sceneMode === "night" && tone(4300, 4300, 0.035, "sine", 0.028, sceneGain), i * 70);
      sceneTimer = setTimeout(sceneChirp, 900 + Math.random() * 900);
    }
  }
  /** mode: 'day'|'night'|null；level 0..1（晨昏过渡时按光照比例混合电平） */
  function setSoundscape(mode, level = 0.5) {
    if (!ensureContext()) return;
    sceneMode = mode;
    sceneLevel = mode ? Math.max(0.08, Math.min(0.6, level)) : 0;
    duckScene(narrating);
    clearTimeout(sceneTimer);
    if (mode && enabled) sceneTimer = setTimeout(sceneChirp, 250);
  }
  function stopSoundscape() { setSoundscape(null, 0); }

  // ---- 火箭轰鸣：低通噪声，含次低频正弦 ----
  function playRocketLaunch() {
    if (!enabled || !ensureContext()) return;
    const dur = 2.4, t = ctx.currentTime;
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.04 * w) / 1.04; d[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buf;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass";
    filter.frequency.setValueAtTime(160, t);
    filter.frequency.exponentialRampToValueAtTime(900, t + 0.5);
    filter.frequency.exponentialRampToValueAtTime(240, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.02, t);
    g.gain.linearRampToValueAtTime(0.5, t + 0.3);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(sfxGain);
    src.start(t); src.stop(t + dur);
    tone(52, 38, dur * 0.8, "sine", 0.22);
  }
  /** 推拉充能的泵气声，pitch 随燃料上升 */
  function playPump(fuelRatio) {
    if (!sfxAllowed("pump", 90)) return;
    tone(180 + fuelRatio * 320, 120 + fuelRatio * 200, 0.14, "triangle", 0.1);
  }

  function toggleSound() {
    enabled = !enabled;
    if (!enabled) { stopSpeech(); stopSoundscape(); }
    else { ensureContext(); playSparkle(4); if (sceneMode) setSoundscape(sceneMode, sceneLevel); }
    return enabled;
  }

  return {
    ensureContext, speak, replay, stopSpeech, toggleSound,
    isEnabled: () => enabled,
    playPop, playBoing, playSparkle, playNote, playBeep, playFanfare, playWhoosh,
    playStroke, resetStroke, setSoundscape, stopSoundscape,
    playRocketLaunch, playPump,
  };
})();
window.SpaceAudio = SpaceAudio;
