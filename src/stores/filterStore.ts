// [새로 작성] 아이템 목록 필터와 할인율 기준을 담는 Zustand 스토어. 예제 authStore처럼 persist로 새로고침해도 유지한다.
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** 목록 정렬: 이름순 / 최저가 낮은 순 / 시세 대비 할인 큰 순 */
export type SortKey = "name" | "lowest" | "discount";

/** 할인율 기준 기본값. 백엔드 PriceCalculator.DEFAULT_DEAL_PCT와 같다. */
export const DEFAULT_DEAL_PCT = 15;
/** 할인율 기준 범위. 백엔드도 0~90 밖이면 400을 준다. */
export const DEAL_PCT_MIN = 0;
export const DEAL_PCT_MAX = 90;

interface FilterState {
  /** 상위 분류. null = 전체 */
  category: string | null;
  /** 이름 검색어 (화면 입력은 300ms 뒤에 여기에 반영) */
  keyword: string;
  sort: SortKey;
  /** 추천 기준 할인율(%). 상세의 매물 표와 추천 매물 화면이 함께 쓴다. */
  dealPct: number;
  setCategory: (category: string | null) => void;
  setKeyword: (keyword: string) => void;
  setSort: (sort: SortKey) => void;
  setDealPct: (dealPct: number) => void;
  /** 목록 필터(분류·검색어·정렬)만 처음으로. 할인율 기준은 그대로 둔다. */
  reset: () => void;
}

/** 0~90 정수로 맞춘다. 숫자가 아니면 기본값. 예: 95 → 90, -3 → 0, "abc" → 15 */
export function clampDealPct(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_DEAL_PCT;
  return Math.min(DEAL_PCT_MAX, Math.max(DEAL_PCT_MIN, Math.round(value)));
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      category: null,
      keyword: "",
      sort: "name",
      dealPct: DEFAULT_DEAL_PCT,
      setCategory: (category) => set({ category }),
      setKeyword: (keyword) => set({ keyword }),
      setSort: (sort) => set({ sort }),
      setDealPct: (dealPct) => set({ dealPct: clampDealPct(dealPct) }),
      reset: () => set({ category: null, keyword: "", sort: "name" }),
    }),
    {
      name: "filters",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
