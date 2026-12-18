// [예제 수정] 바꾼 곳: Game·GameInput을 지우고 아이템·매물·체결 응답 타입을 추가 (AuthRequest·TokenResponse·ErrorResponse는 그대로)

export interface AuthRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

/**
 * 아이템 목록 한 줄 — GET /api/v1/items
 * 가격은 모두 메소 단위 정수다. 예: 9800000000 = 98억
 */
export interface ItemSummary {
  id: string;
  name: string;
  /** "장신구 > 펜던트"처럼 "상위 > 부위" (어깨장식처럼 부위가 없으면 한 단어) */
  category: string;
  /** 아이콘 이미지 URL */
  image: string;
  /** 최신 수집일의 최저가. 매물이 없으면 null */
  lowestPrice: number | null;
  /** 최신 수집일의 매물 수 */
  listingCount: number;
  /** 시세: 최근 30일 체결가 중앙값. 체결이 없으면 null */
  marketPrice: number | null;
  /** 시세 계산에 쓴 체결 수 */
  saleCount: number;
  /** 기준일(매물 최신 수집일), "2026-12-14" */
  latestDate: string | null;
}

/** 체결 기록 한 건 */
export interface Sale {
  /** 체결 시각 (ISO, 시간대 포함) */
  soldAt: string;
  price: number;
  starforce: number;
  potentialGrade: string | null;
  potential: string | null;
  /** 핵심 잠재 % (주스탯 % 합 또는 공격력·마력 % 합 중 큰 값) */
  optionPct: number;
}

/** 날짜별 최저가 — 가격 추이 막대 한 개 */
export interface HistoryPoint {
  date: string;
  minPrice: number;
  count: number;
}

/** 아이템 상세 — GET /api/v1/items/{id} */
export interface ItemDetail extends ItemSummary {
  /** 최근 체결 10건 (최신순) */
  recentSales: Sale[];
  /** 날짜별 최저가·매물 수 (날짜순) */
  history: HistoryPoint[];
}

/** 매물 — GET /api/v1/items/{id}/listings?dealPct= (최신 수집일, 가격순) */
export interface Listing {
  id: string;
  price: number;
  starforce: number;
  potentialGrade: string | null;
  potential: string | null;
  additional: string | null;
  optionPct: number;
  /** 시세보다 몇 % 싼지 (비싸면 음수). 시세가 없으면 null. 예: 12.9 */
  discountPct: number | null;
  /** 할인율 기준(dealPct) 이상이면 true */
  isDeal: boolean;
}

/**
 * 관심 아이템 — GET /api/v1/watches (화면에 바로 쓰도록 아이템 정보와 추천 수가 붙어 온다)
 * 예: 고통의 근원, 18성 이상·잠재 21% 이상·목표가 100억 → dealCount 3
 */
export interface Watch {
  id: string;
  createdAt: string;
  itemId: string;
  itemName: string;
  itemImage: string;
  category: string;
  /** 목표가(메소). 없으면 할인율로만 추천 */
  maxPrice: number | null;
  minStarforce: number;
  minOptionPct: number;
  memo: string | null;
  /** 시세. 체결이 없으면 null */
  marketPrice: number | null;
  /** 조건(성·잠재 %)에 맞는 최신 매물 중 최저가. 없으면 null */
  lowestMatchingPrice: number | null;
  /** 추천 매물 수 (요청한 할인율 기준으로 셈) */
  dealCount: number;
}

/** 관심 아이템 등록·수정 공통 요청 본문 */
export interface WatchInput {
  itemId: string;
  maxPrice: number | null;
  minStarforce: number;
  minOptionPct: number;
  memo: string | null;
}

/** 추천 매물 — GET /api/v1/watches/deals (할인율 큰 순) */
export interface Deal {
  watchId: string;
  watchMemo: string | null;
  itemId: string;
  itemName: string;
  itemImage: string;
  listingId: string;
  price: number;
  starforce: number;
  potentialGrade: string | null;
  potential: string | null;
  additional: string | null;
  optionPct: number;
  marketPrice: number | null;
  discountPct: number | null;
  /** 추천 이유. 예: ["목표가 이하", "시세보다 26.4% 쌈"] */
  reasons: string[];
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}
