import type {
  Category,
  Freelancer,
  MarketplaceService,
  MessageRoom,
  Order,
  PopularSearchTerm,
  WalletTransaction,
} from "@/types/domain";

export const categories: Category[] = [
  { code: "WEB_DEVELOPMENT", label: "웹 개발", shortLabel: "WEB", description: "브랜드 사이트부터 복잡한 웹 서비스까지", accent: "#dfff55", markBackground: "#eff7c7", markForeground: "#56620d", index: "01" },
  { code: "APP_DEVELOPMENT", label: "애플리케이션 개발", shortLabel: "APP", description: "iOS·Android 앱을 아이디어에서 출시까지", accent: "#c6e8ff", markBackground: "#e3f1fb", markForeground: "#315d78", index: "02" },
  { code: "MINECRAFT_PLUGIN", label: "마크 플러그인 개발", shortLabel: "PLUGIN", description: "서버 목적에 맞춘 전용 플러그인 설계", accent: "#ffd6a7", markBackground: "#fbe8d4", markForeground: "#7a4b1f", index: "03" },
  { code: "MINECRAFT_SCRIPT", label: "마크 스크립트 개발", shortLabel: "SCRIPT", description: "빠르고 유연한 마인크래프트 기능 구현", accent: "#e0d1ff", markBackground: "#eee8fa", markForeground: "#5e4783", index: "04" },
  { code: "VIDEO_EDITING", label: "영상 편집", shortLabel: "EDIT", description: "채널의 결을 살리는 밀도 높은 편집", accent: "#ffc8cd", markBackground: "#fae6e8", markForeground: "#85444b", index: "05" },
  { code: "MOTION_GRAPHICS", label: "모션그래픽", shortLabel: "MOTION", description: "시선을 붙드는 움직임과 그래픽", accent: "#bff0db", markBackground: "#e2f4ec", markForeground: "#356b57", index: "06" },
];

export const freelancers: Freelancer[] = [
  { id: "freelancer_001", name: "김도윤", handle: "studio.dot", initials: "DY", categoryCode: "WEB_DEVELOPMENT", headline: "브랜드의 이유가 보이는 웹을 만듭니다", introduction: "기획의 언어를 제품의 언어로 번역하는 프론트엔드 개발자입니다. 반응성과 유지보수성을 함께 설계합니다.", skills: ["React", "Next.js", "TypeScript"], rating: 4.9, reviewCount: 84, completedOrderCount: 112, startingPrice: 480000, responseTimeMinutes: 35, careerYears: 7, verificationStatus: "VERIFIED", available: true, avatarTone: "#d8ff59" },
  { id: "freelancer_002", name: "이수아", handle: "sua.frame", initials: "SA", categoryCode: "VIDEO_EDITING", headline: "리듬과 메시지가 남는 영상을 편집합니다", introduction: "유튜브, 인터뷰, 브랜드 필름을 중심으로 서사와 템포를 설계합니다.", skills: ["Premiere Pro", "DaVinci", "Sound"], rating: 5, reviewCount: 61, completedOrderCount: 78, startingPrice: 220000, responseTimeMinutes: 18, careerYears: 6, verificationStatus: "VERIFIED", available: true, avatarTone: "#ffc7cd" },
  { id: "freelancer_003", name: "박준호", handle: "craft.server", initials: "JH", categoryCode: "MINECRAFT_PLUGIN", headline: "규모에 흔들리지 않는 서버 시스템을 만듭니다", introduction: "Paper 기반 플러그인과 대규모 서버 최적화를 전문으로 합니다.", skills: ["Java", "Paper", "Redis"], rating: 4.8, reviewCount: 45, completedOrderCount: 69, startingPrice: 350000, responseTimeMinutes: 42, careerYears: 5, verificationStatus: "VERIFIED", available: false, avatarTone: "#ffd6a7" },
  { id: "freelancer_004", name: "정하린", handle: "orin.motion", initials: "HR", categoryCode: "MOTION_GRAPHICS", headline: "설명보다 먼저 이해되는 모션을 설계합니다", introduction: "제품 소개, 로고 애니메이션, 인포그래픽 모션을 만듭니다.", skills: ["After Effects", "Cinema 4D", "Blender"], rating: 4.9, reviewCount: 39, completedOrderCount: 52, startingPrice: 390000, responseTimeMinutes: 27, careerYears: 8, verificationStatus: "VERIFIED", available: true, avatarTone: "#bff0db" },
  { id: "freelancer_005", name: "최민재", handle: "mjnative", initials: "MJ", categoryCode: "APP_DEVELOPMENT", headline: "출시 이후까지 생각하는 앱 개발자입니다", introduction: "React Native와 Flutter로 빠르고 안정적인 모바일 제품을 만듭니다.", skills: ["React Native", "Flutter", "Firebase"], rating: 4.8, reviewCount: 33, completedOrderCount: 41, startingPrice: 900000, responseTimeMinutes: 55, careerYears: 6, verificationStatus: "UNVERIFIED", available: true, avatarTone: "#c6e8ff" },
  { id: "freelancer_006", name: "오세진", handle: "skript.lab", initials: "SJ", categoryCode: "MINECRAFT_SCRIPT", headline: "아이디어를 바로 플레이 가능한 기능으로", introduction: "Skript 기반의 미니게임, 경제, 퀘스트 시스템을 빠르게 구현합니다.", skills: ["Skript", "SkBee", "MySQL"], rating: 4.7, reviewCount: 28, completedOrderCount: 47, startingPrice: 120000, responseTimeMinutes: 15, careerYears: 4, verificationStatus: "VERIFIED", available: true, avatarTone: "#e0d1ff" },
];

export const popularSearchTerms: PopularSearchTerm[] = [
  { id: "popular_react", label: "React 개발", keyword: "웹사이트", target: "SERVICES", categoryCode: "WEB_DEVELOPMENT", rank: 1 },
  { id: "popular_shortform", label: "숏폼 편집", keyword: "편집", target: "SERVICES", categoryCode: "VIDEO_EDITING", rank: 2 },
  { id: "popular_paper", label: "Paper 플러그인", keyword: "Paper", target: "FREELANCERS", categoryCode: "MINECRAFT_PLUGIN", rank: 3 },
];

export const services: MarketplaceService[] = [
  { id: "service_001", sellerId: "freelancer_001", categoryCode: "WEB_DEVELOPMENT", title: "전환을 설계한 브랜드 웹사이트를 개발합니다", summary: "기획부터 반응형 퍼블리싱, 관리자 연동까지 한 번에 진행합니다.", rating: 4.9, reviewCount: 47, startingPrice: 480000, deliveryDays: 14, coverTone: "#dfff55", coverLabel: "BUILD / WEB", packages: [
    { level: "BASIC", name: "랜딩", price: 480000, deliveryDays: 7, revisions: 2, features: ["1페이지", "기본 인터랙션", "배포 지원"] },
    { level: "STANDARD", name: "브랜드", price: 980000, deliveryDays: 14, revisions: 3, features: ["5페이지", "CMS 연동", "검색 최적화"] },
    { level: "PREMIUM", name: "프로덕트", price: 1900000, deliveryDays: 24, revisions: 5, features: ["10페이지", "회원 기능", "API 연동"] },
  ] },
  { id: "service_002", sellerId: "freelancer_002", categoryCode: "VIDEO_EDITING", title: "시청 지속시간을 높이는 유튜브 영상을 편집합니다", summary: "채널 톤 분석부터 자막, 사운드, 컬러까지 완성도 있게 정리합니다.", rating: 5, reviewCount: 61, startingPrice: 220000, deliveryDays: 5, coverTone: "#ffc8cd", coverLabel: "CUT / RHYTHM", packages: [
    { level: "BASIC", name: "컷 편집", price: 220000, deliveryDays: 3, revisions: 1, features: ["10분 이내", "기본 자막", "음량 정리"] },
    { level: "STANDARD", name: "채널 편집", price: 390000, deliveryDays: 5, revisions: 2, features: ["15분 이내", "모션 자막", "색보정"] },
    { level: "PREMIUM", name: "브랜드 편집", price: 680000, deliveryDays: 7, revisions: 3, features: ["20분 이내", "인트로 모션", "사운드 디자인"] },
  ] },
  { id: "service_003", sellerId: "freelancer_003", categoryCode: "MINECRAFT_PLUGIN", title: "Paper 서버 전용 플러그인을 안정적으로 개발합니다", summary: "명확한 명세와 테스트 서버를 기반으로 유지보수 가능한 결과물을 제공합니다.", rating: 4.8, reviewCount: 45, startingPrice: 350000, deliveryDays: 10, coverTone: "#ffd6a7", coverLabel: "PAPER / JAVA", packages: [
    { level: "BASIC", name: "단일 기능", price: 350000, deliveryDays: 7, revisions: 1, features: ["단일 명령어", "설정 파일", "소스 제공"] },
    { level: "STANDARD", name: "시스템", price: 850000, deliveryDays: 14, revisions: 3, features: ["DB 연동", "GUI", "권한 설정"] },
    { level: "PREMIUM", name: "서버 코어", price: 1800000, deliveryDays: 30, revisions: 5, features: ["복합 시스템", "성능 테스트", "30일 지원"] },
  ] },
  { id: "service_004", sellerId: "freelancer_004", categoryCode: "MOTION_GRAPHICS", title: "제품의 핵심을 30초 모션그래픽으로 설명합니다", summary: "스토리보드부터 사운드까지 브랜드 언어를 움직임으로 완성합니다.", rating: 4.9, reviewCount: 39, startingPrice: 390000, deliveryDays: 9, coverTone: "#bff0db", coverLabel: "MOVE / EXPLAIN", packages: [
    { level: "BASIC", name: "로고 모션", price: 390000, deliveryDays: 5, revisions: 2, features: ["10초 이내", "2D 모션", "사운드 포함"] },
    { level: "STANDARD", name: "제품 설명", price: 890000, deliveryDays: 9, revisions: 3, features: ["30초 이내", "스토리보드", "내레이션 싱크"] },
    { level: "PREMIUM", name: "캠페인", price: 1600000, deliveryDays: 18, revisions: 4, features: ["60초 이내", "3D 요소", "숏폼 버전"] },
  ] },
];

export const activeOrder: Order = { id: "order_001", displayId: "CON-260729-1842", serviceId: "service_001", clientName: "한유진", sellerName: "김도윤", title: "브랜드 웹사이트 구축", status: "IN_PROGRESS", amount: 980000, dueAt: "2026-08-12T15:00:00.000Z", createdAt: "2026-07-29T04:30:00.000Z", progress: 58 };

export const walletTransactions: WalletTransaction[] = [
  { id: "tx_001", type: "CHARGE", title: "CON 코인 충전", amount: 1000000, createdAt: "2026-07-29T03:20:00.000Z", status: "COMPLETED" },
  { id: "tx_002", type: "ESCROW", title: "브랜드 웹사이트 구축", amount: -980000, createdAt: "2026-07-29T04:30:00.000Z", status: "COMPLETED" },
  { id: "tx_003", type: "REFUND", title: "쿠폰 할인 환급", amount: 30000, createdAt: "2026-07-29T04:31:00.000Z", status: "COMPLETED" },
  { id: "tx_004", type: "SETTLEMENT", title: "영상 편집 작업 정산", amount: 340000, createdAt: "2026-07-25T10:00:00.000Z", status: "COMPLETED" },
];

export const messageRooms: MessageRoom[] = [
  { id: "room_001", partnerName: "김도윤", partnerInitials: "DY", context: "브랜드 웹사이트 구축", unreadCount: 2, updatedAt: "방금", messages: [
    { id: "msg_001", sender: "PARTNER", body: "안녕하세요. 보내주신 레퍼런스와 요구사항 모두 확인했습니다.", createdAt: "오전 10:12" },
    { id: "msg_002", sender: "ME", body: "네, 첫 화면에서 제품의 신뢰감이 가장 먼저 느껴졌으면 합니다.", createdAt: "오전 10:15" },
    { id: "msg_003", sender: "PARTNER", body: "좋습니다. 오늘 오후에 1차 정보 구조와 작업 일정을 정리해서 공유드릴게요.", createdAt: "오전 10:18" },
  ] },
  { id: "room_002", partnerName: "정하린", partnerInitials: "HR", context: "제품 소개 모션그래픽", unreadCount: 0, updatedAt: "어제", messages: [{ id: "msg_004", sender: "PARTNER", body: "문의 주신 일정으로 작업 가능합니다.", createdAt: "어제" }] },
  { id: "room_003", partnerName: "박준호", partnerInitials: "JH", context: "Paper 플러그인 문의", unreadCount: 0, updatedAt: "7월 27일", messages: [{ id: "msg_005", sender: "ME", body: "동시 접속 200명 기준 성능 테스트도 가능할까요?", createdAt: "7월 27일" }] },
];

export const formatWon = (value: number) => `${value.toLocaleString("ko-KR")}원`;
export const findCategory = (code: string) => categories.find((item) => item.code === code) ?? categories[0];
export const findFreelancer = (id: string) => freelancers.find((item) => item.id === id) ?? freelancers[0];
export const findService = (id: string) => services.find((item) => item.id === id) ?? services[0];
