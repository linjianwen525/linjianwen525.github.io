/**
 * 摸摸科学岛 · 家庭层
 * 分龄选择 / 家长角（长按进入，防儿童误触）/ 五感概念抽屉 / 用眼休息 / 线下延伸游戏
 */
const MomoFamily = (() => {
  const AGE_KEY = "momo-age-group";
  const GROUPS = {
    xiao: { label: "小班", ages: "3–4 岁", tier: 1 },
    zhong: { label: "中班", ages: "4–5 岁", tier: 2 },
    da: { label: "大班", ages: "5–6 岁", tier: 3 },
  };
  const params = new URLSearchParams(window.location.search);
  const restSec = Number(params.get("restsec"));
  const REST_MS = restSec > 0 ? restSec * 1000 : 15 * 60 * 1000;

  let restTimer = null, sessionActive = false, ageDoneCallback = null;
  const ageScreen = document.getElementById("age-screen");
  const parentModal = document.getElementById("parent-modal");
  const restModal = document.getElementById("rest-modal");
  const sensesDrawer = document.getElementById("senses-drawer");
  const parentAgeLabel = document.getElementById("parent-age-label");

  const restMascot = document.getElementById("rest-mascot-wrap");
  if (restMascot && window.SpaceArt) restMascot.innerHTML = SpaceArt.mascotSVG();

  // ---------- 分龄 ----------
  function group() {
    try { const g = localStorage.getItem(AGE_KEY); return GROUPS[g] ? g : null; }
    catch (e) { return null; }
  }
  const tier = () => (group() ? GROUPS[group()].tier : 2);
  const needsAgeSelection = () => !group();
  function clearAge(){ try{localStorage.removeItem(AGE_KEY);}catch(e){} refreshParentAgeLabel(); }
  function refreshParentAgeLabel() {
    if (!parentAgeLabel) return;
    const g = group();
    parentAgeLabel.textContent = g ? `${GROUPS[g].label}（${GROUPS[g].ages}）` : "尚未选择";
  }
  function showAgeScreen(onDone) {
    ageDoneCallback = typeof onDone === "function" ? onDone : null;
    ageScreen.classList.add("active");
  }
  ageScreen.querySelectorAll(".age-option").forEach((btn) => btn.addEventListener("click", () => {
    if (!GROUPS[btn.dataset.age]) return;
    try { localStorage.setItem(AGE_KEY, btn.dataset.age); } catch (e) {}
    SpaceAudio.playFanfare();
    refreshParentAgeLabel(); renderParentGuide();
    ageScreen.classList.remove("active");
    const cb = ageDoneCallback; ageDoneCallback = null;
    if (cb) cb();
  }));

  // ---------- 家长角内容：分档陪玩 + 线下延伸游戏 ----------
  const PARENT_GUIDE = {
    xiao: { summary: "小班档：短句、看颜色形状、点一点就有反应。题目是二选一，答错只鼓励再试。", zones: [
      ["行星展厅", "只认太阳、地球、木星、土星的颜色和大小，抚摸星球听音高。", "问：「哪个圆圆的？哪个戴着光环？摸上面和摸下面，声音一样吗？」"],
      ["昼夜之间", "只分白天亮、黑夜暗，手拨地球看小房子晒太阳或休息。", "问：「现在亮还是暗？小房子在做什么？」"],
      ["月亮观测", "拖出弯月和圆月，蓄力跳一跳感受高低。", "问：「月亮像小船还是玉盘？」"],
      ["火箭工坊", "只选箭头颜色，推拉两次加满能量。", "一起数：「推一下、拉一下，满啦。」"],
      ["星座图谱", "只连北斗七星，探照灯照到哪点哪。", "问：「连起来像不像大勺子？」"]] },
    zhong: { summary: "中班档：讲清因为所以，观察变化前后。题目是三选一，引导孩子说理由。", zones: [
      ["行星展厅", "一星一特征，并说特征为什么明显；边框冷暖提示温度。", "问：「木星为什么叫大个子？哪颗星球边框是暖的？」"],
      ["昼夜之间", "手拨地球，晨昏线固定，面向太阳是白天，背对是黑夜；听声景变化。", "问：「转过去以后为什么变黑了？现在听见鸟还是虫？」"],
      ["月相观测", "拖动月亮看亮面连续变化，蓄力跳高对比。", "问：「月亮亮的部分怎样一点点变多？」"],
      ["火箭工坊", "三处配色，推拉四次加满，倒数发射。", "问：「能量没满能不能发射？为什么？」"],
      ["星座图谱", "探照灯下按顺序连大熊座、狮子座，逐星音阶升高。", "问：「少连一颗，动物还完整吗？」"]] },
    da: { summary: "大班档：讲原理、做推理和排序任务。题目含顺序题与原因题，要求孩子解释。", zones: [
      ["行星展厅", "比较大小、远近、温度与自转特点。", "任务：按个头从小到大排；问：「为什么水星名字有水却没有水？」"],
      ["昼夜之间", "不用快捷按钮，手拨地球验证自转造成昼夜交替。", "问：「如果地球停住不转，会发生什么？」"],
      ["月相观测", "月相与太阳照亮面有关，月球引力约为地球六分之一。", "任务：拖出并排好新月、峨眉月、上弦月、满月。"],
      ["火箭工坊", "三部分配色、推拉充能，理解流程先后。", "任务：排好选颜色、加能量、倒数、点火的顺序。"],
      ["星座图谱", "三组星座顺序连线，北斗七星可指向北极星。", "问：「为什么古人用星星认方向？」"]] },
  };
  const OFFLINE_GAMES = [
    ["手电筒地球（昼夜之间）", "关灯，桌上放一个地球仪或皮球当作地球，手电筒当太阳固定不动。让孩子慢慢转动「地球」，在球面贴一枚小贴纸当作「我们的家」，观察贴纸走进光里和走出光外的变化。", "材料：手电筒、皮球或地球仪、贴纸。提醒：手电筒不要直射眼睛。"],
    ["月相饼干（月相观测）", "用圆形饼干摆出新月、峨眉月、上弦月、满月：咬掉或遮住一部分，边摆边按顺序排队，再到窗边看看今晚的月亮像哪一块。", "材料：圆形饼干四块。先洗手，游戏后可分享食用。"],
    ["星球大小排排队（行星展厅）", "用水果和球类比大小：葡萄当水星、橙子当地球、西瓜当木星，让孩子按大小排队，再说说谁离「太阳」（台灯）近、谁远。", "材料：大小不同的水果或球、台灯。"],
    ["纸火箭发射场（火箭工坊）", "卷一张纸做箭身，贴上纸尾翼，数 3、2、1 用手轻轻向上抛。比较尾翼大一点、小一点，飞得稳不稳。", "材料：A4 纸、胶带。选空旷处，不对着人抛。"],
    ["星座手电投影（星座图谱）", "在纸杯底扎出北斗七星的七个小孔，关灯后用手电筒从杯里往墙上照，墙上出现勺子形星点，再顺着勺口找「北极星」。", "材料：纸杯、图钉（家长操作）、手电筒。"],
    ["跳高大比拼（月相观测）", "在墙上贴两条胶带：一条是孩子在地球上能跳到的高度，另一条贴到约六倍高处（够不到也没关系），聊聊在月球上跳是什么感觉。", "材料：胶带、卷尺。落地注意防滑。"],
  ];
  function renderParentGuide() {
    const g = group() || "zhong";
    const data = PARENT_GUIDE[g];
    const note = document.getElementById("parent-tier-note");
    const list = document.getElementById("parent-zone-list");
    if (note) note.textContent = data.summary + " 语音为同一套录音，屏幕文字、操作数量、任务与题目按年龄分档。";
    if (list) list.innerHTML = data.zones.map((z) => `
      <article class="parent-zone-card"><h3>${z[0]}</h3>
      <p class="pz-knowledge"><strong>${GROUPS[g].label}看什么：</strong>${z[1]}</p>
      <ul class="pz-tips"><li>${z[2]}</li></ul></article>`).join("");
    const games = document.getElementById("parent-offline-list");
    if (games) games.innerHTML = OFFLINE_GAMES.map((gm) => `
      <article class="parent-zone-card offline"><h3>${gm[0]}</h3>
      <p class="pz-knowledge">${gm[1]}</p><ul class="pz-tips"><li>${gm[2]}</li></ul></article>`).join("");
  }
  function openParent() {
    refreshParentAgeLabel(); renderParentGuide();
    parentModal.classList.remove("hidden"); SpaceAudio.playPop();
  }
  const closeParent = () => parentModal.classList.add("hidden");
  document.getElementById("btn-parent-close").addEventListener("click", closeParent);
  document.getElementById("btn-parent-done").addEventListener("click", closeParent);
  document.getElementById("btn-parent-reselect").addEventListener("click", () => {
    closeParent(); showAgeScreen(null);
  });
  parentModal.addEventListener("click", (e) => { if (e.target === parentModal) closeParent(); });

  // 家长入口：长按 900ms + 进度圈，短按只给提示（防儿童误触进家长设置）
  function bindLongPress(btn, onLong, hintEl) {
    const HOLD_MS = 900;
    let timer = null, raf = null, startAt = 0, fired = false;
    const ring = btn.querySelector(".hold-ring circle.progress");
    const CIRC = 2 * Math.PI * 15.5;
    function setRing(k) { if (ring) ring.style.strokeDashoffset = String(CIRC * (1 - k)); }
    function cancel(showHint) {
      clearTimeout(timer); if (raf) cancelAnimationFrame(raf);
      timer = null; setRing(0); btn.classList.remove("holding");
      if (showHint && !fired && hintEl) {
        hintEl.textContent = "家长入口：请长按约 1 秒";
        hintEl.classList.add("show");
        setTimeout(() => hintEl.classList.remove("show"), 1800);
      }
    }
    function begin(e) {
      if (e && e.button !== undefined && e.button > 0) return;
      fired = false; startAt = performance.now();
      btn.classList.add("holding");
      const tick = () => {
        const k = Math.min(1, (performance.now() - startAt) / HOLD_MS);
        setRing(k);
        if (k < 1 && timer) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      timer = setTimeout(() => {
        fired = true; cancel(false); onLong();
      }, HOLD_MS);
    }
    btn.addEventListener("pointerdown", begin);
    btn.addEventListener("pointerup", () => cancel(true));
    btn.addEventListener("pointerleave", () => cancel(false));
    btn.addEventListener("pointercancel", () => cancel(false));
    btn.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); begin(); }
    });
    btn.addEventListener("keyup", (e) => {
      if (e.key === "Enter" || e.key === " ") cancel(true);
    });
    btn.addEventListener("click", (e) => e.preventDefault());
  }
  bindLongPress(document.getElementById("btn-parent-corner"), openParent,
    document.getElementById("hold-hint"));

  // ---------- 五感概念抽屉（克制展签风；嗅觉/味觉只作概念卡，不夸大硬件） ----------
  const SENSES = [
    { id: "sight", name: "视觉", en: "SIGHT",
      concept: "眼睛接收光。星球的照片、月亮的亮面、星座的连线，都是光到达眼睛后形成的像。",
      here: "在展厅里：看 NASA 真实照片、探照灯下的星点、晨昏线两侧的明暗。",
      offline: "线下：晴朗夜晚抬头找北斗七星，比较星星的明暗。" },
    { id: "hearing", name: "听觉", en: "HEARING",
      concept: "耳朵接收空气的振动。太空里没有空气，真正的宇宙非常安静；展厅里的声音是帮助理解的合成声景。",
      here: "在展厅里：抚摸星球的音高、白天鸟鸣与夜晚虫鸣、逐星升高的音阶。",
      offline: "线下：闭眼听一分钟，分辨哪些声音来自远处、哪些来自近处。" },
    { id: "touch", name: "触觉", en: "TOUCH",
      concept: "皮肤感受压力、温度与质地。屏幕只能模拟触感，真实的冷热与粗糙要靠实物。",
      here: "在展厅里：指尖抚摸星球留下的粒子、手拨地球、推拉充能手柄、蓄力按压。",
      offline: "线下：摸一摸光滑的石头和粗糙的砂纸，猜猜月球表面更像哪一种。" },
    { id: "smell", name: "嗅觉", en: "SMELL",
      concept: "鼻子分辨空气中的气味分子。本展厅没有气味装置，这是一张概念卡：宇航员报告月球尘土闻起来像用过的火药，太空站里则有金属与食物混合的气味。",
      here: "在展厅里：只读概念，不释放任何气味。",
      offline: "线下：在家长陪同下闻一闻雨后泥土、橙子皮，说说像不像你想象中的太空。" },
    { id: "taste", name: "味觉", en: "TASTE",
      concept: "舌头分辨甜、酸、苦、咸、鲜。本展厅不提供食物，这是一张概念卡：宇航员在失重中味觉会变迟钝，所以太空餐常做得更浓郁。",
      here: "在展厅里：只读概念，不提供品尝。",
      offline: "线下：用月相饼干游戏边摆边尝，说说满月和峨眉月哪块更好吃。" },
  ];
  function renderSenses(activeId = "sight") {
    const tabs = document.getElementById("senses-tabs");
    const body = document.getElementById("senses-body");
    if (!tabs || !body) return;
    tabs.innerHTML = SENSES.map((s) => `
      <button class="sense-tab ${s.id === activeId ? "active" : ""}" data-sense="${s.id}" type="button">
        <span class="sense-name">${s.name}</span><span class="sense-en">${s.en}</span></button>`).join("");
    const s = SENSES.find((x) => x.id === activeId) || SENSES[0];
    body.innerHTML = `
      <p class="sense-concept">${s.concept}</p>
      <p class="sense-line"><span>展厅体验</span>${s.here}</p>
      <p class="sense-line"><span>线下延伸</span>${s.offline}</p>`;
    tabs.querySelectorAll(".sense-tab").forEach((b) => b.addEventListener("click", () => {
      SpaceAudio.playPop(); renderSenses(b.dataset.sense);
    }));
  }
  function openSenses() {
    renderSenses("sight");
    sensesDrawer.classList.remove("hidden");
    requestAnimationFrame(() => sensesDrawer.classList.add("open"));
    SpaceAudio.playPop();
  }
  function closeSenses() {
    sensesDrawer.classList.remove("open");
    setTimeout(() => sensesDrawer.classList.add("hidden"), 280);
  }
  document.getElementById("btn-senses").addEventListener("click", openSenses);
  document.getElementById("btn-senses-close").addEventListener("click", closeSenses);
  sensesDrawer.addEventListener("click", (e) => { if (e.target === sensesDrawer) closeSenses(); });

  // ---------- 用眼休息 ----------
  function startSessionTimer() {
    sessionActive = true;
    clearTimeout(restTimer);
    restTimer = setTimeout(showRestModal, REST_MS);
  }
  function stopSessionTimer() {
    sessionActive = false;
    clearTimeout(restTimer); restTimer = null;
    restModal.classList.add("hidden");
  }
  function showRestModal() {
    if (!sessionActive && !params.get("shot")) return;
    restModal.classList.remove("hidden");
    SpaceAudio.speak("休息一下。看看远方，眨眨眼睛。休息好了，再继续参观。");
  }
  document.getElementById("btn-rest-done").addEventListener("click", () => {
    SpaceAudio.playPop();
    restModal.classList.add("hidden");
    if (sessionActive) startSessionTimer();
  });
  document.addEventListener("visibilitychange", () => {
    if (!sessionActive) return;
    if (document.hidden) clearTimeout(restTimer);
    else if (restModal.classList.contains("hidden")) startSessionTimer();
  });

  refreshParentAgeLabel();
  renderParentGuide();

  return {
    group, tier, needsAgeSelection, showAgeScreen, clearAge,
    openParent, closeParent, openSenses, closeSenses,
    startSessionTimer, stopSessionTimer, showRestModal,
    REST_MS, GROUPS,
  };
})();
window.MomoFamily = MomoFamily;

/** 验收驱动：?shot=attract|age|hub|parent|rest|senses|zone-<id>&age=xiao|zhong|da */
(() => {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get("shot");
  if (!shot) return;
  const kill = document.createElement("style");
  kill.textContent = "*,*::before,*::after{animation:none !important;transition:none !important}";
  document.head.appendChild(kill);
  function measure() {
    const out = {
      ageGroup: MomoFamily.group(), tier: MomoFamily.tier(),
      attract: document.getElementById("attract-screen").classList.contains("active"),
      hub: document.getElementById("hub-screen").classList.contains("active"),
      activity: document.getElementById("activity-screen").classList.contains("active"),
      parentVisible: !document.getElementById("parent-modal").classList.contains("hidden"),
      restVisible: !document.getElementById("rest-modal").classList.contains("hidden"),
      sensesVisible: !document.getElementById("senses-drawer").classList.contains("hidden"),
      speech: document.getElementById("speech-text").textContent,
    };
    let el = document.getElementById("measure-report");
    if (!el) {
      el = document.createElement("pre"); el.id = "measure-report";
      el.style.cssText = "position:fixed;left:0;bottom:0;z-index:999;background:#000;color:#0f0;font-size:12px;padding:4px;max-width:100vw;white-space:pre-wrap";
      document.body.appendChild(el);
    }
    el.textContent = "MEASURE " + JSON.stringify(out);
  }
  window.addEventListener("load", () => setTimeout(() => {
    try {
      const preset = params.get("age");
      if (preset && MomoFamily.GROUPS[preset]) localStorage.setItem("momo-age-group", preset);
      else if (!MomoFamily.group()) localStorage.setItem("momo-age-group", "zhong");
      if (shot === "attract") { /* 保持 */ }
      else if (shot === "age") MomoFamily.showAgeScreen(null);
      else {
        document.getElementById("start-journey-btn").click();
        setTimeout(() => {
          if (shot.indexOf("zone-") === 0) {
            const card = document.querySelector(`.island-card[data-target="${shot.slice(5)}"]`);
            if (card) card.click();
          } else if (shot === "parent") MomoFamily.openParent();
          else if (shot === "senses") MomoFamily.openSenses();
          else if (shot === "rest") { MomoFamily.startSessionTimer(); MomoFamily.showRestModal(); }
          setTimeout(measure, 600);
        }, 500);
        return;
      }
    } catch (e) { console.error(e); }
    setTimeout(measure, 500);
  }, 500));
})();
