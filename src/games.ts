export const statusLabels = {
  online: "서버 운영 중",
  test: "테스트 서버",
  offline: "서버 없이 플레이",
  closed: "서버 운영 종료",
} as const;

export type GameStatus = keyof typeof statusLabels;

export type Game = {
  id: string;
  creator: string;
  title: string;
  genre: string;
  description: string;
  status: GameStatus;
  statusLabel?: string;
  date: string;
  dateLabel: string;
  image: string;
  href: string;
  action: string;
  note?: string;
};

export const games: Game[] = [
  {
    creator: "정승원",
    id: "defense07", title: "07수비대", genre: "협동 디펜스 · 5인",
    description: "이름과 구역을 고르면 다섯 명이 모일 때 자동으로 시작합니다. 성벽으로 적을 유도하고 친구의 방어탑을 수리하며 28번의 침공을 막아 보세요.",
    status: "test", date: "2026-12-19", dateLabel: "테스트 공개",
    image: "images/defense07.png", href: "https://defense07-test.vercel.app/#294acffd7c1767ee41", action: "수비대 참가",
  },
  {
    creator: "백승욱",
    id: "baduk-room", title: "대국 연습실", genre: "바둑 · 장기 · 오목",
    description: "컴퓨터와 바둑, 장기, 오목을 두며 실력을 키워 보세요. 바둑은 13줄과 19줄 중 하나를 고르고 18급부터 1급까지 상대 급수를 정할 수 있어요.",
    status: "online", date: "2026-12-15", dateLabel: "포털 등록",
    image: "images/baduk-room.svg", href: "https://babadodokk.vercel.app/", action: "게임 열기",
  },
  {
    creator: "정승원",
    id: "baseline", title: "베이스라인", genre: "KBO 야구 구단 운영 · 온라인",
    description: "KBO 선수 카드로 9명의 타순과 선발 로테이션을 짜세요. 친구들과 리그를 치르며 경기 중 직접 작전을 지시할 수 있어요.",
    status: "test", date: "2026-12-14", dateLabel: "테스트 공개",
    image: "images/baseline.svg", href: "https://baseline-friends.vercel.app/", action: "테스트 플레이",
  },
  {
    creator: "김동준",
    id: "protect-the-empire", title: "제국을 지켜라", genre: "실시간 전략 · 최대 8인",
    description: "Protect the Empire에서 광물을 모으고 병력을 훈련하세요. 대륙 곳곳의 성을 점령해 시간마다 점수를 쌓는 전략 게임입니다.",
    status: "test", date: "2026-12-13", dateLabel: "저장소 개설",
    image: "images/empire.svg", href: "https://garciajun88-cell.github.io/Protect-the-Empire/", action: "테스트 플레이",
    note: "프리시즌 테스트 중",
  },
  {
    creator: "정승원",
    id: "touchline", title: "터치라인", genre: "축구 구단 운영 · 온라인",
    description: "선수 카드를 모아 라인업과 전술을 짜고, 친구들과 2D 경기를 관전하며 시즌 우승에 도전해 보세요.",
    status: "online", statusLabel: "정식 서버", date: "2026-12-06", dateLabel: "최초 테스트 공개",
    image: "images/touchline.jpg", href: "https://mathtjungsw.github.io/touchline-football/", action: "게임 열기",
  },
  {
    creator: "정승원",
    id: "block-park", title: "나의 놀이공원", genre: "놀이공원 경영 · 3D",
    description: "회전목마와 바이킹을 설치하고 길과 가게를 배치해 보세요. 대기열을 관리하고 다른 사람의 공원도 구경할 수 있어요.",
    status: "online", date: "2026-12-03", dateLabel: "공개",
    image: "images/block-park.png", href: "https://helloworldtest-264505.web.app/", action: "게임 열기",
  },
  {
    creator: "정승원",
    id: "pharmacy", title: "동네약국 3D", genre: "경영 · 모바일",
    description: "나만의 약국을 열고, 손님 상담부터 약장 정리와 재고 발주까지 맡아 보세요.",
    status: "test", date: "2026-12-02", dateLabel: "테스트 공개",
    image: "images/pharmacy.webp", href: "https://mathtjungsw.github.io/neighborhood-pharmacy-test/", action: "테스트 플레이",
  },
  {
    creator: "정승원",
    id: "janbul", title: "잔불", genre: "방치형 · 모바일",
    description: "성냥으로 작은 불을 지피고 연료를 모으세요. 잠시 자리를 비워도 불은 타오릅니다.",
    status: "online", date: "2026-11-28", dateLabel: "개발 기록",
    image: "images/janbul.webp", href: "https://mathtjungsw.github.io/janbul-campfire/", action: "게임 열기",
  },
  {
    creator: "정승원",
    id: "harborline", title: "하버라인", genre: "도시 경영 · 온라인",
    description: "작은 마을에서 현대 도시까지 키워 보세요. 친구들의 도시와 교역하고 공동 연구를 할 수 있어요.",
    status: "online", date: "2026-11-20", dateLabel: "개발 화면 기록", note: "2026.11.25 정식 서버",
    image: "images/harborline.webp", href: "https://harborline-restart-20261125.web.app/", action: "게임 열기",
  },
  {
    creator: "정승원",
    id: "samguk-online", title: "삼국 · 함께 천하", genre: "전략 · 온라인",
    description: "친구들과 같은 전장에서 겨룬 삼국지 게임입니다. 시즌 1~5 우승자와 점령 지도를 볼 수 있어요.",
    status: "closed", date: "2026-10-27", dateLabel: "개발 기록", note: "2026.11.05 운영 종료",
    image: "images/samguk-online.webp", href: "https://mathtjungsw.github.io/samguk-together/", action: "시즌 기록 보기",
  },
  {
    creator: "정승원",
    id: "windward", title: "바람의 항로", genre: "탐험 · 온라인",
    description: "실제 세계지도를 따라 항구와 내륙 도시를 발견하고, 특산물을 거래하는 항해 게임입니다.",
    status: "online", date: "2026-10-23", dateLabel: "개발 기록",
    image: "images/windward.jpg", href: "https://mathtjungsw.github.io/windward/", action: "게임 열기",
  },
  {
    creator: "정승원",
    id: "dice", title: "삼국 · 주사위 천하", genre: "전략 · 1인",
    description: "위·촉·오 중 한 세력을 골라 병력을 편성하고, 주사위 전투로 영토를 넓히세요.",
    status: "offline", date: "2026-10-23", dateLabel: "개발 기록",
    image: "images/dice.jpg", href: import.meta.env.BASE_URL + "games/samguk-dice/index.html", action: "혼자 플레이",
  },
];

export const featuredGame = games.find((game) => game.id === "harborline")!;
