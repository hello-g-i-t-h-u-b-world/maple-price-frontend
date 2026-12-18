// [새로 작성] 아이템 조회 TanStack Query 훅 (UC1·UC2). 쿼리 키 규칙은 예제 useGames.ts와 같다.
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { itemsApi } from "@/api/items";
import { useFilterStore } from "@/stores/filterStore";

/**
 * 쿼리 키 모음.
 * - 목록은 조회 조건(category, keyword)을 키에 넣어 조건마다 따로 캐시한다.
 * - 매물은 할인율 기준(dealPct)이 바뀌면 추천 여부가 달라지므로 키에 넣는다.
 */
export const itemKeys = {
  all: ["items"] as const,
  list: (category: string | null, keyword: string) => ["items", { category, keyword }] as const,
  categories: ["items", "categories"] as const,
  detail: (id: string) => ["items", id] as const,
  listings: (id: string, dealPct: number) => ["items", id, "listings", dealPct] as const,
};

/**
 * 아이템 목록. 분류·검색어로 서버에 묻는다(정렬은 화면에서).
 * 목록 화면은 필터 스토어 값을, 관심 아이템 폼은 (null, "")로 전체를 받는다.
 */
export function useItems(category: string | null, keyword: string) {
  return useQuery({
    queryKey: itemKeys.list(category, keyword),
    queryFn: () => itemsApi.getAll({ category, keyword }),
    // 검색어를 바꾸는 동안 이전 결과를 보여 줘서 화면이 깜빡이지 않게 한다
    placeholderData: keepPreviousData,
  });
}

/** 상위 분류 목록. 데이터가 바뀌지 않으므로 다시 받지 않는다. */
export function useCategories() {
  return useQuery({
    queryKey: itemKeys.categories,
    queryFn: itemsApi.getCategories,
    staleTime: Infinity,
  });
}

/** 아이템 상세 (가격 추이·최근 체결 포함) */
export function useItem(id: string) {
  return useQuery({
    queryKey: itemKeys.detail(id),
    queryFn: () => itemsApi.getOne(id),
    enabled: Boolean(id),
  });
}

/** 아이템 매물. 할인율 기준은 필터 스토어 값(추천 매물 화면과 같이 씀). */
export function useListings(id: string) {
  const dealPct = useFilterStore((s) => s.dealPct);
  return useQuery({
    queryKey: itemKeys.listings(id, dealPct),
    queryFn: () => itemsApi.getListings(id, dealPct),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  });
}
