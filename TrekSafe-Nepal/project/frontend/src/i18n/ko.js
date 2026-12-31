export default {
  nav: ["홈", "트레킹", "안전 도구", "플래너", "출처"], menu: "메뉴", close: "닫기", language: "언어", skip: "본문으로 이동",
  title: "TrekSafe Nepal: 나의 언어로 안전한 히말라야 트레킹 계획",
  h1: "나의 언어로 안전한 히말라야 트레킹 계획", sub: "매일 밤의 숙박 고도를 확인하며 네팔 일정을 하루 단위로 짜 드립니다.",
  gen: "일정 생성", trek: "코스", days: "일수", budget: "예산 (NPR)", season: "계절", fitness: "체력",
  seasons: { spring: "봄 (3~5월)", autumn: "가을 (10~11월)", winter: "겨울 (12~2월)", monsoon: "우기 (6~9월)" },
  levels: { beginner: "초보자", intermediate: "중급자", fit: "체력과 경험 있음" },
  grades: { Beginner: "초급", Moderate: "중급", "High Altitude": "고산" },
  dayN: n => `${n}일차`, daysN: n => `${n}일`, topNight: "가장 높은 숙박지", watchNights: n => `주의할 밤 ${n}박`, noWatch: "기준을 넘는 밤이 없습니다",
  daysError: n => `1~${n}일 사이로 입력하세요.`, budgetError: "루피 금액을 정수로 입력하세요.",

  treksT: "네팔의 인기 트레킹", minDays: n => `${n}일 이상`, seeAll: "다섯 코스 비교하기",
  blurb: { "poon-hill": "랄리구라스 숲을 지나 유명한 일출을 보러 가는 짧은 코스.", "mardi-himal": "마차푸차레를 가까이서 보는 조용한 능선길.", langtang: "카트만두에서 가까운 계곡. 타망 마을과 빙하 풍경.", abc: "안나푸르나 생추어리를 둘러싼 봉우리 속으로.", ebc: "에베레스트 기슭으로 가는 쿰부 길. 고도 적응이 꼭 필요합니다." },
  askT: "편한 언어로 물어보세요", askLead: "확인된 문서를 바탕으로 답하고, 직접 읽을 수 있는 링크를 드립니다.",
  ruleT: "3,000 m 위에서는 전날 밤보다 500 m 넘게 높은 곳에서 자지 마세요.", ruleSource: "Wilderness Medical Society 지침 (CDC 옐로북)", ruleTry: "하룻밤 확인하기",
  disc: "계획 보조 도구입니다. 등산로와 의료 관련 결정은 반드시 공인 가이드와 확인하세요.", photos: "사진 출처", walk: "경로 재생", pause: "일시정지", photosNote: "사진은 여기에 표시된 라이선스에 따라 사용합니다.", explore: "둘러보기", official: "공식 정보", giveFb: "의견 보내기",
  theme: "테마", themes: { light: "라이트", dark: "다크" }, themeTo: { dark: "다크 테마", light: "라이트 테마" },

  tH: "같은 고도 눈금으로 보는 다섯 코스", tLead: "선은 숙박지의 고도를 나타냅니다. 표시된 선이 3,000 m입니다.", grade: "난이도", region: "지역", highPoint: "최고 지점", shortest: "최단 일정", perDay: "하루 비용", plan: name => `${name} 계획하기`,
  trailT: "랑탕이 다시 열렸습니다", trailP: "2026년 8월 홍수로 샤브루베시로 가는 도로가 손상되었습니다. TAAN은 10월 22일 계곡 재개방을 알렸습니다. 출발 전에 NTB나 TAAN에 통행 상황을 확인하세요.", trailLink: "공지 읽기",

  limitAt: m => `오늘 밤 한도: ${m}`,
  cT: "오늘 밤 고도 확인", last: "어젯밤 (m)", tonight: "오늘 밤 (m)",
  cEmpty: "두 고도를 0~9,000 m 사이로 입력하세요.", cWatch: (g, m) => `너무 높습니다. ${g} 상승입니다. ${m} 이하에서 자거나, 먼저 하룻밤 더 머무르세요.`, cOk: g => `기준 안입니다. ${g} 상승입니다.`, cLow: "기준 안입니다. 제한은 3,000 m 위부터 적용됩니다.", cDown: "내려가거나 같은 높이에 머무는 것은 괜찮습니다.", cNote: "어떤 숫자보다 몸 상태가 더 중요합니다.",
  uT: "몸이 좋지 않다면", uRows: [["두통과 함께 메스꺼움, 어지러움, 피로 또는 불면", "더 오르지 말고 쉬세요. 고산병(AMS)일 수 있습니다."], ["같은 증상이 점점 심해짐", "내려가세요. 아침까지 지켜보지 마세요."], ["혼란, 균형 상실, 또는 쉬어도 숨이 참", "즉시 내려가서 의료 도움을 받으세요. 응급 상황입니다."]], uSource: "CDC 옐로북: 고산 질환",
  pT: "코스별 허가증", pHead: ["코스", "입장 허가", "흔히 안내되는 요금"], pAcap: "안나푸르나 보호구역 (ACAP)", pLang: "랑탕 국립공원", pSag: "사가르마타 국립공원과 쿰부 지방 허가", pPlus: "추가 NPR 2,000~3,000",
  pNote: "TIMS 카드는 NPR 2,000입니다 (SAARC 국민은 NPR 1,000). 공인 가이드 동행이 필요한 지역도 있습니다. 출처마다 내용이 다르니 네팔 관광청에 확인하세요.", pLink: "TIMS 규정 읽기",

  plT: "나의 일정", tabPlan: "일정", tabAsk: "가이드에게 질문", within: a => `예산보다 ${a} 적음`, over: a => `예산 ${a} 초과`, costs: (d, x) => `하루 ${d}, 허가증 약 ${x} 별도`,
  notes: {
    too_short: p => `${p.days}일은 이 코스에 너무 짧습니다. 가장 짧은 ${p.min}일 일정을 보여 드립니다.`, rest_added: p => `남는 시간은 ${p.places.join(", ")}에서 쉬는 밤으로 넣었습니다.`, spare: p => `날씨나 교통 지연에 대비해 마지막에 예비일 ${p.days}일을 두었습니다.`,
    winter: () => "겨울: 눈이 오고 높은 곳의 숙소가 닫을 수 있습니다.", monsoon: () => "우기: 비와 거머리, 구름이 많습니다. 예비일을 두세요.", beginner_high: () => "고산 경험이 없는 초보자에게는 권하지 않습니다.",
  },
  cols: ["일차", "숙박지", "고도", "변화", "확인"], status: { safe: "정상", warn: "주의", rest: "휴식", down: "하산", spare: "예비일" },
  watchHelp: "주의할 밤에는 500 m 넘게 오릅니다. 쉬면서 물을 마시고, 두통이 있으면 더 오르지 마세요.",
  dl: "PDF 다운로드", share: "링크 복사", copied: "링크를 복사했습니다", copyFail: "브라우저 주소창에서 복사하세요.", pack: "준비물 목록", packed: (n, all) => `${all}개 중 ${n}개 준비됨`,
  items: { boots: "길들인 등산화", down: "따뜻한 다운 재킷", shell: "방수 재킷", headlamp: "헤드램프와 여분 배터리", water: "정수 알약", firstaid: "구급상자와 고산병 약 (의사와 상담)", sun: "자외선 차단제, 선글라스, 모자", papers: "여권 사본, TIMS 카드, 허가증", layers: "얇은 겹옷", sunhat: "햇빛 가리개 모자", fleece: "중간 두께 플리스", bag10: "−10 °C 침낭", gloves: "방한 장갑", crampons: "높은 고개용 아이젠", poncho: "판초와 배낭 커버", leech: "거머리 방지 양말", bag15: "−15 °C 침낭", diamox: "다이아목스에 대해 의사와 상담", buffer: "추가 휴식을 위한 예비일" },
  retry: "다시 시도", loading: "불러오는 중", errors: { offline: "서버가 응답하지 않습니다. 연결을 확인하고 다시 시도하세요.", busy: "질문이 너무 많습니다. 1분 뒤에 다시 시도하세요.", server: "서버에 문제가 생겼습니다. 다시 시도하세요." },

  guide: "TrekSafe 가이드", greet: "나마스테! 네팔 트레킹에 대해 무엇이든 물어보세요.", ph: "허가증, 시즌, 고도에 대해 질문…", ask: "질문하기", you: "나", search: "문서를 찾는 중…", clear: "대화 지우기", src: "출처",
  examples: ["초보자에게 맞는 트레킹은?", "어떤 허가증이 필요한가요?", "고산병은 어떤 증상인가요?"], offline: "지금은 AI가 오프라인이라 문서의 영어 문장만 보여 드립니다.", chatDisc: "AI가 만든 답변입니다. 안전 관련 결정은 공인 가이드와 확인하세요.",

  sH: "답변의 출처", sLead: (d, p) => `가이드는 문서 ${d}건의 ${p}개 구절을 검색합니다.`, sCols: ["문서", "주제", "구절"], checked: "팀이 확인함", sNote: "비용, 계절, 준비물 정보는 공식 자료가 아니라 트레킹 회사의 자료입니다. 계획용 참고치로만 보세요.",
  topics: { route: "코스", permits: "허가증", costs: "비용", packing: "준비물", seasons: "계절", altitude_safety: "고도", verified: "안전" },
  fbT: "경험을 평가해 주세요", fbStars: n => `별 ${n}개`, fbPh: "무엇을 개선하면 좋을까요? (선택)", fbSend: "의견 보내기", fbOk: "감사합니다. 의견을 받았습니다.", fbPick: "먼저 별점을 선택하세요.",
};
