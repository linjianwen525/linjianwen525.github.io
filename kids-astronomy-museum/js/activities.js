/**
 * 摸摸科学岛 · 五间展厅互动
 * 行星展厅 / 昼夜之间 / 月相观测 / 火箭工坊 / 星座图谱
 * 三档分龄（小班感官 / 中班因果 / 大班原理任务），每展区每档 1 题，共 15 题。
 * mountZone 返回 cleanup：离开展区时停声景、清计时器，避免串展区残留。
 */
const SpaceActivities = (() => {
  const Fam = () => window.MomoFamily || null;
  const tier = () => (Fam() ? Fam().tier() : 2);

  const PLANETS = [
    { id: "sun", name: "太阳", nick: "发光发热的恒星", temp: 5500, tempLabel: "表面约 5500℃",
      story: "我是发光发热的太阳，八大行星都围绕着我旋转，是我给地球送去了光明和温暖。",
      toyBtn: "观察日冕", toyStory: "太阳外层有一圈淡淡的光晕叫日冕。记住：平时千万不要用眼睛直接看太阳。",
      introKey: "planet_sun_intro", toyKey: "planet_sun_toy" },
    { id: "mercury", name: "水星", nick: "跑得最快的行星", temp: 167, tempLabel: "白天约 430℃，夜里约 −180℃",
      story: "我是个头最小的水星，离太阳最近。虽然名字里有水，但我表面一滴水也没有，到处都是环形山。",
      toyBtn: "看它跑多快", toyStory: "水星绕太阳转一圈只需要八十八天，是太阳系里的跑步冠军。",
      introKey: "planet_mercury_intro", toyKey: "planet_mercury_toy" },
    { id: "venus", name: "金星", nick: "夜空最亮的星", temp: 464, tempLabel: "表面约 464℃",
      story: "我是金星，身上裹着厚厚的金色云层，是夜空中除了月亮以外最明亮的星星。",
      toyBtn: "找一找金星", toyStory: "在清晨太阳升起前，或者傍晚太阳落山后，常常能在天边看到明亮的金星。",
      introKey: "planet_venus_intro", toyKey: "planet_venus_toy" },
    { id: "earth", name: "地球", nick: "我们共同的家园", temp: 15, tempLabel: "平均约 15℃",
      story: "我是蓝色的地球，身上有蔚蓝的海洋和绿色的森林，小朋友和动物都生活在这里。",
      toyBtn: "看看云和雨", toyStory: "春雨轻轻落下，小树发芽了，天空还架起了美丽的彩虹。让我们一起爱护地球家园。",
      introKey: "planet_earth_intro", toyKey: "planet_earth_toy" },
    { id: "mars", name: "火星", nick: "红色的沙漠星球", temp: -65, tempLabel: "平均约 −65℃",
      story: "我是红彤彤的火星，表面覆盖着红色的氧化铁沙土，就像一片神秘的红色沙漠。",
      toyBtn: "派火星车出发", toyStory: "祝融号火星车出发啦，它正在红色的火星地面上慢慢行驶，为我们拍下珍贵的照片。",
      introKey: "planet_mars_intro", toyKey: "planet_mars_toy" },
    { id: "jupiter", name: "木星", nick: "太阳系的大个子", temp: -110, tempLabel: "云顶约 −110℃",
      story: "我是体积最大的木星，身上的彩色条纹是流动的云带，我能装下一千三百多个地球呢。",
      toyBtn: "看看大红斑", toyStory: "你看到的这个大红斑，其实是木星上一场已经吹了好几百年的巨大风暴。",
      introKey: "planet_jupiter_intro", toyKey: "planet_jupiter_toy" },
    { id: "saturn", name: "土星", nick: "戴光环的行星", temp: -140, tempLabel: "云顶约 −140℃",
      story: "我是优雅的土星，腰间宽宽的光环，是由无数亮晶晶的冰块和岩石颗粒组成的。",
      toyBtn: "转转冰雪光环", toyStory: "美丽的光环轻轻旋转起来了，无数细小的太空冰晶正围绕着土星跳舞呢。",
      introKey: "planet_saturn_intro", toyKey: "planet_saturn_toy" },
    { id: "uranus", name: "天王星", nick: "躺着转的冰行星", temp: -195, tempLabel: "约 −195℃",
      story: "我是淡蓝色的天王星，别的行星大多立着自转，而我却是侧躺着在太空里滚动的。",
      toyBtn: "侧着身子转一转", toyStory: "看，天王星侧着身子轻轻转动，它是一颗温度非常低的冰巨星。",
      introKey: "planet_uranus_intro", toyKey: "planet_uranus_toy" },
    { id: "neptune", name: "海王星", nick: "遥远的蓝色星球", temp: -200, tempLabel: "约 −200℃",
      story: "我是深蓝色的海王星，住在离太阳最遥远的地方，这里非常寒冷，还常常刮起猛烈的大风。",
      toyBtn: "感受大风", toyStory: "海王星离太阳最远，阳光最少，所以非常寒冷，还常常刮起猛烈的大风。",
      introKey: "planet_neptune_intro", toyKey: "planet_neptune_toy" },
  ];
  const PLANET_EASY = {
    sun: { story: "我是太阳，圆圆的大火球，给你们送来光和温暖。", toy: "太阳有一圈光晕。记住，不能盯着太阳看。" },
    mercury: { story: "我是水星，个头最小，跑得最快。", toy: "水星跑得飞快，是跑步冠军。" },
    venus: { story: "我是金星，夜空里最亮的星星。", toy: "金星一闪一闪，亮晶晶。" },
    earth: { story: "我是地球，蓝蓝的，是我们共同的家。", toy: "下雨啦，小树发芽啦。" },
    mars: { story: "我是火星，红红的沙漠星球。", toy: "火星车出发，去火星上散步啦。" },
    jupiter: { story: "我是木星，个头最大最大。", toy: "大红斑是木星上的一场大风暴。" },
    saturn: { story: "我是土星，戴着漂亮的大光环。", toy: "光环转呀转，冰晶在跳舞。" },
    uranus: { story: "我是天王星，躺着转圈圈。", toy: "天王星侧着身子转，好有趣。" },
    neptune: { story: "我是海王星，住得最远，蓝蓝的。", toy: "海王星很远很冷，风也很大。" },
  };
  const PLANET_MID = {
    sun: { story: "我是太阳，会发光发热。因为有阳光，地球才有白天和温暖。", toy: "日冕是太阳外层的光晕。真太阳太亮，不能直接盯着看。" },
    mercury: { story: "我是水星，个头最小、离太阳最近，所以绕太阳跑得最快。", toy: "我绕太阳一圈只要 88 天，比地球快很多。" },
    venus: { story: "我是金星，云层很厚，把阳光反射回来，所以看起来特别亮。", toy: "清晨或傍晚，常能在天边找到亮亮的金星。" },
    earth: { story: "我是地球，有海洋、森林和空气，所以小朋友和动物能住在这里。", toy: "雨水滋润土地，小树发芽，彩虹也出来了。" },
    mars: { story: "我是火星，地面有红色沙土，所以看起来红红的。", toy: "火星车慢慢走，一边拍照一边找线索。" },
    jupiter: { story: "我是木星，个头最大，身上的条纹是流动的云。", toy: "大红斑是一场很大的风暴，已经吹了很久。" },
    saturn: { story: "我是土星，光环由许多冰块和碎石组成，围着我转。", toy: "光环不是一整块，是很多小冰晶排成的圈。" },
    uranus: { story: "我是天王星，身体斜得很厉害，像躺着转圈。", toy: "别的行星多半立着转，我却侧着身子滚。" },
    neptune: { story: "我是海王星，离太阳最远，阳光少，所以非常冷、风也大。", toy: "离太阳越远，通常越冷。" },
  };
  const PLANET_DA = {
    sun: "原理：太阳自己发光，行星不发光，只反射阳光。想一想：没有太阳，地球会怎样？",
    mercury: "原理：离太阳近，受到的引力强，公转速度更快。任务：比较水星和地球谁的一年更短。",
    venus: "原理：厚云层反射阳光，所以金星亮；云层也会把热量留在里面。想一想：亮就一定离我们近吗？",
    earth: "原理：地球有液态水、大气和适宜温度，生命才容易存在。任务：说出地球适合生活的三个条件。",
    mars: "原理：表面含铁的岩石氧化后变红，像生锈。想一想：红色就代表很热吗？",
    jupiter: "原理：木星主要由气体组成，体积巨大但没有固体地面。任务：按大小给水星、地球、木星排序。",
    saturn: "原理：光环颗粒各自绕土星运行，远看像一整圈。想一想：光环为什么不会掉下来？",
    uranus: "原理：自转轴倾斜约 98 度，所以像躺着滚动。任务：用身体模仿立着转和躺着转。",
    neptune: "原理：离太阳最远，接收阳光最少，温度低且风速极高。想一想：远近怎样影响温度？",
  };

  const ZONE_INTRO = {
    solar: { 1: "用手指轻轻抚摸星球，听声音高低；点一点看它的特别之处。", 2: "抚摸星球听音高变化，找一找：每颗星球有什么特别？边框颜色提示冷暖。", 3: "抚摸、比较冷暖与大小远近，完成排序任务。" },
    daynight: { 1: "用手拨动地球，看亮和暗。", 2: "手拨地球转一转：晨昏线不动，转过去为什么变黑？", 3: "不用快捷按钮，手拨地球证明昼夜交替，并留意声景变化。" },
    moon: { 1: "拖动月亮，看弯月和圆月；按住蓄力，松手跳一跳。", 2: "慢慢拖动月亮，看亮面怎样一点点变化；蓄力跳高比一比。", 3: "拖出四种月相并排序，想想引力为什么不同。" },
    rocket: { 1: "选一处颜色，上下推拉手柄加满能量。", 2: "选三处颜色，推拉手柄几次加满能量。", 3: "选色、推拉充能、排好顺序，答对题目后才能发射。" },
    stars: { 1: "移动探照灯找星星，点发光的星连出大勺子。", 2: "用探照灯照亮星空，按顺序连星星，听音阶升高。", 3: "连三组星座，想想星星怎样指方向。" },
  };
  const CHALLENGE = {
    solar: "大班任务：先抚摸个头最小的水星，再抚摸个头最大的木星，比较冷暖边框。",
    daynight: "大班任务：不用按钮，手拨地球把白天变成黑夜，再拨回来。",
    moon: "大班任务：拖出四种月相，再说一说今晚的月亮像哪一种。",
    rocket: "大班任务：自己选一套颜色，推拉充能加满，并完成顺序题。",
    stars: "大班任务：连完以后说一说，北斗七星像什么、指向哪里。",
  };
  const zoneIntroHTML = (z) => `<p class="zone-tier-intro">${ZONE_INTRO[z][tier()]}</p>`;
  const challengeHTML = (z) => (tier() === 3 ? `<p class="zone-challenge">${CHALLENGE[z]}</p>` : "");

  const QUIZZES = {
    solar: {
      1: { q: "哪个星球戴着大光环？", options: [["土星", 1], ["地球", 0]], ok: "答对啦。土星有大光环。", hint: "再看看，哪个星球腰上有圈圈？" },
      2: { q: "哪颗行星个头最大？", options: [["水星", 0], ["木星", 1], ["火星", 0]], ok: "答对啦。木星是太阳系大个子。", hint: "想想刚才谁说自己最大。" },
      3: { type: "order", q: "按个头从小到大，依次点：", options: [["木星", 3], ["水星", 1], ["地球", 2]], ok: "排序正确。水星＜地球＜木星。", hint: "先找最小的，再找中间的。" },
    },
    daynight: {
      1: { q: "小熊猫睡觉时，是白天还是黑夜？", options: [["白天", 0], ["黑夜", 1]], ok: "答对啦。黑夜要睡觉。", hint: "看看天是亮的还是暗的。" },
      2: { q: "为什么会变成黑夜？", options: [["太阳熄灭了", 0], ["地球转到背对太阳", 1], ["月亮挡住全部阳光", 0]], ok: "答对啦。地球转动造成昼夜交替。", hint: "想想小房子转到了哪一面。" },
      3: { q: "如果地球停止自转，会怎样？", options: [["一面一直白天，一面一直黑夜", 1], ["全世界一直白天", 0], ["昼夜变得更快", 0]], ok: "推理正确。面向太阳的一面会一直亮。", hint: "想想哪一面一直照得到太阳。" },
    },
    moon: {
      1: { q: "哪个是圆圆的满月？", options: [["弯月", 0], ["满月", 1]], ok: "答对啦。满月圆圆的。", hint: "找像玉盘的那个。" },
      2: { q: "月亮亮的部分变多时，顺序是？", options: [["新月→峨眉月→上弦月→满月", 1], ["满月→新月→上弦月→峨眉月", 0], ["上弦月→满月→新月→峨眉月", 0]], ok: "答对啦。亮面一点点变大。", hint: "先看不见，再露小弯，最后变圆。" },
      3: { type: "order", q: "给月相按出现顺序依次点：", options: [["满月", 4], ["新月", 1], ["上弦月", 3], ["峨眉月", 2]], ok: "排序正确。新月→峨眉月→上弦月→满月。", hint: "从看不见开始，亮面慢慢变大。" },
    },
    rocket: {
      1: { q: "火箭发射前，要先做什么？", options: [["加能量", 1], ["睡觉", 0]], ok: "答对啦。先加能量。", hint: "看看能量槽满了没有。" },
      2: { q: "能量只加一半，能发射吗？", options: [["能", 0], ["不能，要加满", 1], ["不用能量也能", 0]], ok: "答对啦。加满再发射更安全。", hint: "想想发射按钮什么时候亮起来。" },
      3: { type: "order", q: "发射前按顺序依次点，答对才能点火：", options: [["倒数 3、2、1", 3], ["选颜色组装", 1], ["点火发射", 4], ["加满能量", 2]], ok: "顺序正确。现在可以点火发射。", hint: "先组装，再加能量，然后倒数。" },
    },
    stars: {
      1: { q: "北斗七星连起来像什么？", options: [["大勺子", 1], ["火箭", 0]], ok: "答对啦。像一把大勺子。", hint: "看看星星连成的形状。" },
      2: { q: "北斗七星在大熊座里，顺着勺口能找到？", options: [["太阳", 0], ["北极星", 1], ["月亮", 0]], ok: "答对啦。能找到北极星。", hint: "想想哪颗星能指方向。" },
      3: { q: "古人为什么用北斗七星认方向？", options: [["它能指向北极星，帮助找北方", 1], ["它每天换位置乱跑", 0], ["它是最热的星星", 0]], ok: "推理正确。北极星能帮助判断北方。", hint: "想想勺口指向哪里。" },
    },
  };

  const QUIZ_EXTRA = {
    solar:{1:[["哪个星球是我们的家？",[["地球",1],["火星",0]],"答对啦。我们住在地球上。","想想我们住在哪里。"],["太阳会发光吗？",[["会",1],["不会",0]],"答对啦。太阳自己发光。","白天亮亮的是谁？"],["哪个星球红红的？",[["火星",1],["地球",0]],"答对啦。火星是红色的。","找红色的那个。"],["月亮绕着谁转？",[["地球",1],["太阳",0]],"答对啦。月亮绕地球转。","月亮是地球的好朋友。"]],
    2:[["离太阳最近的行星是？",[["水星",1],["金星",0],["地球",0]],"答对啦。水星离太阳最近。","跑最快那个。"],["哪颗行星有大红斑？",[["木星",1],["土星",0],["火星",0]],"答对啦。木星有大红斑。","最大的那个。"],["地球为什么有四季？",[["地轴倾斜绕太阳转",1],["太阳变大变小",0],["月亮挡住",0]],"答对啦。地轴倾斜造成四季。","想想地球歪着身子。"],["哪颗行星最热？",[["金星",1],["水星",0],["火星",0]],"答对啦。金星最热。","云层厚厚那个。"]],
    3:[["按离太阳远近依次点：",[["地球",2],["水星",1],["火星",3]],"排序正确。水星、地球、火星。","先找最近的。","order"],["按个头从大到小依次点：",[["地球",2],["木星",1],["水星",3]],"排序正确。木星、地球、水星。","先找最大的。","order"]]},
    daynight:{1:[["太阳升起是？",[["早晨",1],["夜晚",0]],"答对啦。太阳升起是早晨。","天亮了。"],["星星什么时候看得见？",[["夜晚",1],["中午",0]],"答对啦。夜晚看星星。","天黑的时候。"],["小朋友白天做什么？",[["上学玩耍",1],["睡觉",0]],"答对啦。白天活动。","太阳出来啦。"],["月亮出来是？",[["夜晚",1],["早晨",0]],"答对啦。夜晚看月亮。","天黑啦。"]],
    2:[["地球自转一圈约多久？",[["一天",1],["一年",0],["一小时",0]],"答对啦。约24小时。","昼夜交替一次。"],["太阳东升西落因为？",[["地球自转",1],["太阳绕地球",0],["风吹的",0]],"答对啦。地球自转。","我们跟着地球转。"],["正午影子通常？",[["最短",1],["最长",0],["没有",0]],"答对啦。正午影子短。","太阳在头顶。"]],
    3:[["地球自转方向是？",[["自西向东",1],["自东向西",0],["上下转",0]],"答对啦。自西向东。","太阳东升。"]]},
    moon:{1:[["月亮像小船叫？",[["弯月",1],["满月",0]],"答对啦。弯弯像小船。","弯弯的。"],["满月像什么？",[["大圆盘",1],["小船",0]],"答对啦。圆圆像盘子。","圆圆的。"],["月亮自己发光吗？",[["不发光",1],["发光",0]],"答对啦。它反射太阳光。","借太阳的光。"],["晚上谁陪我们？",[["月亮",1],["太阳",0]],"答对啦。月亮陪我们。","夜空里。"]],
    2:[["月相变化周期约？",[["一个月",1],["一天",0],["一年",0]],"答对啦。约29.5天。","农历一个月。"],["月亮绕地球转一圈约？",[["27天多",1],["1天",0],["365天",0]],"答对啦。约27.3天。","接近一个月。"],["日食时谁挡住太阳？",[["月亮",1],["地球",0],["云",0]],"答对啦。月亮挡住。","月亮跑到中间。"]],
    3:[["月食时谁的影子落在月亮上？",[["地球",1],["太阳",0],["火星",0]],"答对啦。地球的影子。","地球在中间。"]]},
    rocket:{1:[["火箭飞向哪里？",[["太空",1],["大海",0]],"答对啦。飞向太空。","往天上飞。"],["宇航员坐什么？",[["火箭",1],["汽车",0]],"答对啦。坐火箭。","飞得最高。"],["发射要倒数吗？",[["要",1],["不要",0]],"答对啦。倒数321。","321点火。"],["火箭尖尖的为什么？",[["减少阻力",1],["好看",0]],"答对啦。飞得更快。","穿过空气。"]],
    2:[["火箭靠什么前进？",[["喷气反推",1],["翅膀扇",0],["风吹",0]],"答对啦。反作用力。","向后喷气向前飞。"],["中国空间站叫？",[["天宫",1],["天和",0],["嫦娥",0]],"答对啦。天宫空间站。","天上的宫殿。"],["第一位中国宇航员是？",[["杨利伟",1],["聂海胜",0],["翟志刚",0]],"答对啦。杨利伟。","神舟五号。"]],
    3:[["火箭分级抛掉空壳为了？",[["减轻重量",1],["好看",0],["减速",0]],"答对啦。减轻重量飞更远。","轻装上阵。"]]},
    stars:{1:[["北斗七星有几颗？",[["7颗",1],["5颗",0]],"答对啦。七颗星。","数一数。"],["星星在什么时候亮？",[["夜晚",1],["中午",0]],"答对啦。夜晚看星星。","天黑啦。"],["北极星指哪个方向？",[["北方",1],["南方",0]],"答对啦。指向北方。","名字里有北。"],["星星会眨眼是？",[["空气抖动",1],["星星累了",0]],"答对啦。大气让它闪烁。","空气在动。"]],
    2:[["北斗七星属于哪个星座？",[["大熊座",1],["狮子座",0],["天鹅座",0]],"答对啦。大熊座。","大勺子在大熊身上。"],["夏季大三角不包括？",[["北极星",1],["织女星",0],["牛郎星",0]],"答对啦。北极星不在里面。","牛郎织女天津四。"],["流星是什么？",[["小天体烧起来",1],["星星掉下来",0],["飞机",0]],"答对啦。尘埃烧亮。","划过天空。"]],
    3:[["星座图案是？",[["人们想象连线",1],["星星真连在一起",0],["云画的",0]],"答对啦。是想象的图案。","帮助认星。"]]}
  };
  Object.keys(QUIZ_EXTRA).forEach(z=>Object.keys(QUIZ_EXTRA[z]).forEach(t=>{
    const base=QUIZZES[z][t];
    QUIZZES[z][t]=[base].concat(QUIZ_EXTRA[z][t].map(a=>({q:a[0],options:a[1],ok:a[2],hint:a[3],type:a[4]})));
  }));
  const quizPassed = {};
  const toyAnswered = new Set(JSON.parse(localStorage.getItem("toy-answered")||"[]"));
  function quizHTML(zone) {
    const q = QUIZZES[zone][tier()][0];
    return `<section class="age-quiz" data-quiz="${zone}" aria-label="小题目">
      <p class="quiz-count"></p>
      <p class="quiz-q">${q.q}</p>
      <div class="quiz-options">${q.options.map((o) =>
        `<button type="button" class="quiz-option" data-val="${o[1]}">${o[0]}</button>`).join("")}</div>
      <p class="quiz-feedback" role="status"></p></section>`;
  }
  function bindQuiz(mount, zone, ctxApi, onPass) {
    const box = mount.querySelector(`[data-quiz="${zone}"]`);
    if (!box) return;
    const bank = QUIZZES[zone][tier()];
    let qi = 0, q = bank[0];
    const fb = box.querySelector(".quiz-feedback");
    let step = 1;
    const countEl = box.querySelector(".quiz-count");
    function renderQ(){
      q = bank[qi]; step = 1;
      box.querySelector(".quiz-q").textContent = q.q;
      if(countEl) countEl.textContent = `第 ${qi+1} / ${bank.length} 题`;
      const wrap = box.querySelector(".quiz-options");
      wrap.innerHTML = q.options.map(o=>`<button type="button" class="quiz-option" data-val="${o[1]}">${o[0]}</button>`).join("");
      fb.textContent = "";
      bindOpts();
    }
    function nextQ(){
      if(qi < bank.length-1){ qi++; setTimeout(renderQ, 3200); }
      else if(countEl) countEl.textContent = `全部 ${bank.length} 题答完啦`;
    }
    function bindOpts(){
    box.querySelectorAll(".quiz-option").forEach((btn) => btn.addEventListener("click", (ev) => {
      const v = Number(btn.dataset.val);
      if (q.type === "order") {
        if (v === step) {
          btn.classList.add("correct"); btn.disabled = true; step++;
          fb.textContent = step > q.options.length ? q.ok : `对啦，继续找第 ${step} 个。`;
          SpaceAudio.playNote(step + 2);
          if (step > q.options.length) {
            quizPassed[zone] = true; SpaceAudio.playFanfare(); SpaceAudio.speak(q.ok,{force:true});
            ctxApi.burstParticles(ev.clientX, ev.clientY, 20); if (onPass) onPass(); nextQ();
          }
        } else { btn.classList.add("wrong"); fb.textContent = "还不对。" + q.hint; SpaceAudio.playPop(); SpaceAudio.speak("还不对。"+q.hint,{force:true}); }
      } else if (v === 1) {
        btn.classList.add("correct"); quizPassed[zone] = true; fb.textContent = q.ok;
        SpaceAudio.playFanfare(); SpaceAudio.speak(q.ok,{force:true}); ctxApi.burstParticles(ev.clientX, ev.clientY, 20);
        box.querySelectorAll(".quiz-option").forEach((b) => (b.disabled = true));
        if (onPass) onPass();
        nextQ();
      } else { btn.classList.add("wrong"); fb.textContent = "再试一次。" + q.hint; SpaceAudio.playPop(); SpaceAudio.speak("再试一次。"+q.hint,{force:true}); }
    }));
    }
    renderQ();
  }

  // 计时器登记，cleanup 统一清理
  function makeTimers() {
    const ids = [];
    return {
      after(ms, fn) { const id = setTimeout(fn, ms); ids.push(id); return id; },
      clearAll() { ids.forEach(clearTimeout); ids.length = 0; },
    };
  }
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  function capture(el, e) {
    try { if (el.setPointerCapture && e.pointerId !== undefined) el.setPointerCapture(e.pointerId); } catch (err) {}
  }

  // ==================== 1. 行星展厅：指尖抚摸粒子 + 音高映射 + 冷暖边框 ====================
  function renderSolar(mount, ctxApi) {
    const T = tier();
    const badgeNeed = [0, 2, 3, 4][T];
    const visible = T === 1 ? [0, 3, 5, 6] : PLANETS.map((_, i) => i);
    let currentIdx = 3, toyActive = false;
    const visited = new Set(["earth"]);
    const timers = makeTimers();

    mount.innerHTML = `
    <div class="zone-panel" data-tier="${T}">
      <div class="planet-stage">
        <div class="planet-hero-box" id="planet-hero">
          <div class="planet-frame temperate" id="planet-frame">
            <div class="planet-hero-img" id="planet-hero-img"></div><div class="toy-fx" id="toy-fx" aria-hidden="true"></div>
            <canvas class="stroke-canvas" id="stroke-canvas"></canvas>
          </div>
          <div class="temp-scale" aria-hidden="true">
            <span class="temp-cold">冷</span>
            <div class="temp-track"><div class="temp-marker" id="temp-marker"></div></div>
            <span class="temp-warm">暖</span>
            <span class="temp-label" id="temp-label"></span>
          </div>
          <p class="planet-tap-hint">指尖抚摸星球 · 上方音高、下方音低 · 轻点看特别之处</p>
        </div>
        <div class="planet-info-card">
          <div class="planet-title-row"><span class="planet-name" id="planet-name"></span>
          <span class="planet-nick" id="planet-nick"></span></div>
          <p class="planet-story" id="planet-story"></p>
          <button class="planet-toy-btn" id="planet-toy-btn" type="button"></button>
          ${zoneIntroHTML("solar")}${challengeHTML("solar")}${quizHTML("solar")}
        </div>
      </div>
      <div class="planet-carousel">
        ${visible.map((idx) => { const p = PLANETS[idx]; return `
          <button class="planet-thumb ${idx === currentIdx ? "active" : ""}" data-idx="${idx}" type="button" aria-label="${p.name}">
            <span class="planet-thumb-icon">${SpaceArt.planetSVG(p.id)}</span>
            <span class="planet-thumb-label">${p.name}</span></button>`; }).join("")}
      </div>
    </div>`;

    const frame = mount.querySelector("#planet-frame");
    const heroImg = mount.querySelector("#planet-hero-img");
    const canvas = mount.querySelector("#stroke-canvas");
    const cctx = canvas.getContext("2d");
    const nameEl = mount.querySelector("#planet-name");
    const nickEl = mount.querySelector("#planet-nick");
    const storyEl = mount.querySelector("#planet-story");
    const toyBtn = mount.querySelector("#planet-toy-btn");
    const tempMarker = mount.querySelector("#temp-marker");
    const tempLabel = mount.querySelector("#temp-label");
    const thumbs = mount.querySelectorAll(".planet-thumb");

    const storyText = (p, toy) =>
      T === 1 ? (toy ? PLANET_EASY[p.id].toy : PLANET_EASY[p.id].story)
      : T === 2 ? (toy ? PLANET_MID[p.id].toy : PLANET_MID[p.id].story)
      : (toy ? p.toyStory : p.story) + " " + PLANET_DA[p.id];

    function updateView(speakIntro = true) {
      const fx0 = mount.querySelector("#toy-fx"); if (fx0) fx0.innerHTML = "";
      heroImg.classList.remove("toy-spin","toy-glow","toy-shake","toy-bounce");
      const p = PLANETS[currentIdx];
      heroImg.innerHTML = SpaceArt.planetSVG(p.id);
      heroImg.classList.toggle("is-saturn", p.id === "saturn");
      frame.className = "planet-frame " + (p.temp > 60 ? "warm" : p.temp < -40 ? "cool" : "temperate");
      // 冷暖刻度：对数映射 −220℃…5500℃
      const norm = clamp01((Math.log10(p.temp + 230) - Math.log10(10)) / (Math.log10(5730) - Math.log10(10)));
      tempMarker.style.left = `${(norm * 100).toFixed(1)}%`;
      tempLabel.textContent = p.tempLabel;
      nameEl.textContent = p.name;
      nickEl.textContent = p.nick;
      storyEl.textContent = storyText(p, toyActive);
      toyBtn.textContent = p.toyBtn;
      thumbs.forEach((b) => b.classList.toggle("active", Number(b.dataset.idx) === currentIdx));
      if (speakIntro) SpaceAudio.speak(p.introKey);
    }
    function triggerToy(ev) {
      const p = PLANETS[currentIdx];
      toyActive = !toyActive;
      heroImg.classList.remove("boing"); void heroImg.offsetWidth; heroImg.classList.add("boing");
      SpaceAudio.playBoing();
      const r = frame.getBoundingClientRect();
      ctxApi.burstParticles(ev && ev.clientX ? ev.clientX : r.left + r.width / 2,
                            ev && ev.clientY ? ev.clientY : r.top + r.height / 2, 16);
      storyEl.textContent = storyText(p, toyActive);
      const fx = mount.querySelector("#toy-fx");
      heroImg.classList.remove("toy-spin","toy-glow","toy-shake","toy-bounce");
      if (fx) {
        fx.innerHTML = "";
        if (toyActive) {
          const anim = {earth:"toy-bounce",sun:"toy-glow",mercury:"toy-shake",venus:"toy-glow",mars:"toy-bounce",jupiter:"toy-spin",saturn:"toy-spin",uranus:"toy-spin",neptune:"toy-shake"}[p.id]||"toy-bounce";
          void heroImg.offsetWidth; heroImg.classList.add(anim);
          const ring=document.createElement("div"); ring.className="toy-orbit"; fx.appendChild(ring);
          const cap=document.createElement("div"); cap.className="toy-caption";
          const QS={
          earth:[["我们住在哪个星球？","地球","火星"],["地球适合生活靠什么？","水、空气和适宜温度","只有石头"],["地球有生命的三个条件是？","液态水、大气、适宜温度","金子、宝石、石油","月亮、星星、云"]],
          sun:[["太阳会发光吗？","会","不会"],["太阳和行星谁自己发光？","太阳","行星"],["没有太阳，地球会怎样？","又黑又冷","更暖和","照常四季"]],
          mercury:[["水星大还是小？","最小","最大"],["水星绕太阳快还是慢？","最快","最慢"],["水星离太阳最近，为什么夜里很冷？","没有大气保温","太阳熄火","离月亮太近"]],
          venus:[["金星亮不亮？","很亮","不亮"],["金星什么时候容易看见？","清晨或傍晚","正午"],["金星为什么最热？","厚云层保温","离太阳最近","自己发光"]],
          mars:[["火星是什么颜色？","红色","蓝色"],["火星车去火星做什么？","拍照探查","种菜","游泳"],["火星红色来自什么？","铁锈一样的土壤","红油漆","火山喷火"]],
          jupiter:[["木星大还是小？","最大","最小"],["木星大红斑是什么？","巨大风暴","大眼睛"],["木星能装下多少个地球？","一千多个","十个","两个"]],
          saturn:[["土星戴着什么？","大光环","帽子"],["土星光环是什么？","冰晶和碎石","彩虹"],["土星光环主要由什么组成？","冰粒和岩石碎块","金子","云朵"]],
          uranus:[["天王星什么颜色？","淡蓝色","红色"],["天王星怎么转？","侧着身子转","倒立转"],["天王星侧着转可能因为？","很久以前被撞过","风太大","自己喜欢"]],
          neptune:[["海王星什么颜色？","深蓝色","黄色"],["海王星风大不大？","风很大","没风"],["海王星离太阳远，所以？","又冷又暗","又热又亮","四季很快"]]};
          const qq=(QS[p.id]||QS.earth)[T-1];
          if(toyAnswered.has(p.id)){cap.innerHTML=`<div>${storyText(p,true)}</div><div class="toy-fb">这颗星球的题目答对过啦。</div>`;}
          else cap.innerHTML=`<div>${storyText(p,true)}</div><div class="toy-q">${qq[0]}</div><div class="toy-opts"><button type="button" data-ok="1">${qq[1]}</button><button type="button" data-ok="0">${qq[2]}</button>${qq[3]?`<button type="button" data-ok="0">${qq[3]}</button>`:""}</div><div class="toy-fb"></div>`;
          cap.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
            const fb=cap.querySelector(".toy-fb");
            if(b.dataset.ok==="1"){toyAnswered.add(p.id); localStorage.setItem("toy-answered",JSON.stringify([...toyAnswered]));fb.innerHTML='<span class="toy-result ok">✓ 答对啦</span>';b.classList.add("correct");cap.querySelectorAll("button").forEach(x=>x.disabled=true);SpaceAudio.playFanfare();ctxApi.burstParticles(innerWidth/2,innerHeight/2,26);setTimeout(()=>{fx.innerHTML="";},1800);}
            else{fb.innerHTML='<span class="toy-result no">✕ 答错啦，再选一次</span>';b.classList.add("wrong");b.disabled=true;SpaceAudio.playPop();}
          }));
          fx.appendChild(cap);
          if (!toyAnswered.has(p.id)) setTimeout(()=>SpaceAudio.speak(qq[0]+"。第一个，"+qq[1]+"。第二个，"+qq[2]+(qq[3]?"。第三个，"+qq[3]:""),{force:true}),700);
          if(p.id==="sun"){const im=document.createElement("img");im.className="toy-real-photo";im.src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBAUEBAYFBQUGBgYHCQ4JCQgICRINDQoOFRIWFhUSFBQXGiEcFxgfGRQUHScdHyIjJSUlFhwpLCgkKyEkJST/2wBDAQYGBgkICREJCREkGBQYJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCQkJCT/wAARCAJYA4QDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5WooooAKKKKAAUGiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACgUUUALSUUUAFFFFABRRRQAUUUUAFFFFACiikoxQAUCjFFAC0hooxQAUopMUUALRRmjNABRRmigAopBQaAFopKWgAooooAKKKKACiiigAooooAKKKKACiikNAC0UCigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACkpaKACikxRQAtFFIaAFopBS0AFFFJQAUppKKAAUtJRQAtFJRQAUUUuaACkNLSUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFGaKKADNFFFAAKM0UUAGaKKMUAGKMUtJmgApc0lGKAFoNFFAAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoNFFAAKKKKADNJmjFGKADNLmkooAWkNLmigBAaM0UUAFFGKMUAFFFFABRRRQACg0tIaADFGKWkzQAuaQ0YpaAEooxRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABSikooAWkpaMUAGKKTNGaAFopM0ZoAWikzS0AFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUhozQAtJmjNFABRRRQAUZoooAKKKKADNLSUZoAKKKKACig0UAGaKKKADNFFFAC0maKXFACZopcUUAJRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUtJQKAFooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoooNACGiiigAopRRQAlFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUCgAopaKB2EooooEFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABS5pKKAFzSUUUAFFGKKACiijFABiloooAKKKKACiiigAooooAKKKKACiiigAooxRigAoxS0UAJRRijFABRRijFABRRijFABRRijFABRRijFABRRijFABRRijFABRRijFABRRijFABRRRigAooooAKKKKACiiigAooooAKKKKACiikAoAWiiigYUlGKMUCCiijFABRRijFAAKXNJijFABRRiigAooooAKKKKACiiigApaSjNAC0UnSlzQAUUUUDuJRRRQIKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoFFFAC0UmaM0ALik6UopDQAZpaTFLQAUUUUAFFFFABRRRQAUUUUAFAopcUAFFFLjNABijFGDRzQAlFLijFACUUpFJQAUUUUDCilxRigQlFLigUAJRSmgCgBKKU0lABRRRQAUUUUAFFFFABijFFFACUUuKMUAJRSkUlABRRRQAUUUUAFFFFABRRRQAUmaWkoAKM0UUAGaWkooAWjNJmigBaTFGaM0AFFFFABRRRQAUUUUAFGKKWgApAKM0tAwooooAMUlLSUCCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACgUUCgApcUUUAGKMUUUAGKMUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUtACClopRQAAZpyjihacKADAowKWlxQAzbSEcVJg0hXigCPBpNtSbaMUAR4oxUlGKAGbadinUmKAGYNBGKfiloAixmlwafjNG2gCPBox7VJtoxQBH+FGKlpNtAEeKNtSbcUlADMUYp+OKbjNACYpKdiigBtFLSUALjNNpaDQAlFFFABRRRQAUUUUAFFFFABRiiigBKXFFFABijFFFACGilooASig0UAFFFFABRRRQACigUGgApaSloAQUtIKWgaCiiigBKKKKBBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFLSUtABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABS0UUAFKKBTl60AIBmpFGKSpEFAAop+2gLzUqrQBF5dHl4qfbQUz2oArFeaTbVny6YUwaAIdtG2ptlJsoAi20u2pNlLsoAi20bKlCc9Kd5ftQBBto21P5ftQExQBBso21OVpm2gCLbRtqXbTStAEJWjbUu2kIxQBHtpNtPNJigBuKRqcaSgBhptPakoAbSik70ooAbRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAIaKDRQAUUUUAFFFFABRRRQAUUUUAApaQUtA0FFFFACUUUUCCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiigUAGKMUtFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRiloAKKKXFACryaeBikA4pwGRQAoXNSolIi1KooAVVqVUpUTNTpHmgCNYzTvKz2qysJqVYD6UAUhF7Ux4fatL7MfSka2OOlAjK8ul8s1eNsR2pRbnHSgZQ8ujyj6VfNs392gW7E/doApeVntTvJx2q+LY56U/wCzH0NAjN8rPak8o+hrRNufQik+zEetAGeYj6U0xe1aDQ+1QvHjtQMpsvtUZTmrjR1Gye1AFYrimFPWrBWmMKAISoxUZFTlaYV5oAhakxUrLxUbUAMZaaRTzTG60DExQO9FA70CG0UUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUGgBOtFKKQigAopaTFABiilpKAAUGgUGgAoopRQAUlLmkoAWiiigYUUUUAJRRRQIKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKM0UUAGaM0UYoAM0tGKKACiiigAooooAKKKKACiiigAoooFACiiiigBcUtGDT9ooARelSIKaq8VKi0APQVMi80iJViKPJoAfGhzirUcJ9KW3iy1aMNvkigRDHb57VOlrxnBq7DbVcS0xgAZprUDMW146VJ9i46VsJZEgZGatppvHIx9adhXOWfT+MgUi2BI6V0V59gtARLdQLjtuyazJNc0aFSTdqfoKVguUPsTZxtNSpYEj7tSR+JtEz80z/AICrMXiTQ2OPtJX6inYLlX7B7GlFh7GtiDUNHuPuXkWT2NX47KGYZiljkz/dNHKwucq1l6ContSO1dVNphTqp/Ks+e0AzxjFFgTuc89t7VXkt8HpW49vn6VWltcUrDMV4sdqgaM+lastviqzxUrAZrR4qJkq9JHxUDJigCqVqNlqyy1Ey0DIGFRstTsKjYUAQ4pCOaf9aYetADGpBQxzQKAG0UUUAFFFFABRRRQAUUUUAFFFFABRRSdaADNGaCKKAFopM0ZoAM0ZoooAM0UUUAFFFFABRmiigAooooAM0ZooFABmijFFABRS0lABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFApaKADFIaWkNABS0CigAooooAKKKKACiiigAooooAKKKKAAUtIKWgApaBS4oAVaeKRVpyikA9ealRaai8irCJmmBJGmatwx8iooY/mFacFv04zQImtLcsRit23s8gcDpUGm2e5hx3roZfsek2rXN46Roo/iPWqSJbsVoNOLdFwKg1DU9O0VAbm4Tf/cU5JrlNf+Idxc77fTB5EP8Az0/iauNmmkncySuzuTksx61V0ijtb74kOmU0+2VR03P1rm73xNqt8T5t3IAeynFZec0hqbjsSPNLJ9+Rm+ppnWkoqbgLRRRRcBRIy/dYr9DVmDVL21IMVzIuPQmqtFO7FY6jTfiFqtmyidhPGOMMK6zRPGWi6xcrHqO+1GOSvc15XShivIJzT5u44pJ3Z7xceG43s/ttpcRzQEcbWyRWNc2BUc15vpXirVdIAWC6k8vIJjZuDXf6F420/Wh5N2Vt7gj8CaLFVnFu8UVri1A7Vny2/scV2F1pwwGQhgec1kXVpgEUGdzmZYR6VWkj9q2bi3wPWqMkWM8UhmY6YzUDLV6SOqzrikCKjrzUTLVp1qFxQMgZaiZanYVE3WgCEjBpKc1NoAQ0U7tTaACiiigAooooAKKKKACiiigAooooAKQ0tFACClxRRQOwlFLSUBYKKKU0CEooFLQAgpcUUUAGKMUUUAGKKKKB2CiiigLBQelJmjNAgooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAWg0ZpKACiiigAooooAKKKWgAooooAKKKKACiiigAooooAKKKKACiiigdgooooEFAoxS0AFKKSl6UAKBmnjpTVp460AKtSKtCDNSKtAD41q1EmcVEi8Vdt4yxAxQBNBCcjj863dPtt2MgVVtLTzMDge9S6rrkWgW+1CGumGFX+7700I09S1y08NWxdyslww+SPvXnmteIL3XblpbqQ7c/KgPyrVK7u57ydpp3LuxySTUNNsLBmg0lFSyrhRRRQIUUUmaM0ALSUuaSgBaKSlzQAUUhozQAtKrshDKSrDoRSZooHc7fwl48ex22WosZIDwH/u13c0MN3EJ4GDo4yCK8MPXjiuo8JeL5tHlW3uGaS1Y8gnpWlybHY3dmckEHFZNzbhc1186RXduJrYh4m5BFYV3B14qWhJnNTRiqskda88WKoTJikMznXFQN96rkq1WcYpDKrjrUDdasS1XbrQBG1Npx600UDQUhpaKAEopTSUBYKKKKBBRRRQMKKKKAsFFFFAgooooGgooooAKKKMUAFFFFABRRRQIKKKKBsKKMUUAgooooAKKKKAEoxRSnpQISiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAozRRQAZpc0lAoAWiiigAooooAKKKKACiiigAooooAKKKKAFooooAUUopBSjrQAuOakUUgp6jJoAfHVmNc4qKNKsxxmgCxDHnGBWlaWzbxxVa0iyQK6Gwt41RpJDhFGST6UxMjvL6DRNPa4lAMhGI09TXn15dTXty88zlnY5Jq94g1dtWvmcE+SmVjB9PWsk8dKLhYWjFJRSGFFFFABRQKDQAUUUUAFFFFABRRRQAUUUUAFGaKKAClBwaSlHBoA7TwH4qFlMNOvX/cSfKhP8JrudRsgpLAAgjtXiasVYEHBB616t4K18a3pn2S4fN1AMDPVhVp3E0Vby3254rIuIsCup1C3wxxg/SsK6h9qTQGJNHVOZSDWncLjNZ861IIozDFVm61am5Jqo9Axh600UvekFABRRRQFwpKWkoGFFFFAgooooC4UUUUBcKKKKACiiigAooooAKTNLSUALQaKKAEFLRiigAoopD1oGxeaKKKAQUUUUAFFFFACUUUUCCiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoxRSigBMUClooAKKKKACiiigAooooAKKKKACiiigAoopcUAFFFLQAClGc0DrT8c0AKtSIOaYKmjXNAE8dXrdQ3WqcSZrRtY+aBM1LK13MMCovF2pGwsksY2w8wy+OoFaul/J88g+RRk/SuD1/UW1TU57g9C2FHoBQBnE5ooooGFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFAoAKKDRQAUZoooAXitHQNXk0XU4buMnCsNwz1FZ2KBxQB7fdLHdW0dzFykqhxj3rAvYfam/D3Vft+kS2ErZktjkZ/umrt/Fgt7VoxHMXSYJrMuFArYvlwTWRcA1mwRnScbqquM1am6mqrdaBkXOaMYpxGTTcetACUUCigAzSUUUAFFFFABRRRQAUUUUAFFFFAwooooEFFFFACZoxQaWgApM0tJjFACmkooFABRilxRQAUUUUAFFGRRQAUUUUAJQKKBQMDRQaKBBRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABSiiigAooozmgAooooAKKKKACiiigaCiiigAooooEFLSUtABSikpRQAo6in4yaYKeKAJFFTx9agUZqeIUAWoOta1kmStZlvHkituwgyVxQJljWrgaboUrqf3kp8sCvPj0Fdb46mKLaWu7sZMfWuRNAIKAM0UCgYHiig0UAFFFFABRRRQAUUUUAFFFFABRRRQAClpKBQAGig0UAFFFFAC0UUUAdF4D1L+z/EEIZsRz5jYevp+teg6oMORjHNeQW8zW88cyfejYOPqK9hvCLi0iuFIAliV/zFWgOXv1yaxritu/TbnmsK6Jy1QxIzpjnOKqt1qxLVdutAxDUfrT36UygaEFFAooAD0pKWkoEFFFFAwooooAKKKKAYUUUUCCiiigAooooAKKKKACiiigAxmjGKM5ooAKM0UYoGGaKMUUCDFFFGc0DQUUUUAJSkCkozQIKKKKACiiigAooooAKKU0lABRRRQAUUUUAFFFFABRRRQAUUUUAFGKUUUAJRRijFAAKWkFLQAYFGBRRQAUUdaKACiiigAooooAKKKKACiiigAooooAKKKMUDCloooEFL0pKd2oGA5qQLTQKetAEiAVYiHaq6HmrMR5oEXrVeVrodLALLWBajpXSaOq7lzTQpbHLeOJ/N1yRR0jRUrnuta3ip9+vXn+/iskChjAD1oNLSGkAUUUUAGKU0UmaACiiigAooFBoAKKKKACiigUAFFBoxQAUUUUAFGKMUtABgUUUZoAUDNeu6Xvk8J6TcSOp3wlcd8KSP6V5EP1r0bwndNJ4YjRju8mRlX2HX+tCHdWK2pHr9awbljlq2tRbrz3rBuDkmmyY7FKWq7dasSGq7daQxrdKZUh5qOgaEFFAooAKKKKAEooooEFFFFAwooooAKKKKBBRRRQAUUUUAFGBRRQAZopMUtAARSClooAKKKKBhRgUUZoAKMUUUAFFFFACYopaSgQUUUCgAooNFABRRRQAZooooAKKKKACiiigAooooAKKKKACiiigAzRmiigBaDSZozQAClpBS0AJ0paMUUAA4ooooAKKKKAsFFFFABRRRQAUUUUDCiiigAozRRQIXNFJS0AFOptOoAeOlOWmA08GgZLHjNWYsZqop5qzF1oEaFscEV02ixl3XvXNWfX6V1miEAr0FNEy2OD8UJs1+9H/TSsqt7xvD5XiS77birfXIrBpMoTrRS0hoAKKMUYoAM0YopaAEooxRigAzRQaKACiiigAo6UUGgaCgUUZoEBooooAM0tJS0AJ1pcUYooAUV3nhEbPDZPrMx/lXBdCD6V3GgOV8OQqMjLMf1poGQ6jIST9axpsk1p3nJJrNmOKGJFOQVCw5qeRqhY0hjKYacTim9aBoaKKMYooAKKKDxQAlFFFABRRRQAUUUUAFFFFABRRRQIKKKKACiiigAoooNABRSA0tABRRRQMKKKKACiiigAooooAKSiigQUUUUAFFFFABRRRQAUUUUAFAoooAXFJSikoAKKKKACiiigAooooAKKKKACiiigAFLSUUALRQKKACikpRQAUUUUDuFFFFABRRRQIKKKKACiiigdwooooEFLSUtABS0lLQAoFPAplSCgZImAasxdaqr96rMPWgRpWddXoa7nUdq5az6iuu0L5GU4BNNCZgfFKxMGr29ztws8K8+461xPevWPihZG88P2t9GMm2cqx/2TXk/ehggpDS0hpDFFFAooHcSlpKWgLhRRSGgQGiiigAooooAKKKKACiiigAooooAKM0UUALRSCloAK9BtIHtNGtIcAER7j+JJriNMtjeX8FuP43A/DvXfanJsBQcbQFH0FOwMw7rvWZPV25fPGaoSt81DEis4qJqkk6mom60hjGplSN0qP1oADSUCigdwoakooC4UUUUBcKKKKACiiigAooooC4UUGkFAhaKKKBhRRRQIKQ0tFAxBS0hoFAhaKKKACiiigdwooooAKKKKAEooxRQIKKBQaACiiigAooooAKKKKACiiigAoooxQAUUYooAKKKKACiiigAopRRQAlFFFABRS0UAJRR1paACiiigAoopBQAtFFFA7BRRRQIKKKKACiiigAooooAKWkoxQAtLSUooAWpBUYqQUDHr96rMK5bmq6feq1F1FAjTs/lNdNpUm0LXL2jYat6wmKstVETO9i0xNe0G805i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HNU1apFegC/HNirMVwRWWslTxye9Ajagu9pHtWjDenb1Fc5HKfWrkFyQOTVcwG39rPrTxeEDrWOLnPehrk07iNlb/b3pf7QOPvVh/aDQbk460XCxvDUTt+9TJL8kferC+1kcZprXJYdaV2KxrSXxz1pn28nvWR9oz3NHnEfxUcxRpTXpxyRWfNdk5qtNck96qtOaVwJpZyarSy5Bpjy5qF3yppDEd896iZqazUwvQAE80hppbmgtQAFqbRSZoGGaSiigGFKKSigEIetFKRSUAFFFFABRRRQAUUUUAFFFFABRRRQIKKKKBhRRRQAUUUUAJijFLRQITFGKWigBMUtFFAwpMUtFACYpaKKACiiigAooooATNGaXFJQIM0CiigAxRRRQMMUZpaSgAzRmiigQZpRSUUALSZpaSgYZozRRQIOtGKBS0AJig0tIaACiilxQAlGKXFFA7CdKM0tGKAsJmloxRQFgooooAKKKKACiiigQUUUUDCiiigAooooAKKKKACiiigLhRmiigBQaKQUtAC5opKWgBcmlyaSigB1SKaiU5NPzigCVWp4bmoQRTg1AiwrVIkhFVlanq3NAF5JKlWXAqirmniQ45NArF9Zj3pfO96pK+KkDincLFnzTTWmqu0lMMmaLhYseafWk833qvvo30XCxZ833pjS54zUPmU1npBYe8lQu9Nd6iZqBjmeonakZ6axFADSaYxwaGJ9aTNAwPNJ0paQ0AGaSiigAooooAKKKWgBDSUp60lABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABQaKKAuJRS0UCEooNFABRS0UDuJRRQKBBRQaKAClpKKAFooooHYKKKKAsIaKWigBKWiigEFFFFABRRRQAgpTRRQAUCiigQUUUUDCiiigAooooAKKKKACiiigAooooAKKKKAsFFFFAAKWkpRQAUUUUAFOptFADh1p1NoHWgB+cU4NTMilBoAkRqeG5qEHinbqBEytUitVdWqRWoAm3Uu+od1KGoAk3Uhaoy1G6gCXdRuqPdRuoAkLcVGzU1mzTC3FACs1NLcUwk0hNAAzU0txRng02gdgpKKSgAooooAKKKKACiikoAU0lFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUBcKKKKACiiigAooooAKKKKACiiigBKKMUYoEAoNAFLQOwmKKXNJ1oAMUZozRigQUUYooHYBS5pKMUCFzSUYoxQAZozRijFABmjNGKMUBcDRRijFABRRijFA0LQetFHegAooooAM0maMUDmgAJzSikxSjigQUUd6KBhRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUCiigBc0UmKWgAzRRiigGLRmkooELTgcU0UtAx4PFGaQdKTdQBIpxTg1R5pwOBQIk3UbqZmjNAD91G6mZozQBJupN1MyaTdQA7dTWakJ4pp5oGKXpNwppGDRQAUlGaKAEooozQIKM0UmKBi5opKXpQAhpc0lFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFGaKTFAC0UUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAGKKKKAYmKWiigEJmijFBFABRmgUYoAM0tJiloEFFFFAwooooAKKKKACiiigAooooAKKKKADtQOKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAzS0lKKADNFGKKACiiigBaKSlzQA4HFJSUtAC7qWm0uc8UAOB96XNNAxRQA7NITSUYoAXdRn3ppGBmkoAcTxTQcUUUABOTmkzQaSgBaSiigAoxRSZoAWkzS9aMUAJRQaKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAQ0tFFABRRRQAUhpTSUAApaQUtACUtFFAgooooGFFFFABRRRQAUUUUAFFFFABRRRQAUHpRRQADmiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAM0ZopaACikFLQAUUUUALRmkooAdRTaUUALk0ZNFFABk0ZNFFABk0UlLQAlGaSigAooooAKKKQ0AGaKWkoAKM0UUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAIaKWigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKMUAApaQUpoAKKSlFABRRRQAUopKKAFNJRRQAUopKKACiiigAoopMUALRSUUABooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAClzSUUAFLmkoxQAGlFJRmgBaKM0ZoAKKKKACiiigAooozQAUUUUAFGaTNFAAaKKKACiiigAooooAXNJRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFAWCiiigAooooAKKKKACiiigAozRRQAUUUUAFFFLigAooooAKKKKAAmkpaSgAzRmiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAUUUlFAC0UUGgAopKUUAFFFIaAClpKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigBaSiloAKDRmjNACClpBS9aAENFFFABRRRQAUUYooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigBcUmKWg0FWEooFLigkSig0UAFFLikoAKKKUigBKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAoooFAC4pKU0lABiilFGKADFGKKM0AJS4oxQaACjFAooAMUUUUAGKMUUUAGKKKKADFJS0YoAMUYozSZoAU0lGaKAFxSUZpetACUUuKMUAGKMUUUAJiilNJQAUUUUAFFFFABRRRQAUUUCgAopcUlABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRiijNABRRRQAtFFFBYUUUUBYKMUUUBYKMUUUCsFFFFAmrCGilooGkApKWigdgxRiiigLBijFFFAmIaUUUUCQYoxRRQVYMUYoooFYDSClooEwxRiiigaEpcUUUEhijFFFABijFFFABijFFFABijFFFA0rgaQUtFANBijFFFA0GKMUUUDsGKKKKBcoUYoooHYKKKKBMKMUUUCSuFFFFANWCiiigaCiiigOUKKKKBBRRRQNoKKKKCQxSUtFABijFFFABiiiigpBRRRQJhRRRQPlCjFFFBLDFIaWigAoxRRQAYoxRRQNK4YooooBhRRRQIMUYoooKsGKMUUUAxDRS0UEiUUtFA0GKSlooBiClxRRQIMUYoooAMUYoooASlxRQaCmGKMUCg0EhikpRRQAYoxSUtA0GKMUUUFWDFFFFAWCilxRQAlFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQA6koooAMUYoooGJRRRQIKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAUc0lFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFLRRQAUlFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQAUUUUAFFFFABRRRQB//9k=";im.alt="2017日全食真实日冕照片 NASA";fx.appendChild(im);const cr=document.createElement("div");cr.className="toy-credit";cr.textContent="真实照片：2017年日全食日冕 · NASA/Carla Thomas";fx.appendChild(cr);}
          for(let i=0;i<(p.id==="sun"?0:70);i++){const d=document.createElement("span");d.className=p.id==="earth"?"toy-rain":"toy-spark";d.style.left=Math.random()*96+"%";d.style.top=(Math.random()*30)+"%";d.style.animationDelay=(Math.random()*1.2)+"s";fx.appendChild(d);}
          frame.scrollIntoView({behavior:"smooth",block:"center"});
          setTimeout(()=>heroImg.classList.remove(anim),3200);
        }
      }
      if (toyActive) SpaceAudio.speak(p.toyKey);
      visited.add(p.id);
      if (visited.size >= badgeNeed) ctxApi.awardBadge("solar");
    }
    toyBtn.addEventListener("click", triggerToy);
    thumbs.forEach((btn) => btn.addEventListener("click", () => {
      currentIdx = Number(btn.dataset.idx); toyActive = false;
      SpaceAudio.playPop(); visited.add(PLANETS[currentIdx].id);
      updateView(true);
      if (visited.size >= badgeNeed) ctxApi.awardBadge("solar");
    }));

    // ---- 指尖抚摸：粒子尾迹 + 纵向位置映射音高 ----
    let particles = [], raf = null, stroking = false;
    let downAt = 0, downX = 0, downY = 0, lastX = 0, lastY = 0, moved = 0;
    function sizeCanvas() {
      const r = frame.getBoundingClientRect();
      canvas.width = Math.max(2, r.width); canvas.height = Math.max(2, r.height);
    }
    sizeCanvas();
    const onResize = () => sizeCanvas();
    window.addEventListener("resize", onResize);
    function spawn(x, y, speed) {
      const warm = frame.classList.contains("warm");
      for (let i = 0; i < 3; i++) particles.push({
        x: x + (Math.random() - 0.5) * 14, y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 0.7, vy: -0.4 - Math.random() * 0.9 - speed,
        r: 1.4 + Math.random() * 2.6, life: 1,
        color: warm ? "232,196,138" : "168,196,232",
      });
      if (particles.length > 260) particles.splice(0, particles.length - 260);
    }
    function loop() {
      cctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((pt) => pt.life > 0);
      for (const pt of particles) {
        pt.x += pt.vx; pt.y += pt.vy; pt.life -= 0.022;
        cctx.beginPath();
        cctx.fillStyle = `rgba(${pt.color},${(pt.life * 0.85).toFixed(3)})`;
        cctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); cctx.fill();
      }
      raf = particles.length ? requestAnimationFrame(loop) : null;
    }
    function strokeAt(e) {
      const r = frame.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const dist = Math.hypot(x - lastX, y - lastY);
      moved += dist;
      const speed = clamp01(dist / 46);
      spawn(x, y, speed);
      if (!raf) raf = requestAnimationFrame(loop);
      SpaceAudio.playStroke(clamp01(y / r.height), 0.25 + speed * 0.75);
      lastX = x; lastY = y;
    }
    frame.addEventListener("pointerdown", (e) => {
      SpaceAudio.ensureContext();
      stroking = true; moved = 0; downAt = performance.now();
      downX = e.clientX; downY = e.clientY;
      const r = frame.getBoundingClientRect();
      lastX = e.clientX - r.left; lastY = e.clientY - r.top;
      capture(frame, e);
      strokeAt(e);
    });
    frame.addEventListener("pointermove", (e) => {
      if (stroking || e.pointerType === "mouse") strokeAt(e);
    });
    function endStroke(e) {
      if (!stroking) return;
      stroking = false;
      SpaceAudio.resetStroke();
      // 轻点（移动小、时间短）= 看特别之处；抚摸拖动不误触
      if (moved < 14 && performance.now() - downAt < 420) triggerToy(e);
    }
    frame.addEventListener("pointerup", endStroke);
    frame.addEventListener("pointercancel", () => { stroking = false; SpaceAudio.resetStroke(); });

    bindQuiz(mount, "solar", ctxApi);
    updateView(true);
    return () => { timers.clearAll(); if (raf) cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }

  // ==================== 2. 昼夜之间：手拨地球，晨昏线固定，声景交叉 ====================
  function renderDayNight(mount, ctxApi) {
    const T = tier();
    let angle = 0;              // 小房子相对太阳方向的转角：0=正对太阳(白天) 180=背对(黑夜)
    let triedDay = false, triedNight = false, zoneState = "day";
    const timers = makeTimers();

    mount.innerHTML = `
    <div class="zone-panel" data-tier="${T}">
      <div class="daynight-stage">
        <div class="dn-left">
        <div class="dn-scene" id="dn-scene" role="slider" aria-label="手拨地球" aria-valuemin="0" aria-valuemax="360" tabindex="0">
          <div class="dn-sun">${SpaceArt.planetSVG("sun")}</div>
          <div class="dn-sunbeam"></div>
          <div class="dn-earth" id="dn-earth">
            <div class="dn-earth-surface" id="dn-surface">${SpaceArt.planetSVG("earth")}</div>
            <div class="dn-terminator"></div>
            <div class="dn-home" id="dn-home" aria-hidden="true">
              <svg viewBox="0 0 40 40" width="34" height="34"><path d="M6 20 L20 8 L34 20" fill="none" stroke="#f2eee5" stroke-width="2.4"/><rect x="11" y="20" width="18" height="13" fill="#e8e2d4"/><rect x="17" y="25" width="6" height="8" fill="#0a0e16"/></svg>
            </div>
          </div>
          <p class="dn-drag-hint">左右手拨地球</p>
        </div>
        <div class="dn-legend" aria-hidden="true">
          <span class="dn-legend-item"><i class="dn-swatch day"></i>面向太阳 · 白天</span>
          <span class="dn-legend-item"><i class="dn-swatch dusk"></i>晨昏线 · 固定不动</span>
          <span class="dn-legend-item"><i class="dn-swatch night"></i>背对太阳 · 黑夜</span>
        </div>
        </div>
        <div class="dn-controls-box">
          <div class="dn-status-pill" id="dn-status">明亮的白天</div>
          <p class="zone-body-text" id="dn-desc"></p>
          ${T > 1 ? `<input type="range" min="0" max="360" value="0" class="kid-slider" id="dn-slider" aria-label="旋转地球">` : ""}
          ${T < 3 ? `<div class="dn-quick-btns">
            <button class="chunky-action-btn" id="btn-go-day" type="button">转到白天</button>
            <button class="chunky-action-btn" id="btn-go-night" type="button">转到黑夜</button></div>` : ""}
          ${zoneIntroHTML("daynight")}${challengeHTML("daynight")}${quizHTML("daynight")}
        </div>
      </div>
    </div>`;

    const scene = mount.querySelector("#dn-scene");
    const earth = mount.querySelector("#dn-earth");
    const surface = mount.querySelector("#dn-surface");
    const home = mount.querySelector("#dn-home");
    const statusEl = mount.querySelector("#dn-status");
    const descEl = mount.querySelector("#dn-desc");
    const slider = mount.querySelector("#dn-slider");

    const DESC = {
      day: ["", "白天啦，小房子晒到太阳。", "小房子转到面向太阳的一面，阳光照到这里，所以是白天。听听鸟鸣。", "原理：这一面正对太阳接收阳光；继续自转，它会进入黑夜。"],
      dusk: ["", "天快黑啦，光慢慢变少。", "小房子走到晨昏线附近，阳光斜斜地照过来，是清晨或傍晚。", "晨昏线在空间中位置固定，是地球自转让地点轮流穿过它。"],
      night: ["", "黑夜啦，小房子要休息了。", "小房子转到背对太阳的一面，照不到阳光，所以是黑夜。听听虫鸣。", "原理：地球自转使同一地点轮流面向、背对太阳，形成昼夜交替。"],
    };

    function applyAngle(deg, announce = false) {
      angle = ((deg % 360) + 360) % 360;
      const rad = (angle * Math.PI) / 180;
      const light = (Math.cos(rad) + 1) / 2;       // 1=正午 0=午夜
      // 地表随转角转动；晨昏线（.dn-terminator）固定在右侧暗面，不随转
      surface.style.transform = `rotate(${angle}deg) scale(1.88)`;
      const R = earth.clientWidth / 2 || 130;
      const hx = -Math.cos(rad) * R * 0.82, hy = Math.sin(rad) * R * 0.82;
      home.style.transform = `translate(calc(-50% + ${hx}px), calc(-50% + ${hy}px))`;
      scene.style.setProperty("--dn-light", light.toFixed(3));
      if (slider && document.activeElement !== slider) slider.value = String(Math.round(angle));
      scene.setAttribute("aria-valuenow", String(Math.round(angle)));

      const state = light > 0.68 ? "day" : light < 0.32 ? "night" : "dusk";
      statusEl.textContent = state === "day" ? "明亮的白天" : state === "night" ? "安静的黑夜" : "晨昏时分";
      descEl.textContent = DESC[state][T];
      // 声景：按光照交叉，白天鸟鸣 / 夜晚虫鸣，晨昏最弱
      SpaceAudio.setSoundscape(light >= 0.5 ? "day" : "night", 0.14 + Math.abs(light - 0.5) * 0.8);

      if (state === "day") triedDay = true;
      if (state === "night") triedNight = true;
      if (announce && state !== zoneState && state !== "dusk") {
        SpaceAudio.speak(state === "day" ? "dn_day" : "dn_night");
      }
      zoneState = state;
      if (triedDay && triedNight) ctxApi.awardBadge("daynight");
    }

    // 手拨：水平拖动转地球
    let dragging = false, lastClientX = 0;
    scene.addEventListener("pointerdown", (e) => {
      SpaceAudio.ensureContext(); dragging = true; lastClientX = e.clientX;
      capture(scene, e);
    });
    scene.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastClientX; lastClientX = e.clientX;
      applyAngle(angle + dx * 0.55, true);
    });
    const endDrag = () => { dragging = false; };
    scene.addEventListener("pointerup", endDrag);
    scene.addEventListener("pointercancel", endDrag);
    scene.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { applyAngle(angle + 15, true); e.preventDefault(); }
      if (e.key === "ArrowLeft") { applyAngle(angle - 15, true); e.preventDefault(); }
    });
    if (slider) slider.addEventListener("input", () => applyAngle(Number(slider.value), true));

    function animateTo(target) {
      const from = angle;
      let delta = ((target - from + 540) % 360) - 180;
      const t0 = performance.now(), dur = 750;
      (function step(now) {
        if (!mount.isConnected) return;
        const k = Math.min(1, (now - t0) / dur);
        applyAngle(from + delta * (1 - Math.pow(1 - k, 3)), k === 1);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    const btnDay = mount.querySelector("#btn-go-day");
    const btnNight = mount.querySelector("#btn-go-night");
    if (btnDay) btnDay.addEventListener("click", () => { SpaceAudio.playPop(); animateTo(0); });
    if (btnNight) btnNight.addEventListener("click", () => { SpaceAudio.playPop(); animateTo(180); });

    bindQuiz(mount, "daynight", ctxApi);
    applyAngle(0, false);
    SpaceAudio.speak("dn_intro");
    return () => { timers.clearAll(); SpaceAudio.stopSoundscape(); };
  }

  // ==================== 3. 月相观测：拖动连续月相 + 蓄力跳高对比 ====================
  const PHASES = [
    { id: "new", t: 0, label: "新月", title: "新月 · 看不见的月亮", voiceKey: "moon_new",
      easy: "月亮躲起来啦，夜空里看不见它。",
      mid: "月亮亮面背对我们，所以看不见。",
      da: "月亮运行到太阳和地球中间，明亮的一面背对我们，所以看不见。原理：月相来自日、地、月相对位置改变。" },
    { id: "crescent", t: 0.2, label: "峨眉月", title: "峨眉月 · 弯弯像小船", voiceKey: "moon_crescent",
      easy: "弯弯的月牙，像一艘小船。",
      mid: "太阳只照亮一小条弯边，所以像小船。",
      da: "我们只看到一小条被照亮的弯边。原理：月相来自日、地、月相对位置改变。" },
    { id: "half", t: 0.5, label: "上弦月", title: "上弦月 · 半圆像西瓜", voiceKey: "moon_half",
      easy: "月亮亮了一半，像半块甜甜的西瓜。",
      mid: "我们看到一半亮面，像半块西瓜。",
      da: "我们看到一半亮面。原理：月相来自日、地、月相对位置改变。" },
    { id: "full", t: 1, label: "满月", title: "满月 · 圆圆像玉盘", voiceKey: "moon_full",
      easy: "圆圆的满月像玉盘。",
      mid: "亮面正对我们，所以月亮又圆又亮。",
      da: "亮面正对我们，月亮又圆又亮。原理：月相来自日、地、月相对位置改变。" },
  ];
  function moonLitPath(t, cx = 110, cy = 110, R = 78) {
    // t: 0 新月 → 1 满月。亮面 = 右半圆 + 晨昏椭圆弧
    const rx = Math.max(0.01, R * Math.abs(Math.cos(Math.PI * t)));
    const sweep = t < 0.5 ? 0 : 1;
    return `M ${cx} ${cy - R} A ${R} ${R} 0 0 1 ${cx} ${cy + R} A ${rx.toFixed(2)} ${R} 0 0 ${sweep} ${cx} ${cy - R} Z`;
  }
  const astronautSVG = (color) => `<svg viewBox="0 0 60 84" width="46" height="64" aria-hidden="true">
    <circle cx="30" cy="16" r="12" fill="none" stroke="${color}" stroke-width="2.4"/>
    <circle cx="30" cy="16" r="6.5" fill="#0a0e16"/>
    <path d="M30 28 L30 52 M30 36 L14 46 M30 36 L46 30 M30 52 L18 74 M30 52 L42 74" stroke="${color}" stroke-width="3.4" stroke-linecap="round" fill="none"/>
    <rect x="38" y="30" width="9" height="18" rx="2" fill="none" stroke="${color}" stroke-width="2"/></svg>`;

  function renderMoon(mount, ctxApi) {
    const T = tier();
    const needPhases = [0, 1, 2, 4][T];
    const visiblePhases = T === 1 ? [1, 3] : [0, 1, 2, 3];
    let t = 0.2, phaseCount = 0, jumped = false, lastNamed = "crescent";
    const timers = makeTimers();

    mount.innerHTML = `
    <div class="zone-panel" data-tier="${T}">
      <div class="moon-layout">
        <div class="moon-phase-card">
          <h3 class="zone-sub-heading" id="moon-title"></h3>
          <div class="moon-drag" id="moon-drag" role="slider" aria-label="拖动改变月相" aria-valuemin="0" aria-valuemax="100" tabindex="0">
            <svg viewBox="0 0 220 220" class="moon-svg-hero" id="moon-svg">
              <defs><clipPath id="moon-clip"><circle cx="110" cy="110" r="78"/></clipPath></defs>
              <circle cx="110" cy="110" r="78" fill="#141a2e"/>
              <g clip-path="url(#moon-clip)">
                <path id="moon-lit" fill="#e8e2d4"/>
                <circle cx="82" cy="88" r="11" fill="#0a0e16" opacity=".14"/>
                <circle cx="140" cy="136" r="14" fill="#0a0e16" opacity=".12"/>
                <circle cx="128" cy="76" r="7" fill="#0a0e16" opacity=".12"/>
              </g>
              <circle cx="110" cy="110" r="78" fill="none" stroke="rgba(242,238,229,.35)" stroke-width="1.2"/>
            </svg>
            <p class="moon-drag-hint">左右拖动月亮，亮面连续变化</p>
          </div>
          <p class="zone-body-text center" id="moon-desc"></p>
          <input type="range" min="0" max="1000" value="200" class="kid-slider" id="moon-slider" aria-label="月相进度">
          <div class="moon-phase-btns">
            ${visiblePhases.map((i) => `<button class="phase-btn" data-idx="${i}" type="button">${PHASES[i].label}</button>`).join("")}
          </div>
        </div>
        <div class="moon-jump-card">
          <h3 class="zone-sub-heading">地月跳高对比 · 按住蓄力，松手起跳</h3>
          <div class="gravity-arena" id="gravity-arena">
            <div class="gravity-lane earth-lane">
              <span class="lane-label">地球</span>
              <div class="height-mark" id="mark-earth"></div>
              <div class="jumper" id="jumper-earth">${astronautSVG("#e8e2d4")}</div>
              <div class="lane-ground earth-ground"></div>
            </div>
            <div class="gravity-lane moon-lane">
              <span class="lane-label">月球 · 引力约六分之一</span>
              <div class="height-mark" id="mark-moon"></div>
              <div class="jumper" id="jumper-moon">${astronautSVG("#c8a96a")}</div>
              <div class="lane-ground moon-ground"></div>
            </div>
          </div>
          <div class="charge-wrap"><div class="charge-fill" id="charge-fill"></div></div>
          <button class="chunky-action-btn charge-btn" id="charge-btn" type="button">按住蓄力</button>
          <p class="zone-hint-text" id="jump-result" style="display:none"></p>
          ${zoneIntroHTML("moon")}${challengeHTML("moon")}${quizHTML("moon")}
        </div>
      </div>
    </div>`;

    const titleEl = mount.querySelector("#moon-title");
    const descEl = mount.querySelector("#moon-desc");
    const litPath = mount.querySelector("#moon-lit");
    const slider = mount.querySelector("#moon-slider");
    const dragEl = mount.querySelector("#moon-drag");
    const phaseBtns = mount.querySelectorAll(".phase-btn");

    function nearestPhase(v) {
      return PHASES.reduce((best, p) => (Math.abs(p.t - v) < Math.abs(best.t - v) ? p : best), PHASES[0]);
    }
    function renderPhase(speakNamed = false) {
      litPath.setAttribute("d", moonLitPath(t));
      const p = nearestPhase(t);
      const near = Math.abs(p.t - t) < 0.09;
      titleEl.textContent = near ? p.title : `月亮亮面约 ${Math.round(t * 100)}%`;
      descEl.textContent = near
        ? (T === 1 ? p.easy : T === 2 ? p.mid : p.da)
        : "继续拖，亮面还在一点点变化。";
      if (document.activeElement !== slider) slider.value = String(Math.round(t * 1000));
      dragEl.setAttribute("aria-valuenow", String(Math.round(t * 100)));
      phaseBtns.forEach((b) => b.classList.toggle("active", near && PHASES[Number(b.dataset.idx)].id === p.id));
      if (speakNamed && near && p.id !== lastNamed) {
        lastNamed = p.id; phaseCount++;
        SpaceAudio.playSparkle(PHASES.indexOf(p) + 2);
        SpaceAudio.speak(p.voiceKey);
        if (phaseCount >= needPhases && jumped) ctxApi.awardBadge("moon");
      }
    }
    function animateT(target, speak = true) {
      const from = t, t0 = performance.now(), dur = 550;
      (function step(now) {
        if (!mount.isConnected) return;
        const k = Math.min(1, (now - t0) / dur);
        t = from + (target - from) * (1 - Math.pow(1 - k, 3));
        renderPhase(k === 1 && speak);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    phaseBtns.forEach((btn) => btn.addEventListener("click", () => {
      const p = PHASES[Number(btn.dataset.idx)];
      lastNamed = ""; animateT(p.t);
    }));
    slider.addEventListener("input", () => { t = Number(slider.value) / 1000; renderPhase(false); });
    slider.addEventListener("change", () => renderPhase(true));
    let dragging = false, startX = 0, startT = 0;
    dragEl.addEventListener("pointerdown", (e) => {
      SpaceAudio.ensureContext(); dragging = true; startX = e.clientX; startT = t;
      capture(dragEl, e);
    });
    dragEl.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const w = dragEl.clientWidth || 300;
      t = clamp01(startT + (e.clientX - startX) / (w * 0.85));
      renderPhase(false);
    });
    const endMoonDrag = () => { if (dragging) { dragging = false; renderPhase(true); } };
    dragEl.addEventListener("pointerup", endMoonDrag);
    dragEl.addEventListener("pointercancel", endMoonDrag);
    dragEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { t = clamp01(t + 0.06); renderPhase(true); e.preventDefault(); }
      if (e.key === "ArrowLeft") { t = clamp01(t - 0.06); renderPhase(true); e.preventDefault(); }
    });

    // ---- 蓄力跳高：同一蓄力，地球 h / 月球约 6h（封顶 arena 高度） ----
    const chargeBtn = mount.querySelector("#charge-btn");
    const chargeFill = mount.querySelector("#charge-fill");
    const jumperEarth = mount.querySelector("#jumper-earth");
    const jumperMoon = mount.querySelector("#jumper-moon");
    const markEarth = mount.querySelector("#mark-earth");
    const markMoon = mount.querySelector("#mark-moon");
    const resultEl = mount.querySelector("#jump-result");
    const arena = mount.querySelector("#gravity-arena");
    let charging = false, chargeStart = 0, chargeRaf = null, jumpCount = 0;

    function chargeLoop() {
      if (!charging) return;
      const k = clamp01((performance.now() - chargeStart) / 1200);
      chargeFill.style.width = `${k * 100}%`;
      chargeBtn.textContent = k >= 1 ? "蓄满了，松手起跳" : "蓄力中……";
      chargeRaf = requestAnimationFrame(chargeLoop);
    }
    function doJump(charge) {
      const arenaH = arena.clientHeight || 260;
      const earthH = 26 + charge * 44;                       // 地球跳高（px）
      const moonH = Math.min(arenaH - 92, earthH * 6);       // 月球约 6 倍，封顶
      const anim = (el, h, dur) => el.animate(
        [{ transform: "translateY(0)" }, { transform: `translateY(${-h}px)`, offset: 0.45 },
         { transform: `translateY(${-h * 0.92}px)`, offset: 0.62 }, { transform: "translateY(0)" }],
        { duration: dur, easing: "ease-out" });
      anim(jumperEarth, earthH, 720);
      anim(jumperMoon, moonH, 1500);
      markEarth.style.bottom = `${earthH + 74}px`; markEarth.textContent = "地球高度";
      markMoon.style.bottom = `${moonH + 74}px`; markMoon.textContent = "月球高度 · 约 6 倍";
      markEarth.classList.add("show"); markMoon.classList.add("show");
      jumpCount++; jumped = true;
      SpaceAudio.playBoing();
      const r = arena.getBoundingClientRect();
      ctxApi.burstParticles(r.left + r.width * 0.75, r.bottom - moonH - 60, 16);
      resultEl.textContent = T === 1
        ? "月球上跳得好高好高。"
        : `同样的力气：地球跳 ${Math.round(earthH / 10)} 格，月球跳约 ${Math.round(moonH / 10)} 格——引力小，跳得高、落得慢。`;
      setTimeout(()=>SpaceAudio.speak(T===1?"月球上跳得好高好高。因为月球拉住我们的力气小。":"同样的力气，月球上跳得约六倍高。因为月球引力只有地球的六分之一，跳得高，落得慢。",{force:true}),1600);
      if (phaseCount >= needPhases) ctxApi.awardBadge("moon");
    }
    chargeBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault(); SpaceAudio.ensureContext();
      charging = true; chargeStart = performance.now();
      capture(chargeBtn, e);
      chargeLoop();
    });
    const releaseCharge = () => {
      if (!charging) return;
      charging = false; if (chargeRaf) cancelAnimationFrame(chargeRaf);
      const charge = Math.max(0.18, clamp01((performance.now() - chargeStart) / 1200));
      chargeFill.style.width = "0%"; chargeBtn.textContent = "按住蓄力";
      doJump(charge);
    };
    chargeBtn.addEventListener("pointerup", releaseCharge);
    chargeBtn.addEventListener("pointercancel", releaseCharge);

    bindQuiz(mount, "moon", ctxApi);
    renderPhase(false);
    SpaceAudio.speak("moon_intro");
    return () => { timers.clearAll(); if (chargeRaf) cancelAnimationFrame(chargeRaf); };
  }

  // ==================== 4. 火箭工坊：图形化配色 + 推拉充能 + 震动烟雾 ====================
  function renderRocket(mount, ctxApi) {
    const T = tier();
    const state = { noseColor: "#a34a3c", bodyColor: "#e8e2d4", wingColor: "#5b6472", fuel: 0, launching: false, credits: 0 };
    const timers = makeTimers();
    const PALETTE = {
      noseColor: [["#a34a3c", "砖红"], ["#c8a96a", "黄铜"], ["#3d5a73", "石墨蓝"]],
      bodyColor: [["#e8e2d4", "象牙"], ["#8fa3b5", "雾蓝"], ["#7d8b6a", "苔绿"]],
      wingColor: [["#5b6472", "石板"], ["#b07a45", "赭石"], ["#7e3b3b", "暗红"]],
    };
    const partRow = (part, label, hidden) => `
      <div class="part-row" ${hidden ? 'style="display:none"' : ""}>
        <span class="part-row-label">${label}</span>
        <div class="swatch-group">
        ${PALETTE[part].map(([val, name], i) => `
          <button class="swatch-btn ${state[part] === val ? "selected" : ""}" data-part="${part}" data-val="${val}" type="button" aria-label="${label} ${name}">
            ${SpaceArt.partSwatchSVG(part, val)}<span class="swatch-name">${name}</span>
          </button>`).join("")}
        </div>
      </div>`;

    mount.innerHTML = `
    <div class="zone-panel" data-tier="${T}">
      <div class="rocket-layout">
        <div class="rocket-pad" id="rocket-pad">
          <div class="countdown-banner" id="countdown-banner">${["", "选一处颜色，推拉手柄加满能量。", "选三处颜色，推拉手柄加满能量。", "选色、推拉充能，答对顺序题后发射。"][T]}</div>
          <div class="rocket-assembly" id="rocket-assembly"></div>
          <div class="smoke-layer" id="smoke-layer"></div>
          <div class="pad-ground"></div>
        </div>
        <div class="rocket-builder-controls">
          ${partRow("noseColor", "箭头", false)}
          ${partRow("bodyColor", "箭身", T === 1)}
          ${partRow("wingColor", "尾翼", T === 1)}
          <div class="fuel-row">
            <div class="fuel-head"><span>推进能量</span><span id="fuel-text">0%</span></div>
            <div class="fuel-bar-wrap"><div class="fuel-bar-fill" id="fuel-bar-fill"></div></div>
          </div>
          <div class="pump-row">
            <div class="pump-track" id="pump-track" role="slider" aria-label="推拉充能手柄" aria-valuemin="0" aria-valuemax="100" tabindex="0">
              <div class="pump-rod"></div>
              <div class="pump-handle" id="pump-handle"><span></span></div>
            </div>
            <div class="pump-actions">
              <p class="zone-hint-text">先答对一道题，才能推拉一次<br>答对一题，能量涨一格</p>
              <button class="secondary-kiosk-btn" id="btn-pump-once" type="button" disabled>先答题解锁推拉</button>
              <button class="giant-cta-btn small" id="btn-launch" type="button" disabled>点火发射</button>
            </div>
          </div>
          ${zoneIntroHTML("rocket")}${challengeHTML("rocket")}${quizHTML("rocket")}
        </div>
      </div>
    </div>`;

    const rocketEl = mount.querySelector("#rocket-assembly");
    const padEl = mount.querySelector("#rocket-pad");
    const smokeLayer = mount.querySelector("#smoke-layer");
    const bannerEl = mount.querySelector("#countdown-banner");
    const fuelFill = mount.querySelector("#fuel-bar-fill");
    const fuelText = mount.querySelector("#fuel-text");
    const launchBtn = mount.querySelector("#btn-launch");
    const pumpTrack = mount.querySelector("#pump-track");
    const pumpHandle = mount.querySelector("#pump-handle");
    const strokeGain = [0, 50, 25, 50][T];
    const pumpBtn = mount.querySelector("#btn-pump-once");
    function refreshPump(){ pumpBtn.disabled = state.credits<=0 || state.fuel>=100; pumpBtn.textContent = state.fuel>=100 ? "能量已满" : state.credits>0 ? `推拉一次（可用 ${state.credits} 次）` : "先答题解锁推拉"; }

    const updateRocket = (flame = false) => {
      rocketEl.innerHTML = SpaceArt.rocketSVG({ ...state, flame });
    };
    mount.querySelectorAll(".swatch-btn").forEach((btn) => btn.addEventListener("click", () => {
      if (state.launching) return;
      state[btn.dataset.part] = btn.dataset.val;
      mount.querySelectorAll(`.swatch-btn[data-part="${btn.dataset.part}"]`)
        .forEach((b) => b.classList.toggle("selected", b === btn));
      SpaceAudio.playPop(); updateRocket(false);
    }));

    function refreshLaunchBtn() {
      const ready = state.fuel >= 100 && (T < 3 || quizPassed.rocket);
      launchBtn.disabled = !ready || state.launching;
      launchBtn.textContent = state.fuel < 100 ? "点火发射（先加满能量）"
        : T === 3 && !quizPassed.rocket ? "点火发射（先答顺序题）" : "点火发射";
    }
    function addFuel(ev) {
      if (state.launching || state.fuel >= 100) return;
      if (state.credits <= 0) { bannerEl.textContent = "先答对一道题，才能推拉一次。"; SpaceAudio.playPop(); mount.querySelector('[data-quiz="rocket"]').scrollIntoView({behavior:"smooth",block:"center"}); return; }
      state.credits--;
      state.fuel = Math.min(100, state.fuel + strokeGain);
      fuelFill.style.width = `${state.fuel}%`;
      fuelText.textContent = `${state.fuel}%`;
      pumpTrack.setAttribute("aria-valuenow", String(state.fuel));
      SpaceAudio.playPump(state.fuel / 100);
      if (ev && ev.clientX) ctxApi.burstParticles(ev.clientX, ev.clientY, 8);
      if (state.fuel >= 100) {
        bannerEl.textContent = T === 3 && !quizPassed.rocket ? "能量已满，完成顺序题即可点火。" : "能量已满，可以点火发射。";
        SpaceAudio.speak("rocket_fuel_full");
      } else if (state.fuel % 50 === 0) {
        SpaceAudio.speak("rocket_fuel_more");
      }
      refreshLaunchBtn(); refreshPump();
    }
    mount.querySelector("#btn-pump-once").addEventListener("click", (e) => {
      pumpHandle.classList.remove("pump-anim"); void pumpHandle.offsetWidth;
      pumpHandle.classList.add("pump-anim");
      addFuel(e);
    });

    // 推拉手柄：纵向拖动，方向反转且行程足够 = 一次充能
    let pumping = false, handleY = 0.5, lastDir = 0, travel = 0, lastClientY = 0;
    function setHandle(k) {
      handleY = clamp01(k);
      pumpHandle.style.top = `${8 + handleY * 72}%`;
    }
    setHandle(0.5);
    pumpTrack.addEventListener("pointerdown", (e) => {
      SpaceAudio.ensureContext(); pumping = true; lastClientY = e.clientY; travel = 0; lastDir = 0;
      capture(pumpTrack, e);
    });
    pumpTrack.addEventListener("pointermove", (e) => {
      if (!pumping) return;
      const dy = e.clientY - lastClientY; lastClientY = e.clientY;
      const rect = pumpTrack.getBoundingClientRect();
      setHandle(handleY + dy / Math.max(60, rect.height));
      const dir = dy > 2 ? 1 : dy < -2 ? -1 : 0;
      if (dir !== 0) {
        if (lastDir !== 0 && dir !== lastDir) {
          if (travel > 34) { addFuel(e); travel = 0; }
        }
        lastDir = dir; travel += Math.abs(dy);
        if (travel > 110) { addFuel(e); travel = 0; }
      }
    });
    const endPump = () => { pumping = false; };
    pumpTrack.addEventListener("pointerup", endPump);
    pumpTrack.addEventListener("pointercancel", endPump);
    pumpTrack.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        setHandle(handleY + (e.key === "ArrowDown" ? 0.4 : -0.4));
        addFuel(null); e.preventDefault();
      }
    });

    function spawnSmoke() {
      for (let i = 0; i < 22; i++) {
        const puff = document.createElement("span");
        puff.className = "smoke-puff";
        const size = 26 + Math.random() * 54;
        puff.style.width = puff.style.height = `${size}px`;
        puff.style.left = `${38 + Math.random() * 24}%`;
        puff.style.animationDelay = `${Math.random() * 0.35}s`;
        puff.style.setProperty("--drift", `${(Math.random() - 0.5) * 190}px`);
        smokeLayer.appendChild(puff);
        timers.after(2400, () => puff.remove());
      }
    }
    launchBtn.addEventListener("click", () => {
      if (state.launching || state.fuel < 100) return;
      if (T === 3 && !quizPassed.rocket) {
        bannerEl.textContent = "先完成顺序题，答对才能点火。"; SpaceAudio.playPop(); return;
      }
      state.launching = true; refreshLaunchBtn();
      padEl.classList.add("pad-shake");
      updateRocket(true);
      SpaceAudio.speak("rocket_countdown");
      bannerEl.textContent = "3"; SpaceAudio.playBeep(false);
      if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(60);
      timers.after(750, () => { bannerEl.textContent = "2"; SpaceAudio.playBeep(false); if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(60); });
      timers.after(1500, () => { bannerEl.textContent = "1"; SpaceAudio.playBeep(true); if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(90); });
      timers.after(2200, () => {
        bannerEl.textContent = "点火升空";
        padEl.classList.remove("pad-shake");
        padEl.classList.add("pad-rumble");
        rocketEl.classList.add("launching");
        spawnSmoke();
        SpaceAudio.playRocketLaunch();
        if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate([220, 80, 320, 80, 200]);
        const r = padEl.getBoundingClientRect();
        ctxApi.burstParticles(r.left + r.width / 2, r.bottom - 60, 30);
        ctxApi.awardBadge("rocket");
        timers.after(2900, () => {
          padEl.classList.remove("pad-rumble");
          state.launching = false; state.fuel = 0; state.credits = 0; refreshPump();
          fuelFill.style.width = "0%"; fuelText.textContent = "0%";
          rocketEl.style.transition = "none";
          rocketEl.classList.remove("launching");
          updateRocket(false);
          void rocketEl.offsetWidth;
          rocketEl.style.transition = "";
          bannerEl.textContent = "发射成功。可以继续拼装下一枚火箭。";
          refreshLaunchBtn();
        });
      });
    });

    bindQuiz(mount, "rocket", ctxApi, () => {
      state.credits++;
      bannerEl.textContent = state.fuel >= 100 ? "答对啦，能量已满，可以点火发射。" : `答对啦，解锁推拉一次（可用 ${state.credits} 次），快去推手柄。`;
      refreshLaunchBtn(); refreshPump();
      pumpBtn.scrollIntoView({behavior:"smooth",block:"center"});
    });
    refreshPump();
    updateRocket(false);
    refreshLaunchBtn();
    SpaceAudio.speak("rocket_intro");
    return () => timers.clearAll();
  }

  // ==================== 5. 星座图谱：探照灯 + 音阶 + 数字不遮星 ====================
  const CONSTELLATIONS = [
    { id: "bear", name: "大熊座 · 北斗七星", introKey: "star_bear_intro", doneKey: "star_bear_done",
      easy: "点发光的星星，连出一把大勺子。",
      intro: "移动探照灯找星星，顺着金色光圈按顺序点亮，找出像大勺子的北斗七星。",
      doneText: "七颗星连成了一把大勺子，它就是大熊座里的北斗七星，顺着勺口还能找到北极星。",
      stars: [[110, 155], [195, 135], [265, 168], [340, 195], [355, 278], [468, 285], [488, 192]],
      extraLines: [[3, 6]] },
    { id: "lion", name: "狮子座", introKey: "star_lion_intro", doneKey: "star_lion_done",
      easy: "点发光的星星，变出一头大狮子。",
      intro: "用探照灯照亮夜空，跟着金色光圈一颗一颗点亮星星，看看会浮现出哪只动物。",
      doneText: "你点亮了狮子座。每年春天的夜晚，抬头就有机会在夜空中看到它。",
      stars: [[445, 115], [385, 92], [345, 145], [375, 215], [225, 225], [145, 285]],
      extraLines: [[3, 5]] },
    { id: "swan", name: "天鹅座", introKey: "star_swan_intro", doneKey: "star_swan_done",
      easy: "点发光的星星，变出一只白天鹅。",
      intro: "点亮银河中的五颗星星，唤醒正在夜空中展翅飞翔的天鹅。",
      doneText: "洁白的天鹅座张开翅膀，正沿着亮晶晶的银河轻轻飞翔。",
      stars: [[165, 205], [295, 202], [455, 198], [295, 92], [298, 315]],
      extraLines: [[0, 1], [1, 2], [3, 1], [1, 4]], custom: true },
    { id: "orion", name: "猎户座", introKey: "star_bear_intro", doneKey: "star_bear_done",
      easy: "点发光的星星，变出一个猎人。",
      intro: "冬天夜空最亮的星座，腰带上三颗星排成一线。",
      doneText: "你点亮了猎户座。冬天抬头，腰带三颗星最容易找。",
      stars: [[200,90],[400,90],[270,200],[300,200],[330,200],[215,320],[385,320]],
      extraLines: [[0,1],[0,5],[1,6],[5,6]] },
    { id: "cass", name: "仙后座", introKey: "star_lion_intro", doneKey: "star_lion_done",
      easy: "点发光的星星，连出一个 W。",
      intro: "五颗星连成 W 形，像一位女王坐在宝座上。",
      doneText: "你点亮了仙后座。W 形在北边夜空，帮我们找北极星。",
      stars: [[110,150],[210,250],[310,140],[410,250],[500,140]],
      extraLines: [] },
    { id: "ursa", name: "小熊座 · 小北斗", introKey: "star_swan_intro", doneKey: "star_swan_done",
      easy: "点发光的星星，连出小勺子。",
      intro: "小熊座的尾巴尖就是北极星，指向北方。",
      doneText: "你点亮了小熊座。最亮那颗是北极星，永远指北。",
      stars: [[480,90],[400,140],[340,190],[300,250],[230,270],[180,220],[250,200]],
      extraLines: [[3,6]] },
  ];

  function renderStars(mount, ctxApi) {
    const T = tier();
    let currentIdx = 0, litCount = 0;
    const timers = makeTimers();
    const visibleConsts = CONSTELLATIONS;

    mount.innerHTML = `
    <div class="zone-panel" data-tier="${T}">
      <div class="stars-layout">
        <div class="constellation-board" id="const-board">
          <svg viewBox="0 0 600 400" class="constellation-svg" id="const-svg"></svg>
          <div class="spotlight" id="spotlight"></div>
          <p class="spotlight-hint">移动手指，探照灯照亮星空</p>
        </div>
        <div class="constellation-side">
          <h3 class="zone-sub-heading">点亮星星，认识星座</h3>
          <p class="zone-body-text" id="const-guide"></p>
          <p class="const-progress" id="const-progress"></p>
          ${zoneIntroHTML("stars")}${challengeHTML("stars")}${quizHTML("stars")}
          <div class="const-cards-group">
            ${visibleConsts.map((c, i) => `
              <button class="const-card-btn ${i === 0 ? "active" : ""}" data-idx="${i}" type="button">
                <span class="const-num">0${i + 1}</span><span>${c.name}</span></button>`).join("")}
          </div>
          <button class="secondary-kiosk-btn" id="btn-replay-const" type="button">重新连一次这组星星</button>
        </div>
      </div>
    </div>`;

    const board = mount.querySelector("#const-board");
    const svgEl = mount.querySelector("#const-svg");
    const guideEl = mount.querySelector("#const-guide");
    const progressEl = mount.querySelector("#const-progress");
    const cardBtns = mount.querySelectorAll(".const-card-btn");

    // 探照灯：CSS 变量驱动径向渐变遮罩
    function moveSpot(e) {
      const r = board.getBoundingClientRect();
      board.style.setProperty("--sx", `${((e.clientX - r.left) / r.width) * 100}%`);
      board.style.setProperty("--sy", `${((e.clientY - r.top) / r.height) * 100}%`);
      board.classList.add("spot-on");
    }
    board.addEventListener("pointermove", moveSpot);
    board.addEventListener("pointerdown", moveSpot);

    function drawBoard() {
      const c = CONSTELLATIONS[currentIdx];
      const total = c.stars.length;
      const finished = litCount >= total;
      const cx = c.stars.reduce((s, p) => s + p[0], 0) / total;
      const cy = c.stars.reduce((s, p) => s + p[1], 0) / total;

      const bgDots = Array.from({ length: 42 }, (_, i) => {
        const x = (i * 97 + 43) % 590, y = (i * 67 + 29) % 385;
        return `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.5}" fill="#f2eee5" opacity="${0.18 + (i % 4) * 0.09}"/>`;
      }).join("");

      const line = (a, b, dash = "") =>
        `<line x1="${c.stars[a][0]}" y1="${c.stars[a][1]}" x2="${c.stars[b][0]}" y2="${c.stars[b][1]}" stroke="#c8a96a" stroke-width="2.2" ${dash} stroke-linecap="round" opacity=".9"/>`;
      const lines = [];
      if (c.custom) {
        c.extraLines.forEach(([a, b]) => { if (litCount > Math.max(a, b)) lines.push(line(a, b)); });
      } else {
        for (let i = 0; i < litCount - 1; i++) lines.push(line(i, i + 1));
        if (finished) (c.extraLines || []).forEach(([a, b]) => lines.push(line(a, b, 'stroke-dasharray="7 6"')));
      }

      const nodes = c.stars.map(([x, y], idx) => {
        const isLit = idx < litCount, isNext = idx === litCount;
        // 序号偏到星点外侧（远离星座中心），不遮挡星点本身
        let dx = x - cx, dy = y - cy;
        const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
        const nx = x + dx * 30, ny = y + dy * 30;
        return `<g class="star-node" data-star="${idx}" role="button" aria-label="第 ${idx + 1} 颗星">
          <circle cx="${x}" cy="${y}" r="30" fill="transparent"/>
          ${isNext ? `<circle class="star-pulse-ring" cx="${x}" cy="${y}" r="24" fill="none" stroke="#c8a96a" stroke-width="1.6"/>` : ""}
          <circle cx="${x}" cy="${y}" r="${isLit ? 8 : isNext ? 8.5 : 5.5}" fill="${isLit ? "#f2eee5" : isNext ? "#c8a96a" : "#6b7382"}"/>
          ${isLit ? `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="rgba(200,169,106,.55)" stroke-width="1"/>` : ""}
          <text x="${nx.toFixed(1)}" y="${(ny + 5).toFixed(1)}" text-anchor="middle" class="star-num ${isLit ? "lit" : ""}" pointer-events="none">${idx + 1}</text>
        </g>`;
      }).join("");

      svgEl.innerHTML = `${bgDots}${lines.join("")}${nodes}`;
      progressEl.textContent = finished ? "连线完成" : `已点亮 ${litCount} / ${total} 颗`;

      svgEl.querySelectorAll(".star-node").forEach((node) => node.addEventListener("click", (ev) => {
        const idx = Number(node.dataset.star);
        const totalNow = CONSTELLATIONS[currentIdx].stars.length;
        if (litCount >= totalNow) return;
        const okTap = idx === litCount;
        if (!okTap) {
          guideEl.textContent = "先点金色光圈里的那颗星，顺序不要乱。";
          SpaceAudio.playPop();
          return;
        }
        litCount = litCount + 1;
        SpaceAudio.playNote(litCount - 1);           // 逐星音阶升高
        ctxApi.burstParticles(ev.clientX, ev.clientY, 12);
        drawBoard();
        if (litCount >= totalNow) {
          const cc = CONSTELLATIONS[currentIdx];
          guideEl.textContent = T === 1 ? "连好啦，像一把大勺子。"
            : T === 2 ? cc.doneText
            : cc.doneText + " 原理：星座是人们把星星连成的想象图案，可帮助认方向。";
          SpaceAudio.playFanfare();
          SpaceAudio.speak(cc.doneKey);
          ctxApi.awardBadge("stars");
          if (starsQuiz && starsQuiz.style.display === "none") {
            starsQuiz.style.display = "";
            bindQuiz(mount, "stars", ctxApi);
            setTimeout(()=>starsQuiz.scrollIntoView({behavior:"smooth",block:"center"}),900);
          }
        }
      }));
    }

    function selectConstellation(idx, speakIntro = true) {
      currentIdx = idx; litCount = 0;
      const c = CONSTELLATIONS[idx];
      guideEl.textContent = T === 1 ? c.easy
        : T === 2 ? c.intro + " 观察：连完后像什么动物？"
        : c.intro + " 任务：按顺序连完，并说出它能帮助我们认什么方向。";
      cardBtns.forEach((b, i) => b.classList.toggle("active", i === idx));
      drawBoard();
      if (speakIntro) SpaceAudio.speak(c.introKey);
    }
    cardBtns.forEach((btn) => btn.addEventListener("click", () => {
      SpaceAudio.playPop(); selectConstellation(Number(btn.dataset.idx));
    }));
    mount.querySelector("#btn-replay-const").addEventListener("click", () => {
      SpaceAudio.playPop(); selectConstellation(currentIdx);
    });

    const starsQuiz = mount.querySelector('[data-quiz="stars"]');
    if (starsQuiz) starsQuiz.style.display = "none";
    selectConstellation(0);
    return () => timers.clearAll();
  }

  function mountZone(zoneId, mountEl, ctxApi) {
    quizPassed[zoneId] = false;
    switch (zoneId) {
      case "solar": return renderSolar(mountEl, ctxApi);
      case "daynight": return renderDayNight(mountEl, ctxApi);
      case "moon": return renderMoon(mountEl, ctxApi);
      case "rocket": return renderRocket(mountEl, ctxApi);
      case "stars": return renderStars(mountEl, ctxApi);
      default: return () => {};
    }
  }
  return { mountZone, QUIZZES };
})();
window.SpaceActivities = SpaceActivities;
