export default {
  nav: ["首页", "徒步路线", "安全工具", "行程规划", "资料来源"], menu: "菜单", close: "关闭", language: "语言", skip: "跳到正文",
  title: "TrekSafe Nepal：用您的语言规划安全的喜马拉雅徒步",
  h1: "用您的语言规划安全的喜马拉雅徒步", sub: "为尼泊尔徒步制定逐日行程，并检查每晚的住宿海拔。",
  gen: "生成行程", trek: "路线", days: "天数", budget: "预算（NPR）", season: "季节", fitness: "体能",
  seasons: { spring: "春季（3至5月）", autumn: "秋季（10至11月）", winter: "冬季（12至2月）", monsoon: "雨季（6至9月）" },
  levels: { beginner: "新手", intermediate: "中等", fit: "体能好且有经验" },
  grades: { Beginner: "入门", Moderate: "中等", "High Altitude": "高海拔" },
  dayN: n => `第${n}天`, daysN: n => `${n}天`, topNight: "最高住宿点", watchNights: n => `${n}个夜晚需注意`, noWatch: "没有夜晚超出标准",
  daysError: n => `请输入1至${n}天。`, budgetError: "请输入整数卢比金额。",

  treksT: "尼泊尔最热门的徒步路线", minDays: n => `至少${n}天`, seeAll: "比较五条路线",
  blurb: { "poon-hill": "穿过杜鹃花林，去看著名日出的安纳布尔纳短线。", "mardi-himal": "安静的山脊路线，近看鱼尾峰。", langtang: "靠近加德满都的山谷，有塔芒村庄和冰川景色。", abc: "走进安纳布尔纳圣地的群峰环抱之中。", ebc: "通往珠峰脚下的昆布路线，需要认真适应海拔。" },
  askT: "用您习惯的语言提问", askLead: "答案来自核对过的资料，并附链接供您查阅。",
  ruleT: "海拔3,000米以上，每晚住宿点比前一晚升高不要超过500米。", ruleSource: "美国野外医学会指南，引自CDC黄皮书", ruleTry: "检查一晚",
  disc: "仅为规划辅助。路况与医疗决定请务必向持证向导确认。", photos: "图片来源", walk: "播放路线", pause: "暂停", photosNote: "照片按此处列出的许可协议使用。", explore: "网站导航", official: "官方信息", giveFb: "提交反馈",
  theme: "主题", themes: { light: "浅色", dark: "深色" }, themeTo: { dark: "深色主题", light: "浅色主题" },

  tH: "同一海拔刻度上的五条路线", tLead: "线条表示每晚的住宿海拔，标出的横线是3,000米。", grade: "难度", region: "地区", highPoint: "最高点", shortest: "最短行程", perDay: "每日费用", plan: name => `规划${name}`,
  trailT: "兰塘已重新开放", trailP: "2026年8月的洪水损坏了通往夏布鲁贝西的道路。TAAN于10月22日宣布山谷重新开放。出发前请向NTB或TAAN确认通行情况。", trailLink: "阅读通知",

  limitAt: m => `今晚上限：${m}`,
  cT: "检查今晚的海拔", last: "昨晚（米）", tonight: "今晚（米）",
  cEmpty: "请输入两个海拔，范围0至9,000米。", cWatch: (g, m) => `太高了，升高了${g}。请住在${m}或更低处，或先多住一晚。`, cOk: g => `符合标准，升高了${g}。`, cLow: "符合标准。限制从3,000米以上开始。", cDown: "下降或停留在同一高度都没有问题。", cNote: "身体感觉比任何数字都重要。",
  uT: "如果感到不适", uRows: [["头痛，并伴有恶心、头晕、疲倦或睡眠差", "停止上升并休息。这可能是高原反应（AMS）。"], ["同样的症状正在加重", "下撤。不要等到早上再看是否好转。"], ["意识混乱、站立不稳，或休息时也气喘", "立即下撤并寻求医疗救助。这是紧急情况。"]], uSource: "CDC黄皮书：高海拔疾病",
  pT: "各路线的许可证", pHead: ["路线", "入山许可", "常见报价"], pAcap: "安纳布尔纳保护区（ACAP）", pLang: "兰塘国家公园", pSag: "萨加玛塔国家公园，另需昆布地方许可", pPlus: "另加 NPR 2,000至3,000",
  pNote: "TIMS卡费用为NPR 2,000（南盟国家公民NPR 1,000）。部分地区还要求持证向导陪同。各来源说法不一，请向尼泊尔旅游局确认。", pLink: "阅读TIMS规定",

  plT: "您的行程", tabPlan: "行程", tabAsk: "咨询向导", within: a => `比预算少${a}`, over: a => `超出预算${a}`, costs: (d, x) => `每天${d}，另加许可证约${x}`,
  notes: {
    too_short: p => `${p.days}天走这条路线太短。这里显示最短的${p.min}天行程。`, rest_added: p => `多出的时间安排为在${p.places.join("和")}休整一晚。`, spare: p => `最后留出${p.days}天机动时间，应对天气或交通延误。`,
    winter: () => "冬季：会有积雪，高处的旅馆可能停业。", monsoon: () => "雨季：多雨、多云，有蚂蟥。请预留机动时间。", beginner_high: () => "不建议没有高海拔经验的新手选择。",
  },
  cols: ["天", "住宿地", "海拔", "变化", "检查"], status: { safe: "正常", warn: "注意", rest: "休整", down: "下降", spare: "机动" },
  watchHelp: "“注意”的夜晚升高超过500米。请休息、多喝水，头痛时不要继续上升。",
  dl: "下载PDF", share: "复制链接", copied: "链接已复制", copyFail: "请从浏览器地址栏复制。", pack: "装备清单", packed: (n, all) => `已备${n}件，共${all}件`,
  items: { boots: "已磨合的徒步鞋", down: "保暖羽绒服", shell: "防雨外套", headlamp: "头灯和备用电池", water: "净水片", firstaid: "急救包和高原药物（请咨询医生）", sun: "防晒霜、太阳镜和帽子", papers: "护照复印件、TIMS卡和许可证", layers: "轻薄叠穿衣物", sunhat: "遮阳帽", fleece: "中厚抓绒衣", bag10: "−10 °C睡袋", gloves: "保暖手套", crampons: "翻越高山口用的冰爪", poncho: "雨披和背包罩", leech: "防蚂蟥袜", bag15: "−15 °C睡袋", diamox: "就Diamox咨询医生", buffer: "留出额外休息的日子" },
  retry: "重试", loading: "加载中", errors: { offline: "服务器没有响应。请检查网络后重试。", busy: "提问过于频繁。请等一分钟再试。", server: "服务器出现问题。请重试。" },

  guide: "TrekSafe向导", greet: "Namaste！关于尼泊尔徒步的问题都可以问我。", ph: "询问许可证、季节、海拔…", ask: "提问", you: "您", search: "正在检索资料…", clear: "清除对话", src: "来源",
  examples: ["新手适合哪条路线？", "我需要什么许可证？", "高原反应有什么症状？"], offline: "AI目前离线，只能显示资料中的英文句子。", chatDisc: "由AI生成。安全决定请向持证向导确认。",

  sH: "答案来自哪里", sLead: (d, p) => `向导会检索${d}份资料中的${p}个段落。`, sCols: ["资料", "主题", "段落"], checked: "团队已核对", sNote: "费用、季节和装备信息来自徒步公司，并非官方来源，请仅作规划参考。",
  topics: { route: "路线", permits: "许可证", costs: "费用", packing: "装备", seasons: "季节", altitude_safety: "海拔", verified: "安全" },
  fbT: "为您的体验评分", fbStars: n => `${n}星`, fbPh: "我们应该改进什么？（可选）", fbSend: "提交反馈", fbOk: "谢谢，我们已收到您的反馈。", fbPick: "请先选择评分。",
};
