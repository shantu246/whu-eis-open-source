/* =========================================================
   WHU · EIS Open Courseware Frontend App (v9)
   - Full 4-year (8-semester) WHU-EIS curriculum
   - Tactile folder-card browsing (no giant PDF dumps!)
   - Personal Notes Contribution Zone: grade tabs + avatar wall + click-to-jump
   - "发给你的 AI" one-click prompt copy for automated PR contribution
   - QQ Group 1075072637 + scannable QR lightbox
   - Cloudflare Edge /api/file acceleration + Range PDF streaming
   ========================================================= */

// [perf-patch] giscus -> wensikai439/whu-eis-open-source Discussions (shared with upstream)
const GISCUS_CONFIG = {
  repo: "wensikai439/whu-eis-open-source",
  repoId: "R_kgDOWhZWhg",
  category: "General",
  categoryId: "DIC_kwDOWhZWhs4DOWWq",
};

const QQ_GROUP = "1075072637";
const QQ_GROUP_2 = "730283593";

const IS_CN_EDGE_HOST =
  location.hostname === "whu-eis-open-source.tsinbei.cn" ||
  location.hostname.endsWith(".tsinbei.cn");

const IS_EDGE_HOST =
  IS_CN_EDGE_HOST ||
  location.hostname === "whueis.phoenixlab.cv" ||
  location.hostname.endsWith(".whueis.phoenixlab.cv") ||
  location.hostname === "whueis.dotuli.com" ||
  location.hostname.endsWith(".aliyun-esa.net") ||
  location.hostname.endsWith(".pages.dev");

const EDGE_PROXY_ORIGIN = IS_EDGE_HOST
  ? ""
  : "https://whueis.phoenixlab.cv";

const CN_EDGE_ORIGIN = "https://whu-eis-open-source.tsinbei.cn";
const CNB_REPO = "whu-eis/whu-eis-open-source";

const CURRICULUM_YEARS = {
  "2026": { label: "2026级培养方案（136学分）", ready: true, note: "" },
  "2025": { label: "2025级培养方案", ready: false, note: "当前暂以 2024 级课程目录展示；若 2025 级培养方案有增删或学期变动，欢迎点击「成为贡献者」提交更新！" },
  "2024": { label: "2024级培养方案", ready: true, note: "" },
  "2023": { label: "2023级培养方案", ready: false, note: "当前暂以 2024 级课程目录展示；若 2023 级培养方案有差异，欢迎点击「成为贡献者」提交补充！" },
};

const FOLDER_META = [
  { key: "课件", title: "01-课件讲义", icon: "📚", cls: "f-pink" },
  { key: "真题", title: "02-历年真题", icon: "📝", cls: "f-blue" },
  { key: "笔记", title: "03-笔记与习题", icon: "✍️", cls: "f-butter" },
  { key: "实验", title: "04-实验与代码", icon: "💻", cls: "f-mint" },
  { key: "大包", title: "05-教材大包", icon: "📦", cls: "f-purple" },
];

const DEFAULT_GRADES = ["2026级", "2025级", "2024级", "2023级", "2022级"];

// Official 2026 Edition WHU-EIS Curriculum (136 credits, sourced from 2026版电子信息类培养方案.pdf contributed by 2026级 relie-)
// Each course with `ref` seamlessly reuses all matching courseware/exams/notes from the shared repository!
const CURRICULUM_2026 = [
  {
    id: "01-大一上", label: "大一上", short: "大一上",
    courses: [
      { ref: "01-大一上/C++程序设计", name: "数据结构与程序设计B（C语言）", cat: "专必", cr: "3.0" },
      { ref: "01-大一上/电工电子实验", name: "电子系统设计通关实践Ⅰ", cat: "专必", cr: "1.0" },
      { ref: "01-大一上/高数B1", name: "高等数学B1", cat: "公必", cr: "5.0" },
      { ref: "01-大一上/线代A", name: "线性代数A", cat: "公必", cr: "3.0" },
      { ref: "04-大二下/习概", name: "习近平新时代中国特色社会主义", cat: "公必", cr: "3.0" },
      { ref: "01-大一上/思修", name: "大学生思想文化素养", cat: "公必", cr: "2.0" },
      { ref: "01-大一上/国安与四史", name: "国家安全教育", cat: "公必", cr: "1.0" },
      { ref: "01-大一上/大学英语1", name: "大学英语（上）", cat: "公必", cr: "3.0" },
      { ref: "01-大一上/军理", name: "军事理论与技能", cat: "公必", cr: "4.0" },
      { ref: "03-大二上/人工智能导论", name: "人工智能导引", cat: "公必", cr: "2.0" },
      { ref: "01-大一上/通识与选修", name: "通识经典导引与选修", cat: "公选", cr: "10.0" },
    ],
  },
  {
    id: "02-大一下", label: "大一下", short: "大一下",
    courses: [
      { ref: "02-大一下/数字系统基础-数电", name: "数字系统基础", cat: "专必", cr: "3.0" },
      { id: "2026/02-大一下/电子系统设计通关实践2", name: "电子系统设计通关实践Ⅱ", cat: "专必", cr: "1.5" },
      { id: "2026/02-大一下/大语言模型与程序设计", name: "大语言模型与程序设计", cat: "专必", cr: "1.5" },
      { ref: "02-大一下/算法与数据", name: "算法设计与分析", cat: "专选", cr: "3.0" },
      { ref: "02-大一下/工程制图与CAD", name: "工程制图与CAD", cat: "专选", cr: "2.0" },
      { id: "2026/02-大一下/新生研讨课", name: "新生研讨课", cat: "专选", cr: "1.0" },
      { id: "2026/02-大一下/职业规划与行业规范", name: "职业规划与行业规范", cat: "专选", cr: "2.0" },
      { ref: "02-大一下/高数B2", name: "高等数学B2", cat: "公必", cr: "5.0" },
      { ref: "02-大一下/大物A上", name: "大学物理B（上）", cat: "公必", cr: "3.5" },
      { ref: "02-大一下/马原", name: "马克思主义基本原理", cat: "公必", cr: "2.0" },
      { ref: "02-大一下/史纲", name: "中国共产党历史与理论", cat: "公必", cr: "3.0" },
      { ref: "02-大一下/大学英语2", name: "大学英语（下）", cat: "公必", cr: "3.0" },
      { ref: "02-大一下/心理健康", name: "大学生心理健康", cat: "公必", cr: "2.0" },
    ],
  },
  {
    id: "03-大二上", label: "大二上", short: "大二上",
    courses: [
      { ref: "03-大二上/电子线路-模电", name: "电子线路", cat: "专必", cr: "4.0" },
      { ref: "03-大二上/工程随机数学", name: "工程随机数学", cat: "专必", cr: "2.5" },
      { ref: "03-大二上/电工电子工程训练", name: "电工电子工程训练", cat: "专必", cr: "2.0" },
      { ref: "04-大二下/计算机系统", name: "计算机体系结构与设计", cat: "专必", cr: "2.5" },
      { id: "2026/03-大二上/具身智能技术", name: "具身智能技术", cat: "专必", cr: "2.5" },
      { id: "2026/03-大二上/电子系统研讨与实践", name: "电子系统研讨与实践", cat: "专必", cr: "1.0" },
      { ref: "03-大二上/数学物理方法", name: "数学物理方法", cat: "专选", cr: "3.0" },
      { ref: "03-大二上/大物A下", name: "大学物理B（下）", cat: "公必", cr: "3.5" },
      { ref: "03-大二上/思政实践与劳动教育", name: "新时代实践教育与劳动", cat: "公必", cr: "2.0" },
      { ref: "03-大二上/大物实验", name: "大学物理实验", cat: "公选", cr: "2.0" },
    ],
  },
  {
    id: "04-大二下", label: "大二下", short: "大二下",
    courses: [
      { ref: "04-大二下/信号与系统", name: "信号与系统", cat: "专必", cr: "3.5" },
      { ref: "04-大二下/微机原理与接口", name: "微机原理与接口技术", cat: "专必", cr: "2.5" },
      { ref: "04-大二下/高频电子线路", name: "高频电子线路", cat: "专必", cr: "2.5" },
      { ref: "05-大三上/机器学习与AI实践", name: "机器学习", cat: "专必", cr: "3.0" },
      { ref: "04-大二下/应用光学与精密机械", name: "应用光学与精密机械", cat: "专必", cr: "2.0" },
      { ref: "04-大二下/最优化方法", name: "优化方法", cat: "专选", cr: "3.0" },
      { ref: "04-大二下/传感器技术", name: "传感器技术", cat: "专选", cr: "2.0" },
      { id: "2026/04-大二下/高频电子线路实验", name: "高频电子线路实验", cat: "专选", cr: "1.0" },
      { id: "2026/04-大二下/数据挖掘", name: "数据挖掘", cat: "专选", cr: "2.0" },
      { id: "2026/04-大二下/光学系统设计", name: "光学系统设计（暑）", cat: "专选", cr: "1.0" },
      { id: "2026/04-大二下/半导体工艺与集成电路设计", name: "半导体工艺与集成电路设计", cat: "专选", cr: "2.0" },
    ],
  },
  {
    id: "05-大三上", label: "大三上", short: "大三上",
    courses: [
      { ref: "04-大二下/电磁场理论", name: "电磁场理论", cat: "专必", cr: "3.0" },
      { ref: "05-大三上/数字信号处理-DSP", name: "数字信号处理", cat: "专必", cr: "3.0" },
      { ref: "05-大三上/单片机-微处理器", name: "微处理器与系统设计", cat: "专必", cr: "2.5" },
      { ref: "05-大三上/通信原理", name: "通信原理", cat: "专必", cr: "2.5" },
      { ref: "06-大三下/深度学习", name: "神经网络与深度学习", cat: "专必", cr: "3.0" },
      { id: "2026/05-大三上/智能通信网络", name: "智能通信网络", cat: "专必", cr: "2.0" },
      { ref: "05-大三上/波动光学", name: "波动光学", cat: "专必", cr: "2.5" },
      { ref: "06-大三下/激光与光电子选修", name: "激光原理与技术", cat: "专必", cr: "2.0" },
      { id: "2026/05-大三上/创新实践训练", name: "创新实践训练", cat: "专必", cr: "1.0" },
      { ref: "05-大三上/信息论基础", name: "信息论基础", cat: "专选", cr: "2.0" },
      { ref: "05-大三上/自动控制原理", name: "自动控制原理", cat: "专选", cr: "3.0" },
      { ref: "05-大三上/集成电路设计", name: "集成电路设计", cat: "专选", cr: "3.5" },
      { ref: "05-大三上/光通信技术", name: "光通信技术", cat: "专选", cr: "2.5" },
      { ref: "05-大三上/原子物理与量子力学", name: "量子力学基础", cat: "专选", cr: "3.0" },
      { ref: "05-大三上/电子系统综合设计", name: "电子系统设计通关实践Ⅲ", cat: "专选", cr: "2.0" },
      { id: "2026/05-大三上/机器人智能控制", name: "机器人智能控制", cat: "专选", cr: "2.0" },
      { id: "2026/05-大三上/微光与红外成像技术", name: "微光与红外成像技术", cat: "专选", cr: "2.0" },
      { id: "2026/05-大三上/模拟与数字电路设计", name: "模拟与数字电路设计", cat: "专选", cr: "2.0" },
    ],
  },
  {
    id: "06-大三下", label: "大三下", short: "大三下",
    courses: [
      { ref: "05-大三上/微波技术与电动力学", name: "微波技术与天线", cat: "专必", cr: "2.5" },
      { ref: "06-大三下/射频电路", name: "射频系统综合实践", cat: "专必", cr: "1.0" },
      { ref: "06-大三下/电信网原理及综合实践", name: "通信网络原理与综合实践", cat: "专必", cr: "2.5" },
      { ref: "05-大三上/信号与通信实验", name: "软件无线电实践", cat: "专必", cr: "1.0" },
      { ref: "06-大三下/光电检测与实验", name: "光电检测技术", cat: "专必", cr: "2.5" },
      { id: "2026/06-大三下/微纳光学", name: "微纳光学", cat: "专必", cr: "2.0" },
      { id: "2026/06-大三下/光电系统综合实习", name: "光电系统综合实习", cat: "专必", cr: "1.5" },
      { ref: "07-大四上/智能系统设计实践", name: "智能系统实践", cat: "专必", cr: "2.0" },
      { ref: "07-大四上/科研能力训练实践", name: "科研实践与科技写作", cat: "专必", cr: "1.0" },
      { ref: "06-大三下/嵌入式系统设计", name: "嵌入式系统设计与实践", cat: "专选", cr: "3.0" },
      { ref: "06-大三下/雷达原理与GNSS", name: "雷达原理与应用", cat: "专选", cr: "3.0" },
      { ref: "06-大三下/无线通信", name: "无线通信", cat: "专选", cr: "3.0" },
      { ref: "06-大三下/计算机网络", name: "计算机网络", cat: "专选", cr: "3.0" },
      { ref: "06-大三下/语音信号处理", name: "音频信号处理", cat: "专选", cr: "3.0" },
      { ref: "06-大三下/数字图像处理", name: "数字图像处理", cat: "专选", cr: "3.0" },
      { ref: "06-大三下/图像处理与机器视觉", name: "计算机视觉", cat: "专选", cr: "3.0" },
      { id: "2026/06-大三下/强化学习", name: "强化学习", cat: "专选", cr: "3.0" },
      { id: "2026/06-大三下/生成式人工智能", name: "生成式人工智能", cat: "专选", cr: "2.0" },
      { id: "2026/06-大三下/信号处理实践", name: "信号处理实践", cat: "专选", cr: "1.0" },
      { ref: "06-大三下/电子与通信专业实践", name: "通信工程实习实训", cat: "专选", cr: "1.0" },
      { id: "2026/06-大三下/智能交互信号处理", name: "智能交互信号处理", cat: "专选", cr: "2.0" },
      { id: "2026/06-大三下/光学测试技术", name: "光学测试技术", cat: "专选", cr: "2.5" },
      { id: "2026/06-大三下/光学与光电子技术实验", name: "光学与光电子技术实验", cat: "专选", cr: "2.0" },
      { ref: "06-大三下/集成电路综合训练", name: "集成电路综合实践", cat: "专选", cr: "2.0" },
      { id: "2026/06-大三下/光通信前沿与实践", name: "光通信前沿与实践", cat: "专选", cr: "2.0" },
      { id: "2026/06-大三下/电子系统工程实践", name: "电子系统工程实践", cat: "专选", cr: "2.0" },
    ],
  },
  {
    id: "07-大四上", label: "大四上", short: "大四上",
    courses: [
      { id: "2026/07-大四上/电磁超表面技术及应用", name: "电磁超表面技术及应用", cat: "专选", cr: "1.5" },
      { id: "2026/07-大四上/低空通信导航与监视", name: "低空通信导航与监视", cat: "专选", cr: "1.5" },
      { id: "2026/07-大四上/雷达海洋遥感", name: "雷达海洋遥感", cat: "专选", cr: "1.5" },
      { id: "2026/07-大四上/现代卫星通信", name: "现代卫星通信", cat: "专选", cr: "1.5" },
      { id: "2026/07-大四上/工业物联网", name: "工业物联网", cat: "专选", cr: "1.5" },
      { id: "2026/07-大四上/嵌入式人工智能", name: "嵌入式人工智能", cat: "专选", cr: "2.0" },
      { id: "2026/07-大四上/群体智能", name: "群体智能", cat: "专选", cr: "2.0" },
      { id: "2026/07-大四上/光谱探测与分析技术", name: "光谱探测与分析技术", cat: "专选", cr: "1.0" },
      { ref: "07-大四上/跨学院选修课", name: "跨学院选修课", cat: "专选", cr: "6.0" },
    ],
  },
  {
    id: "08-大四下", label: "大四下", short: "大四下",
    courses: [
      { ref: "08-大四下/毕业论文（设计）", name: "毕业论文（设计）", cat: "专必", cr: "5.0" },
      { ref: "07-大四上/企业实习", name: "企业实习", cat: "专必", cr: "1.0" },
    ],
  },
];

const FRIEND_LINKS = [
  {
    name: "DiveIntoEIS",
    author: "afterRain",
    handle: "afterRain-2005",
    avatar: "./assets/avatars/afterRain-2005.webp",
    url: "https://diveintoeis.github.io",
    github: "https://github.com/afterRain-2005",
    tag: "电信资料站",
    tagCls: "cat-专必",
    btnLabel: "🚀 访问站点",
    extraLinks: [
      { label: "🎨 OpenE.i.S", url: "./open-eis/" },
    ],
    githubLabel: "GitHub",
    desc: "武汉大学电子信息学院本科课程资料站，涵盖多门专业核心课课件、历年真题与高质量 LaTeX 个人复习笔记；同时维护 OpenE.i.S 风格界面。",
  },
  {
    name: "珞家 Luotopia",
    author: "Hsukqi Lee",
    handle: "HsukqiLee",
    avatar: "./assets/avatars/HsukqiLee.jpg",
    url: "https://www.whu.sb",
    github: "https://github.com/HsukqiLee",
    tag: "珞家 · 国内镜像",
    tagCls: "cat-专必",
    btnLabel: "🌸 访问珞家",
    extraLinks: [
      { label: "⚡ 国内高速站", url: "https://whu-eis-open-source.tsinbei.cn/" },
    ],
    githubLabel: "GitHub",
    desc: "由 2024 级 Hsukqi Lee 创建的跨平台武汉大学校园助手「珞家（Luotopia）」，同时搭建并维护 WHU·EIS 开源资料站国内备案高速站点。",
  },
  {
    name: "WHU-EIS AI 试点班资料库",
    author: "wweiyi",
    handle: "wweiyi2004",
    avatar: "./assets/avatars/wweiyi2004.jpg",
    url: "https://github.com/wweiyi2004/whu-eis-ai-materials/tree/main",
    github: "https://github.com/wweiyi2004",
    tag: "AI 试点班",
    tagCls: "cat-专选",
    btnLabel: "📂 访问仓库",
    desc: "武汉大学电子信息学院 AI 试点班本科课程、实验与项目资料整理仓库。",
  },
  {
    name: "WHU-EIS 人工智能导论与机器学习",
    author: "Chiryan Lee",
    handle: "Chiryan-Uesugi",
    avatar: "./assets/avatars/Chiryan-Uesugi.jpg",
    url: "https://github.com/Chiryan-Uesugi/Machine-Learning",
    github: "https://github.com/Chiryan-Uesugi",
    tag: "AI 与机器学习",
    tagCls: "cat-公选",
    btnLabel: "📂 访问仓库",
    desc: "武汉大学电子信息学院人工智能导论课程资料，包含讲义 PDF、平时作业与课程期末大作业项目。",
  },
  {
    name: "武大计算机课程资料与笔记合集",
    author: "Dingkun Liu",
    handle: "DKLiu0130",
    avatar: "./assets/avatars/DKLiu0130.jpg",
    url: "https://github.com/DKLiu0130/Wuhan-University-CS-Courses-Collection/tree/master",
    github: "https://github.com/DKLiu0130",
    tag: "武大计院",
    tagCls: "cat-公必",
    btnLabel: "📂 访问仓库",
    desc: "武汉大学计算机学院本科课程笔记与学习资料合集（WHU-CS-Courses-Notes），适合跨专业拓展参考。",
  },
];

const COMPETITION_POLICY_PDF = {
  n: "电子信息学院2026届推免综合素质测评及学术活动加分指导意见.pdf",
  b: "指南",
  k: "pdf",
  s: 0.24,
  p: "00-培养方案与指南/电子信息学院2026届推免综合素质测评及学术活动加分指导意见.pdf",
};

// Strictly sourced from 《电子信息学院 2026 届推免研究生学术活动加分学科竞赛级别列表》
const COMPETITION_GROUPS = [
  {
    tier: "Ⅰ 类",
    code: "Ⅰ",
    tagCls: "comp-t1",
    maxLabel: "最高 10 分",
    national: "特/一等 10 分 · 二等 6 分 · 三等 3 分",
    provincial: "特/一等 3 分 · 二等 2 分 · 三等 1 分",
    rule: "Ⅰ 类竞赛排名前 5 计分，不同赛事最高累计 10 分；国一及以上排名前 5 按学术活动加分 10 分满分计算；队长计满分，其余主力队员按 95% 计分。",
    items: [
      { id: "nuedc", name: "全国大学生电子设计竞赛", host: true },
      { id: "cisc", name: "中国国际大学生创新大赛", host: false },
      { id: "tiaozhanbei-acad-main", name: "“挑战杯”全国大学生课外学术科技作品竞赛（主赛道）", host: false },
      { id: "tiaozhanbei-biz-main", name: "“挑战杯”中国大学生创业计划竞赛（主赛道）", host: false },
      { id: "cumcm", name: "全国大学生数学建模竞赛", host: false, extra: "数模系列竞赛限计一项（取最高不累加）。" },
    ],
  },
  {
    tier: "Ⅱ1 级",
    code: "Ⅱ1",
    tagCls: "comp-t21",
    maxLabel: "最高 5 分",
    national: "特/一等 5 分 · 二等 3 分 · 三等 2 分",
    provincial: "特/一等 1.5 分 · 二等 1 分 · 三等 0.5 分",
    rule: "Ⅱ 类竞赛排名前 3 计分，不同 Ⅱ 类赛事累计最高不超过 8 分；队长计满分，其余主力队员按 95% 计分。",
    items: [
      { id: "nuedc-embedded", name: "全国大学生电子设计竞赛-嵌入式系统专题邀请赛", host: true },
      { id: "nuedc-analog", name: "全国大学生电子设计竞赛-模拟电子系统设计专题邀请赛", host: true },
      { id: "nuedc-frontier", name: "全国大学生电子设计竞赛-信息科技前沿专题邀请赛", host: true },
      { id: "optdesign", name: "全国大学生光电设计竞赛", host: true },
      { id: "ciciec", name: "全国大学生集成电路创新创业大赛", host: true },
      { id: "socchina", name: "全国大学生嵌入式芯片与系统设计竞赛", host: true },
      { id: "ict-comp", name: "全国大学生新一代信息通信技术大赛", host: true },
      { id: "tiaozhanbei-acad-sub", name: "“挑战杯”全国大学生课外学术科技作品竞赛（分赛道）", host: false },
      { id: "tiaozhanbei-biz-sub", name: "“挑战杯”中国大学生创业计划竞赛（分赛道）", host: false },
    ],
  },
  {
    tier: "Ⅱ2 级",
    code: "Ⅱ2",
    tagCls: "comp-t22",
    maxLabel: "最高 3 分",
    national: "特/一等 3 分 · 二等 2 分 · 三等 1 分",
    provincial: "特/一等 1 分 · 二等 0.5 分 · 三等 0.1 分",
    rule: "Ⅱ 类竞赛排名前 3 计分，不同 Ⅱ 类赛事累计最高不超过 8 分；全国大学生创新创业训练计划年会展示入围项目按 Ⅱ2 类国家级一等奖计分。",
    items: [
      { id: "smartcar", name: "全国大学生智能汽车竞赛", host: false },
      { id: "jsjds", name: "中国大学生计算机设计大赛", host: false },
      { id: "icpc-ccpc", name: "国际（全国）大学生程序设计竞赛（ACM/ICPC，CCPC）", host: false },
    ],
  },
  {
    tier: "Ⅱ3 级",
    code: "Ⅱ3",
    tagCls: "comp-t23",
    maxLabel: "最高 2 分",
    national: "特/一等 2 分 · 二等 1.5 分 · 三等 0.5 分",
    provincial: "特/一等 0.5 分 · 二等 0.1 分 · 三等 0 分",
    rule: "Ⅱ 类竞赛排名前 3 计分，不同 Ⅱ 类赛事累计最高不超过 8 分；队长计满分，其余主力队员按 95% 计分。",
    items: [
      { id: "ciscn", name: "全国大学生信息安全竞赛", host: false },
      { id: "gongxun", name: "全国大学生工程训练综合能力竞赛", host: false },
      { id: "robocon", name: "全国大学生机器人大赛", host: false },
      { id: "robocup", name: "中国机器人大赛暨 RoboCup 机器人世界杯中国赛", host: false },
      { id: "mcm-icm", name: "美国大学生数学建模竞赛", host: false, extra: "O / F / M 奖按省级一等奖加分，H 奖按省级二等奖加分，其余奖项不计分；数模系列限计一项。" },
      { id: "fltrp", name: "外研社杯全国大学生英语系列赛", host: false, extra: "英语系列竞赛限计一项（取最高不累加）。" },
    ],
  },
  {
    tier: "Ⅱ4 级",
    code: "Ⅱ4",
    tagCls: "comp-t24",
    maxLabel: "省部级最高 1.5 分",
    national: "不适用（省级赛事）",
    provincial: "特/一等 1.5 分 · 二等 1 分 · 三等 0.1 分",
    rule: "Ⅱ 类竞赛排名前 3 计分，不同 Ⅱ 类赛事累计最高不超过 8 分；同类竞赛奖项取最高不累加。",
    items: [
      { id: "hubei-nuedc", name: "湖北省大学生电子设计竞赛", host: false },
    ],
  },
  {
    tier: "Ⅱ5 级",
    code: "Ⅱ5",
    tagCls: "comp-t25",
    maxLabel: "最高 1 分",
    national: "特/一等 1 分 · 二等 0.5 分 · 三等 0.1 分",
    provincial: "0 分",
    rule: "2022 年及以前学校立项的其他赛事（参赛当年为学校立项赛事），以及 2023 年及以后学校认定的其他赛事（含全国大学生数学竞赛决赛按国奖/湖北省按省奖、NECCS 全国总决赛按国奖等细则条款）。",
    items: [
      { id: "whu-recognized-other", name: "学校立项 / 认定的其他赛事", host: false, extra: "全国大学生数学竞赛注明“决赛”按国家级、注明“湖北省”按省级；全国大学生英语竞赛（NECCS）全国总决赛按国家级计分。" },
    ],
  },
];

const COMP_ALIASES = {
  nuedc: "电赛 全国电赛 电子设计 nuedc",
  cisc: "互联网+ 互加 创新大赛",
  "tiaozhanbei-acad-main": "挑战杯 大挑",
  "tiaozhanbei-biz-main": "挑战杯 小挑 创青春",
  cumcm: "数模 国赛 数学建模 cumcm",
  "nuedc-embedded": "电赛 嵌入式 邀请赛",
  "nuedc-analog": "电赛 模电 模拟电子 邀请赛",
  "nuedc-frontier": "电赛 信息科技 邀请赛",
  optdesign: "光电赛 光电设计",
  ciciec: "集创赛 集成电路 ic",
  socchina: "嵌赛 嵌入式芯片",
  "ict-comp": "ict 信息通信 大唐杯",
  "tiaozhanbei-acad-sub": "挑战杯 分赛道 大挑",
  "tiaozhanbei-biz-sub": "挑战杯 分赛道 小挑",
  smartcar: "智能车 车赛",
  jsjds: "计设 计算机设计",
  "icpc-ccpc": "acm icpc ccpc 程序设计 算法",
  ciscn: "信安赛 信息安全 ciscn",
  gongxun: "工训赛 工程训练",
  robocon: "机器人 robocon",
  robocup: "机器人 robocup",
  "mcm-icm": "美赛 数模 数学建模 mcm icm",
  fltrp: "外研社 英语",
  "hubei-nuedc": "电赛 省电赛 湖北电赛",
  "whu-recognized-other": "数竞 数学竞赛 neccs 大英赛",
};

const ALL_COMPETITIONS = COMPETITION_GROUPS.flatMap((g) =>
  g.items.map((it) => ({
    ...it,
    tier: g.tier,
    code: g.code,
    tagCls: g.tagCls,
    maxLabel: g.maxLabel,
    national: g.national,
    provincial: g.provincial,
    rule: g.rule,
    searchKey: `${it.name} ${COMP_ALIASES[it.id] || ""} ${g.tier} ${g.code} 竞赛 保研 推免 ${it.host ? "学院承办" : ""}`.toLowerCase(),
  }))
);

// Full turnkey prompt copied silently when user clicks "发给你的 AI"
function buildAiContributePrompt(prefillCourse = "") {
  const isComp = prefillCourse && prefillCourse.startsWith("09-学科竞赛/");
  const courseHint = prefillCourse
    ? `\n   - 若我要贡献的正是「${prefillCourse}」，请默认帮我定位到该${isComp ? "竞赛" : "课程"}目录，不用再让我手打路径。`
    : "";
  return `请你帮我把学习资料一键整理并提交 Pull Request 到武汉大学电子信息学院开源课程仓库：https://github.com/shantu246/whu-eis-open-source （默认分支 main）。

请严格按以下四步执行，确保信息完整、分类规范、零重复、零垃圾文件，尽量让我只需要回答一次问题就能全自动完成上传：

### 第一步：一次性向我确认信息（只问这一次，选填项没有也没事）
1. **本地文件路径**：我要上传的本地文件或文件夹路径；
2. **归属位置**：所属【学期与课程名】（如 01-大一上 / 02-大一下 / 03-大二上 / 04-大二下 / 05-大三上 / 06-大三下 / 07-大四上 / 08-大四下 + 课程名；若为培养方案填 \`00-培养方案与指南\`，若为学科竞赛填 \`09-学科竞赛/<赛事名>\`；如涉及新年级培养方案变动请顺带说明年级）；${courseHint}
3. **资料类型**（可多选）：
   - 【个人笔记】（会进入网页端该课程的「个人笔记贡献区」，按年级展示我的头像，点击直达我的笔记）
   - 【公共资料】：\`01-课件讲义\` / \`02-历年真题\` / \`03-笔记与习题\` / \`04-实验与代码\`（或竞赛/培养方案资料）
4. **若含课件 / PPT（均为选填，不知道或没有也没事）**：
   - 【授课老师姓名】（方便按老师归档）
   - 【课件年份 / 授课年级】（如 2026年 / 2025年，或 2024级上这门课时的课件；不同老师每年可能会小幅更新课件，分年份更清晰）
5. **若含历年真题**：对于文件名或首页看不出年份的试卷，请向我确认准确四位年份与考试类型（期末 / 期中 / 专项题库 / 考研真题）；
6. **贡献者署名与个人主页信息（合并后会在「贡献者致谢墙」展示头像，并生成你的专属贡献者个人主页）**：
   - 【年级】（如 2026级 / 2025级 / 2024级 / 2023级）
   - 【展示昵称】（公开显示，不想用真名可填网名）
   - 【GitHub 用户名】（用于关联主页与默认头像 \`https://github.com/<username>.png?size=160\`；若我想用本地自定义头像，给我图片路径即可，你帮我压到 200×200~256×256、≤50KB 放到 \`assets/avatars/<GitHub用户名>.jpg\`）
   - 【给学弟学妹的一句话或一段话（寄语）】（强烈推荐，选填；会展示在你的专属贡献者个人主页置顶卡片中，陪伴并鼓励下一届学弟学妹！）
   - 【个人主页 / 博客链接】（选填，展示在个人主页顶部按钮中）
   - 【笔记标题或一句话说明】（选填）

### 第二步：环境自检、轻量拉取、文件清洗与严格归档
1. **环境预检与极速稀疏拉取（重要：不要全量克隆 8GB 仓库！）**：
   - 先检查 \`gh auth status\` 与 \`git config user.name/user.email\`（若 \`gh\` 未登录，先用最简命令引导我登录，或准备好后续 git 推送 + 网页一键提 PR 链接）；
   - 将 \`shantu246/whu-eis-open-source\` Fork 到我的账号下（若已有 Fork 先同步上游最新 \`main\`），使用浅克隆 + 稀疏检出（\`git clone --depth=1 --filter=blob:none --sparse\`）**仅检出目标课程/竞赛目录及根目录 \`README.md\`、\`contributors.json\`、\`assets/avatars/\`**，并基于最新 \`main\` 新建特性分支（如 \`contrib/<GitHub用户名>-<课程简名>\`）。
2. **查重与自动清洗**：
   - 先核对目标目录已有文件夹与文件列表，**绝不上传已存在的重复文件**，也**绝不新建语义重复的文件夹**；
   - 自动剔除 \`.vs/\`、\`Debug/\`、\`Release/\`、\`x64/\`、\`__pycache__/\`、\`output_files/\`、\`db/\`、\`incremental_db/\`、\`*.pch\`、\`*.sdf\`、\`*.obj\`、\`~$*\`、\`desktop.ini\`、\`.DS_Store\` 等编译/临时垃圾；
   - 修复乱码文件名，去掉多余 \`_2\` / \`- 副本\` 后缀；
   - 扫描文件名与正文，提醒我剔除不愿公开的学号、手机号、真实姓名等个人隐私；
   - **单文件大小红线（≤ 45 MB）**：严禁把 > 45 MB 的文件强行提交到 Git；若存在超大文件，在 PR 正文中列出清单，并提醒我加 QQ 群 \`1075072637\` 交给维护者挂入 Releases（\`v1.0-large-files\`）。
3. **严格按各目录专属规范归档**：
   - **【01-课件讲义】先分老师、再分年份（老师和年份缺哪项都没事，按下方兜底自动归位）**：
     1. 优先结构：\`01-课件讲义/01_本校授课课件/<老师名>/<年份>年/\`（例如 \`01_本校授课课件/肖进胜/2026年/\`；若用户只给了年级如 2024级大三上，可换算为对应授课四位年份或直接从 PPT/PDF 首页/文件属性提取四位年份）；
     2. 增量更新原则：若该老师目录已有往年课件，新上传的新年份更新版**另建 \`<新年份>年/\` 子目录**，不覆盖旧年份；与已有文件完全重复的自动跳过；
     3. 缺项兜底（没有也没事）：
        - 知道老师、不知道年份（且文档内看不出年份）→ 放 \`01_本校授课课件/<老师名>/未标注年份/\`（若该老师目录已有现成单一版本目录，直接并入不套多余层级）；
        - 不知道老师、知道年份 → 放 \`01_本校授课课件/未标注老师/<年份>年/\`；
        - 老师和年份都不知道 → 放 \`01_本校授课课件/其他本校课件/\`；
     4. 非本校授课课件分流：名师公开课/慕课放 \`02_名师与拓展课件/\`，电子教材放 \`03_电子教材/\`；禁止把几十份散乱 PPT/PDF 直接平铺在 \`01-课件讲义/\` 根目录；
     5. 网站会自动把 \`<年份>年/\` 按**最新年份置顶（从新到旧）**排序展示。
   - **【02-历年真题】严格按年份归档、最新年份置顶**：
     1. 逐份核实准确四位年份（优先从文件名、PDF 首页/页眉、Word 标题识别，无法识别再问我）；
     2. 一级目录仅使用互斥分类：\`期末试卷\` / \`期中试卷\` / \`专项题库\` / \`考研真题\`（若本课只有期末卷则直接放年份目录，不套多余一层）；纯复习提纲/知识点笔记一律放 \`03-笔记与习题\`；
     3. 单年试卷放 \`<年份>年/\` 并以四位年份开头命名（如 \`2026年/2026年_<课程名>期末试卷.pdf\`、\`2026年/2026年_<课程名>期末试卷（参考答案）.pdf\`）；跨年打包合集放 \`多年合集/\`；确实无法考证年份放 \`未标注年份/\`；已有原卷补充答案/高清版则归入同一年份目录并注明 \`（参考答案）\` / \`（高清版）\`。
   - **【03-笔记与习题】区分个人贡献与公共资料**：
     1. 个人笔记统一放：\`<学期>/<课程名>/03-笔记与习题/个人贡献/<年级>/<GitHub用户名>/\`；
     2. 若提交的是**互动 HTML 笔记**（\`.html\`），确保单文件离线自包含（不依赖易失效的外部 CDN），\`contributors.json\` 中 \`"k"\` 填 \`"doc"\`（网站会自动识别 \`.html\` 后缀并启用互动网页在线预览）；
     3. 公共复习讲义与课后答案按主题建简洁子文件夹（如 \`01_复习课与笔记/\`、\`02_课后习题解答/\`）。
   - **【04-实验与代码】**：每个实验报告或工程放入独立子目录（如 \`01_实验课教程/\`、\`02_实验一/\`），不散堆顶层。
   - **【09-学科竞赛 / 00-培养方案与指南】**：竞赛资料放入 \`09-学科竞赛/<赛事名>/<年份或主题>/\`，培养方案直接放入 \`00-培养方案与指南/\`。

### 第三步：同步贡献者元数据与致谢头像（不破坏他人条目）
1. **编辑根目录 \`contributors.json\`**（只新增或更新我自己的条目，**不要重新格式化或修改其他贡献者的已有条目**）：
   - 按 \`id\`（GitHub 用户名）查找，无则追加到 \`contributors\` 数组末尾，有则合并进 \`notes\` 数组；
   - 标准格式：
     {
       "id": "<GitHub用户名>",
       "name": "<展示昵称>",
       "grade": "<年级，如 2025级>",
       "avatar": "https://github.com/<GitHub用户名>.png?size=160",
       "github": "https://github.com/<GitHub用户名>",
       "homepage": "<选填：个人博客或个人主页 URL，没有可省略此字段>",
       "message": "<选填：给学弟学妹的一句话或一段话，展示在个人主页寄语卡片中，没有可省略此字段>",
       "notes": [
         {
           "course": "<学期>/<课程名>",
           "title": "<笔记或资料标题>",
           "files": [
             {
               "n": "<文件名>",
               "p": "<相对仓库根目录的完整路径，使用正斜杠>",
               "k": "<pdf|ppt|doc|xls|code|img|zip|other>",
               "s": <保留两位小数的MB数字>
             }
           ]
         }
       ]
     }
   - 说明：若用了本地自定义头像，\`avatar\` 填 \`"./assets/avatars/<GitHub用户名>.jpg"\`；若本次主要贡献的是公共课件/真题/勘误而非个人笔记，\`notes\` 可填代表文件列表或留空 \`[]\`，合并后网站「贡献者致谢墙」同样会按年级展示我的头像，点击即可进入我的专属贡献者个人主页查看寄语与全部贡献。
2. **编辑根目录 \`README.md\` 的「## 致谢」表格**（若尚未包含我）：
   - 严格按以下对齐模板追加一个 \`<td>\`（只放头像与昵称，不要加多余换行文字以免拉乱表格高度）：
     <td align="center" valign="top" width="128">
       <a href="https://github.com/<GitHub用户名>">
         <img src="https://github.com/<GitHub用户名>.png?size=128" width="64" height="64" alt="<GitHub用户名>" /><br />
         <sub><b><展示昵称></b></sub>
       </a>
     </td>
   - 若使用了本地自定义头像，\`src\` 改为 \`./assets/avatars/<GitHub用户名>.jpg\`。
3. **提交前自动自检**：校验 \`contributors.json\` 为合法 JSON、所有 \`p\` 路径真实存在、无 > 45 MB 文件、无垃圾文件、无个人隐私泄露、真题与课件年份标注清晰。

### 第四步：一键提交并发起 Pull Request（含无 gh 兜底）
1. 执行 \`git add\`、\`git commit\`（规范写清贡献年级、课程、老师/年份与内容）并 \`git push -u origin <分支名>\`；
2. 优先使用 \`gh pr create --repo shantu246/whu-eis-open-source --base main\` 一键创建 Pull Request，在 PR 正文中列出：贡献者年级/昵称、所属课程、老师与年份信息（如有）、新增/整理文件清单、去重与隐私自检结果；
3. 将创建成功的 PR 链接直接发给我；
   - 若本机未装或未登录 \`gh\`，但已成功 \`git push\` 到我的 Fork，请直接生成一键提 PR 网页链接 \`https://github.com/shantu246/whu-eis-open-source/compare/main...<我的GitHub用户名>:<分支名>?expand=1\` 发给我点一下确认即可；
   - 若我暂未登录 GitHub / 无法推送，请把按上述规范整理好、标清老师与年份的文件夹打包成 zip，并提醒我加入开源共创 QQ 群 \`1075072637\` 发给管理员代传。`;
}

// Dedicated turnkey prompt for WHU-EIS professors / teachers contributing courseware & showcasing academic/recruitment homepage
function buildAiTeacherPrompt(prefillCourse = "") {
  const courseHint = prefillCourse
    ? `\n   - 若本次共享的正是「${prefillCourse}」的课程资料，请默认定位到该课程目录。`
    : "";
  return `请你协助我以「授业老师 / 课题组」身份，将课程课件或教学资料一键整理并提交 Pull Request 到武汉大学电子信息学院本科课程开源资料仓库：https://github.com/shantu246/whu-eis-open-source （默认分支 main）。

网站会在「贡献者致谢墙 → 老师」专属栏中以精致醒目的老师卡片展示我，并自动生成我的专属老师个人页，免费为全院本科生长期展示我的学术主页与课题组招生介绍。请按以下四步一次性协助完成：

### 第一步：一次性向我确认信息（选填项没有也没关系）
1. **本地教学资料路径**：要分享的新版课件 PPT / PDF、参考习题、实验指导或延伸阅读资料的本地路径；
2. **所属课程与授课年份**：课程所属学期与课程名（如 \`03-大二上/电子线路-模电\`、\`04-大二下/信号与系统\`），以及本版课件对应的四位授课年份（如 \`2026年\`）；${courseHint}
3. **老师署名与个人名片**：
   - 【称呼 / 姓名】（如 \`张XX 老师\` 或 \`张XX\`）
   - 【职称 / 所属系所】（选填，如 \`教授 · 电子工程系\` / \`副教授 · 通信工程系\`）
   - 【研究方向关键词】（选填，2~5 个简短标签，如 \`["信号处理", "嵌入式系统", "智能感知"]\`）
   - 【个人头像】（选填：可提供本地照片路径压至 256×256、≤50KB 放 \`assets/avatars/<老师ID>.jpg\`，或直接填写学院师资页公开头像 / GitHub 头像链接）
4. **学术主页与课题组招生宣传（重点！网站会免费为老师置顶展示并引流）**：
   - 【学术 / 招生主页链接（\`homepage\`）】：学院官网教师主页、实验室主页、课题组招生页或 Google Scholar 链接；
   - 【课题组与招生介绍（\`recruitment\`）】：一段欢迎本科生了解课题组的介绍（例如：研究特色、是否欢迎大二/大三本科生进组科研、大创/学科竞赛指导、毕业设计、推免保研或考研招生方向，以及公开联系邮箱）；
   - 【给同学们的一句话或一段寄语（\`message\`）】（选填，展示在老师个人主页寄语卡片中）。

### 第二步：轻量拉取与规范归档
1. **浅克隆稀疏检出（切勿全量下载 8GB 仓库）**：
   - 使用 \`git clone --depth=1 --filter=blob:none --sparse\` 从 Fork 仓库仅检出目标课程目录及根目录 \`contributors.json\`、\`README.md\`、\`assets/avatars/\`，基于最新 \`main\` 新建分支（如 \`teacher/<老师ID>-<课程简名>\`）。
2. **文件清洗与按老师+年份归档**：
   - 课件 PPT / PDF 统一放入：\`<学期>/<课程名>/01-课件讲义/01_本校授课课件/<老师姓名>/<年份>年/\`（如 \`01_本校授课课件/张XX/2026年/\`）；习题/补充讲义放 \`03-笔记与习题/\`，实验指导放 \`04-实验与代码/\`；
   - 自动清理 \`~$*\`、\`.DS_Store\` 等临时垃圾文件；与仓库已有文件完全重复的自动跳过；
   - 单文件严控 ≤ 45 MB（如有 > 45 MB 大课件包，请在 PR 正文列出清单，提醒联系维护者或 QQ 群 \`1075072637\` 挂入 Releases 高速分发）。

### 第三步：在 \`contributors.json\` 写入老师专属卡片与招生主页信息
1. **编辑根目录 \`contributors.json\`**（只新增或更新本条老师记录，**严禁修改或重排其他贡献者条目**）：
   - 标准老师条目格式（务必包含 \`"role": "teacher"\`）：
     {
       "id": "<唯一英文或拼音ID，如 prof-zhangxx 或 GitHub用户名>",
       "role": "teacher",
       "name": "<老师姓名，如 张XX 老师>",
       "title": "<选填：职称与系所，如 教授 · 电子工程系>",
       "grade": "老师",
       "avatar": "./assets/avatars/<老师ID>.jpg",
       "github": "<选填：GitHub主页，没有可留空字符串>",
       "homepage": "<老师学术主页 / 学院师资页 / 课题组招生页 URL>",
       "research": ["<研究方向1>", "<研究方向2>"],
       "recruitment": "<课题组介绍与本科生科研 / 保研 / 考研招生说明与公开联系邮箱>",
       "message": "<选填：老师给同学们的一句话寄语>",
       "notes": [
         {
           "course": "<学期>/<课程名>",
           "title": "<如 2026年最新版课程授课课件>",
           "files": [
             {
               "n": "<文件名>",
               "p": "<相对仓库根目录完整路径，正斜杠>",
               "k": "<pdf|ppt|doc|xls|code|img|zip|other>",
               "s": <保留两位小数的MB数字>
             }
           ]
         }
       ]
     }
2. 提交前自检：\`contributors.json\` 语法合法、所有 \`p\` 路径真实存在、\`homepage\` 为合法 \`https://\` 链接、无垃圾文件与隐私泄露。

### 第四步：一键提交 PR（或无 GitHub 便捷兜底）
1. 优先通过 \`gh pr create --repo shantu246/whu-eis-open-source --base main\` 一键提交 PR，并将 PR 链接发给我；
2. 若未登录 GitHub，可直接把整理好的课件文件夹 + 包含老师学术主页/招生介绍的 \`teacher-info.json\` 打包成 zip，通过开源共创 QQ 群 \`1075072637\` 或由助教/学生代传，维护者收到后会第一时间上线展示！`;
}

async function copyText(text, okMsg) {
  let ok = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch {}
  if (!ok) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ok = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch {}
  }
  showToast(ok ? okMsg : "复制失败，请手动加 QQ 群 1075072637");
}

function encodePath(p) {
  return p.split("/").map(encodeURIComponent).join("/");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractReleaseAssetName(releaseUrl) {
  try {
    return decodeURIComponent(releaseUrl.split("/").pop() || "");
  } catch {
    return releaseUrl.split("/").pop() || "";
  }
}

function getItemRef(item) {
  if (item && item._fromLive) return (CATALOG && CATALOG.branch) || "main";
  return (CATALOG && CATALOG.rev) || (CATALOG && CATALOG.branch) || "main";
}

function getCnbRawDownloadUrl(item) {
  if (!item || item.r || !item.p) return null;
  const branch = (CATALOG && CATALOG.branch) || "main";
  return `https://cnb.cool/${CNB_REPO}/-/git/raw/${encodeURIComponent(branch)}/${encodePath(item.p)}?download=true`;
}

function getEdgeUrl(item, forceDownload = false) {
  // On non-edge static hosts (e.g. GitHub Pages), send regular file downloads directly to Tencent Cloud China Mainland CNB mirror!
  if (forceDownload && !item.r && !IS_EDGE_HOST) {
    const cnbUrl = getCnbRawDownloadUrl(item);
    if (cnbUrl) return cnbUrl;
  }
  const params = new URLSearchParams();
  if (item.r) {
    params.set("release", extractReleaseAssetName(item.r));
  } else {
    params.set("path", item.p);
    const ref = getItemRef(item);
    if (ref && ref !== "main") params.set("ref", ref);
  }
  const baseName = (item.n || "file").split("/").pop();
  params.set("name", baseName);
  if (forceDownload) params.set("dl", "1");
  return `${EDGE_PROXY_ORIGIN}/api/file?${params.toString()}`;
}

function getEdgeFileUrl(item) {
  if (item.r) return getEdgeUrl(item, false);
  const ref = getItemRef(item);
  const baseOrigin = EDGE_PROXY_ORIGIN || location.origin;
  return `${baseOrigin}/f/${encodeURIComponent(ref)}/${encodePath(item.p)}`;
}

function getCnEdgeFileUrl(item) {
  if (item.r) return getEdgeUrl(item, false);
  const ref = getItemRef(item);
  return `${CN_EDGE_ORIGIN}/f/${encodeURIComponent(ref)}/${encodePath(item.p)}`;
}

// Smart multi-CDN ordering for mainland China ISPs (CERNET / Telecom / Unicom / Mobile)
// Prioritize China Mainland ICP-filed Tencent EdgeOne -> Tencent CNB POP cache ("cnedge" on whueis.phoenixlab.cv/pages/gh-pages,
// or same-origin "edge" on tsinbei.cn), with automatic hedged fallback to same-origin "edge" and jsDelivr!
const DEFAULT_CDN_ORDER = IS_CN_EDGE_HOST
  ? ["edge", "fastly", "testingcf", "cfpages"]
  : IS_EDGE_HOST
    ? ["cnedge", "edge", "fastly", "testingcf"]
    : ["cnedge", "edge", "cfpages", "fastly", "testingcf"];
const RACE_CANDIDATES = IS_EDGE_HOST ? ["cnedge", "edge"] : ["cnedge", "edge", "cfpages"];
let CDN_ORDER = (() => {
  if (IS_EDGE_HOST) return [...DEFAULT_CDN_ORDER];
  try {
    const saved = JSON.parse(sessionStorage.getItem("whu_eis_cdn_order_v69") || "null");
    if (Array.isArray(saved) && saved.length) {
      const clean = saved.filter((n) => RACE_CANDIDATES.includes(n));
      if (clean.length) return [...new Set([...clean, ...DEFAULT_CDN_ORDER])];
    }
  } catch {}
  return [...DEFAULT_CDN_ORDER];
})();

function usesCnEdgePrimary() {
  return IS_CN_EDGE_HOST || CDN_ORDER[0] === "cnedge";
}

function buildCdnUrl(node, item) {
  if (item.r) return getEdgeUrl(item, false);
  const ref = getItemRef(item);
  const ep = encodePath(item.p);
  if (node === "cnedge") return IS_CN_EDGE_HOST ? getEdgeFileUrl(item) : getCnEdgeFileUrl(item);
  if (node === "edge") return getEdgeFileUrl(item);
  if (node === "cfpages") {
    if (location.hostname === "shantu-eis.pages.dev") return null;
    return `https://shantu-eis.pages.dev/f/${encodeURIComponent(ref)}/${ep}`;
  }
  // jsDelivr mirrors support PDF/images/code up to 20 MB, but return 403 for Office binaries (.docx/.pptx/.xlsx)
  const lower = ((item && item.n) || "").toLowerCase();
  if ((item.s && item.s > 19.5) || /\.(docx?|pptx?|xlsx?|zip|rar|7z)$/i.test(lower) || ["doc", "ppt", "xls", "zip"].includes(item.k)) {
    if (!isHtmlItem(item)) return null;
  }
  if (node === "fastly") return `https://fastly.jsdelivr.net/gh/${CATALOG.repo}@${ref}/${ep}`;
  if (node === "testingcf") return `https://testingcf.jsdelivr.net/gh/${CATALOG.repo}@${ref}/${ep}`;
  return null;
}

function getFastEdgeUrl(item) {
  for (const node of CDN_ORDER) {
    const u = buildCdnUrl(node, item);
    if (u) return u;
  }
  return getEdgeFileUrl(item);
}

function getRawDirectUrl(item) {
  if (item.r) return item.r;
  const ref = getItemRef(item);
  return `https://raw.githubusercontent.com/${CATALOG.repo}/${ref}/${encodePath(item.p)}`;
}

function getPreviewCandidates(item) {
  const list = [];
  for (const node of CDN_ORDER) {
    const u = buildCdnUrl(node, item);
    if (u) list.push(u);
  }
  list.push(getEdgeUrl(item, false));
  list.push(getRawDirectUrl(item));
  return [...new Set(list)];
}

let _cdnRaceStarted = false;
function raceCdnNodes() {
  if (IS_EDGE_HOST || _cdnRaceStarted || !CATALOG || !CATALOG.rev) return;
  _cdnRaceStarted = true;
  try {
    if (sessionStorage.getItem("whu_eis_cdn_order_v69")) return;
  } catch {}
  const probeItem = { p: "00-培养方案与指南/电子信息学院培养方案要点.md", s: 0.01 };
  const winners = [];
  const probes = RACE_CANDIDATES.map((node) => {
    const probeUrl = buildCdnUrl(node, probeItem);
    if (!probeUrl) return Promise.resolve();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 3000);
    const t0 = performance.now();
    return fetch(probeUrl, { method: "GET", cache: "no-store", signal: ctrl.signal, priority: "low" })
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error("bad"))))
      .then((txt) => {
        clearTimeout(timer);
        if (txt && txt.length > 10) {
          winners.push({ node, ms: performance.now() - t0 });
          winners.sort((a, b) => a.ms - b.ms);
          CDN_ORDER = [...new Set([...winners.map((w) => w.node), ...DEFAULT_CDN_ORDER])];
        }
      })
      .catch(() => clearTimeout(timer));
  });
  Promise.all(probes).then(() => {
    if (winners.length) {
      winners.sort((a, b) => a.ms - b.ms);
      CDN_ORDER = [...new Set([...winners.map((w) => w.node), ...DEFAULT_CDN_ORDER])];
      try {
        sessionStorage.setItem("whu_eis_cdn_order_v69", JSON.stringify(CDN_ORDER));
      } catch {}
    }
  });
}

function isHtmlItem(item) {
  return /\.(html?|xhtml)$/i.test((item && item.n) || "");
}

function canPreview(item) {
  if (item.r) return false;
  if (isHtmlItem(item)) return true;
  return ["pdf", "ppt", "doc", "xls", "img", "code"].includes(item.k);
}

const BUCKET_DIR_BY_SHORT = {
  "课件": "01-课件讲义",
  "真题": "02-历年真题",
  "笔记": "03-笔记与习题",
  "实验": "04-实验与代码",
};

// Dynamic script loader (lazy-loads PDF.js & docx-preview without blocking first paint!)
const PDFJS_NPM_BASE = "https://registry.npmmirror.com/pdfjs-dist/3.11.174/files";
const _loadedScripts = new Map();
function loadScriptOnce(src) {
  if (_loadedScripts.has(src)) return _loadedScripts.get(src);
  const p = new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    if (src.startsWith("https://registry.npmmirror.com/")) {
      s.crossOrigin = "anonymous";
    }
    s.onload = () => resolve();
    s.onerror = () => {
      _loadedScripts.delete(src);
      reject(new Error(`Failed to load ${src}`));
    };
    document.head.appendChild(s);
  });
  _loadedScripts.set(src, p);
  return p;
}

async function loadScriptWithFallback(urls) {
  for (const src of urls) {
    try {
      await loadScriptOnce(src);
      return;
    } catch {}
  }
  throw new Error("All script sources failed");
}

let _pdfWorkerBlobUrl = null;
let _pdfWorkerPromise = null;
let _pdfUseNpmCmaps = true;
let _pdfCmapsWarmed = false;

function ensurePdfWorkerUrl() {
  if (_pdfWorkerBlobUrl) return Promise.resolve(_pdfWorkerBlobUrl);
  if (_pdfWorkerPromise) return _pdfWorkerPromise;
  _pdfWorkerPromise = (async () => {
    // On China Mainland ICP-filed EdgeOne hosts (tsinbei.cn), load same-origin Brotli worker directly over
    // the warm HTTP/2 connection — zero extra DNS/TLS handshake & zero ArrayBuffer->Blob startup delay!
    if (IS_CN_EDGE_HOST) {
      _pdfUseNpmCmaps = false;
      return "./vendor/pdfjs/pdf.worker.min.js?v=9";
    }
    // Load 1.08 MB pdf.worker.min.js from Aliyun Mainland China CDN (registry.npmmirror.com, 20ms ping, ~4.8 MB/s!)
    // and wrap in a same-origin Blob URL so zero overseas bandwidth is spent on PDF.js engine!
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(`${PDFJS_NPM_BASE}/build/pdf.worker.min.js`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res && res.ok) {
        const buf = await res.arrayBuffer();
        if (buf && buf.byteLength > 200000) {
          _pdfWorkerBlobUrl = URL.createObjectURL(new Blob([buf], { type: "application/javascript" }));
          _pdfUseNpmCmaps = true;
          return _pdfWorkerBlobUrl;
        }
      }
    } catch {}
    _pdfUseNpmCmaps = false;
    return "./vendor/pdfjs/pdf.worker.min.js?v=9";
  })();
  return _pdfWorkerPromise;
}

function getPdfCmapOpts() {
  // Always prefer full 169-file Aliyun Mainland China npmmirror CMap & standard_fonts set (20ms ping, SW-cached)
  // so rare Chinese/CJK PDF encodings never miss glyphs; fall back to local 10-file subset only if offline/blocked.
  if (!_pdfUseNpmCmaps && !IS_CN_EDGE_HOST) {
    return {
      cMapUrl: "./vendor/pdfjs/cmaps/",
      cMapPacked: true,
      standardFontDataUrl: `${PDFJS_NPM_BASE}/standard_fonts/`,
    };
  }
  return {
    cMapUrl: `${PDFJS_NPM_BASE}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `${PDFJS_NPM_BASE}/standard_fonts/`,
  };
}

function warmPdfWorkerOnce() {
  if (_pdfCmapsWarmed) return;
  _pdfCmapsWarmed = true;
  const cmapBase = `${PDFJS_NPM_BASE}/cmaps`;
  [
    `${cmapBase}/Adobe-GB1-UCS2.bcmap`,
    `${cmapBase}/UniGB-UTF16-H.bcmap`,
    `${cmapBase}/UniGB-UCS2-H.bcmap`,
  ].forEach((u) => fetch(u, { priority: "low" }).catch(() => {}));
}

async function ensurePdfJs() {
  warmPdfWorkerOnce();
  if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions.workerSrc) return window.pdfjsLib;
  const pdfMainSources = IS_CN_EDGE_HOST
    ? ["./vendor/pdfjs/pdf.min.js?v=9", `${PDFJS_NPM_BASE}/build/pdf.min.js`]
    : [`${PDFJS_NPM_BASE}/build/pdf.min.js`, "./vendor/pdfjs/pdf.min.js?v=9"];
  const [, workerUrl] = await Promise.all([
    window.pdfjsLib ? Promise.resolve() : loadScriptWithFallback(pdfMainSources),
    ensurePdfWorkerUrl(),
  ]);
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl || "./vendor/pdfjs/pdf.worker.min.js?v=9";
  }
  return window.pdfjsLib;
}

async function ensureDocxPreview() {
  if (window.docx && window.docx.renderAsync) return window.docx;
  const jszipSources = IS_CN_EDGE_HOST
    ? ["./vendor/docx/jszip.min.js?v=26", "https://registry.npmmirror.com/jszip/3.10.1/files/dist/jszip.min.js"]
    : ["https://registry.npmmirror.com/jszip/3.10.1/files/dist/jszip.min.js", "./vendor/docx/jszip.min.js?v=26"];
  const docxSources = IS_CN_EDGE_HOST
    ? ["./vendor/docx/docx-preview.min.js?v=26", "https://registry.npmmirror.com/docx-preview/0.3.3/files/dist/docx-preview.min.js"]
    : ["https://registry.npmmirror.com/docx-preview/0.3.3/files/dist/docx-preview.min.js", "./vendor/docx/docx-preview.min.js?v=26"];
  // Pre-fetch docx-preview into HTTP/SW cache in parallel while jszip loads & evaluates!
  fetch(docxSources[0], { priority: "high" }).catch(() => {});
  await loadScriptWithFallback(jszipSources);
  await loadScriptWithFallback(docxSources);
  return window.docx;
}

// Smart hover/touchstart in-memory prefetch cache + PDF LRU cache
const _prefetchedPaths = new Set();
const _fileBufCache = new Map(); // path -> Promise<ArrayBuffer|null>
const FILE_BUF_CACHE_MAX = 12;
const _pdfDocCache = new Map(); // path -> { doc, baseWidth, baseHeight, p1? }
const PDF_CACHE_MAX = 3;
const _docxDomCache = new Map(); // path|m/d -> { stageHtml, hasMath }
const DOCX_CACHE_MAX = 4;
let _officePreconnected = false;

function preconnectOfficeOnce() {
  if (_officePreconnected) return;
  _officePreconnected = true;
  ["https://view.officeapps.live.com", "https://powerpoint.officeapps.live.com", "https://word-view.officeapps.live.com"].forEach((href) => {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    link.crossOrigin = "";
    document.head.appendChild(link);
  });
}

function cachePdfDoc(key, entry) {
  if (_pdfDocCache.has(key)) _pdfDocCache.delete(key);
  _pdfDocCache.set(key, entry);
  while (_pdfDocCache.size > PDF_CACHE_MAX) {
    const oldestKey = _pdfDocCache.keys().next().value;
    const oldEntry = _pdfDocCache.get(oldestKey);
    _pdfDocCache.delete(oldestKey);
    try {
      if (oldEntry && oldEntry.doc && oldEntry.doc !== pdfState.doc) oldEntry.doc.destroy();
    } catch {}
  }
}

const SW_FILES_CACHE_NAME = "whu-eis-files-v47";

async function readLocalFilesCache(url) {
  try {
    if (typeof caches === "undefined") return null;
    const cache = await caches.open(SW_FILES_CACHE_NAME);
    const hit = await cache.match(url);
    if (hit && hit.ok && hit.status === 200) return await hit.arrayBuffer();
  } catch {}
  return null;
}

function storeLocalFilesCache(url, arrayBuf, contentType) {
  try {
    if (typeof caches === "undefined" || !arrayBuf || arrayBuf.byteLength > 25 * 1024 * 1024) return;
    const copy = arrayBuf.slice(0);
    caches.open(SW_FILES_CACHE_NAME).then((cache) => {
      cache.put(
        url,
        new Response(copy, {
          status: 200,
          headers: {
            "Content-Type": contentType || "application/octet-stream",
            "Content-Length": String(copy.byteLength),
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        })
      ).catch(() => {});
    }).catch(() => {});
  } catch {}
}

function isParallelBurstEligible(url, expectedBytes) {
  if (!expectedBytes || expectedBytes < 3.5 * 1024 * 1024) return false;
  if (!url || url.includes("dl=1") || url.includes("probe=1")) return false;
  return /\/f\/[0-9a-f]{7,40}\//i.test(url) && (url.startsWith(CN_EDGE_ORIGIN + "/") || (IS_CN_EDGE_HOST && url.startsWith(window.location.origin + "/f/")));
}

async function fetchParallelRangeBurst(url, onProgress, signal, onHeaders, expectedBytes) {
  // 1. Check SW local disk cache first (<20ms offline repeat open even for 15MB PDFs!)
  const diskBuf = await readLocalFilesCache(url);
  if (diskBuf && diskBuf.byteLength > 0) {
    if (onHeaders) onHeaders();
    if (onProgress) onProgress(100);
    return diskBuf;
  }

  // 2. Fire Chunk 0 (2.0 MiB for 3.5-6MB files, 3.0 MiB for >6MB files — inside EdgeOne's 5-7 MB/s burst window!)
  const CHUNK0_END = expectedBytes <= 6 * 1024 * 1024 ? 2097151 : 3145727;
  const resp0 = await fetch(url, {
    headers: { Range: `bytes=0-${CHUNK0_END}` },
    ...(signal ? { signal } : {}),
  });
  if (!resp0.ok && resp0.status !== 206) throw new Error(`HTTP ${resp0.status}`);
  if (onHeaders) onHeaders();

  const contentType = resp0.headers.get("content-type") || "application/pdf";

  // 3a. Cold EdgeOne POP MISS -> returned full 200 OK (warming POP cache for all future visitors!)
  if (resp0.status === 200) {
    const total = Number(resp0.headers.get("content-length") || "0") || Number(expectedBytes || 0);
    if (!onProgress || !resp0.body || !total) {
      const buf = await resp0.arrayBuffer();
      if (onProgress) onProgress(100);
      storeLocalFilesCache(url, buf, contentType);
      return buf;
    }
    const reader = resp0.body.getReader();
    const chunks = [];
    let loaded = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.byteLength;
      onProgress(Math.min(96, Math.max(12, Math.round((loaded / total) * 100))));
    }
    const merged = new Uint8Array(loaded);
    let off = 0;
    for (const ch of chunks) {
      merged.set(ch, off);
      off += ch.byteLength;
    }
    onProgress(100);
    storeLocalFilesCache(url, merged.buffer, contentType);
    return merged.buffer;
  }

  // 3b. Warm EdgeOne POP HIT -> returned 206 Partial Content! Burst remaining chunks in parallel (up to 4 streams)!
  const cr = resp0.headers.get("content-range") || "";
  const crm = /^bytes\s+(\d+)-(\d+)\/(\d+)$/i.exec(cr.trim());
  if (!crm) {
    const buf = await resp0.arrayBuffer();
    if (onProgress) onProgress(100);
    return buf;
  }
  const c0Start = Number(crm[1]);
  const c0End = Number(crm[2]);
  const total = Number(crm[3]);
  if (c0Start !== 0 || c0End >= total - 1) {
    const buf = await resp0.arrayBuffer();
    if (onProgress) onProgress(100);
    if (buf.byteLength === total) storeLocalFilesCache(url, buf, contentType);
    return buf;
  }

  const merged = new Uint8Array(total);
  const remaining = total - (c0End + 1);
  const extraParts = Math.min(3, Math.max(1, Math.ceil(remaining / (3.5 * 1024 * 1024))));
  const partSize = Math.ceil(remaining / extraParts);
  const extraRanges = [];
  for (let i = 0; i < extraParts; i++) {
    const s = c0End + 1 + i * partSize;
    const e = i === extraParts - 1 ? total - 1 : Math.min(total - 1, s + partSize - 1);
    if (s <= e) extraRanges.push({ start: s, end: e });
  }

  let loadedTotal = 0;
  const bumpProgress = (delta) => {
    loadedTotal += delta;
    if (onProgress) onProgress(Math.min(96, Math.max(12, Math.round((loadedTotal / total) * 100))));
  };

  const pumpInto = async (resp, offset, expectedLen) => {
    if (!resp.body) {
      const ab = await resp.arrayBuffer();
      if (ab.byteLength !== expectedLen) throw new Error("Chunk size mismatch");
      merged.set(new Uint8Array(ab), offset);
      bumpProgress(ab.byteLength);
      return;
    }
    const reader = resp.body.getReader();
    let pos = offset;
    let readLen = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (readLen + value.byteLength > expectedLen) throw new Error("Chunk overflow");
      merged.set(value, pos);
      pos += value.byteLength;
      readLen += value.byteLength;
      bumpProgress(value.byteLength);
    }
    if (readLen !== expectedLen) throw new Error("Chunk truncated");
  };

  const subCtrls = extraRanges.map(() => new AbortController());
  const abortSubs = () => subCtrls.forEach((c) => { try { c.abort(); } catch {} });
  if (signal) signal.addEventListener("abort", abortSubs, { once: true });

  try {
    await Promise.all([
      pumpInto(resp0, 0, c0End + 1),
      ...extraRanges.map(async (r, idx) => {
        const rr = await fetch(url, {
          headers: { Range: `bytes=${r.start}-${r.end}` },
          signal: subCtrls[idx].signal,
        });
        if (rr.status !== 206) throw new Error(`Expected 206, got ${rr.status}`);
        await pumpInto(rr, r.start, r.end - r.start + 1);
      }),
    ]);
  } catch (err) {
    abortSubs();
    throw err;
  }

  if (onProgress) onProgress(100);
  storeLocalFilesCache(url, merged.buffer, contentType);
  return merged.buffer;
}

async function fetchStreamWithProgress(url, onProgress, signal = null, onHeaders = null, expectedBytes = 0) {
  if (isParallelBurstEligible(url, expectedBytes)) {
    try {
      return await fetchParallelRangeBurst(url, onProgress, signal, onHeaders, expectedBytes);
    } catch (err) {
      if (signal && signal.aborted) throw err;
    }
  }
  const resp = await fetch(url, signal ? { signal } : undefined);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  if (onHeaders) onHeaders();
  const total = Number(resp.headers.get("content-length") || "0") || Number(expectedBytes || 0);
  if (!onProgress || !resp.body || !total) {
    const buf = await resp.arrayBuffer();
    if (onProgress) onProgress(100);
    return buf;
  }
  const reader = resp.body.getReader();
  const chunks = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress(Math.min(96, Math.max(12, Math.round((loaded / total) * 100))));
  }
  const merged = new Uint8Array(loaded);
  let offset = 0;
  for (const ch of chunks) {
    merged.set(ch, offset);
    offset += ch.byteLength;
  }
  onProgress(100);
  return merged.buffer;
}

// Staggered Hedged Fetch: fires #1 CDN immediately; if TTFB stalls >1.5s on a congested domestic carrier,
// automatically hedges #2 CDN in parallel, takes whichever finishes first, and aborts the slower stream!
function fetchHedgedPair(urlA, urlB, onProgress, hedgeDelayMs = 1200, expectedBytes = 0) {
  return new Promise((resolve, reject) => {
    const ctrlA = new AbortController();
    const ctrlB = new AbortController();
    let settled = false;
    let headersReceived = false;
    let progressOwner = null;
    let startedB = false;
    let failedCount = 0;
    let hedgeTimer = null;

    const finishOk = (buf, winner) => {
      if (settled) return;
      settled = true;
      clearTimeout(hedgeTimer);
      try { (winner === "A" ? ctrlB : ctrlA).abort(); } catch {}
      resolve(buf);
    };

    const handleFail = (tag) => {
      failedCount++;
      if (tag === "A" && !startedB && !settled) {
        clearTimeout(hedgeTimer);
        startB();
        return;
      }
      if ((startedB && failedCount >= 2) || (!startedB && failedCount >= 1 && !urlB)) {
        if (!settled) {
          settled = true;
          clearTimeout(hedgeTimer);
          reject(new Error("Hedged pair failed"));
        }
      }
    };

    const makeProg = (tag) => (pct) => {
      if (settled) return;
      if (!progressOwner) progressOwner = tag;
      if (progressOwner === tag && onProgress) onProgress(pct);
    };

    const startB = () => {
      if (startedB || settled || !urlB) return;
      startedB = true;
      fetchStreamWithProgress(urlB, makeProg("B"), ctrlB.signal, () => {
        if (!progressOwner) progressOwner = "B";
      }, expectedBytes)
        .then((buf) => {
          if (buf && buf.byteLength > 0) finishOk(buf, "B");
          else handleFail("B");
        })
        .catch(() => handleFail("B"));
    };

    if (urlB) {
      hedgeTimer = setTimeout(() => {
        if (!settled && !headersReceived) startB();
      }, hedgeDelayMs);
    }

    fetchStreamWithProgress(urlA, makeProg("A"), ctrlA.signal, () => {
      headersReceived = true;
      clearTimeout(hedgeTimer);
      if (!progressOwner) progressOwner = "A";
    }, expectedBytes)
      .then((buf) => {
        if (buf && buf.byteLength > 0) finishOk(buf, "A");
        else handleFail("A");
      })
      .catch(() => handleFail("A"));
  });
}

function fetchBufferSmart(item, onProgress = null, preferEdgeFirst = false) {
  const key = item && item.p;
  if (key && _fileBufCache.has(key)) {
    const existing = _fileBufCache.get(key);
    _fileBufCache.delete(key);
    _fileBufCache.set(key, existing);
    if (onProgress) existing.then((b) => { if (b) onProgress(100); }).catch(() => {});
    return existing;
  }

  const cands = preferEdgeFirst
    ? [
        ...new Set([
          IS_CN_EDGE_HOST ? getEdgeFileUrl(item) : getCnEdgeFileUrl(item),
          getEdgeFileUrl(item),
          ...getPreviewCandidates(item),
        ]),
      ]
    : getPreviewCandidates(item);
  const expectedBytes = (item && item.len) || (item && item.s ? Math.round(item.s * 1048576) : 0);
  const cnPrimary = usesCnEdgePrimary() || (cands[0] && cands[0].startsWith(CN_EDGE_ORIGIN + "/"));
  const hedgeMs = cnPrimary
    ? (!item.s || item.s <= 2.0 ? 1500 : 2500)
    : (!item.s || item.s <= 2.0 ? 900 : 1400);

  const prom = (async () => {
    if (cands.length >= 2) {
      try {
        const buf = await fetchHedgedPair(cands[0], cands[1], onProgress, hedgeMs, expectedBytes);
        if (buf && buf.byteLength > 0) return buf;
      } catch {}
      for (const cand of cands.slice(2)) {
        try {
          const buf = await fetchStreamWithProgress(cand, onProgress, null, null, expectedBytes);
          if (buf && buf.byteLength > 0) return buf;
        } catch {}
      }
      return null;
    }
    for (const cand of cands) {
      try {
        const buf = await fetchStreamWithProgress(cand, onProgress, null, null, expectedBytes);
        if (buf && buf.byteLength > 0) return buf;
      } catch {}
    }
    return null;
  })();

  if (key && (!item.s || item.s <= 12.0)) {
    _fileBufCache.set(key, prom);
    while (_fileBufCache.size > FILE_BUF_CACHE_MAX) {
      const oldest = _fileBufCache.keys().next().value;
      _fileBufCache.delete(oldest);
    }
    prom.then((res) => {
      if (!res && _fileBufCache.get(key) === prom) _fileBufCache.delete(key);
    });
  }
  return prom;
}

let _bgPdfDecodeInFlight = false;
const _bgPdfDecodedSet = new Set();
const _bgPdfDecodePromises = new Map();
let _bgDocxDecodeInFlight = false;
const _bgDocxDecodedSet = new Set();
const _bgDocxDecodePromises = new Map();

function prewarmPdfDoc(item) {
  if (!item || !item.p || item.r || item.k !== "pdf") return;
  if (_pdfDocCache.has(item.p) || _bgPdfDecodedSet.has(item.p) || _bgPdfDecodeInFlight) return;
  const isMob = window.innerWidth <= 960;
  const maxDecodeMb = usesCnEdgePrimary() ? (isMob ? 3.0 : 6.0) : (isMob ? 1.5 : 3.0);
  if (item.s && item.s > maxDecodeMb) return;
  const vm = document.getElementById("viewerModal");
  if (vm && !vm.classList.contains("hidden")) return;

  _bgPdfDecodeInFlight = true;
  _bgPdfDecodedSet.add(item.p);
  const prom = Promise.all([ensurePdfJs().catch(() => null), fetchBufferSmart(item, null, false).catch(() => null)])
    .then(async ([pdfjsLib, buf]) => {
      const m = document.getElementById("viewerModal");
      const userOpeningThis = pdfState.currentItem && pdfState.currentItem.p === item.p;
      if (!pdfjsLib || !buf || !buf.byteLength) return;
      if (m && !m.classList.contains("hidden") && !userOpeningThis) return;
      if (_pdfDocCache.has(item.p)) return;
      const task = pdfjsLib.getDocument({
        data: new Uint8Array(buf.slice(0)),
        ...getPdfCmapOpts(),
      });
      const doc = await task.promise;
      if (_pdfDocCache.has(item.p)) {
        try { doc.destroy(); } catch {}
        return;
      }
      const firstPage = await doc.getPage(1);
      const baseVp = firstPage.getViewport({ scale: 1.0 });
      cachePdfDoc(item.p, { doc, baseWidth: baseVp.width, baseHeight: baseVp.height, firstPage });
    })
    .catch(() => {})
    .finally(() => {
      _bgPdfDecodeInFlight = false;
      _bgPdfDecodePromises.delete(item.p);
    });
  _bgPdfDecodePromises.set(item.p, prom);
}

function prewarmDocxDoc(item) {
  if (!item || !item.p || item.r || item.k !== "doc") return;
  if (!(item.n || "").toLowerCase().endsWith(".docx")) return;
  if (item.s && item.s > 3.0) return;
  const isMobile = window.innerWidth <= 960;
  const domCacheKey = `${item.p}|${isMobile ? "m" : "d"}`;
  if (_docxDomCache.has(domCacheKey) || _bgDocxDecodedSet.has(domCacheKey) || _bgDocxDecodeInFlight) return;
  const vm = document.getElementById("viewerModal");
  if (vm && !vm.classList.contains("hidden")) return;

  _bgDocxDecodeInFlight = true;
  _bgDocxDecodedSet.add(domCacheKey);
  const prom = Promise.all([ensureDocxPreview().catch(() => null), fetchBufferSmart(item, null, true).catch(() => null)])
    .then(async ([docxLib, buf]) => {
      const m = document.getElementById("viewerModal");
      const userOpeningThis = pdfState.currentItem && pdfState.currentItem.p === item.p;
      if (!docxLib || !buf || !buf.byteLength) return;
      if (m && !m.classList.contains("hidden") && !userOpeningThis) return;
      if (_docxDomCache.has(domCacheKey)) return;
      const stage = document.createElement("div");
      stage.className = "docx-stage";
      const [, hasMath] = await Promise.all([
        docxLib.renderAsync(buf.slice(0), stage, null, {
          className: "docx-page",
          inWrapper: true,
          ignoreWidth: isMobile,
          ignoreHeight: isMobile,
          breakPages: !isMobile,
          useBase64URL: false,
        }),
        detectDocxOmmlMath(buf),
      ]);
      if (isMobile) {
        stage.querySelectorAll("section, article").forEach((el) => {
          el.style.width = "100%";
          el.style.maxWidth = "100%";
          el.style.minWidth = "0";
          el.style.padding = "12px 10px";
          el.style.margin = "0 0 10px 0";
          el.style.boxSizing = "border-box";
        });
        stage.querySelectorAll("img").forEach((img) => {
          img.style.maxWidth = "100%";
          img.style.width = "100%";
          img.style.height = "auto";
          let p = img.parentElement;
          for (let depth = 0; p && depth < 3 && p !== stage; depth++, p = p.parentElement) {
            if (p.style && p.style.width) p.style.width = "auto";
            if (p.style && p.style.height) p.style.height = "auto";
            if (p.style) p.style.maxWidth = "100%";
          }
        });
      }
      _docxDomCache.set(domCacheKey, { stage: stage.cloneNode(true), hasMath });
      while (_docxDomCache.size > DOCX_CACHE_MAX) {
        const oldest = _docxDomCache.keys().next().value;
        _docxDomCache.delete(oldest);
      }
    })
    .catch(() => {})
    .finally(() => {
      _bgDocxDecodeInFlight = false;
      _bgDocxDecodePromises.delete(domCacheKey);
    });
  _bgDocxDecodePromises.set(domCacheKey, prom);
}

function prefetchPreview(item, eagerDecode = false) {
  if (!item || !item.p || item.r) return;
  const lower = (item.n || "").toLowerCase();
  const already = _prefetchedPaths.has(item.p);
  if (!already) {
    _prefetchedPaths.add(item.p);
    if (isHtmlItem(item)) {
      fetchBufferSmart(item, null, true).catch(() => {});
    } else if (item.k === "pdf") {
      ensurePdfJs().catch(() => {});
      const isMob = window.innerWidth <= 960;
      const cnFast = usesCnEdgePrimary();
      const singleLim = cnFast ? (isMob ? 4.0 : 8.0) : (isMob ? 1.5 : 3.0);
      if (!item.s || item.s <= singleLim) {
        fetchBufferSmart(item, null, false).catch(() => {});
      } else if (!cnFast) {
        fetch(getFastEdgeUrl(item), { headers: { Range: "bytes=0-524287" }, priority: "low" }).catch(() => {});
      }
    } else if (item.k === "doc" && lower.endsWith(".docx")) {
      ensureDocxPreview().catch(() => {});
      fetchBufferSmart(item, null, true).catch(() => {});
    } else if (item.k === "ppt" || item.k === "doc" || item.k === "xls") {
      preconnectOfficeOnce();
    } else if (item.k === "img") {
      const img = new Image();
      img.src = getFastEdgeUrl(item);
    } else if (item.k === "code" && (!item.s || item.s <= 1.5)) {
      fetchBufferSmart(item, null, false).catch(() => {});
    }
  }
  if (eagerDecode) {
    if (item.k === "pdf") prewarmPdfDoc(item);
    else if (item.k === "doc" && lower.endsWith(".docx")) prewarmDocxDoc(item);
  }
}

function kindLabel(k, name = "") {
  const low = String(name || "").toLowerCase();
  if (/\.(html?|xhtml)$/i.test(low)) return "HTML";
  if (low.endsWith(".rar")) return "RAR";
  if (low.endsWith(".7z")) return "7Z";
  if (low.endsWith(".tar.gz") || low.endsWith(".tgz")) return "TAR";
  const map = {
    pdf: "PDF",
    ppt: "PPT",
    doc: "DOC",
    xls: "XLS",
    code: "CODE",
    img: "IMG",
    zip: "ZIP",
    other: "FILE",
  };
  return map[k] || "FILE";
}

// Toast helper
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3600);
}

// Embedded tiny 2.2KB-gzipped curriculum core for 0ms instant first paint (no waiting for 511KB catalog.json!)
const CORE_CATALOG = {"repo":"shantu246/whu-eis-open-source","branch":"main","releaseTag":"v1.0-large-files","rev":"25d169f","guide":[{"n":"2014级学习心得整理前言_吕燮东.pdf","b":"指南","k":"pdf","s":0.14,"len":144236,"p":"00-培养方案与指南/2014级学习心得整理前言_吕燮东.pdf"},{"n":"2026版电子信息类培养方案.pdf","b":"指南","k":"pdf","s":2.49,"p":"00-培养方案与指南/2026版电子信息类培养方案.pdf","len":2607496},{"n":"AI试点班生存指南(wweiyi).pdf","b":"指南","k":"pdf","s":0.25,"p":"00-培养方案与指南/AI试点班生存指南(wweiyi).pdf"},{"n":"AI试点班课程时间线与知识树(wweiyi).md","b":"指南","k":"code","s":0.03,"p":"00-培养方案与指南/AI试点班课程时间线与知识树(wweiyi).md"},{"n":"电子信息学院2026届推免综合素质测评及学术活动加分指导意见.pdf","b":"指南","k":"pdf","s":0.24,"p":"00-培养方案与指南/电子信息学院2026届推免综合素质测评及学术活动加分指导意见.pdf"},{"n":"电子信息学院培养方案要点.md","b":"指南","k":"code","s":0.0,"p":"00-培养方案与指南/电子信息学院培养方案要点.md"},{"n":"实验报告模板.doc","b":"模板","k":"doc","s":0.09,"p":"00-培养方案与指南/通用实验报告模板/实验报告模板.doc"},{"n":"“AI+PPT制作”实验报告模板.doc","b":"模板","k":"doc","s":0.54,"p":"00-培养方案与指南/通用实验报告模板/补充资料/“AI+PPT制作”实验报告模板.doc"},{"n":"实验报告模板20230624.doc","b":"模板","k":"doc","s":0.11,"p":"00-培养方案与指南/通用实验报告模板/补充资料/实验报告模板20230624.doc"},{"n":"武汉大学教学实验报告模板-A4-g.doc","b":"模板","k":"doc","s":0.04,"p":"00-培养方案与指南/通用实验报告模板/补充资料/武汉大学教学实验报告模板-A4-g.doc"},{"n":"武汉大学教学实验报告模板-A4.doc","b":"模板","k":"doc","s":0.04,"p":"00-培养方案与指南/通用实验报告模板/补充资料/武汉大学教学实验报告模板-A4.doc"},{"n":"物理演示实验报告模版.doc","b":"模板","k":"doc","s":1.96,"p":"00-培养方案与指南/通用实验报告模板/补充资料/物理演示实验报告模版.doc"}],"semesters":[{"id":"01-大一上","label":"大一上","short":"大一上","courses":[{"id":"01-大一上/电工电子实验","name":"电工电子实验","cat":"专必","cr":"1.0","fc":8,"lc":0},{"id":"01-大一上/高数B1","name":"高数B1","cat":"公必","cr":"5.0","fc":84,"lc":1},{"id":"01-大一上/线代A","name":"线代A","cat":"公必","cr":"3.0","fc":33,"lc":1},{"id":"01-大一上/C++程序设计","name":"C++程序设计","cat":"公必","cr":"4.0","fc":220,"lc":1},{"id":"01-大一上/大学英语1","name":"大学英语1","cat":"公必","cr":"3.0","fc":8,"lc":0},{"id":"01-大一上/思修","name":"思修","cat":"公必","cr":"2.5","fc":4,"lc":0},{"id":"01-大一上/军理","name":"军理","cat":"公必","cr":"4.0","fc":3,"lc":0},{"id":"01-大一上/国安与四史","name":"国安与四史","cat":"公必","cr":"3.0","fc":2,"lc":0},{"id":"01-大一上/通识与选修","name":"通识与选修","cat":"公选","cr":"6.0","fc":16,"lc":0}]},{"id":"02-大一下","label":"大一下（含暑1）","short":"大一下","courses":[{"id":"02-大一下/数字系统基础-数电","name":"数字系统基础-数电","cat":"专必","cr":"3.5","fc":863,"lc":6},{"id":"02-大一下/暑1-程序设计实践","name":"暑1-程序设计实践","cat":"专必","cr":"2.0","fc":185,"lc":0},{"id":"02-大一下/暑1-工程训练-SmartCar","name":"暑1-工程训练-SmartCar","cat":"专选","cr":"1.0","fc":70,"lc":0},{"id":"02-大一下/算法与数据","name":"算法与数据","cat":"专选","cr":"3.0","fc":25,"lc":0},{"id":"02-大一下/空间科学概论","name":"空间科学概论","cat":"专选","cr":"2.0","fc":0,"lc":0},{"id":"02-大一下/工程制图与CAD","name":"工程制图与CAD","cat":"专选","cr":"2.0","fc":0,"lc":0},{"id":"02-大一下/高数B2","name":"高数B2","cat":"公必","cr":"5.0","fc":38,"lc":0},{"id":"02-大一下/大物A上","name":"大物A上","cat":"公必","cr":"4.0","fc":50,"lc":15},{"id":"02-大一下/马原","name":"马原","cat":"公必","cr":"2.5","fc":8,"lc":0},{"id":"02-大一下/史纲","name":"史纲","cat":"公必","cr":"2.5","fc":3,"lc":0},{"id":"02-大一下/大学英语2","name":"大学英语2","cat":"公必","cr":"3.0","fc":5,"lc":0},{"id":"02-大一下/心理健康","name":"心理健康","cat":"公必","cr":"2.0","fc":2,"lc":0},{"id":"02-大一下/自然科学经典导引","name":"自然科学经典导引","cat":"公必","cr":"2.0","fc":0,"lc":0}]},{"id":"03-大二上","label":"大二上","short":"大二上","courses":[{"id":"03-大二上/电子线路-模电","name":"电子线路-模电","cat":"专必","cr":"5.0","fc":337,"lc":4},{"id":"03-大二上/数学物理方法","name":"数学物理方法","cat":"专必","cr":"3.5","fc":223,"lc":7},{"id":"03-大二上/工程随机数学","name":"工程随机数学","cat":"专必","cr":"3.0","fc":223,"lc":4},{"id":"03-大二上/电工电子工程训练","name":"电工电子工程训练","cat":"专必","cr":"2.0","fc":2,"lc":0},{"id":"03-大二上/人工智能导论","name":"人工智能导论","cat":"专必","cr":"2.0","fc":16,"lc":0},{"id":"03-大二上/大物A下","name":"大物A下","cat":"公必","cr":"4.0","fc":272,"lc":4},{"id":"03-大二上/大物实验","name":"大物实验","cat":"公必","cr":"2.0","fc":35,"lc":0},{"id":"03-大二上/毛概","name":"毛概","cat":"公必","cr":"2.5","fc":45,"lc":1},{"id":"03-大二上/思政实践与劳动教育","name":"思政实践与劳动教育","cat":"公必","cr":"4.0","fc":0,"lc":0}]},{"id":"04-大二下","label":"大二下（含暑2）","short":"大二下","courses":[{"id":"04-大二下/信号与系统","name":"信号与系统","cat":"专必","cr":"3.5","fc":347,"lc":6},{"id":"04-大二下/微机原理与接口","name":"微机原理与接口","cat":"专必","cr":"2.5","fc":185,"lc":1},{"id":"04-大二下/电磁场理论","name":"电磁场理论","cat":"专必","cr":"3.0","fc":152,"lc":2},{"id":"04-大二下/高频电子线路","name":"高频电子线路","cat":"专必","cr":"3.0","fc":113,"lc":1},{"id":"04-大二下/传感器技术","name":"传感器技术","cat":"专必","cr":"2.0","fc":55,"lc":0},{"id":"04-大二下/最优化方法","name":"最优化方法","cat":"专必","cr":"2.0","fc":89,"lc":0},{"id":"04-大二下/电波传播","name":"电波传播","cat":"专必","cr":"2.5","fc":0,"lc":0},{"id":"04-大二下/应用光学与精密机械","name":"应用光学与精密机械","cat":"专必","cr":"5.5","fc":3,"lc":0},{"id":"04-大二下/计算机系统","name":"计算机系统","cat":"专必","cr":"3.0","fc":138,"lc":0},{"id":"04-大二下/互联网基础","name":"互联网基础","cat":"专选","cr":"2.0","fc":5,"lc":1},{"id":"04-大二下/暑2-专业选修模块","name":"暑2-专业选修模块","cat":"专选","cr":"2.0","fc":3,"lc":0},{"id":"04-大二下/习概","name":"习概","cat":"公必","cr":"3.0","fc":4,"lc":0}]},{"id":"05-大三上","label":"大三上","short":"大三上","courses":[{"id":"05-大三上/数字信号处理-DSP","name":"数字信号处理-DSP","cat":"专必","cr":"3.0","fc":67,"lc":9},{"id":"05-大三上/通信原理","name":"通信原理","cat":"专必","cr":"3.0","fc":82,"lc":3},{"id":"05-大三上/通信原理实验","name":"通信原理实验","cat":"专必","cr":"1.0","fc":7,"lc":0},{"id":"05-大三上/单片机-微处理器","name":"单片机-微处理器","cat":"专必","cr":"2.5","fc":796,"lc":2},{"id":"05-大三上/信息论基础","name":"信息论基础","cat":"专必","cr":"2.5","fc":31,"lc":1},{"id":"05-大三上/自动控制原理","name":"自动控制原理","cat":"专必","cr":"2.5","fc":10,"lc":0},{"id":"05-大三上/原子物理与量子力学","name":"原子物理与量子力学","cat":"专必","cr":"3.5","fc":5,"lc":0},{"id":"05-大三上/信号与通信实验","name":"信号与通信实验","cat":"专必","cr":"1.0","fc":1,"lc":0},{"id":"05-大三上/微波技术与电动力学","name":"微波技术与电动力学","cat":"专必","cr":"3.5","fc":0,"lc":0},{"id":"05-大三上/波动光学","name":"波动光学","cat":"专必","cr":"2.0","fc":0,"lc":0},{"id":"05-大三上/机器学习与AI实践","name":"机器学习与AI实践","cat":"专必","cr":"3.0","fc":68,"lc":0},{"id":"05-大三上/集成电路设计","name":"集成电路设计","cat":"专选","cr":"4.0","fc":55,"lc":1},{"id":"05-大三上/光通信技术","name":"光通信技术","cat":"专选","cr":"2.5","fc":7,"lc":0},{"id":"05-大三上/光电系统综合设计与训练","name":"光电系统综合设计与训练","cat":"专选","cr":"2.0","fc":19,"lc":0},{"id":"05-大三上/科学计算方法","name":"科学计算方法","cat":"专选","cr":"3.0","fc":72,"lc":1},{"id":"05-大三上/电子系统综合设计","name":"电子系统综合设计","cat":"专选","cr":"2.0","fc":1,"lc":0},{"id":"05-大三上/测控电路与误差理论","name":"测控电路与误差理论","cat":"专选","cr":"2.0","fc":0,"lc":0}]},{"id":"06-大三下","label":"大三下（含暑3）","short":"大三下","courses":[{"id":"06-大三下/电信网原理及综合实践","name":"电信网原理及综合实践","cat":"专必","cr":"3.0","fc":23,"lc":1},{"id":"06-大三下/天线原理","name":"天线原理","cat":"专必","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/射频电路","name":"射频电路","cat":"专必","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/深度学习","name":"深度学习","cat":"专必","cr":"2.0","fc":31,"lc":0},{"id":"06-大三下/光电检测与实验","name":"光电检测与实验","cat":"专必","cr":"4.0","fc":0,"lc":0},{"id":"06-大三下/计算机网络","name":"计算机网络","cat":"专选","cr":"3.0","fc":1,"lc":0},{"id":"06-大三下/无线通信","name":"无线通信","cat":"专选","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/数字图像处理","name":"数字图像处理","cat":"专选","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/语音信号处理","name":"语音信号处理","cat":"专选","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/嵌入式系统设计","name":"嵌入式系统设计","cat":"专选","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/雷达原理与GNSS","name":"雷达原理与GNSS","cat":"专选","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/集成电路综合训练","name":"集成电路综合训练","cat":"专选","cr":"2.0","fc":0,"lc":0},{"id":"06-大三下/激光与光电子选修","name":"激光与光电子选修","cat":"专选","cr":"2.5","fc":0,"lc":0},{"id":"06-大三下/图像处理与机器视觉","name":"图像处理与机器视觉","cat":"专选","cr":"3.0","fc":0,"lc":0},{"id":"06-大三下/多核并行编程","name":"多核并行编程","cat":"专选","cr":"3.0","fc":56,"lc":0},{"id":"06-大三下/电子与通信专业实践","name":"电子与通信专业实践","cat":"专选","cr":"2.0","fc":0,"lc":0},{"id":"06-大三下/人工智能研究实践","name":"人工智能研究实践","cat":"专选","cr":"2.0","fc":0,"lc":0},{"id":"06-大三下/软件构造基础","name":"软件构造基础","cat":"专选","cr":"2.0","fc":0,"lc":0}]},{"id":"07-大四上","label":"大四上","short":"大四上","courses":[{"id":"07-大四上/企业实习","name":"企业实习","cat":"专必","cr":"1.0","fc":0,"lc":0},{"id":"07-大四上/科研能力训练实践","name":"科研能力训练实践","cat":"专选","cr":"2.0","fc":0,"lc":0},{"id":"07-大四上/电磁环境与仿真","name":"电磁环境与仿真","cat":"专选","cr":"3.0","fc":0,"lc":0},{"id":"07-大四上/智能系统设计实践","name":"智能系统设计实践","cat":"专选","cr":"2.0","fc":0,"lc":0},{"id":"07-大四上/跨学院选修课","name":"跨学院选修课","cat":"专选","cr":"6.0","fc":18,"lc":0}]},{"id":"08-大四下","label":"大四下","short":"大四下","courses":[{"id":"08-大四下/毕业论文（设计）","name":"毕业论文（设计）","cat":"专必","cr":"5.0","fc":0,"lc":0}]}]};

// Global State
let CATALOG = null;
let FULL_CATALOG_READY = false;
let CONTRIBUTORS = [];
let ALL_COURSES = [];
let ALL_FILES_FLAT = [];

let state = {
  mode: "home", // "home" | "course" | "guide" | "large" | "contribute"
  activeYear: localStorage.getItem("whu_eis_year") || "2024",
  activeSemId: "01-大一上",
  activeCourseId: null,
  activeFolder: null, // null = folder cards view; "课件"|"真题"|"笔记"|"实验"|"大包"
  activeSubdir: "",
  activeNoteGrade: "全部年级",
  focusAuthorId: null,
  localQuery: "",
  visibleLimit: 40,
};

// PDF.js Viewer State
let pdfState = {
  doc: null,
  page: 1,
  scale: 1.0,
  autoFitDone: false,
  continuous: true,
  thumbsOpen: false,
  currentItem: null,
  rendering: false,
  renderToken: 0,
  observer: null,
  thumbObserver: null,
  scrollBound: false,
  scrollRaf: 0,
  programmaticScrollUntil: 0,
  resizeTimer: 0,
  slots: new Map(),
  renderedPages: new Set(),
  wantedPages: new Set(),
  inFlightPages: new Set(),
  pumping: false,
  baseWidth: 595,
  baseHeight: 842,
};

let galleryState = {
  items: [],
  index: -1,
};

let CONTRIBUTORS_LOADED = false;

// ================= Initialization =================
async function loadLocalContributors() {
  try {
    const r = await fetch("./data/contributors.json?v=83");
    if (r.ok) {
      const data = await r.json();
      if (Array.isArray(data.contributors)) {
        CONTRIBUTORS = data.contributors;
        return;
      }
    }
  } catch {}
  CONTRIBUTORS = [];
}

function mergeContributorLists(localList, liveList) {
  const localById = new Map();
  const localFilePaths = new Set();
  (localList || []).forEach((c) => {
    if (c && c.id) localById.set(c.id.toLowerCase(), c);
    (c && c.notes ? c.notes : []).forEach((nb) => {
      (nb && nb.files ? nb.files : []).forEach((f) => {
        if (f && f.p) localFilePaths.add(f.p);
      });
    });
  });
  const merged = [];
  const seen = new Set();
  (liveList || []).forEach((live) => {
    if (!live || !live.id) return;
    const key = live.id.toLowerCase();
    seen.add(key);
    const loc = localById.get(key);
    // Only tag files NOT already bundled in local data as `_fromLive`, so bundled contributor PDFs keep pinned immutable SHA cache hits!
    const cleanNotes = (live.notes || []).map((nb) => ({
      ...nb,
      files: (nb.files || []).map((f) =>
        f && f.p && localFilePaths.has(f.p) ? { ...f, _fromLive: false } : { ...f, _fromLive: true }
      ),
    }));
    if (!loc) {
      merged.push({ ...live, notes: cleanNotes });
      return;
    }
    const useLocalAvatar =
      loc.avatar &&
      loc.avatar.startsWith("./assets/avatars/") &&
      (!live.avatar || /^https?:\/\//i.test(live.avatar) || loc.avatar.includes("?v="));
    merged.push({
      ...loc,
      ...live,
      avatar: useLocalAvatar ? loc.avatar : live.avatar || loc.avatar,
      roleLabel: live.roleLabel || loc.roleLabel,
      homepageLabel: live.homepageLabel || loc.homepageLabel,
      extraBadges: Array.isArray(live.extraBadges) && live.extraBadges.length ? live.extraBadges : loc.extraBadges,
      extraLinks: Array.isArray(live.extraLinks) && live.extraLinks.length ? live.extraLinks : loc.extraLinks,
      notes: cleanNotes.length >= (loc.notes || []).length ? cleanNotes : loc.notes,
    });
  });
  (localList || []).forEach((loc) => {
    if (loc && loc.id && !seen.has(loc.id.toLowerCase())) {
      merged.push(loc);
    }
  });
  return merged;
}

function indexContributorFiles() {
  ALL_FILES_FLAT = ALL_FILES_FLAT.filter((x) => !x._isPersonal);
  CONTRIBUTORS.forEach((author) => {
    (author.notes || []).forEach((nBlock) => {
      const c = ALL_COURSES.find((x) => x.id === nBlock.course);
      (nBlock.files || []).forEach((f) => {
        ALL_FILES_FLAT.push({
          ...f,
          _isPersonal: true,
          b: "笔记",
          courseId: nBlock.course,
          courseName: c ? c.name : nBlock.course.split("/").pop(),
          semId: c ? c.semId : nBlock.course.split("/")[0],
          searchKey: `${c ? c.name : ""} ${author.name} ${author.grade || ""} 个人笔记 ${nBlock.title || ""} ${f.n}`.toLowerCase(),
        });
      });
    });
  });
}

function refreshLiveContributorsInBackground() {
  fetch(`${EDGE_PROXY_ORIGIN}/api/file?path=contributors.json`)
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (!data || !Array.isArray(data.contributors) || !data.contributors.length) return;
      data.contributors.forEach((a) => {
        (a.notes || []).forEach((nb) => {
          (nb.files || []).forEach((f) => {
            f._fromLive = true;
          });
        });
      });
      const merged = mergeContributorLists(CONTRIBUTORS, data.contributors);
      const oldSig = JSON.stringify(CONTRIBUTORS);
      const newSig = JSON.stringify(merged);
      if (oldSig !== newSig) {
        CONTRIBUTORS = merged;
        indexContributorFiles();
        if (state.mode === "contribute" || state.mode === "contributor" || (state.mode === "course" && state.activeFolder === "笔记")) {
          handleHashRoute();
        }
      }
    })
    .catch(() => {});
}

function hydrateCoreCatalog() {
  CATALOG = {
    repo: CORE_CATALOG.repo,
    branch: CORE_CATALOG.branch,
    releaseTag: CORE_CATALOG.releaseTag,
    rev: CORE_CATALOG.rev,
    guide: CORE_CATALOG.guide || [],
    semesters: CORE_CATALOG.semesters.map((s) => ({
      id: s.id,
      label: s.label,
      short: s.short,
      courses: s.courses.map((c) => ({
        id: c.id,
        name: c.name,
        cat: c.cat,
        cr: c.cr,
        fc: c.fc || 0,
        lc: c.lc || 0,
        semId: s.id,
        semLabel: s.label,
        files: [],
        large: [],
      })),
    })),
  };
  ALL_COURSES = [];
  CATALOG.semesters.forEach((sem) => {
    sem.courses.forEach((c) => ALL_COURSES.push(c));
  });
}

function mergeFullCatalog(full) {
  if (!full || !Array.isArray(full.semesters)) return;
  CATALOG.rev = full.rev || CATALOG.rev;
  if (Array.isArray(full.guide)) CATALOG.guide = full.guide;
  if (full.competitions) CATALOG.competitions = full.competitions;

  const byId = new Map();
  ALL_COURSES.forEach((c) => byId.set(c.id, c));
  ALL_FILES_FLAT = [];

  // Put 00-培养方案与指南 documents at the front so searching "2026" surfaces 2026版电子信息类培养方案.pdf immediately!
  (CATALOG.guide || []).forEach((g) => {
    ALL_FILES_FLAT.push({
      ...g,
      courseId: "00-培养方案与指南",
      courseName: "培养方案与指南",
      semId: "00-培养方案与指南",
      searchKey: `培养方案 指南 2026 2024 模板 推免 ${g.b || ""} ${g.n}`.toLowerCase(),
    });
  });

  full.semesters.forEach((sem) => {
    sem.courses.forEach((fc) => {
      const target = byId.get(fc.id);
      if (!target) return;
      target.files = (fc.files || []).map((f) => {
        if (!f.p) {
          const bDir = BUCKET_DIR_BY_SHORT[f.b] || "01-课件讲义";
          f.p = `${target.id}/${bDir}/${f.n}`;
        }
        return f;
      });
      target.large = fc.large || [];
      target.fc = target.files.length;
      target.lc = target.large.length;

      target.files.forEach((f) => {
        ALL_FILES_FLAT.push({
          ...f,
          courseId: target.id,
          courseName: target.name,
          semId: target.semId,
          searchKey: `${target.name} ${f.b} ${f.n}`.toLowerCase(),
        });
      });
      target.large.forEach((f) => {
        ALL_FILES_FLAT.push({
          ...f,
          courseId: target.id,
          courseName: target.name,
          semId: target.semId,
          searchKey: `${target.name} 教材 大包 ${f.n}`.toLowerCase(),
        });
      });
    });
  });

  FULL_CATALOG_READY = true;
  indexContributorFiles();
}

function get2026Semesters() {
  const byId = new Map();
  ALL_COURSES.forEach((c) => byId.set(c.id, c));
  return CURRICULUM_2026.map((sem) => ({
    id: sem.id,
    label: sem.label,
    short: sem.short,
    courses: sem.courses.map((item) => {
      if (item.ref && byId.has(item.ref)) {
        const base = byId.get(item.ref);
        return {
          ...base,
          name: item.name,
          cat: item.cat,
          cr: item.cr,
          semId: sem.id,
          semLabel: sem.label,
        };
      }
      return {
        id: item.id || item.ref,
        name: item.name,
        cat: item.cat,
        cr: item.cr,
        fc: 0,
        lc: 0,
        files: [],
        large: [],
        semId: sem.id,
        semLabel: sem.label,
      };
    }),
  }));
}

function getActiveSemesters() {
  return state.activeYear === "2026" ? get2026Semesters() : CATALOG.semesters;
}

function getActiveCourses() {
  const list = [];
  getActiveSemesters().forEach((s) => s.courses.forEach((c) => list.push(c)));
  return list;
}

function findCourseForRoute(cid) {
  const activeHit = getActiveCourses().find((c) => c.id === cid);
  if (activeHit) return activeHit;
  const repoHit = ALL_COURSES.find((c) => c.id === cid);
  if (repoHit) return repoHit;
  for (const s of get2026Semesters()) {
    const c26 = s.courses.find((c) => c.id === cid);
    if (c26) return c26;
  }
  return null;
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").then((reg) => {
        if (reg && reg.update) reg.update().catch(() => {});
      }).catch(() => {});
    }, { once: true });
  }
}

const LOADED_SEMS = new Set();
const SEM_PROMISES = new Map();

async function fetchJsonRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return await r.json();
    } catch {}
    if (i < retries - 1) await new Promise((res) => setTimeout(res, 250 * (i + 1)));
  }
  return null;
}

function mergeSemesterCourses(courses) {
  if (!Array.isArray(courses)) return;
  const byId = new Map();
  ALL_COURSES.forEach((c) => byId.set(c.id, c));
  courses.forEach((fc) => {
    const target = byId.get(fc.id);
    if (!target) return;
    target.files = (fc.files || []).map((f) => {
      if (!f.p) {
        const bDir = BUCKET_DIR_BY_SHORT[f.b] || "01-课件讲义";
        f.p = `${target.id}/${bDir}/${f.n}`;
      }
      return f;
    });
    target.large = fc.large || [];
    target.fc = target.files.length;
    target.lc = target.large.length;
  });
}

function ensureSemesterShard(semCode) {
  if (!semCode || FULL_CATALOG_READY || LOADED_SEMS.has(semCode)) return Promise.resolve(true);
  if (SEM_PROMISES.has(semCode)) return SEM_PROMISES.get(semCode);
  const prom = fetchJsonRetry(`./data/sem/${encodeURIComponent(semCode)}.json?v=83`, 3).then((shard) => {
    if (shard && Array.isArray(shard.courses)) {
      if (shard.rev && !CATALOG.rev) CATALOG.rev = shard.rev;
      mergeSemesterCourses(shard.courses);
      LOADED_SEMS.add(semCode);
      if (state.mode === "course") {
        const c = findCourseForRoute(state.activeCourseId);
        if (c && document.getElementById("courseContentArea")) renderCourseContent(c);
      }
      return true;
    }
    return false;
  });
  SEM_PROMISES.set(semCode, prom);
  return prom;
}

let _fullCatalogPromise = null;
function ensureFullCatalogLoaded() {
  if (FULL_CATALOG_READY) return Promise.resolve(true);
  if (_fullCatalogPromise) return _fullCatalogPromise;
  _fullCatalogPromise = fetchJsonRetry("./data/catalog.json?v=83", 3).then((fullCat) => {
    if (fullCat) {
      mergeFullCatalog(fullCat);
      CATALOG.semesters.forEach((s) => LOADED_SEMS.add(s.id.split("-")[0]));
    } else {
      FULL_CATALOG_READY = true;
      indexContributorFiles();
    }
    renderSidebar();
    if (state.mode === "course") {
      const c = findCourseForRoute(state.activeCourseId);
      if (c && document.getElementById("courseContentArea")) renderCourseContent(c);
    } else if (state.mode === "large") {
      renderLargeFiles();
    } else if (state.mode === "competition") {
      handleHashRoute();
    }
    const q = document.getElementById("globalSearch")?.value || "";
    if (q.trim()) handleGlobalSearch(q);
    return true;
  });
  return _fullCatalogPromise;
}

async function init() {
  // Step 1: Instant 0ms boot from embedded 2.2KB core manifest — ZERO blank screen!
  hydrateCoreCatalog();
  bindGlobalEvents();
  updateYearPickerUI();
  renderSidebar();
  handleHashRoute();
  registerServiceWorker();

  // Step 2: Load tiny local contributors.json immediately (zero 511KB catalog contention on first PDF open!)
  loadLocalContributors().then(() => {
    CONTRIBUTORS_LOADED = true;
    indexContributorFiles();
    renderSidebar();
    if (state.mode === "contribute") {
      renderContribute();
    } else if (state.mode === "contributor") {
      handleHashRoute();
    } else if (state.mode === "course" && state.activeFolder === "笔记") {
      const c = findCourseForRoute(state.activeCourseId);
      if (c && document.getElementById("courseContentArea")) renderCourseContent(c);
    }
  });

  // Step 3: Warm PDF.js + Worker + tiny Brotli docx-preview assets into SW cache right after paint!
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 500));
  idle(() => {
    raceCdnNodes();
    ensurePdfJs().catch(() => {});
    if (IS_CN_EDGE_HOST) {
      [
        "./vendor/pdfjs/pdf.worker.min.js?v=9",
        "./vendor/docx/jszip.min.js?v=26",
        "./vendor/docx/docx-preview.min.js?v=26",
      ].forEach((u) => fetch(u, { priority: "low" }).catch(() => {}));
    }
    refreshLiveContributorsInBackground();
  });

  // [perf-patch] Load full catalog.json on demand (search / guide / large / competition), not on idle timer
  (function bindCatalogOnDemand() {
    const si = document.getElementById("globalSearch");
    if (si) {
      const load = () => { if (!FULL_CATALOG_READY) ensureFullCatalogLoaded(); };
      si.addEventListener("focus", load, { once: true });
      si.addEventListener("pointerdown", load, { once: true });
    }
  })();
}

const LOCAL_AVATARS = {
  "afterRain-2005": "./assets/avatars/afterRain-2005.webp",
  "wweiyi2004": "./assets/avatars/wweiyi2004.jpg",
  "khg6djmzk6-png": "./assets/avatars/khg6djmzk6-png.jpg",
  "relie-711": "./assets/avatars/khg6djmzk6-png.jpg",
  "Hetu-108": "./assets/avatars/Hetu-108.jpg",
  "dandelion096": "./assets/avatars/dandelion096.jpg?v=48",
  "gogelashvilishushanik-commits": "./assets/avatars/gogelashvilishushanik-commits.jpg?v=49",
  "Tr623567": "./assets/avatars/Tr623567.png",
  "shantu246": "./assets/avatars/shantu246.jpg",
  "HsukqiLee": "./assets/avatars/HsukqiLee.jpg",
  "PoissonSpot": "./assets/avatars/PoissonSpot.png?v=74",
};

function resolveAvatarUrl(avatar, id) {
  if (id && LOCAL_AVATARS[id]) return LOCAL_AVATARS[id];
  if (!avatar) return `https://github.com/${encodeURIComponent(id)}.png?size=160`;
  if (avatar.startsWith("./") || avatar.startsWith("http://") || avatar.startsWith("https://")) return avatar;
  return `${EDGE_PROXY_ORIGIN}/api/file?path=${encodeURIComponent(avatar)}`;
}

function getCourseContributors(courseId) {
  const out = [];
  CONTRIBUTORS.forEach((author) => {
    const matchedNotes = (author.notes || []).filter((nb) => nb.course === courseId);
    if (matchedNotes.length) {
      out.push({
        id: author.id,
        name: author.name || author.id,
        grade: author.grade || "往届",
        avatar: resolveAvatarUrl(author.avatar, author.id),
        github: author.github || `https://github.com/${encodeURIComponent(author.id)}`,
        notes: matchedNotes,
      });
    }
  });
  return out;
}

function updateYearPickerUI() {
  const lbl = document.getElementById("yearBtnLabel");
  if (lbl) lbl.textContent = `${state.activeYear}级`;
  document.querySelectorAll(".year-opt").forEach((opt) => {
    opt.classList.toggle("active", opt.dataset.year === state.activeYear);
  });
}

function closeYearMenu() {
  const menu = document.getElementById("yearMenu");
  const btn = document.getElementById("yearBtn");
  if (menu) menu.classList.add("hidden");
  if (btn) btn.setAttribute("aria-expanded", "false");
}

function updateTopNavActive() {
  const homeBtn = document.getElementById("homeNavBtn");
  const contribBtn = document.getElementById("contributeNavBtn");
  const guideBtn = document.getElementById("openGuideBtn");
  const largeBtn = document.getElementById("openLargeBtn");
  if (homeBtn) homeBtn.classList.toggle("active", state.mode === "home");
  if (contribBtn) contribBtn.classList.toggle("active", state.mode === "contribute" || state.mode === "contributor");
  if (guideBtn) guideBtn.classList.toggle("active", state.mode === "guide");
  if (largeBtn) largeBtn.classList.toggle("active", state.mode === "large");
}

function buildCourseHash(cid, folder = null, sub = "") {
  const qs = new URLSearchParams();
  if (folder) qs.set("folder", folder);
  if (sub) qs.set("sub", sub);
  const q = qs.toString();
  return `#/course/${encodeURIComponent(cid)}${q ? "?" + q : ""}`;
}

function renderYearBannerHtml() {
  const info = CURRICULUM_YEARS[state.activeYear] || CURRICULUM_YEARS["2024"];
  if (info.ready) return "";
  return `
    <div class="year-banner">
      <span>📅 ${escapeHtml(info.label)}：${escapeHtml(info.note)}</span>
      <a href="#/contribute" class="act-btn act-download">去补充方案</a>
    </div>`;
}

// ================= Routing =================
function navigateHash(hash) {
  if (window.location.hash === hash) {
    handleHashRoute();
  } else {
    window.location.hash = hash;
  }
}

function handleHashRoute() {
  const raw = decodeURIComponent(window.location.hash || "#/");
  closeMobileSidebar();
  closeYearMenu();
  if (window._keepViewerOnce) {
    window._keepViewerOnce = false;
  } else {
    const vm = document.getElementById("viewerModal");
    if (vm && !vm.classList.contains("hidden")) closeViewer();
  }

  if (raw === "#/" || raw === "" || raw === "#") {
    state.mode = "home";
    state.activeCourseId = null;
    updateTopNavActive();
    renderSidebar();
    renderHome();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (raw === "#/contribute") {
    state.mode = "contribute";
    state.activeCourseId = null;
    updateTopNavActive();
    renderSidebar();
    renderContribute();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (raw.startsWith("#/contributor/")) {
    const aid = decodeURIComponent(raw.slice("#/contributor/".length).split("?")[0]);
    state.mode = "contributor";
    state.activeCourseId = null;
    updateTopNavActive();
    renderSidebar();
    renderContributorProfile(aid);
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (raw === "#/friends") {
    state.mode = "friends";
    state.activeCourseId = null;
    updateTopNavActive();
    renderSidebar();
    renderFriends();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (raw === "#/competitions" || raw.startsWith("#/competitions?")) {
    const qs = new URLSearchParams(raw.split("?")[1] || "");
    state.mode = "competitions";
    state.activeCourseId = null;
    updateTopNavActive();
    renderSidebar();
    renderCompetitions(qs.get("tier") || "全部");
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (raw.startsWith("#/competition/")) {
    const compId = raw.slice("#/competition/".length).split("?")[0];
    const comp = ALL_COMPETITIONS.find((x) => x.id === compId);
    if (comp) {
      state.mode = "competition";
      state.activeCourseId = null;
      updateTopNavActive();
      renderSidebar();
      renderCompetition(comp);
      ensureFullCatalogLoaded();
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
  }
  if (raw === "#/guide") {
    state.mode = "guide";
    state.activeCourseId = null;
    updateTopNavActive();
    renderSidebar();
    renderGuide();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (raw === "#/large") {
    state.mode = "large";
    state.activeCourseId = null;
    updateTopNavActive();
    renderSidebar();
    renderLargeFiles();
    ensureFullCatalogLoaded();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  if (raw.startsWith("#/course/")) {
    const rest = raw.slice("#/course/".length);
    const [cidPart, queryPart] = rest.split("?");
    const course = findCourseForRoute(cidPart);
    if (course) {
      const qs = new URLSearchParams(queryPart || "");
      const sameCourse =
        state.mode === "course" &&
        state.activeCourseId === course.id &&
        state._renderedYear === state.activeYear;
      state.mode = "course";
      state._renderedYear = state.activeYear;
      state.activeSemId = course.semId;
      state.activeCourseId = course.id;
      state.activeFolder = qs.get("folder") || null;
      state.activeSubdir = qs.get("sub") || "";
      state.activeNoteGrade = "全部年级";
      state.focusAuthorId = qs.get("author") || null;
      state.localQuery = "";
      state.visibleLimit = 40;
      const localInput = document.getElementById("localFilter");
      if (sameCourse && localInput) localInput.value = "";
      updateTopNavActive();
      if (sameCourse && document.getElementById("courseContentArea")) {
        renderCourseContent(course);
      } else {
        renderSidebar();
        renderCourse(course);
      }
      if (state.focusAuthorId) {
        setTimeout(() => focusAuthorSection(state.focusAuthorId), 120);
      } else if (!sameCourse) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      return;
    }
  }
  state.mode = "home";
  updateTopNavActive();
  renderHome();
  window.scrollTo({ top: 0, behavior: "instant" });
}

// ================= Sidebar =================
function renderSidebar() {
  const sems = getActiveSemesters();
  const tabsEl = document.getElementById("semesterTabs");
  tabsEl.innerHTML = sems
    .map(
      (s) => `
      <button type="button" class="sem-tab ${s.id === state.activeSemId ? "active" : ""}" data-sem="${escapeHtml(s.id)}">
        ${escapeHtml(s.short)}
      </button>`
    )
    .join("");

  tabsEl.querySelectorAll(".sem-tab").forEach((btn) => {
    btn.addEventListener("pointerenter", () => {
      const code = (btn.dataset.sem || "").split("-")[0];
      if (code) ensureSemesterShard(code);
    }, { once: true });
    btn.addEventListener("click", () => {
      state.activeSemId = btn.dataset.sem;
      const code = (btn.dataset.sem || "").split("-")[0];
      if (code) ensureSemesterShard(code);
      renderSidebar();
    });
  });

  const sem = sems.find((s) => s.id === state.activeSemId) || sems[0];
  const order = ["专必", "专选", "公必", "公选"];
  const navEl = document.getElementById("courseNav");

  navEl.innerHTML = order
    .map((cat) => {
      const list = sem.courses.filter((c) => c.cat === cat);
      if (!list.length) return "";
      const buttons = list
        .map((c) => {
          const hasData = (c.fc || c.files.length) > 0 || (c.lc || c.large.length) > 0 || getCourseContributors(c.id).length > 0;
          const active = state.mode === "course" && state.activeCourseId === c.id;
          return `
            <button type="button" class="course-btn ${active ? "active" : ""}" data-cid="${escapeHtml(c.id)}">
              <span>${escapeHtml(c.name)}</span>
              <span class="course-dot ${hasData ? "" : "empty"}" title="${hasData ? "已收录资料" : "待补充"}"></span>
            </button>`;
        })
        .join("");
      return `
        <div class="cat-group">
          <span class="cat-label cat-${cat}">${cat}</span>
          ${buttons}
        </div>`;
    })
    .join("");

  navEl.querySelectorAll(".course-btn").forEach((btn) => {
    btn.addEventListener("pointerenter", () => {
      const cid = btn.dataset.cid || "";
      if (!cid.startsWith("2026/")) {
        const code = (cid.split("/")[0] || "").split("-")[0];
        if (code) ensureSemesterShard(code);
      }
    }, { once: true });
    btn.addEventListener("click", () => {
      navigateHash(`#/course/${encodeURIComponent(btn.dataset.cid)}`);
    });
  });

  const activeCourseBtn = navEl.querySelector(".course-btn.active");
  if (activeCourseBtn) {
    activeCourseBtn.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
}

// ================= Home View =================
function renderHome() {
  const stage = document.getElementById("mainStage");
  const semCards = getActiveSemesters()
    .map((sem) => {
      const chips = sem.courses
        .map(
          (c) => `
          <button type="button" class="mini-course-chip cat-${c.cat}" data-cid="${escapeHtml(c.id)}">
            ${escapeHtml(c.name)}
          </button>`
        )
        .join("");
      return `
        <div class="sem-bento">
          <div class="sem-bento-title">
            <span>${escapeHtml(sem.label)}</span>
          </div>
          <div class="chip-wrap">${chips}</div>
        </div>`;
    })
    .join("");

  const compHomeCard = `
    <div class="sem-bento">
      <div class="sem-bento-title">
        <span>🏆 学科竞赛</span>
      </div>
      <div class="chip-wrap">
        ${COMPETITION_GROUPS.map(
          (g) => `
          <button type="button" class="mini-course-chip ${g.tagCls}" data-comp-tier="${escapeHtml(g.code)}">
            ${escapeHtml(g.tier)}
          </button>`
        ).join("")}
        <button type="button" id="openCompPolicyBtn" class="mini-course-chip comp-policy-chip">📄 推免加分细则</button>
      </div>
    </div>`;

  stage.innerHTML = `
    ${renderYearBannerHtml()}
    <section class="bento-card home-hero">
      <div class="hero-copy">
        <h1>WHU · EIS 开源共创</h1>
        <p>武汉大学电子信息学院本科课程共享资料站，依据培养方案覆盖大一至大四完整课程，支持全站秒搜、PDF 在线逐页阅览、高速下载以及按课程评价与讨论。此举在院内前所未有，我们希望，当大家学有余力时，能把新版老师的课件 PPT、课堂笔记与复习题通过右上角「成为贡献者」接力分享出来，延续这份正向循环去帮助下一届学弟学妹，薪火相传，生生不息。</p>
        <div class="notice-pill">
          如有部分资料的作者可以联系到，我们将及时补充署名；若原作者不希望公开收录，请随时通过 GitHub Issue 或 QQ 群 1075072637 联系移除。
        </div>
        <div class="hero-actions">
          <a href="#/friends" id="homeFriendsBtn" class="friends-entry-btn">🔗 友情链接</a>
          <a href="#/competitions" id="homeCompJumpBtn" class="friends-entry-btn comp-entry-btn">🏆 学科竞赛</a>
        </div>
      </div>
      <div class="hero-visual">
        <picture>
          <source srcset="./assets/hero-banner.webp" type="image/webp" />
          <img src="./assets/hero-banner.jpg" alt="WHU-EIS 开源共创封面" width="1280" height="720" fetchpriority="high" decoding="async" />
        </picture>
      </div>
    </section>

    <section class="bento-card">
      <div class="section-heading">
        <h2>✨ 课程直达</h2>
        <div class="chip-wrap" id="homeCatFilterWrap" role="group" aria-label="按课程性质筛选">
          <button type="button" class="cat-label cat-专必 cat-filter-btn" data-home-cat="专必" title="点击仅高亮专必课程">专必</button>
          <button type="button" class="cat-label cat-专选 cat-filter-btn" data-home-cat="专选" title="点击仅高亮专选课程">专选</button>
          <button type="button" class="cat-label cat-公必 cat-filter-btn" data-home-cat="公必" title="点击仅高亮公必课程">公必</button>
          <button type="button" class="cat-label cat-公选 cat-filter-btn" data-home-cat="公选" title="点击仅高亮公选课程">公选</button>
        </div>
      </div>
      <div class="sem-grid">${semCards}${compHomeCard}</div>
    </section>
  `;

  let activeHomeCat = "";
  const homeCatBtns = stage.querySelectorAll(".cat-filter-btn[data-home-cat]");
  const homeCourseChips = stage.querySelectorAll(".mini-course-chip[data-cid]");
  homeCatBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.homeCat;
      activeHomeCat = activeHomeCat === cat ? "" : cat;
      homeCatBtns.forEach((b) => {
        b.classList.toggle("is-active", Boolean(activeHomeCat) && b.dataset.homeCat === activeHomeCat);
        b.classList.toggle("is-dim", Boolean(activeHomeCat) && b.dataset.homeCat !== activeHomeCat);
      });
      homeCourseChips.forEach((chip) => {
        chip.classList.toggle("is-dimmed", Boolean(activeHomeCat) && !chip.classList.contains(`cat-${activeHomeCat}`));
      });
    });
  });

  homeCourseChips.forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateHash(`#/course/${encodeURIComponent(btn.dataset.cid)}`);
    });
  });

  stage.querySelectorAll(".mini-course-chip[data-comp-tier]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateHash(`#/competitions?tier=${encodeURIComponent(btn.dataset.compTier)}`);
    });
  });

  const policyBtn = document.getElementById("openCompPolicyBtn");
  if (policyBtn) {
    policyBtn.addEventListener("click", () => openViewer(COMPETITION_POLICY_PDF));
  }
}

// ================= Course View (Folder Browser + Personal Notes Zone) =================
function renderCourse(course) {
  const stage = document.getElementById("mainStage");

  stage.innerHTML = `
    ${renderYearBannerHtml()}
    <section class="bento-card course-hero">
      <div class="course-hero-left">
        <h1>${escapeHtml(course.name)}</h1>
        <span class="big-tag cat-${course.cat}">${course.cat}</span>
        <span class="big-tag credit-tag">${escapeHtml(course.cr)} 学分</span>
      </div>
      <button type="button" class="primary-btn" id="jumpReviewBtn">💬 课程与老师评价</button>
    </section>

    <section class="bento-card">
      <div class="filter-bar">
        <div id="courseFolderHeader" class="section-heading" style="margin:0;">
          <h2>📂 资料分类</h2>
        </div>
        <input id="localFilter" class="local-filter" type="search" placeholder="筛选本课文件…" value="${escapeHtml(state.localQuery)}" />
      </div>
      <div id="courseContentArea"></div>
    </section>

    <section id="course-reviews" class="bento-card giscus-card">
      <div class="section-heading">
        <h2>💬 课程与任课老师评价</h2>
        <a class="secondary-btn" href="https://github.com/${GISCUS_CONFIG.repo}/discussions" target="_blank" rel="noopener">前往 Discussions</a>
      </div>
      <div class="giscus-tip">
        欢迎用 GitHub 账号在这里客观分享 <b>${escapeHtml(course.name)}</b> 的学习重点、考核方式、给分特点与任课老师评价，帮学弟学妹少走弯路。
      </div>
      <div id="giscusMount"></div>
    </section>
  `;

  document.getElementById("jumpReviewBtn").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("course-reviews").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("localFilter").addEventListener("input", (e) => {
    state.localQuery = e.target.value.trim().toLowerCase();
    state.visibleLimit = 40;
    renderCourseContent(course);
  });

  renderCourseContent(course);
  // [perf-patch] lazy-mount giscus when the reviews section approaches the viewport
  (function lazyGiscus(term) {
    window.__eisGiscusTerm = term;
    if (window.__eisGiscusIO) { try { window.__eisGiscusIO.disconnect(); } catch (e) {} window.__eisGiscusIO = null; }
    const sec = document.getElementById("course-reviews");
    if (!sec || typeof IntersectionObserver === "undefined") { mountGiscus(term); return; }
    let done = false;
    const fire = () => {
      if (done) return;
      done = true;
      try { io.disconnect(); } catch (e) {}
      if (window.__eisGiscusIO === io) window.__eisGiscusIO = null;
      if (window.__eisGiscusTerm !== term) return;
      try {
        const pc = document.createElement("link");
        pc.rel = "preconnect"; pc.href = "https://giscus.app"; pc.crossOrigin = "anonymous";
        document.head.appendChild(pc);
      } catch (e) {}
      mountGiscus(term);
    };
    const io = new IntersectionObserver((es) => {
      for (const e of es) { if (e.isIntersecting) { fire(); break; } }
    }, { rootMargin: "600px 0px 0px 0px" });
    window.__eisGiscusIO = io;
    io.observe(sec);
    const btn = document.getElementById("jumpReviewBtn");
    if (btn) btn.addEventListener("click", fire, { once: true });
  })(course.id);
}

function renderCourseContent(course) {
  const area = document.getElementById("courseContentArea");
  const repoSemCode = (course.id || "").startsWith("2026/") ? "" : (course.id.split("/")[0] || "").split("-")[0];
  if (!FULL_CATALOG_READY && repoSemCode && !LOADED_SEMS.has(repoSemCode)) {
    area.innerHTML = `<div class="empty-box"><h3>正在快速加载本学期目录…</h3><p>仅需几 KB，片刻即开并自动缓存</p></div>`;
    ensureSemesterShard(repoSemCode);
    return;
  }
  const allItems = [...course.files, ...course.large];
  const contribs = getCourseContributors(course.id);

  // If user typed a search query inside the course, search across ALL folders immediately
  if (state.localQuery) {
    const contribFiles = [];
    contribs.forEach((a) => {
      a.notes.forEach((nb) => {
        (nb.files || []).forEach((f) => {
          contribFiles.push({ ...f, b: `${a.grade}·${a.name}` });
        });
      });
    });
    const matched = [...contribFiles, ...allItems].filter((it) =>
      `${it.n} ${it.b}`.toLowerCase().includes(state.localQuery)
    );
    if (!matched.length) {
      area.innerHTML = `<div class="empty-box"><h3>没找到匹配文件</h3><p>换个关键词试试吧。</p></div>`;
      return;
    }
    const extractYearScore = (it) => {
      const m = /(20[0-3]\d)/.exec(`${it.n || ""} ${it.p || ""}`);
      return m ? Number(m[1]) : 0;
    };
    matched.sort((a, b) => extractYearScore(b) - extractYearScore(a));
    const slice = matched.slice(0, state.visibleLimit);
    let mHtml = `<div class="file-list">${slice.map((it, i) => buildFileRowHtml(it, i)).join("")}</div>`;
    if (matched.length > state.visibleLimit) {
      mHtml += `<div class="load-more-wrap"><button type="button" id="loadMoreSearchBtn" class="secondary-btn">展开更多（还有 ${matched.length - state.visibleLimit} 项）</button></div>`;
    }
    area.innerHTML = mHtml;
    bindFileRowEvents(area, slice);
    const mBtn = area.querySelector("#loadMoreSearchBtn");
    if (mBtn) {
      mBtn.addEventListener("click", () => {
        state.visibleLimit += 60;
        renderCourseContent(course);
      });
    }
    return;
  }

  // Level 0: Clean Folder Card View (just like local Explorer!)
  if (!state.activeFolder) {
    const folderCards = [];
    FOLDER_META.forEach((fm) => {
      const count = fm.key === "大包"
        ? course.large.length
        : course.files.filter((f) => f.b === fm.key).length;
      const hasPersonal = fm.key === "笔记";
      if (count === 0 && !hasPersonal) return;

      folderCards.push(`
        <button type="button" class="folder-card" data-folder="${fm.key}">
          <span class="folder-ico ${fm.cls}" aria-hidden="true">${fm.icon}</span>
          <span class="folder-info">
            <span class="folder-name">${fm.title}</span>
          </span>
          <span class="folder-arrow">›</span>
        </button>
      `);
    });

    const totalCourseFiles = allItems.length + contribs.length;
    if (totalCourseFiles === 0) {
      area.innerHTML = `
        <div class="folder-grid" style="margin-bottom:14px;">${folderCards.join("")}</div>
        <div class="empty-box">
          <h3>这门课暂时还没收录资料 🪴</h3>
          <p>欢迎修读过本课的同学把课件、真题或个人笔记分享出来！</p>
          <button type="button" class="ai-prompt-btn" id="emptyAiBtn">🤖 发给你的 AI</button>
        </div>`;
      const aiBtn = document.getElementById("emptyAiBtn");
      if (aiBtn) aiBtn.addEventListener("click", () => copyText(buildAiContributePrompt(course.id), "✅ 已复制 AI 贡献指令！直接粘贴发给你的 AI 即可一键提 PR（让你的 AI 一键上传资料到仓库）"));
    } else {
      area.innerHTML = `<div class="folder-grid">${folderCards.join("")}</div>`;
    }

    area.querySelectorAll(".folder-card").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigateHash(buildCourseHash(course.id, btn.dataset.folder, ""));
      });
    });
    return;
  }

  // Level 1+: Inside a selected folder
  const fMeta = FOLDER_META.find((x) => x.key === state.activeFolder) || FOLDER_META[0];
  let html = buildBreadcrumbHtml(fMeta);

  // Special personal notes contribution section inside 03-笔记与习题!
  if (state.activeFolder === "笔记" && !state.activeSubdir) {
    html += buildPersonalNotesHtml(course, contribs);
  }

  // Gather files in current folder & support subfolder drilling
  const folderItems = state.activeFolder === "大包"
    ? course.large
    : course.files.filter((f) => f.b === state.activeFolder);

  const prefix = state.activeSubdir ? `${state.activeSubdir}/` : "";
  const subDirCounts = new Map();
  const directFiles = [];

  folderItems.forEach((it) => {
    if (prefix && !it.n.startsWith(prefix)) return;
    const rem = prefix ? it.n.slice(prefix.length) : it.n;
    const slashIdx = rem.indexOf("/");
    if (slashIdx > 0 && state.activeFolder !== "大包") {
      const subName = rem.slice(0, slashIdx);
      subDirCounts.set(subName, (subDirCounts.get(subName) || 0) + 1);
    } else {
      directFiles.push({ ...it, displayName: rem });
    }
  });

  const hasPublicNoteItems = subDirCounts.size > 0 || directFiles.length > 0;
  if (state.activeFolder === "笔记" && !state.activeSubdir && hasPublicNoteItems) {
    html += `<h3 class="section-subhead">📚 往届整理与公共习题</h3>`;
  }

  const isExamFolder = state.activeFolder === "真题";
  const isSlidesFolder = state.activeFolder === "课件";
  const examCatRank = { "期末试卷": 1, "期中试卷": 2, "专项题库": 3, "考研真题": 4 };
  const extractLatestYear = (name) => {
    const m4 = name.match(/(?:^|[^0-9])(199\d|20[012]\d)(?:[^0-9]|$)/g);
    if (m4) {
      const yrs = m4.map((s) => Number(s.replace(/\D/g, ""))).filter((y) => y >= 1990 && y <= 2035);
      if (yrs.length) return Math.max(...yrs);
    }
    const m2 = name.match(/(?:^|[^0-9])(\d{2})[-~～—](\d{2})(?:[^0-9]|$)/);
    if (m2) {
      const a = Number(m2[1]), b = Number(m2[2]);
      if (b === a + 1 && a >= 0 && a <= 35) return 2000 + b;
    }
    return 0;
  };
  const examRankTuple = (name) => {
    if (examCatRank[name]) return [0, examCatRank[name], 0];
    if (/^\d{4}年$/.test(name)) return [1, -parseInt(name, 10), 0];
    if (name.includes("多年合集") || /^\d{4}[-~]\d{4}/.test(name)) return [2, 0, 0];
    if (name.includes("未标注年份")) return [3, 0, 0];
    const yr = extractLatestYear(name);
    if (yr > 0) return [1, -yr, 1];
    return [2, 0, 1];
  };
  const slideYearRank = (name) => {
    if (/^\d{4}年$/.test(name)) return [0, -parseInt(name, 10)];
    if (name.includes("未标注年份")) return [1, 0];
    return [2, 0];
  };
  const compareNames = (a, b) => {
    if (isExamFolder) {
      const ra = examRankTuple(a);
      const rb = examRankTuple(b);
      for (let i = 0; i < 3; i++) {
        if (ra[i] !== rb[i]) return ra[i] - rb[i];
      }
    } else if (isSlidesFolder && (/^\d{4}年$/.test(a) || /^\d{4}年$/.test(b) || a.includes("未标注年份") || b.includes("未标注年份"))) {
      const ra = slideYearRank(a);
      const rb = slideYearRank(b);
      if (ra[0] !== rb[0]) return ra[0] - rb[0];
      if (ra[1] !== rb[1]) return ra[1] - rb[1];
    }
    return a.localeCompare(b, "zh-CN", { numeric: true });
  };

  if (subDirCounts.size > 0) {
    const subCards = [...subDirCounts.entries()]
      .sort((a, b) => compareNames(a[0], b[0]))
      .map(
        ([sname]) => `
        <button type="button" class="subfolder-card" data-sub="${escapeHtml(prefix + sname)}">
          <span class="subfolder-left">
            <span class="subfolder-ico" aria-hidden="true">📁</span>
            <span class="subfolder-name">${escapeHtml(sname)}</span>
          </span>
          <span class="folder-arrow">›</span>
        </button>`
      )
      .join("");
    html += `<div class="subfolder-grid">${subCards}</div>`;
  }

  directFiles.sort((a, b) => compareNames(a.displayName, b.displayName));
  const slice = directFiles.slice(0, state.visibleLimit);
  if (slice.length > 0) {
    html += `<div id="folderFileList" class="file-list">${slice.map((it, i) => buildFileRowHtml(it, i, it.displayName)).join("")}</div>`;
    if (directFiles.length > state.visibleLimit) {
      html += `<div class="load-more-wrap"><button type="button" id="loadMoreBtn" class="secondary-btn">展开更多（还有 ${directFiles.length - state.visibleLimit} 项）</button></div>`;
    }
  } else if (subDirCounts.size === 0 && state.activeFolder !== "笔记") {
    html += `<div class="empty-box"><h3>该目录暂无文件</h3></div>`;
  }

  area.innerHTML = html;

  // Bind breadcrumbs
  const backRoot = area.querySelector("#crumbRoot");
  if (backRoot) {
    backRoot.addEventListener("click", () => {
      navigateHash(buildCourseHash(course.id, null, ""));
    });
  }
  area.querySelectorAll(".crumb-sub").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateHash(buildCourseHash(course.id, state.activeFolder, btn.dataset.sub));
    });
  });

  // Bind subfolders
  area.querySelectorAll(".subfolder-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateHash(buildCourseHash(course.id, state.activeFolder, btn.dataset.sub));
    });
  });

  // Bind personal notes events (grade tabs, avatar jump, AI button, personal file preview/download)
  if (state.activeFolder === "笔记" && !state.activeSubdir) {
    bindPersonalNotesEvents(area, course, contribs);
  }

  // Bind public file preview/download
  const fListEl = area.querySelector("#folderFileList");
  if (fListEl) bindFileRowEvents(fListEl, slice);

  const moreBtn = area.querySelector("#loadMoreBtn");
  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      state.visibleLimit += 60;
      renderCourseContent(course);
    });
  }
}

function buildBreadcrumbHtml(fMeta) {
  let crumbs = `
    <button type="button" id="crumbRoot" class="crumb-btn">← 全部文件夹</button>
    <span class="crumb-sep">/</span>`;
  if (!state.activeSubdir) {
    crumbs += `<span class="crumb-current">${fMeta.icon} ${fMeta.title}</span>`;
  } else {
    crumbs += `<button type="button" class="crumb-btn crumb-sub" data-sub="">${fMeta.title}</button>`;
    const parts = state.activeSubdir.split("/");
    parts.forEach((seg, idx) => {
      crumbs += `<span class="crumb-sep">/</span>`;
      if (idx === parts.length - 1) {
        crumbs += `<span class="crumb-current">📁 ${escapeHtml(seg)}</span>`;
      } else {
        const subPath = parts.slice(0, idx + 1).join("/");
        crumbs += `<button type="button" class="crumb-btn crumb-sub" data-sub="${escapeHtml(subPath)}">${escapeHtml(seg)}</button>`;
      }
    });
  }
  return `<div class="breadcrumb-bar">${crumbs}</div>`;
}

function buildPersonalNotesHtml(course, contribs) {
  const presentGrades = [...new Set(contribs.map((c) => c.grade).filter(Boolean))];
  const sortedGrades = [...new Set([...presentGrades, ...DEFAULT_GRADES])].sort((a, b) => b.localeCompare(a));
  const grades = ["全部年级", ...sortedGrades];
  const filtered = state.activeNoteGrade === "全部年级"
    ? contribs
    : contribs.filter((c) => c.grade === state.activeNoteGrade);

  const gradeTabsHtml = grades
    .map(
      (g) => `
      <button type="button" class="grade-pill ${g === state.activeNoteGrade ? "active" : ""}" data-grade="${escapeHtml(g)}">
        ${escapeHtml(g)}
      </button>`
    )
    .join("");

  let bodyHtml = "";
  if (!filtered.length) {
    bodyHtml = `
      <div class="empty-box" style="padding:22px 16px;">
        <h3>${state.activeNoteGrade === "全部年级" ? "还没有同学贡献本课个人笔记 ✍️" : `${escapeHtml(state.activeNoteGrade)}暂未收录个人笔记 ✍️`}</h3>
        <p>点下方按钮复制指令发给你的 AI，自动帮你上传个人笔记并按年级展示头像，点击头像即可直达你的笔记区！</p>
        <button type="button" class="ai-prompt-btn compact-ai" data-ai-course="${escapeHtml(course.id)}">🤖 发给你的 AI</button>
      </div>`;
  } else {
    // 1. Contributor avatar wall on top
    const avatarsHtml = filtered
      .map(
        (a) => `
        <button type="button" class="author-chip ${state.focusAuthorId === a.id ? "active" : ""}" data-jump-author="${escapeHtml(a.id)}">
          <img class="author-avatar" src="${escapeHtml(a.avatar)}" alt="${escapeHtml(a.name)}" loading="lazy" />
          <span class="author-nick">${escapeHtml(a.name)}</span>
          <span class="author-grade-tag">${escapeHtml(a.grade)}</span>
        </button>`
      )
      .join("");

    // 2. Each contributor's dedicated notes area below
    let fileCounter = 0;
    const sectionsHtml = filtered
      .map((a) => {
        const rows = [];
        a.notes.forEach((nb) => {
          (nb.files || []).forEach((f) => {
            rows.push(buildFileRowHtml({ ...f, b: "个人笔记" }, fileCounter++));
          });
        });
        return `
          <div id="note-author-${escapeHtml(a.id)}" class="author-section" data-author-box="${escapeHtml(a.id)}">
            <div class="author-section-head">
              <div class="author-meta">
                <img class="author-avatar-sm" src="${escapeHtml(a.avatar)}" alt="${escapeHtml(a.name)}" />
                <span class="author-title">${escapeHtml(a.name)} 的笔记</span>
                <span class="author-grade-tag">${escapeHtml(a.grade)}</span>
              </div>
              <div class="author-head-links">
                <a class="crumb-btn" href="#/contributor/${escapeHtml(encodeURIComponent(a.id))}">个人主页</a>
                ${a.github ? `<a class="crumb-btn" href="${escapeHtml(a.github)}" target="_blank" rel="noopener">GitHub</a>` : ""}
              </div>
            </div>
            <div class="file-list">${rows.join("")}</div>
          </div>`;
      })
      .join("");

    bodyHtml = `
      <div class="avatar-wall">${avatarsHtml}</div>
      <div id="personalNotesFiles" class="author-notes-list">${sectionsHtml}</div>`;
  }

  const headerAiBtn = filtered.length
    ? `<button type="button" class="ai-prompt-btn compact-ai" data-ai-course="${escapeHtml(course.id)}">🤖 发给你的 AI</button>`
    : "";

  return `
    <div class="personal-zone">
      <div class="personal-head">
        <h3>✨ 个人笔记贡献区</h3>
        ${headerAiBtn}
      </div>
      <div class="grade-pills">${gradeTabsHtml}</div>
      ${bodyHtml}
    </div>`;
}

function focusAuthorSection(authorId) {
  const box = document.getElementById(`note-author-${authorId}`);
  if (!box) return;
  box.scrollIntoView({ behavior: "smooth", block: "start" });
  box.classList.remove("flash-highlight");
  void box.offsetWidth;
  box.classList.add("flash-highlight");
  setTimeout(() => box.classList.remove("flash-highlight"), 1600);
}

function bindPersonalNotesEvents(area, course, contribs) {
  area.querySelectorAll(".grade-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeNoteGrade = btn.dataset.grade;
      state.focusAuthorId = null;
      renderCourseContent(course);
    });
  });

  area.querySelectorAll("[data-ai-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      copyText(buildAiContributePrompt(btn.dataset.aiCourse), "✅ 已复制 AI 贡献指令！直接粘贴发给你的 AI 即可一键提 PR（让你的 AI 一键上传资料到仓库）");
    });
  });

  area.querySelectorAll("[data-jump-author]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const aid = btn.dataset.jumpAuthor;
      state.focusAuthorId = aid;
      area.querySelectorAll(".author-chip").forEach((x) => x.classList.toggle("active", x.dataset.jumpAuthor === aid));
      focusAuthorSection(aid);
    });
  });

  // Bind preview & download for personal note files
  const filtered = state.activeNoteGrade === "全部年级"
    ? contribs
    : contribs.filter((c) => c.grade === state.activeNoteGrade);
  const flatPersonalFiles = [];
  filtered.forEach((a) => {
    a.notes.forEach((nb) => {
      (nb.files || []).forEach((f) => flatPersonalFiles.push(f));
    });
  });
  const pfWrap = area.querySelector("#personalNotesFiles");
  if (pfWrap) bindFileRowEvents(pfWrap, flatPersonalFiles);
}

function bindFileRowEvents(container, items) {
  const imagePeers = items.filter((x) => x && x.k === "img" && !x.r);

  // Proactively warm viewer engines the moment a folder with PDF/DOCX/Office opens!
  let hasDocx = false;
  let hasPdf = false;
  let hasOffice = false;
  for (const it of items) {
    if (!it || it.r) continue;
    const low = (it.n || "").toLowerCase();
    if (it.k === "doc" && low.endsWith(".docx")) hasDocx = true;
    else if (it.k === "pdf") hasPdf = true;
    else if (!isHtmlItem(it) && (it.k === "ppt" || it.k === "doc" || it.k === "xls")) hasOffice = true;
  }
  if (hasDocx) ensureDocxPreview().catch(() => {});
  if (hasPdf) ensurePdfJs().catch(() => {});
  if (hasOffice) preconnectOfficeOnce();

  // Silently warm top visible previewable items while user reads the file list (instant click-to-open!)
  const isMobWarm = window.innerWidth <= 960;
  const cnFastWarm = usesCnEdgePrimary();
  const maxWarmSize = cnFastWarm ? (isMobWarm ? 2.5 : 5.0) : (isMobWarm ? 1.5 : 3.0);
  const warmCount = cnFastWarm && !isMobWarm ? 3 : 2;
  const topWarmCandidates = items
    .filter(
      (it) =>
        it &&
        !it.r &&
        (!it.s || it.s <= maxWarmSize) &&
        (it.k === "pdf" ||
          (it.k === "doc" && (it.n || "").toLowerCase().endsWith(".docx")) ||
          isHtmlItem(it) ||
          it.k === "img" ||
          it.k === "code")
    )
    .slice(0, warmCount);
  if (topWarmCandidates.length) {
    setTimeout(() => {
      const vm = document.getElementById("viewerModal");
      if (vm && !vm.classList.contains("hidden")) return;
      topWarmCandidates.forEach((it, idx) => prefetchPreview(it, idx === 0 && cnFastWarm));
    }, cnFastWarm ? 180 : 350);
  }

  container.querySelectorAll(".file-row").forEach((row) => {
    const idxAttr = row.dataset.rowIdx;
    if (idxAttr === undefined) return;
    const it = items[Number(idxAttr)];
    if (!it || !canPreview(it)) return;
    row.addEventListener("pointerenter", () => prefetchPreview(it, true), { once: true });
  });

  container.querySelectorAll(".file-left.is-clickable").forEach((el) => {
    const it = items[Number(el.dataset.previewIdx)];
    if (!it) return;
    el.addEventListener("pointerdown", () => prefetchPreview(it, false), { passive: true, once: true });
    el.addEventListener("touchstart", () => prefetchPreview(it, false), { passive: true, once: true });
    el.addEventListener("click", () => {
      openViewer(it, it.k === "img" ? imagePeers : null);
    });
  });

  container.querySelectorAll(".act-preview").forEach((btn) => {
    const it = items[Number(btn.dataset.idx)];
    if (!it) return;
    btn.addEventListener("pointerenter", () => prefetchPreview(it, true), { once: true });
    btn.addEventListener("pointerdown", () => prefetchPreview(it, false), { passive: true, once: true });
    btn.addEventListener("touchstart", () => prefetchPreview(it, false), { passive: true, once: true });
    btn.addEventListener("click", () => {
      openViewer(it, it.k === "img" ? imagePeers : null);
    });
  });
  container.querySelectorAll(".act-download").forEach((a) => {
    a.addEventListener("click", () => {
      showToast("正在通过加速通道开始下载…");
    });
  });
}

function buildFileRowHtml(it, idx, overrideTitle = null) {
  const dlUrl = getEdgeUrl(it, true);
  const previewable = canPreview(it);
  const previewBtn = previewable
    ? `<button type="button" class="act-btn act-preview" data-idx="${idx}">👁️ 预览</button>`
    : "";
  const bucketTag = `<span class="bucket-mini ${it.r ? "is-large" : ""}">${it.r ? "教材大包" : escapeHtml(it.b)}</span>`;
  const shownName = overrideTitle || it.n;
  const badgeCls = isHtmlItem(it) ? "k-code" : `k-${it.k}`;
  const badgeText = kindLabel(it.k, it.n);

  return `
    <div class="file-row" data-row-idx="${idx}">
      <div class="file-left${previewable ? " is-clickable" : ""}"${previewable ? ` data-preview-idx="${idx}" title="点击直接预览"` : ""}>
        <span class="kind-badge ${badgeCls}">${badgeText}</span>
        ${bucketTag}
        <span class="file-title">${escapeHtml(shownName)}</span>
      </div>
      <div class="file-actions">
        ${previewBtn}
        <a class="act-btn act-download" href="${escapeHtml(dlUrl)}">⬇ 下载</a>
      </div>
    </div>`;
}

// ================= Contribute, Contributor Profile, Guide & Large Files Views =================
function renderContribute() {
  const stage = document.getElementById("mainStage");

  const students = CONTRIBUTORS.filter((a) => a.role !== "teacher");
  const teachers = CONTRIBUTORS.filter((a) => a.role === "teacher");

  // Build grade-grouped Student Contributors Wall from live contributors.json
  let studentWallHtml = "";
  if (!students.length) {
    studentWallHtml = `
      <div class="empty-box">
        <h3>虚位以待，欢迎成为首批贡献者</h3>
        <p>提交资料或认领署名后，你的头像将按年级展示在这里，点击即可进入专属贡献者个人页。</p>
      </div>`;
  } else {
    const byGrade = new Map();
    students.forEach((a) => {
      const g = a.grade || "往届";
      if (!byGrade.has(g)) byGrade.set(g, []);
      byGrade.get(g).push(a);
    });
    studentWallHtml = [...byGrade.entries()]
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([grade, list]) => {
        const cards = list
          .map((a) => {
            const avatar = resolveAvatarUrl(a.avatar, a.id);
            const hasMsg = Boolean(a.message && a.message.trim());
            const isMaintainer = Boolean(a.roleLabel);
            const avatarMarkup = isMaintainer
              ? `<span class="author-avatar-wrap is-maintainer"><img class="author-avatar" src="${escapeHtml(avatar)}" alt="${escapeHtml(a.name || a.id)}" loading="lazy" /><span class="author-crest-pin" title="${escapeHtml(a.roleLabel)}" aria-hidden="true"><svg width="11" height="11" viewBox="0 0 24 24" fill="none"><path d="M12 2L4.5 5.2v5.8c0 5 3.2 9.5 7.5 11 4.3-1.5 7.5-6 7.5-11V5.2L12 2z" fill="#FDE047"/><path d="M13 6.8L8.8 12.6h3.1l-.9 4.6 4.2-5.8h-3.1l.9-4.6z" fill="#1E1B4B"/></svg></span></span>`
              : `<img class="author-avatar" src="${escapeHtml(avatar)}" alt="${escapeHtml(a.name || a.id)}" loading="lazy" />`;
            return `
              <button type="button" class="author-chip" data-wall-author="${escapeHtml(a.id)}" title="查看 ${escapeHtml(a.name || a.id)} 的个人贡献主页">
                ${avatarMarkup}
                <span class="author-nick">${escapeHtml(a.name || a.id)}</span>
                <span class="author-grade-tag">${escapeHtml(grade)}${hasMsg ? " 💌" : ""}</span>
              </button>`;
          })
          .join("");
        return `
          <div class="grade-wall-group">
            <span class="cat-label cat-专选 grade-wall-title">${escapeHtml(grade)}</span>
            <div class="avatar-wall" style="margin-bottom:0;">${cards}</div>
          </div>`;
      })
      .join("");
  }

  // Dedicated bottom "老师" section with distinct, adorable honey-sakura cards
  const teacherCardsHtml = teachers.length
    ? teachers
        .map((t) => {
          const avatar = resolveAvatarUrl(t.avatar, t.id);
          const subText = t.title || (Array.isArray(t.research) && t.research.length ? t.research.slice(0, 2).join(" · ") : "特邀授业老师");
          return `
            <button type="button" class="teacher-chip" data-wall-author="${escapeHtml(t.id)}" title="查看 ${escapeHtml(t.name || t.id)} 的学术与招生主页">
              <span class="teacher-chip-avatar-wrap">
                <img class="teacher-chip-avatar" src="${escapeHtml(avatar)}" alt="${escapeHtml(t.name || t.id)}" loading="lazy" />
                <span class="teacher-chip-hat" aria-hidden="true">🎓</span>
              </span>
              <span class="teacher-chip-body">
                <span class="teacher-chip-name">${escapeHtml(t.name || t.id)}</span>
                <span class="teacher-chip-sub">${escapeHtml(subText)}</span>
                <span class="teacher-chip-cta">${t.homepage ? "学术与招生主页 →" : "查看共享资料 →"}</span>
              </span>
            </button>`;
        })
        .join("")
    : `
      <button type="button" id="teacherInviteCard" class="teacher-chip teacher-invite-chip" title="点击复制老师专属入驻 AI 指令">
        <span class="teacher-chip-avatar-wrap teacher-invite-icon" aria-hidden="true">🎓</span>
        <span class="teacher-chip-body">
          <span class="teacher-chip-name">欢迎任课老师入驻</span>
          <span class="teacher-chip-sub">共享新版课件，免费展示您的学术主页与课题组招生介绍</span>
          <span class="teacher-chip-cta">📋 点击复制老师专属入驻 AI 指令</span>
        </span>
      </button>`;

  const teacherHeaderExtra = teachers.length
    ? `<button type="button" id="teacherPromptPill" class="teacher-prompt-pill" title="点击复制老师专属入驻 AI 指令">📋 老师入驻 AI 指令</button>`
    : "";

  const wallHtml = `
    ${studentWallHtml}
    <div class="grade-wall-group teacher-wall-group">
      <div class="teacher-wall-head">
        <span class="teacher-wall-title">🎓 老师</span>
        ${teacherHeaderExtra}
      </div>
      <div class="teacher-wall-grid">${teacherCardsHtml}</div>
    </div>`;

  stage.innerHTML = `
    <section class="bento-card course-hero">
      <div class="course-hero-left">
        <h1>✨ 成为贡献者~欢迎共建</h1>
      </div>
    </section>

    <section class="bento-card">
      <div class="section-heading">
        <h2>三种参与方式</h2>
      </div>
      <div class="contrib-grid">
        <div class="contrib-step">
          <span class="cat-label cat-专必">01 · 补充资料</span>
          <h3>上传课件、真题或笔记</h3>
        </div>
        <div class="contrib-step">
          <span class="cat-label cat-专选">02 · 适配新年份</span>
          <h3>同步最新培养方案变动</h3>
        </div>
        <div class="contrib-step">
          <span class="cat-label cat-公必">03 · 老师入驻</span>
          <h3>共享课件与展示招生主页</h3>
        </div>
      </div>

      <div class="qq-card" id="contribAiBox">
        <div class="qq-left">
          <h3>💬 加入交流与资料群</h3>
          <div class="qq-row">
            <button type="button" id="copyQqBtn" class="qq-num-pill" title="点击复制开源共创 QQ 群号">共创群：${QQ_GROUP} 📋</button>
            <button type="button" id="copyQqBtn2" class="qq-num-pill qq-pill-alt" title="点击复制往年资料 QQ 群号">资料群：${QQ_GROUP_2} 📋</button>
          </div>
          <p class="ai-explain">想一键上传课件、真题或笔记？点下方按钮复制指令发给你的 AI，自动整理提 PR，还会生成带寄语的专属贡献者个人页：</p>
          <div class="contrib-actions">
            <button type="button" id="mainAiCopyBtn" class="ai-prompt-btn">🤖 发给你的 AI</button>
            <a class="secondary-btn" href="https://github.com/${CATALOG.repo}/issues/new" target="_blank" rel="noopener">📝 提交 Issue</a>
          </div>
        </div>
        <div class="qq-qr-pair">
          <button type="button" id="qqQrTrigger" class="qq-qr-wrap" title="点击放大开源共创群二维码">
            <picture>
              <source srcset="./assets/qq-group-qr.webp?v=33" type="image/webp" />
              <img class="qq-qr-img" src="./assets/qq-group-qr.jpg?v=33" alt="WHU-EIS 开源共创 QQ 群二维码 1075072637" width="720" height="1279" loading="lazy" />
            </picture>
          </button>
          <button type="button" id="qqQrTrigger2" class="qq-qr-wrap" title="点击放大电信地空资料群二维码">
            <picture>
              <source srcset="./assets/qq-group-qr-2.webp" type="image/webp" />
              <img class="qq-qr-img" src="./assets/qq-group-qr-2.jpg" alt="WHU 电信地空往年资料 QQ 群二维码 730283593" width="720" height="1278" loading="lazy" />
            </picture>
          </button>
        </div>
      </div>
    </section>

    <section class="bento-card">
      <div class="section-heading">
        <h2>💖 贡献者致谢墙</h2>
      </div>
      <div id="wallMount">${wallHtml}</div>
    </section>
  `;

  document.getElementById("mainAiCopyBtn").addEventListener("click", () => {
    copyText(buildAiContributePrompt(), "✅ 已复制 AI 贡献指令！直接粘贴发给你的 AI 即可一键提 PR 并生成你的专属个人页");
  });

  const copyTeacherPrompt = () => {
    copyText(buildAiTeacherPrompt(), "✅ 已复制老师入驻 AI 指令！发给 AI 即可上传课件并生成专属学术与招生主页");
  };

  document.getElementById("copyQqBtn").addEventListener("click", () => copyText(QQ_GROUP, `✅ 已复制共创群号 ${QQ_GROUP}`));
  document.getElementById("copyQqBtn2").addEventListener("click", () => copyText(QQ_GROUP_2, `✅ 已复制资料群号 ${QQ_GROUP_2}`));

  document.getElementById("qqQrTrigger").addEventListener("click", () => {
    openQrLightbox("./assets/qq-group-qr.jpg?v=33", `WHU-EIS 开源共创 QQ 群（${QQ_GROUP}）`);
  });
  document.getElementById("qqQrTrigger2").addEventListener("click", () => {
    openQrLightbox("./assets/qq-group-qr-2.jpg", `WHU 电信地空往年资料群（${QQ_GROUP_2}）`);
  });

  const teacherInviteCard = document.getElementById("teacherInviteCard");
  if (teacherInviteCard) teacherInviteCard.addEventListener("click", copyTeacherPrompt);

  const teacherPromptPill = document.getElementById("teacherPromptPill");
  if (teacherPromptPill) teacherPromptPill.addEventListener("click", copyTeacherPrompt);

  stage.querySelectorAll("[data-wall-author]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const aid = btn.dataset.wallAuthor;
      if (aid) navigateHash(`#/contributor/${encodeURIComponent(aid)}`);
    });
  });
}

function renderContributorProfile(authorId) {
  const stage = document.getElementById("mainStage");
  const author = CONTRIBUTORS.find(
    (c) => c.id === authorId || (c.id && c.id.toLowerCase() === String(authorId || "").toLowerCase())
  );

  if (!author) {
    if (!CONTRIBUTORS_LOADED) {
      stage.innerHTML = `
        <div class="profile-back-row">
          <a class="friends-entry-btn" href="#/contribute">← 返回贡献者致谢墙</a>
        </div>
        <section class="bento-card empty-box">
          <h3>✨ 正在加载贡献者主页…</h3>
          <p>片刻即达，请稍候。</p>
        </section>`;
      return;
    }
    stage.innerHTML = `
      <div class="profile-back-row">
        <a class="friends-entry-btn" href="#/contribute">← 返回贡献者致谢墙</a>
      </div>
      <section class="bento-card empty-box">
        <h3>暂未找到这位贡献者的主页</h3>
        <p>可能是最新合并的贡献正在同步，请返回致谢墙稍后刷新查看。</p>
      </section>`;
    return;
  }

  const isTeacher = author.role === "teacher";
  const isMaintainer = !isTeacher && Boolean(author.roleLabel);
  const avatar = resolveAvatarUrl(author.avatar, author.id);
  const notes = Array.isArray(author.notes) ? author.notes : [];
  const safeHomepage = author.homepage && /^https?:\/\//i.test(author.homepage) ? author.homepage : "";
  const safeGithub = author.github && /^https?:\/\//i.test(author.github) ? author.github : "";
  const researchTags = Array.isArray(author.research) ? author.research.filter(Boolean) : [];
  const msgText = (author.message || "").trim();
  const recruitText = (author.recruitment || "").trim();

  const buildCrestSvg = (uid) =>
    `<svg class="badge-crest-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="${uid}" x1="4" y1="2" x2="20" y2="22" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FEF08A"/><stop offset="55%" stop-color="#F59E0B"/><stop offset="100%" stop-color="#F472B6"/></linearGradient></defs><path d="M12 2L4.5 5.2v5.8c0 5 3.2 9.5 7.5 11 4.3-1.5 7.5-6 7.5-11V5.2L12 2z" fill="url(#${uid})" stroke="#FEF9C3" stroke-width="1.5" stroke-linejoin="round"/><path d="M13 6.8L8.8 12.6h3.1l-.9 4.6 4.2-5.8h-3.1l.9-4.6z" fill="#1E1B4B"/></svg>`;

  const buildSakuraSvg = (uid) =>
    `<svg class="badge-crest-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><defs><linearGradient id="${uid}" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FFE4E6"/><stop offset="55%" stop-color="#FDA4AF"/><stop offset="100%" stop-color="#FDE047"/></linearGradient></defs><path d="M12 2.5c1.5 2.4 2.2 4.6 1.2 6.8 2.1-1.3 4.5-1.1 6.8.1-1.6 2.2-3.4 3.5-5.7 3.6 1.9 1.6 2.6 3.9 2.2 6.5-2.5-.8-4.4-2.2-5.3-4.3-.9 2.1-2.8 3.5-5.3 4.3-.4-2.6.3-4.9 2.2-6.5-2.3-.1-4.1-1.4-5.7-3.6 2.3-1.2 4.7-1.4 6.8-.1-1-2.2-.3-4.4 1.2-6.8l.8 1.4.8-1.4z" fill="url(#${uid})" stroke="#FFF1F2" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.2" fill="#881337"/></svg>`;

  const extraBadgesHtml = (Array.isArray(author.extraBadges) ? author.extraBadges : [])
    .filter((b) => b && b.label)
    .map((b, idx) => {
      const styleCls = b.style === "luojia" ? "profile-badge--luojia" : "profile-badge--gold";
      const iconHtml = b.style === "luojia" ? buildSakuraSvg(`sakuraBadgeGrad${idx}`) : "";
      const inner = `${iconHtml}<span>${escapeHtml(b.label)}</span>`;
      if (b.url && /^https?:\/\//i.test(b.url)) {
        return `<a class="profile-badge ${styleCls}" href="${escapeHtml(b.url)}" target="_blank" rel="noopener" title="访问 ${escapeHtml(b.label)} 相关站点">${inner}</a>`;
      }
      return `<span class="profile-badge ${styleCls}">${inner}</span>`;
    })
    .join("");

  const badgesHtml = isTeacher
    ? `
      <span class="profile-badge profile-badge--teacher">🎓 特邀授业老师</span>
      ${author.title ? `<span class="profile-badge profile-badge--gold">${escapeHtml(author.title)}</span>` : ""}
    `
    : `
      <span class="profile-badge profile-badge--grade">${escapeHtml(author.grade || "贡献者")}</span>
      ${isMaintainer ? `<span class="profile-badge profile-badge--maintainer">${buildCrestSvg("crestBadgeGrad")}<span>${escapeHtml(author.roleLabel)}</span></span>` : ""}
      ${extraBadgesHtml}
    `;

  const homepageBtnLabel = author.homepageLabel || (isTeacher ? "🎓 学术与招生主页 ↗" : "🌐 个人主页 ↗");
  const extraLinksHtml = (Array.isArray(author.extraLinks) ? author.extraLinks : [])
    .filter((ex) => ex && ex.label && ex.url && /^https?:\/\//i.test(ex.url))
    .map(
      (ex) =>
        `<a class="secondary-btn small-btn" href="${escapeHtml(ex.url)}" target="_blank" rel="noopener">${escapeHtml(ex.label)}</a>`
    )
    .join("");
  const actionsHtml = `
    ${safeHomepage ? `<a class="primary-btn small-btn ${isTeacher ? "teacher-cta-btn" : ""}" href="${escapeHtml(safeHomepage)}" target="_blank" rel="noopener">${escapeHtml(homepageBtnLabel)}</a>` : ""}
    ${extraLinksHtml}
    ${safeGithub ? `<a class="secondary-btn small-btn" href="${escapeHtml(safeGithub)}" target="_blank" rel="noopener">GitHub 主页</a>` : ""}
  `;

  const messageSectionHtml = msgText
    ? `
      <section class="bento-card profile-message-card ${isTeacher ? "profile-message-card--teacher" : ""}">
        <div class="profile-message-head">
          <span class="profile-message-pill">${isTeacher ? "💌 老师寄语" : "💌 对学弟学妹的话"}</span>
        </div>
        <blockquote class="profile-message-text">${escapeHtml(msgText)}</blockquote>
      </section>`
    : "";

  const teacherPromoHtml =
    isTeacher && (researchTags.length || recruitText || safeHomepage)
      ? `
      <section class="bento-card teacher-promo-card">
        <div class="section-heading">
          <h2>🔬 学术方向与课题组招生介绍</h2>
          ${safeHomepage ? `<a class="friends-entry-btn comp-entry-btn" href="${escapeHtml(safeHomepage)}" target="_blank" rel="noopener">访问官方主页 ↗</a>` : ""}
        </div>
        ${
          researchTags.length
            ? `<div class="teacher-research-tags">${researchTags.map((t) => `<span class="teacher-research-pill">${escapeHtml(t)}</span>`).join("")}</div>`
            : ""
        }
        ${recruitText ? `<p class="teacher-recruit-text">${escapeHtml(recruitText)}</p>` : ""}
      </section>`
      : "";

  const flatFiles = [];
  let notesSectionHtml = "";
  if (notes.length) {
    const groupsHtml = notes
      .map((nb) => {
        const cId = nb.course || "";
        const courseObj = cId ? findCourseForRoute(cId) : null;
        const cLabel = cId === "00-培养方案与指南" ? "📘 培养方案与指南" : (courseObj ? `${courseObj.semLabel} · ${courseObj.name}` : cId || "公共资料");
        const courseHref = cId === "00-培养方案与指南" ? "#/guide" : (cId ? `#/course/${encodeURIComponent(cId)}` : "");
        const rows = (nb.files || []).map((f) => {
          const idx = flatFiles.length;
          const item = { ...f, b: isTeacher ? "老师课件" : "贡献资料" };
          flatFiles.push(item);
          return buildFileRowHtml(item, idx);
        });
        return `
          <div class="profile-contrib-group">
            <div class="profile-contrib-head">
              ${courseHref ? `<a class="profile-course-link" href="${courseHref}">${escapeHtml(cLabel)} →</a>` : `<span class="profile-course-link">${escapeHtml(cLabel)}</span>`}
              ${nb.title ? `<h3 class="profile-contrib-title">${escapeHtml(nb.title)}</h3>` : ""}
            </div>
            <div class="file-list">${rows.join("")}</div>
          </div>`;
      })
      .join("");

    notesSectionHtml = `
      <section class="bento-card">
        <div class="section-heading">
          <h2>${isTeacher ? "📚 共享课程资料" : "📚 贡献的资料清单"}</h2>
        </div>
        <div id="profileFilesMount" class="profile-contrib-list">${groupsHtml}</div>
      </section>`;
  } else {
    const customSummary = (author.summary || "").trim();
    notesSectionHtml = `
      <section class="bento-card profile-thanks-card">
        <h3>💖 感谢共建 WHU · EIS 开源资料站</h3>
        <p>${escapeHtml(customSummary || `${author.name || author.id} 参与了本仓库公共课程资料整理、分类或校对工作，欢迎前往 GitHub 查看贡献记录。`)}</p>
      </section>`;
  }

  stage.innerHTML = `
    <div class="profile-back-row">
      <a class="friends-entry-btn" href="#/contribute">← 返回贡献者致谢墙</a>
    </div>

    <section class="bento-card profile-hero ${isTeacher ? "profile-hero--teacher" : ""}">
      <div class="profile-avatar-wrap ${isTeacher ? "is-teacher" : isMaintainer ? "is-maintainer" : ""}">
        <img class="profile-avatar" src="${escapeHtml(avatar)}" alt="${escapeHtml(author.name || author.id)}" />
        ${isTeacher ? `<span class="profile-avatar-hat" aria-hidden="true">🎓</span>` : isMaintainer ? `<span class="profile-avatar-crest" title="${escapeHtml(author.roleLabel)}" aria-hidden="true">${buildCrestSvg("crestAvatarGrad")}</span>` : ""}
      </div>
      <div class="profile-info">
        <div class="profile-name-row">
          <h1>${escapeHtml(author.name || author.id)}</h1>
          <div class="profile-badges">${badgesHtml}</div>
        </div>
        ${actionsHtml.trim() ? `<div class="profile-actions">${actionsHtml}</div>` : ""}
      </div>
    </section>

    ${messageSectionHtml}
    ${teacherPromoHtml}
    ${notesSectionHtml}
  `;

  const mount = document.getElementById("profileFilesMount");
  if (mount && flatFiles.length) {
    bindFileRowEvents(mount, flatFiles);
  }
}

function openQrLightbox(src = "./assets/qq-group-qr.jpg?v=33", title = `WHU-EIS 开源共创 QQ 群（${QQ_GROUP}）`) {
  galleryState = { items: [], index: -1 };
  const modal = document.getElementById("viewerModal");
  document.getElementById("viewerTitle").textContent = title;
  const badge = document.getElementById("viewerKindBadge");
  badge.textContent = "QQ群";
  badge.className = "kind-badge k-doc";
  document.getElementById("pdfControls").classList.add("hidden");
  document.getElementById("imgGalleryControls").classList.add("hidden");
  document.getElementById("viewerAltBtn").classList.add("hidden");
  document.getElementById("pdfThumbStrip").classList.add("hidden");
  document.getElementById("viewerDownloadBtn").href = src;
  const vb = document.getElementById("viewerBody");
  vb.classList.remove("iframe-mode");
  vb.innerHTML = `<img class="viewer-img" src="${escapeHtml(src)}" alt="${escapeHtml(title)}" />`;
  modal.classList.remove("hidden");
  document.documentElement.classList.add("modal-open");
  document.body.classList.add("modal-open");
  document.body.style.overflow = "hidden";
}

function renderCompetitions(activeTier = "全部") {
  const stage = document.getElementById("mainStage");
  const tiers = ["全部", ...COMPETITION_GROUPS.map((g) => g.code)];
  const pillsHtml = tiers
    .map((t) => {
      const lbl = t === "全部" ? "全部级别" : (COMPETITION_GROUPS.find((g) => g.code === t)?.tier || t);
      return `<button type="button" class="grade-pill ${t === activeTier ? "active" : ""}" data-tier-tab="${escapeHtml(t)}">${escapeHtml(lbl)}</button>`;
    })
    .join("");

  const visibleGroups = activeTier === "全部"
    ? COMPETITION_GROUPS
    : COMPETITION_GROUPS.filter((g) => g.code === activeTier);

  const cardsHtml = visibleGroups
    .map((grp) => {
      const chips = grp.items
        .map(
          (it) => `
          <button type="button" class="mini-course-chip ${grp.tagCls}" data-comp-id="${escapeHtml(it.id)}">
            ${escapeHtml(it.name)}${it.host ? " · 院办" : ""}
          </button>`
        )
        .join("");
      return `
        <div class="sem-bento">
          <div class="sem-bento-title">
            <span>${escapeHtml(grp.tier)}</span>
            <span class="cat-label ${grp.tagCls}">${escapeHtml(grp.maxLabel)}</span>
          </div>
          <div class="chip-wrap">${chips}</div>
        </div>`;
    })
    .join("");

  stage.innerHTML = `
    <section class="bento-card course-hero">
      <div class="course-hero-left">
        <h1>🏆 学科竞赛</h1>
        <span class="big-tag cat-专选">2026 届推免细则目录</span>
      </div>
      <button type="button" id="compListPolicyBtn" class="friends-entry-btn">📄 推免竞赛加分细则</button>
    </section>

    <section class="bento-card">
      <div class="grade-pills" style="margin-bottom:16px;">${pillsHtml}</div>
      <div class="comp-grid">${cardsHtml}</div>
    </section>
  `;

  stage.querySelectorAll("[data-tier-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.tierTab;
      navigateHash(t === "全部" ? "#/competitions" : `#/competitions?tier=${encodeURIComponent(t)}`);
    });
  });

  stage.querySelectorAll("[data-comp-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateHash(`#/competition/${encodeURIComponent(btn.dataset.compId)}`);
    });
  });

  document.getElementById("compListPolicyBtn").addEventListener("click", () => openViewer(COMPETITION_POLICY_PDF));
}

function renderCompetition(comp) {
  const stage = document.getElementById("mainStage");
  const compFiles = (CATALOG.competitions && CATALOG.competitions[comp.id]) || [];
  const hostTag = comp.host ? `<span class="big-tag comp-host-tag">学院承办 · 有参赛分</span>` : "";

  const filesHtml = compFiles.length
    ? `<div id="compFileList" class="file-list">${compFiles.map((it, i) => buildFileRowHtml(it, i)).join("")}</div>`
    : `<div class="empty-box">
        <h3>暂未收录本赛事备赛资料 🏆</h3>
        <p>欢迎获奖或参赛过的同学把历年赛题、备赛教程、硬件/代码模板或经验总结分享出来！</p>
        <button type="button" class="ai-prompt-btn" id="compAiBtn">🤖 发给你的 AI</button>
      </div>`;

  stage.innerHTML = `
    <section class="bento-card course-hero">
      <div class="course-hero-left">
        <h1>${escapeHtml(comp.name)}</h1>
        <span class="big-tag ${comp.tagCls}">${escapeHtml(comp.tier)}</span>
        ${hostTag}
      </div>
      <a href="#/competitions" class="friends-entry-btn">← 全部竞赛</a>
    </section>

    <section class="bento-card">
      <div class="section-heading">
        <h2>🏅 推免加分标准（2026 届细则）</h2>
        <button type="button" id="compPolicyPreviewBtn" class="friends-entry-btn">📄 查看细则原件</button>
      </div>
      <div class="comp-score-grid">
        <div class="comp-score-box">
          <span class="cat-label cat-专必">国家级奖项</span>
          <p>${escapeHtml(comp.national)}</p>
        </div>
        <div class="comp-score-box">
          <span class="cat-label cat-公必">省部级奖项</span>
          <p>${escapeHtml(comp.provincial)}</p>
        </div>
      </div>
      <div class="notice-pill" style="margin-top:12px;">
        ${escapeHtml(comp.rule)}${comp.extra ? " " + escapeHtml(comp.extra) : ""}${comp.host ? " 本赛事由电子信息学院承办，成功参赛未获奖可按细则计 0.05 分/项（最多 2 项）。" : ""}
      </div>
    </section>

    <section class="bento-card">
      <div class="section-heading">
        <h2>📂 赛题与备赛资料</h2>
      </div>
      ${filesHtml}
    </section>
  `;

  document.getElementById("compPolicyPreviewBtn").addEventListener("click", () => openViewer(COMPETITION_POLICY_PDF));

  if (compFiles.length) {
    bindFileRowEvents(document.getElementById("compFileList"), compFiles);
  } else {
    const aiBtn = document.getElementById("compAiBtn");
    if (aiBtn) {
      aiBtn.addEventListener("click", () =>
        copyText(
          buildAiContributePrompt(`09-学科竞赛/${comp.name}`),
          "✅ 已复制 AI 贡献指令！直接粘贴发给你的 AI 即可一键上传本赛事资料"
        )
      );
    }
  }
}

function renderFriends() {
  const stage = document.getElementById("mainStage");
  const cardsHtml = FRIEND_LINKS.map(
    (item) => `
    <article class="friend-card">
      <div class="friend-head">
        <a class="friend-avatar-link" href="${escapeHtml(item.github)}" target="_blank" rel="noopener" title="访问 ${escapeHtml(item.author)} 的 GitHub 主页">
          <img class="friend-avatar" src="${escapeHtml(item.avatar)}" alt="${escapeHtml(item.author)}" />
        </a>
        <div class="friend-meta">
          <div class="friend-title-row">
            <h3>${escapeHtml(item.name)}</h3>
            <span class="cat-label ${item.tagCls}">${escapeHtml(item.tag)}</span>
          </div>
          <div class="friend-author-row">
            <span class="friend-author-name">${escapeHtml(item.author)}</span>
            <span class="friend-handle">@${escapeHtml(item.handle)}</span>
          </div>
        </div>
      </div>
      <p class="friend-desc">${escapeHtml(item.desc)}</p>
      <div class="friend-actions">
        <a class="primary-btn small-btn" href="${escapeHtml(item.url)}" target="_blank" rel="noopener">${escapeHtml(item.btnLabel)}</a>
        ${(item.extraLinks || []).map((ex) => `<a class="secondary-btn small-btn" href="${escapeHtml(ex.url)}" target="_blank" rel="noopener">${escapeHtml(ex.label)}</a>`).join("")}
        <a class="secondary-btn small-btn" href="${escapeHtml(item.github)}" target="_blank" rel="noopener">${escapeHtml(item.githubLabel || "GitHub 主页")}</a>
      </div>
    </article>`
  ).join("");

  stage.innerHTML = `
    <section class="bento-card course-hero">
      <div class="course-hero-left">
        <h1>🔗 友情链接</h1>
        <span class="big-tag cat-专选">WHU 开源学习社区</span>
      </div>
    </section>

    <section class="bento-card">
      <div class="friends-grid">${cardsHtml}</div>
    </section>

    <section class="bento-card friend-invite-card">
      <div class="friend-invite-text">
        <h3>✨ 欢迎交换友链</h3>
        <p>如果你也在维护武大课程资料站、个人开源笔记或学习仓库，欢迎加群或提 Issue 一起联动！</p>
      </div>
      <div class="friend-invite-actions">
        <button type="button" id="friendsCopyQqBtn" class="qq-num-pill">共创群：${QQ_GROUP} 📋</button>
        <a class="secondary-btn" href="https://github.com/${CATALOG.repo}/issues/new" target="_blank" rel="noopener">📝 提交 Issue</a>
      </div>
    </section>
  `;

  const qqBtn = document.getElementById("friendsCopyQqBtn");
  if (qqBtn) {
    qqBtn.addEventListener("click", () => copyText(QQ_GROUP, `✅ 已复制共创群号 ${QQ_GROUP}`));
  }
}

function renderGuide() {
  const stage = document.getElementById("mainStage");
  const items = CATALOG.guide || [];
  stage.innerHTML = `
    <section class="bento-card course-hero">
      <div class="course-hero-left">
        <h1>📘 培养方案与通用模板</h1>
        <span class="big-tag cat-公必">全院通用</span>
      </div>
    </section>
    <section class="bento-card">
      <div id="guideList" class="file-list">
        ${items.map((it, i) => buildFileRowHtml(it, i)).join("")}
      </div>
    </section>
  `;
  bindFileRowEvents(document.getElementById("guideList"), items);
}

function renderLargeFiles() {
  const stage = document.getElementById("mainStage");
  const allLarge = [];
  ALL_COURSES.forEach((c) => {
    c.large.forEach((f) => allLarge.push({ ...f, courseName: c.name, searchKey: `${c.name} ${f.n}`.toLowerCase() }));
  });
  stage.innerHTML = `
    <section class="bento-card course-hero">
      <div class="course-hero-left">
        <h1>📦 超大教材与合集直链</h1>
        <span class="big-tag cat-专选">边缘加速下载</span>
      </div>
      <a class="secondary-btn" href="https://github.com/${CATALOG.repo}/releases/tag/${CATALOG.releaseTag}" target="_blank" rel="noopener">打开 Release 页</a>
    </section>
    <section class="bento-card">
      <div class="filter-bar">
        <div class="section-heading" style="margin:0;">
          <h2>📚 全部大文件</h2>
        </div>
        <input id="largeFilter" class="local-filter" type="search" placeholder="筛选课程或教材名…" />
      </div>
      <div id="largeList" class="file-list"></div>
    </section>
  `;

  const paintLarge = (q = "") => {
    const kw = q.trim().toLowerCase();
    const list = kw ? allLarge.filter((it) => it.searchKey.includes(kw)) : allLarge;
    const el = document.getElementById("largeList");
    if (!FULL_CATALOG_READY) {
      el.innerHTML = `<div class="empty-box"><h3>正在同步大文件列表…</h3></div>`;
      return;
    }
    if (!list.length) {
      el.innerHTML = `<div class="empty-box"><h3>没找到匹配的大文件</h3><p>换个关键词试试吧。</p></div>`;
      return;
    }
    el.innerHTML = list
      .map(
        (it) => `
      <div class="file-row">
        <div class="file-left">
          <span class="kind-badge k-${it.k}">${kindLabel(it.k, it.n)}</span>
          <span class="bucket-mini is-large">${escapeHtml(it.courseName)}</span>
          <span class="file-title">${escapeHtml(it.n)}</span>
        </div>
        <div class="file-actions">
          <a class="act-btn act-download" href="${escapeHtml(getEdgeUrl(it, true))}">⬇ 极速下载</a>
        </div>
      </div>`
      )
      .join("");
    el.querySelectorAll(".act-download").forEach((a) => {
      a.addEventListener("click", () => showToast("正在通过加速通道开始下载…"));
    });
  };

  paintLarge("");
  document.getElementById("largeFilter").addEventListener("input", (e) => paintLarge(e.target.value));
}

// ================= Giscus Dynamic Mount =================
function mountGiscus(term) {
  const mount = document.getElementById("giscusMount");
  if (!mount) return;
  mount.innerHTML = "";
  const s = document.createElement("script");
  s.src = "https://giscus.app/client.js";
  s.async = true;
  s.crossOrigin = "anonymous";
  s.setAttribute("data-repo", GISCUS_CONFIG.repo);
  s.setAttribute("data-repo-id", GISCUS_CONFIG.repoId);
  s.setAttribute("data-category", GISCUS_CONFIG.category);
  s.setAttribute("data-category-id", GISCUS_CONFIG.categoryId);
  s.setAttribute("data-mapping", "specific");
  s.setAttribute("data-term", term);
  s.setAttribute("data-strict", "0");
  s.setAttribute("data-reactions-enabled", "1");
  s.setAttribute("data-emit-metadata", "0");
  s.setAttribute("data-input-position", "top");
  s.setAttribute("data-theme", "light");
  s.setAttribute("data-lang", "zh-CN");
  mount.appendChild(s);
}

let _srActiveIdx = -1;
function updateSearchHighlight(dd) {
  const items = [...dd.querySelectorAll(".sr-item")];
  items.forEach((el, idx) => {
    const active = idx === _srActiveIdx;
    el.classList.toggle("is-active", active);
    if (active) el.scrollIntoView({ block: "nearest" });
  });
}

// ================= Global Search =================
function handleGlobalSearch(q) {
  const dd = document.getElementById("searchDropdown");
  const clearBtn = document.getElementById("searchClearBtn");
  if (clearBtn) clearBtn.classList.toggle("hidden", !q);
  _srActiveIdx = -1;
  const kw = q.trim().toLowerCase();
  if (!kw) {
    dd.classList.add("hidden");
    return;
  }
  if (!FULL_CATALOG_READY) ensureFullCatalogLoaded();

  const tokens = kw.split(/\s+/).filter(Boolean);
  const matchAll = (text) => tokens.every((t) => text.includes(t));

  const searchCoursePool = (() => {
    const seen = new Set();
    const out = [];
    for (const c of [...getActiveCourses(), ...ALL_COURSES, ...get2026Semesters().flatMap((s) => s.courses)]) {
      const key = `${c.id}|${c.name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(c);
    }
    return out;
  })();

  const COURSE_ALIAS_MAP = {
    "通原": "通信原理",
    "信系": "信号与系统",
    "高数": "高数 高等数学",
    "大物": "大物 大学物理",
    "模电": "模电 电子线路",
    "数电": "数电 数字系统",
    "微机": "微机 微机原理",
    "自控": "自控 自动控制",
    "电磁场": "电磁场 电磁场理论",
    "数理": "数理 数学物理方法",
    "光电系统综合设计实践": "光电系统综合设计与训练",
    "光电综合设计": "光电系统综合设计与训练",
    "光电训练": "光电系统综合设计与训练",
    "otn": "光电系统综合设计与训练",
  };
  const courseAliasStr = (name) => {
    let extra = "";
    for (const [shortK, fullV] of Object.entries(COURSE_ALIAS_MAP)) {
      if (fullV.split(" ").some((w) => name.includes(w))) extra += " " + shortK;
    }
    return extra;
  };

  const matchedCourses = searchCoursePool.filter((c) =>
    matchAll(`${c.name} ${courseAliasStr(c.name)} ${c.cat} ${c.semLabel}`.toLowerCase())
  ).slice(0, 8);

  const matchedComps = ALL_COMPETITIONS.filter((cp) => matchAll(cp.searchKey)).slice(0, 6);

  const matchedFiles = ALL_FILES_FLAT.filter((f) => matchAll(f.searchKey)).slice(0, 20);

  if (!matchedCourses.length && !matchedComps.length && !matchedFiles.length) {
    dd.innerHTML = `<div class="empty-box" style="padding:18px;"><h3>没找到匹配内容</h3><p>换个关键词试试，比如“信号”“电赛”“2024”。</p></div>`;
    dd.classList.remove("hidden");
    return;
  }

  let html = "";
  if (matchedCourses.length) {
    html += `<span class="sr-group-title">课程</span>`;
    html += matchedCourses
      .map(
        (c) => `
        <button type="button" class="sr-item" data-type="course" data-cid="${escapeHtml(c.id)}">
          <span class="sr-name">📚 ${escapeHtml(c.name)}</span>
          <span class="sr-course-pill cat-${c.cat}">${c.cat} · ${escapeHtml(c.semLabel)}</span>
        </button>`
      )
      .join("");
  }

  if (matchedComps.length) {
    html += `<span class="sr-group-title">学科竞赛</span>`;
    html += matchedComps
      .map(
        (cp) => `
        <button type="button" class="sr-item" data-type="comp" data-comp-id="${escapeHtml(cp.id)}">
          <span class="sr-name">🏆 ${escapeHtml(cp.name)}</span>
          <span class="sr-course-pill ${cp.tagCls}">${escapeHtml(cp.tier)}</span>
        </button>`
      )
      .join("");
  }

  if (matchedFiles.length) {
    html += `<span class="sr-group-title">资料文件</span>`;
    html += matchedFiles
      .map(
        (f, i) => `
        <button type="button" class="sr-item" data-type="file" data-fidx="${i}">
          <span class="sr-name">${kindLabel(f.k, f.n)} · ${escapeHtml(f.n)}</span>
          <span class="sr-course-pill">${escapeHtml(f.courseName)}</span>
        </button>`
      )
      .join("");
  }

  dd.innerHTML = html;
  dd.classList.remove("hidden");

  dd.querySelectorAll(".sr-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      dd.classList.add("hidden");
      const inp = document.getElementById("globalSearch");
      if (inp) inp.value = "";
      const cb = document.getElementById("searchClearBtn");
      if (cb) cb.classList.add("hidden");
      _srActiveIdx = -1;
      if (btn.dataset.type === "course") {
        navigateHash(`#/course/${encodeURIComponent(btn.dataset.cid)}`);
      } else if (btn.dataset.type === "comp") {
        navigateHash(`#/competition/${encodeURIComponent(btn.dataset.compId)}`);
      } else {
        const fileItem = matchedFiles[Number(btn.dataset.fidx)];
        const isGuide = fileItem.courseId === "00-培养方案与指南";
        const lastSlash = (fileItem.n || "").lastIndexOf("/");
        const subParam = lastSlash > 0 ? `&sub=${encodeURIComponent(fileItem.n.slice(0, lastSlash))}` : "";
        const targetHash = isGuide
          ? "#/guide"
          : `#/course/${encodeURIComponent(fileItem.courseId)}?folder=${encodeURIComponent(fileItem.b || "课件")}${subParam}`;
        if (canPreview(fileItem)) {
          window._keepViewerOnce = true;
          navigateHash(targetHash);
          openViewer(fileItem);
        } else {
          navigateHash(targetHash);
          showToast("正在通过加速通道开始下载…");
          window.location.href = getEdgeUrl(fileItem, true);
        }
      }
    });
  });
}

// ================= Inline Document & PDF.js Viewer =================
function resetPdfObservers() {
  if (pdfState.observer) {
    pdfState.observer.disconnect();
    pdfState.observer = null;
  }
  if (pdfState.thumbObserver) {
    pdfState.thumbObserver.disconnect();
    pdfState.thumbObserver = null;
  }
  pdfState.slots.clear();
  pdfState.renderedPages.clear();
  pdfState.wantedPages.clear();
  pdfState.inFlightPages.clear();
  pdfState.pumping = false;
}

function updatePdfModeUI() {
  const modeBtn = document.getElementById("pdfModeBtn");
  if (modeBtn) {
    modeBtn.classList.toggle("active", pdfState.continuous);
    modeBtn.textContent = pdfState.continuous ? "滚动" : "单页";
    modeBtn.title = pdfState.continuous ? "当前：上下连续滚动（点击切单页）" : "当前：单页模式（点击切上下滚动）";
  }
  const thumbBtn = document.getElementById("pdfThumbBtn");
  const thumbStrip = document.getElementById("pdfThumbStrip");
  if (thumbBtn) thumbBtn.classList.toggle("active", pdfState.thumbsOpen);
  if (thumbStrip) thumbStrip.classList.toggle("hidden", !pdfState.thumbsOpen || !pdfState.doc);
}

function syncActivePageUI(pageNum) {
  pdfState.page = pageNum;
  const input = document.getElementById("pdfPageInput");
  if (input && document.activeElement !== input) {
    input.value = String(pageNum);
  }
  if (pdfState.thumbsOpen) {
    const strip = document.getElementById("pdfThumbStrip");
    if (strip) {
      strip.querySelectorAll(".pdf-thumb-item").forEach((el) => {
        const isAct = Number(el.dataset.page) === pageNum;
        el.classList.toggle("active", isAct);
        if (isAct) el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      });
    }
  }
}

function renderMarkdownToHtml(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  const fmtInline = (s) =>
    escapeHtml(s)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

  let out = [];
  let inList = false;
  let inTable = false;
  let tableHeaderDone = false;

  const closeBlocks = () => {
    if (inList) { out.push("</ul>"); inList = false; }
    if (inTable) { out.push("</tbody></table></div>"); inTable = false; tableHeaderDone = false; }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw) {
      closeBlocks();
      continue;
    }
    if (/^---+$/.test(raw)) {
      closeBlocks();
      out.push("<hr />");
      continue;
    }
    if (raw.startsWith("|") && raw.endsWith("|")) {
      if (inList) { out.push("</ul>"); inList = false; }
      const cells = raw.slice(1, -1).split("|").map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!inTable) {
        inTable = true;
        tableHeaderDone = false;
        out.push('<div class="md-table-wrap"><table><thead><tr>' + cells.map((c) => `<th>${fmtInline(c)}</th>`).join("") + "</tr></thead><tbody>");
        tableHeaderDone = true;
      } else if (tableHeaderDone) {
        out.push("<tr>" + cells.map((c) => `<td>${fmtInline(c)}</td>`).join("") + "</tr>");
      }
      continue;
    }
    if (inTable) { out.push("</tbody></table></div>"); inTable = false; tableHeaderDone = false; }

    const hm = raw.match(/^(#{1,4})\s+(.+)$/);
    if (hm) {
      if (inList) { out.push("</ul>"); inList = false; }
      const lvl = Math.min(4, hm[1].length);
      out.push(`<h${lvl}>${fmtInline(hm[2])}</h${lvl}>`);
      continue;
    }
    if (/^[-*]\s+/.test(raw)) {
      if (!inList) { out.push("<ul>"); inList = true; }
      out.push(`<li>${fmtInline(raw.replace(/^[-*]\s+/, ""))}</li>`);
      continue;
    }
    if (raw.startsWith(">")) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push(`<blockquote>${fmtInline(raw.replace(/^>\s*/, ""))}</blockquote>`);
      continue;
    }
    if (inList) { out.push("</ul>"); inList = false; }
    out.push(`<p>${fmtInline(raw)}</p>`);
  }
  closeBlocks();
  return out.join("\n");
}

function enhanceHtmlForPreview(rawHtml) {
  // 1. Safe in-memory localStorage/sessionStorage polyfill injected BEFORE any <script> so interactive HTML apps
  //    work cleanly inside our XSS-isolated sandboxed iframe (which omits allow-same-origin by design).
  const endScript = "</scr" + "ipt>";
  const storageShim =
    `<script>(function(){try{window.localStorage.getItem('__eis_t')}catch(e){` +
    `function mk(){var m=Object.create(null);return{getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},` +
    `setItem:function(k,v){m[String(k)]=String(v)},removeItem:function(k){delete m[String(k)]},` +
    `clear:function(){m=Object.create(null)},key:function(i){return Object.keys(m)[i]||null},` +
    `get length(){return Object.keys(m).length}}}` +
    `try{Object.defineProperty(window,'localStorage',{value:mk(),configurable:true})}catch(_){}` +
    `try{Object.defineProperty(window,'sessionStorage',{value:mk(),configurable:true})}catch(_){}` +
    `}})();${endScript}`;

  // 2. Guard clicks on author's local relative .pdf/.docx links so they never open broken SPA tabs or 404!
  const guardScript =
    `<script>(function(){` +
    `function isLocalDocHref(h){h=(h||'').trim();return !!h&&h.charAt(0)!=='#'&&!/^(https?:|mailto:|tel:|javascript:|data:|blob:)/i.test(h);}` +
    `function neutralize(){document.querySelectorAll('a[href]').forEach(function(a){if(isLocalDocHref(a.getAttribute('href'))){a.removeAttribute('target');}});}` +
    `if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',neutralize);}else{neutralize();}` +
    `document.addEventListener('click',function(e){` +
    `var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;` +
    `var h=(a.getAttribute('href')||'').trim();if(!isLocalDocHref(h))return;` +
    `e.preventDefault();e.stopPropagation();` +
    `var t=document.getElementById('__eisLinkTip');` +
    `if(!t){t=document.createElement('div');t.id='__eisLinkTip';` +
    `t.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;background:#221C35;color:#fff;padding:10px 16px;border-radius:14px;font:700 13.5px/1.45 system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.28);max-width:90vw;text-align:center;';` +
    `document.body.appendChild(t);}` +
    `t.textContent='该参考链接指向作者本地文件（'+h.split('#')[0]+'），请在本课课件/笔记目录查看对应资料';` +
    `t.style.display='block';clearTimeout(window.__eisTipT);` +
    `window.__eisTipT=setTimeout(function(){t.style.display='none';},3500);` +
    `},true);})();${endScript}`;

  let html = rawHtml;
  const headMatch = /<head\b[^>]*>/i.exec(html);
  if (headMatch) {
    const pos = headMatch.index + headMatch[0].length;
    html = html.slice(0, pos) + storageShim + html.slice(pos);
  } else {
    html = storageShim + html;
  }

  const lastBody = html.toLowerCase().lastIndexOf("</body>");
  if (lastBody !== -1) {
    return html.slice(0, lastBody) + guardScript + html.slice(lastBody);
  }
  return html + guardScript;
}

function renderOfficeEmbed(item, body, altBtn) {
  // Microsoft Office Online runs on Azure right next to GitHub: passing raw.githubusercontent.com
  // directly lets Microsoft fetch the PPT/DOC in ~15ms instead of detouring via Asia-Pacific edge proxies!
  const directSrcUrl = item.r ? getEdgeFileUrl(item) : getRawDirectUrl(item);
  const officeSrc = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(directSrcUrl)}`;
  const officeFullUrl = `https://view.officeapps.live.com/op/view.aspx?src=${encodeURIComponent(directSrcUrl)}`;

  if (altBtn) {
    altBtn.textContent = "新标签全屏";
    altBtn.classList.remove("hidden");
    altBtn.onclick = () => window.open(officeFullUrl, "_blank", "noopener");
  }

  body.classList.add("iframe-mode");
  body.innerHTML = `
    <div class="office-stage">
      <div class="office-loading-overlay" id="officeLoadingMask">
        <h3>正在通过在线 Office 引擎加载预览…</h3>
        <p>首次加载 PPT / 旧版 Word 约需 1–3 秒，也可以直接高速下载本地打开</p>
        <div class="pdf-progress-wrap"><div class="pdf-progress-bar" style="width:65%;"></div></div>
        <a class="primary-btn" style="margin-top:14px;" href="${escapeHtml(getEdgeUrl(item, true))}">国内高速下载原件</a>
      </div>
      <iframe id="officeIframe" class="viewer-iframe" src="${escapeHtml(officeSrc)}" title="${escapeHtml(item.n)}"></iframe>
    </div>`;

  const iframe = document.getElementById("officeIframe");
  const mask = document.getElementById("officeLoadingMask");
  if (iframe && mask) {
    const hideMask = () => mask.classList.add("hidden");
    iframe.addEventListener("load", hideMask, { once: true });
    setTimeout(hideMask, 7000);
  }
}

function mountDocxStage(body, stageNode, hasMath, item, altBtn) {
  body.innerHTML = "";
  if (hasMath) {
    const tip = document.createElement("div");
    tip.className = "docx-math-banner";
    tip.innerHTML = `<span>💡 检测到本文档含数学公式，若个别公式未显示可切换完整公式预览</span><button type="button" class="secondary-btn small-btn">切换 Office 预览</button>`;
    const swBtn = tip.querySelector("button");
    if (swBtn) swBtn.addEventListener("click", () => renderOfficeEmbed(item, body, altBtn));
    body.appendChild(tip);
  }
  body.appendChild(stageNode);
  body.scrollTop = 0;
}

async function detectDocxOmmlMath(buf) {
  try {
    if (!window.JSZip || !buf) return false;
    const zip = await window.JSZip.loadAsync(buf.slice(0));
    const docXml = zip.file("word/document.xml");
    if (!docXml) return false;
    const xml = await docXml.async("string");
    return /<m:oMath\b|<w:object\b|Equation\./i.test(xml);
  } catch {
    return false;
  }
}

async function loadDocxNative(item, body, altBtn, loadToken) {
  body.classList.remove("iframe-mode");
  if (altBtn) {
    altBtn.textContent = "Office 预览";
    altBtn.classList.remove("hidden");
    altBtn.onclick = () => renderOfficeEmbed(item, body, altBtn);
  }

  const isMobile = window.innerWidth <= 960;
  const domCacheKey = `${item.p}|${isMobile ? "m" : "d"}`;
  let domHit = _docxDomCache.get(domCacheKey);
  if (domHit && domHit.stage) {
    _docxDomCache.delete(domCacheKey);
    _docxDomCache.set(domCacheKey, domHit);
    mountDocxStage(body, domHit.stage.cloneNode(true), domHit.hasMath, item, altBtn);
    return;
  }

  body.innerHTML = `
    <div class="viewer-status">
      <h3>正在极速渲染 Word 文档…</h3>
      <p>本地引擎直出排版，无需等待第三方服务器</p>
      <div class="pdf-progress-wrap"><div class="pdf-progress-bar" id="docxProgressBar" style="width:24%;"></div></div>
    </div>`;

  // If background hover pre-render is already in progress for this exact file, join it instead of rendering twice!
  const bgDocxProm = _bgDocxDecodePromises.get(domCacheKey);
  if (bgDocxProm) {
    await bgDocxProm.catch(() => {});
    if (loadToken !== pdfState.renderToken) return;
    domHit = _docxDomCache.get(domCacheKey);
    if (domHit && domHit.stage) {
      _docxDomCache.delete(domCacheKey);
      _docxDomCache.set(domCacheKey, domHit);
      mountDocxStage(body, domHit.stage.cloneNode(true), domHit.hasMath, item, altBtn);
      return;
    }
  }

  try {
    const [docxLib, buf] = await Promise.all([
      ensureDocxPreview(),
      fetchBufferSmart(
        item,
        (pct) => {
          if (loadToken !== pdfState.renderToken) return;
          const bar = document.getElementById("docxProgressBar");
          if (bar) bar.style.width = `${Math.min(86, Math.max(24, pct))}%`;
        },
        true
      ),
    ]);
    if (loadToken !== pdfState.renderToken) return;
    if (!docxLib || !buf) throw new Error("fetch_or_lib_failed");

    const bar = document.getElementById("docxProgressBar");
    if (bar) bar.style.width = "92%";

    const stage = document.createElement("div");
    stage.className = "docx-stage";
    const [, hasMath] = await Promise.all([
      docxLib.renderAsync(buf.slice(0), stage, null, {
        className: "docx-page",
        inWrapper: true,
        ignoreWidth: isMobile,
        ignoreHeight: isMobile,
        breakPages: !isMobile,
        useBase64URL: false,
      }),
      detectDocxOmmlMath(buf),
    ]);
    if (loadToken !== pdfState.renderToken) return;
    if (isMobile) {
      stage.querySelectorAll("section, article").forEach((el) => {
        el.style.width = "100%";
        el.style.maxWidth = "100%";
        el.style.minWidth = "0";
        el.style.padding = "12px 10px";
        el.style.margin = "0 0 10px 0";
        el.style.boxSizing = "border-box";
      });
      stage.querySelectorAll("img").forEach((img) => {
        img.style.maxWidth = "100%";
        img.style.width = "100%";
        img.style.height = "auto";
        let p = img.parentElement;
        for (let depth = 0; p && depth < 3 && p !== stage; depth++, p = p.parentElement) {
          if (p.style && p.style.width) p.style.width = "auto";
          if (p.style && p.style.height) p.style.height = "auto";
          if (p.style) p.style.maxWidth = "100%";
        }
      });
    }
    _docxDomCache.set(domCacheKey, { stage: stage.cloneNode(true), hasMath });
    while (_docxDomCache.size > DOCX_CACHE_MAX) {
      const oldest = _docxDomCache.keys().next().value;
      _docxDomCache.delete(oldest);
    }
    mountDocxStage(body, stage, hasMath, item, altBtn);
  } catch {
    if (loadToken !== pdfState.renderToken) return;
    // Automatic seamless fallback to Office Online Viewer
    renderOfficeEmbed(item, body, altBtn);
  }
}

function mountResilientImage(body, item) {
  const cands = getPreviewCandidates(item);
  let idx = 0;
  const img = document.createElement("img");
  img.className = "viewer-img";
  img.alt = item.n || "图片预览";
  img.decoding = "async";
  img.onerror = () => {
    idx++;
    if (idx < cands.length) img.src = cands[idx];
  };
  img.src = cands[0] || getFastEdgeUrl(item);
  body.innerHTML = "";
  body.appendChild(img);
}

function renderGalleryImage(idx) {
  const items = galleryState.items;
  if (!items.length) return;
  const clamped = Math.max(0, Math.min(items.length - 1, idx));
  galleryState.index = clamped;
  const item = items[clamped];

  document.getElementById("viewerTitle").textContent = (item.n || "").split("/").pop();
  document.getElementById("viewerDownloadBtn").href = getEdgeUrl(item, true);
  const counter = document.getElementById("imgCounterLabel");
  if (counter) counter.textContent = `${clamped + 1} / ${items.length}`;

  const body = document.getElementById("viewerBody");
  mountResilientImage(body, item);
  body.scrollTop = 0;

  // Silently preload adjacent exam pages for 0ms flipping!
  [clamped + 1, clamped - 1].forEach((adj) => {
    if (adj >= 0 && adj < items.length) {
      const pre = new Image();
      pre.src = getFastEdgeUrl(items[adj]);
    }
  });
}

async function openViewer(item, imagePeers = null) {
  resetPdfObservers();
  pdfState.renderToken++;
  const openToken = pdfState.renderToken;
  pdfState.currentItem = item;
  pdfState.doc = null;
  pdfState.page = 1;
  pdfState.scale = 1.0;
  pdfState.autoFitDone = false;
  pdfState.continuous = true;
  pdfState.thumbsOpen = false;
  galleryState = { items: [], index: -1 };

  const modal = document.getElementById("viewerModal");
  const titleEl = document.getElementById("viewerTitle");
  const badgeEl = document.getElementById("viewerKindBadge");
  const dlBtn = document.getElementById("viewerDownloadBtn");
  const pdfCtrl = document.getElementById("pdfControls");
  const imgCtrl = document.getElementById("imgGalleryControls");
  const altBtn = document.getElementById("viewerAltBtn");
  const thumbStrip = document.getElementById("pdfThumbStrip");
  const body = document.getElementById("viewerBody");

  const dlUrl = getEdgeUrl(item, true);
  const fastUrl = getFastEdgeUrl(item);

  titleEl.textContent = (item.n || "").split("/").pop();
  const isHtml = isHtmlItem(item);
  badgeEl.textContent = kindLabel(item.k, item.n);
  badgeEl.className = `kind-badge ${isHtml ? "k-code" : `k-${item.k}`}`;
  dlBtn.href = dlUrl;
  if (pdfCtrl) pdfCtrl.classList.add("hidden");
  if (imgCtrl) imgCtrl.classList.add("hidden");
  if (altBtn) {
    altBtn.classList.add("hidden");
    altBtn.onclick = null;
  }
  if (thumbStrip) {
    thumbStrip.innerHTML = "";
    thumbStrip.classList.add("hidden");
  }
  body.classList.remove("iframe-mode");
  modal.classList.remove("hidden");
  document.documentElement.classList.add("modal-open");
  document.body.classList.add("modal-open");
  document.body.style.overflow = "hidden";

  if (isHtml) {
    body.innerHTML = `
      <div class="viewer-status">
        <h3>正在极速加载交互式网页笔记…</h3>
        <p>首次加载后将自动缓存在本机，二次打开瞬间直出</p>
        <div class="pdf-progress-wrap"><div class="pdf-progress-bar" id="htmlProgressBar" style="width:20%;"></div></div>
      </div>`;
    const fullScreenHttpsUrl = `${IS_CN_EDGE_HOST ? getEdgeFileUrl(item) : getCnEdgeFileUrl(item)}?render=1`;
    if (altBtn) {
      altBtn.textContent = "新标签全屏";
      altBtn.classList.remove("hidden");
      altBtn.onclick = () => window.open(fullScreenHttpsUrl, "_blank", "noopener");
    }
    const buf = await fetchBufferSmart(
      item,
      (pct) => {
        if (openToken !== pdfState.renderToken) return;
        const bar = document.getElementById("htmlProgressBar");
        if (bar) bar.style.width = `${Math.min(95, Math.max(20, pct))}%`;
      },
      true
    );
    if (openToken !== pdfState.renderToken) return;
    if (buf) {
      const htmlText = new TextDecoder("utf-8").decode(buf);
      const safeHtml = enhanceHtmlForPreview(htmlText);
      const iframe = document.createElement("iframe");
      iframe.className = "viewer-iframe";
      iframe.setAttribute("sandbox", "allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-downloads");
      iframe.title = item.n || "HTML 笔记预览";
      iframe.srcdoc = safeHtml;
      body.classList.add("iframe-mode");
      body.innerHTML = "";
      body.appendChild(iframe);
    } else {
      body.innerHTML = `
        <div class="viewer-status">
          <h3>在线预览加载受阻</h3>
          <p>可以直接点击右上角「新标签全屏」或下载原文件查看。</p>
          <a class="primary-btn" href="${escapeHtml(dlUrl)}">直接下载原件</a>
        </div>`;
    }
  } else if (item.k === "pdf") {
    pdfCtrl.classList.remove("hidden");
    updatePdfModeUI();
    await loadPdfDocument(item);
  } else if (item.k === "doc" && (item.n || "").toLowerCase().endsWith(".docx")) {
    await loadDocxNative(item, body, altBtn, openToken);
  } else if (item.k === "ppt" || item.k === "doc" || item.k === "xls") {
    renderOfficeEmbed(item, body, altBtn);
  } else if (item.k === "img") {
    let peers = Array.isArray(imagePeers) && imagePeers.length > 1 ? imagePeers : null;
    if (!peers && item.p && item.p.includes("/")) {
      const dir = item.p.slice(0, item.p.lastIndexOf("/") + 1);
      const seenPaths = new Set();
      const sibs = [];
      const collect = (arr) => {
        (arr || []).forEach((x) => {
          if (x && x.k === "img" && !x.r && x.p && x.p.startsWith(dir) && !x.p.slice(dir.length).includes("/") && !seenPaths.has(x.p)) {
            seenPaths.add(x.p);
            sibs.push(x);
          }
        });
      };
      ALL_COURSES.forEach((c) => collect(c.files));
      collect(ALL_FILES_FLAT);
      if (sibs.length > 1) {
        sibs.sort((a, b) => (a.n || "").localeCompare(b.n || "", "zh-Hans-CN", { numeric: true }));
        peers = sibs;
      }
    }
    if (peers && peers.length > 1) {
      const idx = Math.max(0, peers.findIndex((x) => x.p === item.p));
      galleryState = { items: peers, index: idx };
      if (imgCtrl) imgCtrl.classList.remove("hidden");
      renderGalleryImage(idx);
    } else {
      mountResilientImage(body, item);
    }
  } else if (item.k === "code") {
    body.innerHTML = `<div class="viewer-status"><h3>正在加速加载内容…</h3></div>`;
    const buf = await fetchBufferSmart(item, null, false);
    if (openToken !== pdfState.renderToken) return;
    if (buf !== null) {
      const loadedText = new TextDecoder("utf-8").decode(buf);
      if ((item.n || "").toLowerCase().endsWith(".md")) {
        body.innerHTML = `<article class="md-viewer">${renderMarkdownToHtml(loadedText)}</article>`;
      } else {
        body.innerHTML = `<pre class="code-viewer"><code>${escapeHtml(loadedText)}</code></pre>`;
      }
    } else {
      body.innerHTML = `
        <div class="viewer-status">
          <h3>在线预览加载受阻</h3>
          <p>请直接下载原文件查看。</p>
          <a class="primary-btn" href="${escapeHtml(dlUrl)}">直接下载原件</a>
        </div>`;
    }
  }
}

async function loadPdfDocument(item) {
  const loadToken = pdfState.renderToken;
  const body = document.getElementById("viewerBody");

  // 1. Instant <30ms reopen / hover-warm hit from in-memory LRU cache!
  let cached = _pdfDocCache.get(item.p);
  if (cached && cached.doc) {
    pdfState.doc = cached.doc;
    pdfState.baseWidth = cached.baseWidth;
    pdfState.baseHeight = cached.baseHeight;
    const pad = window.innerWidth <= 960 ? 32 : 56;
    const availW = Math.max(260, Math.min(body.clientWidth || window.innerWidth, window.innerWidth) - pad);
    const maxDefault = window.innerWidth <= 960 ? 1.4 : 1.35;
    pdfState.scale = +Math.min(maxDefault, Math.max(0.45, availW / cached.baseWidth)).toFixed(2);
    pdfState.autoFitDone = true;
    document.getElementById("pdfTotalPages").textContent = String(cached.doc.numPages);
    document.getElementById("pdfPageInput").max = String(cached.doc.numPages);
    document.getElementById("pdfPageInput").value = "1";
    updatePdfModeUI();
    await renderPdfView(1, cached.firstPage || null);
    return;
  }

  body.innerHTML = `
    <div class="viewer-status">
      <h3>正在极速加载 PDF…</h3>
      <p id="pdfLoadNote">边缘分片流式加载，支持上下滚动翻页与多页预览</p>
      <div class="pdf-progress-wrap"><div class="pdf-progress-bar" id="pdfProgressBar"></div></div>
    </div>`;

  // If background hover Worker pre-decode is already in progress for this exact PDF, join it cleanly!
  const bgPdfProm = _bgPdfDecodePromises.get(item.p);
  if (bgPdfProm) {
    const bar = document.getElementById("pdfProgressBar");
    if (bar) bar.style.width = "76%";
    await bgPdfProm.catch(() => {});
    if (loadToken !== pdfState.renderToken) return;
    cached = _pdfDocCache.get(item.p);
    if (cached && cached.doc) {
      pdfState.doc = cached.doc;
      pdfState.baseWidth = cached.baseWidth;
      pdfState.baseHeight = cached.baseHeight;
      const pad = window.innerWidth <= 960 ? 32 : 56;
      const availW = Math.max(260, Math.min(body.clientWidth || window.innerWidth, window.innerWidth) - pad);
      const maxDefault = window.innerWidth <= 960 ? 1.4 : 1.35;
      pdfState.scale = +Math.min(maxDefault, Math.max(0.45, availW / cached.baseWidth)).toFixed(2);
      pdfState.autoFitDone = true;
      document.getElementById("pdfTotalPages").textContent = String(cached.doc.numPages);
      document.getElementById("pdfPageInput").max = String(cached.doc.numPages);
      document.getElementById("pdfPageInput").value = "1";
      updatePdfModeUI();
      await renderPdfView(1, cached.firstPage || null);
      return;
    }
  }

  const isMobileView = window.innerWidth <= 960;
  const cnFastPdf = usesCnEdgePrimary();
  const singleShotLimit = cnFastPdf ? (isMobileView ? 10.0 : 22.0) : (isMobileView ? 1.5 : 3.0);
  const useSingleShot = !item.s || item.s <= singleShotLimit;

  // Launch PDF.js engine AND PDF binary download IN PARALLEL so zero ms are wasted waiting sequentially!
  const bufProm = useSingleShot
    ? fetchBufferSmart(
        item,
        (pct) => {
          if (loadToken !== pdfState.renderToken) return;
          const bar = document.getElementById("pdfProgressBar");
          if (bar) bar.style.width = `${Math.min(92, Math.max(14, pct))}%`;
        },
        false
      ).catch(() => null)
    : Promise.resolve(null);

  const [pdfjsLib, prefetchedBuf] = await Promise.all([
    ensurePdfJs().catch(() => null),
    bufProm,
  ]);
  if (loadToken !== pdfState.renderToken) return;

  if (!pdfjsLib) {
    body.innerHTML = `
      <div class="viewer-status">
        <h3>PDF 引擎加载受阻</h3>
        <p>请直接下载原件阅读。</p>
        <a class="primary-btn" href="${escapeHtml(getEdgeUrl(item, true))}">下载原件</a>
      </div>`;
    return;
  }

  let loadedDoc = null;
  const cmapOpts = getPdfCmapOpts();

  if (useSingleShot && prefetchedBuf && prefetchedBuf.byteLength > 0) {
    try {
      // Zero-copy transfer to PDF.js Worker for >12MB files not stored in RAM _fileBufCache!
      const isSharedBuf = Boolean(item.p && _fileBufCache.has(item.p));
      const payloadData = new Uint8Array(isSharedBuf ? prefetchedBuf.slice(0) : prefetchedBuf);
      const loadingTask = pdfjsLib.getDocument({
        data: payloadData,
        ...cmapOpts,
      });
      loadedDoc = await loadingTask.promise;
    } catch {}
  }

  // Pure On-Demand Range Path: 512 KB slices cover ~75% of linearized PDFs' Page 1 in ONE single round-trip!
  // Progress-aware stall watchdog: only switches backup edge if 0 bytes arrive for 4.5s (never kills an active stream at 90%!).
  if (!loadedDoc) {
    const candidates = getPreviewCandidates(item);
    const chunkSize = 524288;
    for (let idx = 0; idx < candidates.length; idx++) {
      const candUrl = candidates[idx];
      if (loadToken !== pdfState.renderToken) return;
      let loadingTask = null;
      let stallTimer = null;
      let hardTimer = null;
      try {
        const isCnCand = IS_CN_EDGE_HOST || candUrl.startsWith(CN_EDGE_ORIGIN + "/");
        const rangeOpts = {
          url: candUrl,
          ...cmapOpts,
          rangeChunkSize: chunkSize,
          disableAutoFetch: !isCnCand,
          disableStream: !isCnCand,
        };
        if (item.len && item.len > 0) rangeOpts.length = item.len;
        loadingTask = pdfjsLib.getDocument(rangeOpts);
        const hasFallback = idx < candidates.length - 1;
        let rejectStall = null;
        const resetStall = () => {
          if (!hasFallback || !rejectStall) return;
          clearTimeout(stallTimer);
          stallTimer = setTimeout(() => rejectStall(new Error("Range stalled")), 4500);
        };
        loadingTask.onProgress = (prog) => {
          if (loadToken !== pdfState.renderToken) return;
          if (prog && prog.loaded > 0) resetStall();
          const bar = document.getElementById("pdfProgressBar");
          if (bar && prog && prog.total > 0) {
            const pct = Math.min(96, Math.max(14, Math.round((prog.loaded / prog.total) * 100)));
            bar.style.width = `${pct}%`;
          }
        };
        loadedDoc = await (hasFallback
          ? Promise.race([
              loadingTask.promise,
              new Promise((_, rej) => {
                rejectStall = rej;
                resetStall();
                hardTimer = setTimeout(() => rej(new Error("Range hard timeout")), 14000);
              }),
            ])
          : loadingTask.promise);
        clearTimeout(stallTimer);
        clearTimeout(hardTimer);
        break;
      } catch {
        clearTimeout(stallTimer);
        clearTimeout(hardTimer);
        try { if (loadingTask) loadingTask.destroy(); } catch {}
      }
    }
  }

  if (loadToken !== pdfState.renderToken) return;

  if (loadedDoc) {
    pdfState.doc = loadedDoc;
    const firstPage = await loadedDoc.getPage(1);
    if (loadToken !== pdfState.renderToken) return;
    const baseVp = firstPage.getViewport({ scale: 1.0 });
    pdfState.baseWidth = baseVp.width;
    pdfState.baseHeight = baseVp.height;
    cachePdfDoc(item.p, { doc: loadedDoc, baseWidth: baseVp.width, baseHeight: baseVp.height, firstPage });

    const pad = window.innerWidth <= 960 ? 32 : 56;
    const availW = Math.max(260, Math.min(body.clientWidth || window.innerWidth, window.innerWidth) - pad);
    const maxDefault = window.innerWidth <= 960 ? 1.4 : 1.35;
    const fitScale = Math.min(maxDefault, Math.max(0.45, availW / baseVp.width));
    pdfState.scale = +fitScale.toFixed(2);
    pdfState.autoFitDone = true;

    document.getElementById("pdfTotalPages").textContent = String(loadedDoc.numPages);
    document.getElementById("pdfPageInput").max = String(loadedDoc.numPages);
    document.getElementById("pdfPageInput").value = "1";
    updatePdfModeUI();
    await renderPdfView(1, firstPage);
  } else {
    body.innerHTML = `
      <div class="viewer-status">
        <h3>当前网络加载 PDF 较慢</h3>
        <p>可以直接点击下方按钮高速下载到本地阅读。</p>
        <a class="primary-btn" href="${escapeHtml(getEdgeUrl(item, true))}">直接下载 PDF</a>
      </div>`;
  }
}

async function renderPdfView(targetPage = pdfState.page, prefetchedFirstPage = null) {
  if (!pdfState.doc) return;
  resetPdfObservers();
  const token = ++pdfState.renderToken;
  const doc = pdfState.doc;
  const body = document.getElementById("viewerBody");
  body.innerHTML = "";
  document.getElementById("pdfZoomLabel").textContent = `${Math.round(pdfState.scale * 100)}%`;

  const clampedPage = Math.max(1, Math.min(doc.numPages, targetPage || 1));
  pdfState.page = clampedPage;
  document.getElementById("pdfPageInput").value = String(clampedPage);

  if (pdfState.continuous) {
    const estW = Math.floor(pdfState.baseWidth * pdfState.scale);
    const estH = Math.floor(pdfState.baseHeight * pdfState.scale);
    const frag = document.createDocumentFragment();

    for (let p = 1; p <= doc.numPages; p++) {
      const slot = document.createElement("div");
      slot.className = "pdf-page-slot";
      slot.dataset.page = String(p);
      slot.style.width = `${estW}px`;
      slot.style.height = `${estH}px`;
      slot.innerHTML = `
        <div class="pdf-page-placeholder">正在加载第 ${p} 页…</div>
        <span class="pdf-page-badge">${p} / ${doc.numPages}</span>`;
      pdfState.slots.set(p, slot);
      frag.appendChild(slot);
    }
    body.appendChild(frag);

    if (clampedPage > 1) {
      const targetSlot = pdfState.slots.get(clampedPage);
      if (targetSlot) targetSlot.scrollIntoView({ behavior: "instant", block: "start" });
    } else {
      body.scrollTop = 0;
    }

    // Paint the visible target page FIRST for lowest possible Time-to-First-Page!
    const firstSlot = pdfState.slots.get(clampedPage);
    if (firstSlot) {
      pdfState.inFlightPages.add(clampedPage);
      await renderPageIntoSlot(doc, clampedPage, firstSlot, token, true, clampedPage === 1 ? prefetchedFirstPage : null);
      pdfState.inFlightPages.delete(clampedPage);
      if (token !== pdfState.renderToken || pdfState.doc !== doc) return;
    }

    // Mobile-tuned preload margin so Range-streamed PDFs don't fetch distant pages before Page 1 finishes!
    const preloadMargin = window.innerWidth <= 960 ? "850px 0px" : "1400px 0px";
    pdfState.observer = new IntersectionObserver(
      (entries) => {
        if (token !== pdfState.renderToken || pdfState.doc !== doc) return;
        let added = false;
        entries.forEach((entry) => {
          const p = Number(entry.target.dataset.page);
          if (entry.isIntersecting && !pdfState.renderedPages.has(p) && !pdfState.inFlightPages.has(p)) {
            pdfState.wantedPages.add(p);
            added = true;
          }
        });
        if (added) pumpPdfRenderQueue(doc, token);
      },
      { root: body, rootMargin: preloadMargin, threshold: 0.01 }
    );
    pdfState.slots.forEach((slot) => pdfState.observer.observe(slot));

    // Pre-render next page immediately right after first page paints
    if (clampedPage + 1 <= doc.numPages) pdfState.wantedPages.add(clampedPage + 1);
    if (window.innerWidth > 960 && clampedPage + 2 <= doc.numPages) pdfState.wantedPages.add(clampedPage + 2);
    if (clampedPage > 1) pdfState.wantedPages.add(clampedPage - 1);
    pumpPdfRenderQueue(doc, token);
  } else {
    const slot = document.createElement("div");
    slot.className = "pdf-page-slot";
    slot.dataset.page = String(clampedPage);
    slot.style.width = `${Math.floor(pdfState.baseWidth * pdfState.scale)}px`;
    slot.style.height = `${Math.floor(pdfState.baseHeight * pdfState.scale)}px`;
    slot.innerHTML = `<div class="pdf-page-placeholder">正在加载第 ${clampedPage} 页…</div>`;
    body.appendChild(slot);
    body.scrollTop = 0;
    await renderPageIntoSlot(doc, clampedPage, slot, token, false, clampedPage === 1 ? prefetchedFirstPage : null);
  }

  if (pdfState.thumbsOpen) {
    renderPdfThumbnails(doc, token);
  }
}

async function pumpPdfRenderQueue(doc, token) {
  if (pdfState.pumping) return;
  pdfState.pumping = true;
  const maxConcurrent = window.innerWidth <= 960 && doc.numPages > 12 ? 1 : 2;
  const pickNext = () => {
    let bestPage = null;
    let bestDist = Infinity;
    for (const p of pdfState.wantedPages) {
      if (pdfState.renderedPages.has(p) || pdfState.inFlightPages.has(p)) {
        pdfState.wantedPages.delete(p);
        continue;
      }
      const d = Math.abs(p - pdfState.page);
      if (d < bestDist) {
        bestDist = d;
        bestPage = p;
      }
    }
    if (bestPage !== null) pdfState.wantedPages.delete(bestPage);
    return bestPage;
  };

  const worker = async () => {
    while (true) {
      if (token !== pdfState.renderToken || pdfState.doc !== doc) return;
      const p = pickNext();
      if (p === null) return;
      const slot = pdfState.slots.get(p);
      if (!slot) continue;
      pdfState.inFlightPages.add(p);
      try {
        await renderPageIntoSlot(doc, p, slot, token, true);
      } finally {
        pdfState.inFlightPages.delete(p);
      }
      if (token !== pdfState.renderToken || pdfState.doc !== doc) return;

      // On huge PDFs (> 36 pages), evict far-away canvases to keep mobile RAM low & buttery smooth
      if (doc.numPages > 36 && pdfState.renderedPages.size > 26) {
        for (const rp of [...pdfState.renderedPages]) {
          if (Math.abs(rp - pdfState.page) > 15) {
            const farSlot = pdfState.slots.get(rp);
            if (farSlot) {
              farSlot.innerHTML = `
                <div class="pdf-page-placeholder">第 ${rp} 页</div>
                <span class="pdf-page-badge">${rp} / ${doc.numPages}</span>`;
            }
            pdfState.renderedPages.delete(rp);
          }
        }
      }
    }
  };

  try {
    await Promise.all(Array.from({ length: maxConcurrent }, () => worker()));
  } finally {
    if (token === pdfState.renderToken) pdfState.pumping = false;
  }
}

async function renderPageIntoSlot(doc, pageNum, slot, token, showBadge, prefetchedPage = null) {
  if (!doc || token !== pdfState.renderToken || pdfState.doc !== doc) return;

  // Instant <10ms synchronous reopen hit from cached Page-1 bitmap!
  const cacheKey = pdfState.currentItem && pdfState.currentItem.p;
  const cachedEntry = cacheKey ? _pdfDocCache.get(cacheKey) : null;
  if (
    pageNum === 1 &&
    cachedEntry &&
    cachedEntry.p1 &&
    Math.abs(cachedEntry.p1.scale - pdfState.scale) < 0.01
  ) {
    const snap = cachedEntry.p1;
    const canvas = document.createElement("canvas");
    canvas.className = "pdf-page-canvas";
    canvas.width = snap.canvas.width;
    canvas.height = snap.canvas.height;
    canvas.style.width = `${snap.cssW}px`;
    canvas.style.height = `${snap.cssH}px`;
    const ctx = canvas.getContext("2d", { alpha: false });
    ctx.drawImage(snap.canvas, 0, 0);
    slot.style.width = `${snap.cssW}px`;
    slot.style.height = `${snap.cssH}px`;
    slot.innerHTML = "";
    slot.appendChild(canvas);
    if (showBadge) {
      const badge = document.createElement("span");
      badge.className = "pdf-page-badge";
      badge.textContent = `1 / ${doc.numPages}`;
      slot.appendChild(badge);
    }
    pdfState.renderedPages.add(1);
    return;
  }

  const page = prefetchedPage || (await doc.getPage(pageNum));
  if (token !== pdfState.renderToken || pdfState.doc !== doc) return;
  const maxDpr = window.innerWidth <= 960 ? 1.75 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const viewport = page.getViewport({ scale: pdfState.scale });
  const cssW = Math.floor(viewport.width);
  const cssH = Math.floor(viewport.height);

  const canvas = document.createElement("canvas");
  canvas.className = "pdf-page-canvas";
  canvas.width = Math.floor(viewport.width * dpr);
  canvas.height = Math.floor(viewport.height * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;

  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.scale(dpr, dpr);
  await page.render({ canvasContext: ctx, viewport }).promise;
  if (token !== pdfState.renderToken || pdfState.doc !== doc) return;

  slot.style.width = `${cssW}px`;
  slot.style.height = `${cssH}px`;
  slot.innerHTML = "";
  slot.appendChild(canvas);
  if (showBadge) {
    const badge = document.createElement("span");
    badge.className = "pdf-page-badge";
    badge.textContent = `${pageNum} / ${doc.numPages}`;
    slot.appendChild(badge);
  }
  pdfState.renderedPages.add(pageNum);

  if (pageNum === 1 && cachedEntry) {
    const capturedScale = pdfState.scale;
    setTimeout(() => {
      try {
        const snapCanvas = document.createElement("canvas");
        snapCanvas.width = canvas.width;
        snapCanvas.height = canvas.height;
        snapCanvas.getContext("2d", { alpha: false }).drawImage(canvas, 0, 0);
        cachedEntry.p1 = { canvas: snapCanvas, scale: capturedScale, cssW, cssH };
      } catch {}
    }, 0);
  }
}

function goToPdfPage(pageNum) {
  if (!pdfState.doc) return;
  const oldPage = pdfState.page;
  const p = Math.max(1, Math.min(pdfState.doc.numPages, pageNum));
  pdfState.programmaticScrollUntil = Date.now() + 700;
  syncActivePageUI(p);
  if (pdfState.continuous) {
    const slot = pdfState.slots.get(p);
    if (slot) {
      const behavior = Math.abs(p - oldPage) <= 2 ? "smooth" : "instant";
      slot.scrollIntoView({ behavior, block: "start" });
      if (!pdfState.renderedPages.has(p)) {
        pdfState.wantedPages.add(p);
        if (p + 1 <= pdfState.doc.numPages) pdfState.wantedPages.add(p + 1);
        if (p > 1) pdfState.wantedPages.add(p - 1);
        pumpPdfRenderQueue(pdfState.doc, pdfState.renderToken);
      }
    }
  } else {
    renderPdfView(p);
  }
}

function renderPdfThumbnails(doc, token) {
  const strip = document.getElementById("pdfThumbStrip");
  if (!strip || !doc) return;
  if (pdfState.thumbObserver) {
    pdfState.thumbObserver.disconnect();
    pdfState.thumbObserver = null;
  }
  strip.innerHTML = "";
  strip.classList.remove("hidden");

  const frag = document.createDocumentFragment();
  for (let p = 1; p <= doc.numPages; p++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pdf-thumb-item ${p === pdfState.page ? "active" : ""}`;
    btn.dataset.page = String(p);
    btn.innerHTML = `
      <div class="pdf-thumb-box" data-thumb-box="${p}">P${p}</div>
      <span class="pdf-thumb-num">第 ${p} 页</span>`;
    btn.addEventListener("click", () => goToPdfPage(p));
    frag.appendChild(btn);
  }
  strip.appendChild(frag);

  const renderedThumbs = new Set();
  pdfState.thumbObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(async (entry) => {
        if (!entry.isIntersecting) return;
        const p = Number(entry.target.dataset.page);
        if (renderedThumbs.has(p)) return;
        renderedThumbs.add(p);
        if (token !== pdfState.renderToken || pdfState.doc !== doc) return;
        try {
          const page = await doc.getPage(p);
          if (token !== pdfState.renderToken || pdfState.doc !== doc) return;
          const baseVp = page.getViewport({ scale: 1.0 });
          const tScale = Math.min(0.32, 130 / Math.max(baseVp.width, baseVp.height));
          const vp = page.getViewport({ scale: tScale });
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.floor(vp.width));
          c.height = Math.max(1, Math.floor(vp.height));
          const ctx = c.getContext("2d", { alpha: false });
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          if (token !== pdfState.renderToken || pdfState.doc !== doc) return;
          const box = entry.target.querySelector(".pdf-thumb-box");
          if (box) {
            box.innerHTML = "";
            box.appendChild(c);
          }
        } catch {}
      });
    },
    { root: strip, rootMargin: "220px", threshold: 0.01 }
  );

  strip.querySelectorAll(".pdf-thumb-item").forEach((el) => pdfState.thumbObserver.observe(el));
}

function handleViewerScroll() {
  if (!pdfState.doc || !pdfState.continuous || !pdfState.slots.size) return;
  if (Date.now() < pdfState.programmaticScrollUntil) return;
  if (pdfState.scrollRaf) return;
  pdfState.scrollRaf = requestAnimationFrame(() => {
    pdfState.scrollRaf = 0;
    const body = document.getElementById("viewerBody");
    if (!body || !pdfState.doc || !pdfState.continuous) return;
    const bodyRect = body.getBoundingClientRect();
    const targetY = bodyRect.top + Math.min(bodyRect.height * 0.35, 220);
    let bestPage = pdfState.page;
    let bestDist = Infinity;
    pdfState.slots.forEach((slot, p) => {
      const r = slot.getBoundingClientRect();
      if (r.bottom < bodyRect.top - 400 || r.top > bodyRect.bottom + 400) return;
      const d = Math.abs(r.top - targetY);
      if (d < bestDist) {
        bestDist = d;
        bestPage = p;
      }
    });
    if (bestPage !== pdfState.page) {
      syncActivePageUI(bestPage);
    }
  });
}

function closeViewer() {
  resetPdfObservers();
  pdfState.renderToken++;
  pdfState.doc = null;
  pdfState.rendering = false;
  pdfState.thumbsOpen = false;
  galleryState = { items: [], index: -1 };
  document.getElementById("viewerModal").classList.add("hidden");
  document.getElementById("imgGalleryControls").classList.add("hidden");
  document.getElementById("viewerAltBtn").classList.add("hidden");
  document.getElementById("pdfThumbStrip").classList.add("hidden");
  document.getElementById("pdfThumbStrip").innerHTML = "";
  document.getElementById("viewerBody").classList.remove("iframe-mode");
  document.getElementById("viewerBody").innerHTML = "";
  document.documentElement.classList.remove("modal-open");
  document.body.classList.remove("modal-open");
  document.body.style.overflow = "";
  if (!FULL_CATALOG_READY) setTimeout(() => ensureFullCatalogLoaded(), 400);
}

// ================= Controls & Events =================
function syncSidebarAria() {
  const sb = document.getElementById("sidebar");
  if (!sb) return;
  const isMobile = window.matchMedia("(max-width: 960px)").matches;
  if (!isMobile) {
    sb.removeAttribute("aria-hidden");
    sb.classList.remove("open");
    const bd = document.getElementById("sidebarBackdrop");
    if (bd) bd.classList.add("hidden");
  } else {
    sb.setAttribute("aria-hidden", sb.classList.contains("open") ? "false" : "true");
  }
}

function closeMobileSidebar() {
  const sb = document.getElementById("sidebar");
  sb.classList.remove("open");
  syncSidebarAria();
  document.getElementById("sidebarBackdrop").classList.add("hidden");
  if (document.getElementById("viewerModal").classList.contains("hidden")) {
    document.body.style.overflow = "";
  }
}

function bindGlobalEvents() {
  syncSidebarAria();
  window.addEventListener("hashchange", handleHashRoute);

  document.getElementById("brandHome").addEventListener("click", (e) => {
    e.preventDefault();
    navigateHash("#/");
  });
  document.getElementById("homeNavBtn").addEventListener("click", (e) => {
    e.preventDefault();
    navigateHash("#/");
  });
  document.getElementById("contributeNavBtn").addEventListener("click", (e) => {
    e.preventDefault();
    navigateHash("#/contribute");
  });

  const yearBtn = document.getElementById("yearBtn");
  const yearMenu = document.getElementById("yearMenu");
  yearBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = yearMenu.classList.contains("hidden");
    yearMenu.classList.toggle("hidden", !isHidden);
    yearBtn.setAttribute("aria-expanded", String(isHidden));
  });
  yearMenu.querySelectorAll(".year-opt").forEach((opt) => {
    opt.addEventListener("click", () => {
      state.activeYear = opt.dataset.year;
      localStorage.setItem("whu_eis_year", state.activeYear);
      updateYearPickerUI();
      closeYearMenu();
      handleHashRoute();
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".year-picker-wrap")) closeYearMenu();
  });

  document.getElementById("openGuideBtn").addEventListener("click", () => {
    closeMobileSidebar();
    navigateHash("#/guide");
  });
  document.getElementById("openLargeBtn").addEventListener("click", () => {
    closeMobileSidebar();
    navigateHash("#/large");
  });

  document.getElementById("menuToggle").addEventListener("click", () => {
    const sb = document.getElementById("sidebar");
    sb.classList.add("open");
    sb.setAttribute("aria-hidden", "false");
    document.getElementById("sidebarBackdrop").classList.remove("hidden");
    document.body.style.overflow = "hidden";
  });
  document.getElementById("closeSidebar").addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

  const searchInput = document.getElementById("globalSearch");
  const searchClearBtn = document.getElementById("searchClearBtn");
  if (searchClearBtn) {
    searchClearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchClearBtn.classList.add("hidden");
      document.getElementById("searchDropdown").classList.add("hidden");
      _srActiveIdx = -1;
      searchInput.focus();
    });
  }
  let _slashFocusAt = 0;
  searchInput.addEventListener("input", (e) => {
    if (Date.now() - _slashFocusAt < 120 && e.target.value.startsWith("/")) {
      e.target.value = e.target.value.slice(1);
    }
    handleGlobalSearch(e.target.value);
  });
  searchInput.addEventListener("keydown", (e) => {
    const dd = document.getElementById("searchDropdown");
    if (!dd || dd.classList.contains("hidden")) return;
    const items = [...dd.querySelectorAll(".sr-item")];
    if (!items.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      _srActiveIdx = (_srActiveIdx + 1) % items.length;
      updateSearchHighlight(dd);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      _srActiveIdx = (_srActiveIdx - 1 + items.length) % items.length;
      updateSearchHighlight(dd);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = items[_srActiveIdx >= 0 ? _srActiveIdx : 0];
      if (target) target.click();
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) {
      document.getElementById("searchDropdown").classList.add("hidden");
    }
  });
  document.addEventListener("keydown", (e) => {
    const modalOpen = !document.getElementById("viewerModal").classList.contains("hidden");
    const inInput = document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA");
    if (e.key === "/" && !inInput && !modalOpen) {
      e.preventDefault();
      e.stopPropagation();
      _slashFocusAt = Date.now();
      searchInput.focus();
      searchInput.select();
    } else if (e.key === "Escape") {
      document.getElementById("searchDropdown").classList.add("hidden");
      closeYearMenu();
      closeMobileSidebar();
      if (modalOpen) closeViewer();
    } else if (modalOpen && galleryState.items.length > 1 && !inInput) {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        renderGalleryImage(galleryState.index - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        renderGalleryImage(galleryState.index + 1);
      }
    } else if (modalOpen && pdfState.doc && !inInput) {
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goToPdfPage(pdfState.page - 1);
      } else if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        goToPdfPage(pdfState.page + 1);
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        pdfState.scale = Math.min(2.5, +(pdfState.scale + 0.2).toFixed(2));
        renderPdfView(pdfState.page);
      } else if (e.key === "-") {
        e.preventDefault();
        pdfState.scale = Math.max(0.4, +(pdfState.scale - 0.2).toFixed(2));
        renderPdfView(pdfState.page);
      }
    }
  });

  window.addEventListener("resize", () => {
    syncSidebarAria();
    if (!pdfState.doc || document.getElementById("viewerModal").classList.contains("hidden")) return;
    clearTimeout(pdfState.resizeTimer);
    pdfState.resizeTimer = setTimeout(() => {
      if (!pdfState.doc) return;
      const body = document.getElementById("viewerBody");
      const pad = window.innerWidth <= 960 ? 16 : 48;
      const availW = Math.max(260, Math.min(body.clientWidth || window.innerWidth, window.innerWidth) - pad);
      const maxDefault = window.innerWidth <= 960 ? 1.4 : 1.35;
      const newScale = +Math.min(maxDefault, Math.max(0.45, availW / pdfState.baseWidth)).toFixed(2);
      if (Math.abs(newScale - pdfState.scale) >= 0.06) {
        pdfState.scale = newScale;
        renderPdfView(pdfState.page);
      }
    }, 180);
  });

  document.getElementById("viewerCloseBtn").addEventListener("click", closeViewer);
  document.getElementById("viewerModal").addEventListener("click", (e) => {
    if (e.target.id === "viewerModal") closeViewer();
  });
  document.getElementById("viewerDownloadBtn").addEventListener("click", () => {
    showToast("正在通过加速通道开始下载…");
  });
  document.getElementById("viewerBody").addEventListener("scroll", handleViewerScroll, { passive: true });
  document.getElementById("pdfPrev").addEventListener("click", () => {
    if (!pdfState.doc || pdfState.page <= 1) return;
    goToPdfPage(pdfState.page - 1);
  });
  document.getElementById("pdfNext").addEventListener("click", () => {
    if (!pdfState.doc || pdfState.page >= pdfState.doc.numPages) return;
    goToPdfPage(pdfState.page + 1);
  });
  const pageInput = document.getElementById("pdfPageInput");
  const commitPageInput = () => {
    if (!pdfState.doc) return;
    let p = parseInt(pageInput.value, 10);
    if (isNaN(p)) p = 1;
    pageInput.blur();
    const vb = document.getElementById("viewerBody");
    if (vb) vb.focus({ preventScroll: true });
    goToPdfPage(p);
  };
  pageInput.addEventListener("change", () => commitPageInput());
  pageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      commitPageInput();
    }
  });
  document.getElementById("pdfZoomIn").addEventListener("click", () => {
    pdfState.scale = Math.min(2.5, +(pdfState.scale + 0.2).toFixed(2));
    renderPdfView(pdfState.page);
  });
  document.getElementById("pdfZoomOut").addEventListener("click", () => {
    pdfState.scale = Math.max(0.4, +(pdfState.scale - 0.2).toFixed(2));
    renderPdfView(pdfState.page);
  });
  const zoomLabelBtn = document.getElementById("pdfZoomLabel");
  if (zoomLabelBtn) {
    zoomLabelBtn.addEventListener("click", () => {
      if (!pdfState.doc || !pdfState.baseWidth) return;
      const body = document.getElementById("viewerBody");
      const pad = window.innerWidth <= 960 ? 32 : 56;
      const availW = Math.max(260, Math.min(body.clientWidth || window.innerWidth, window.innerWidth) - pad);
      const maxDefault = window.innerWidth <= 960 ? 1.4 : 1.35;
      pdfState.scale = +Math.min(maxDefault, Math.max(0.45, availW / pdfState.baseWidth)).toFixed(2);
      renderPdfView(pdfState.page);
      showToast("已重置为适配页宽");
    });
  }
  // Touch swipe left/right on mobile multi-page exam photo galleries!
  let _swipeStartX = 0;
  let _swipeStartY = 0;
  const vbEl = document.getElementById("viewerBody");
  if (vbEl) {
    vbEl.addEventListener(
      "touchstart",
      (e) => {
        if (galleryState.items.length <= 1 || !e.touches || e.touches.length !== 1) return;
        _swipeStartX = e.touches[0].clientX;
        _swipeStartY = e.touches[0].clientY;
      },
      { passive: true }
    );
    vbEl.addEventListener(
      "touchend",
      (e) => {
        if (galleryState.items.length <= 1 || !e.changedTouches || !e.changedTouches.length) return;
        const dx = e.changedTouches[0].clientX - _swipeStartX;
        const dy = e.changedTouches[0].clientY - _swipeStartY;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          renderGalleryImage(galleryState.index + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );
  }
  document.getElementById("pdfThumbBtn").addEventListener("click", () => {
    if (!pdfState.doc) return;
    pdfState.thumbsOpen = !pdfState.thumbsOpen;
    updatePdfModeUI();
    if (pdfState.thumbsOpen) {
      renderPdfThumbnails(pdfState.doc, pdfState.renderToken);
    }
  });
  document.getElementById("pdfModeBtn").addEventListener("click", () => {
    pdfState.continuous = !pdfState.continuous;
    updatePdfModeUI();
    renderPdfView(pdfState.page);
  });
  document.getElementById("imgPrevBtn").addEventListener("click", () => {
    if (galleryState.items.length > 1) renderGalleryImage(galleryState.index - 1);
  });
  document.getElementById("imgNextBtn").addEventListener("click", () => {
    if (galleryState.items.length > 1) renderGalleryImage(galleryState.index + 1);
  });
}

init();
