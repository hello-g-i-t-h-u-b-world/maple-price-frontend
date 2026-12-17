// [새로 작성] 아이템 조회 API (UC1·UC2). 예제 games.ts와 같은 모양으로 만들었다.
import { api } from "./client";
import type { ItemDetail, ItemSummary, Listing } from "@/types/api";

const BASE = "/api/v1/items";

/** 목록 조회 조건. 빈 값은 보내지 않는다 */
export interface ItemQuery {
  /** 상위 분류(앞부분 일치). 예: "장신구" → 장신구 전체 */
  category?: string | null;
  /** 이름 부분 일치 */
  keyword?: string;
}

export const itemsApi = {
  /** GET /items?category=&keyword= — 이름순 */
  getAll: ({ category, keyword }: ItemQuery = {}) =>
    api
      .get<ItemSummary[]>(BASE, {
        params: { category: category || undefined, keyword: keyword?.trim() || undefined },
      })
      .then((r) => r.data),
  /** GET /items/categories — 필터 버튼에 쓸 상위 분류 */
  getCategories: () => api.get<string[]>(`${BASE}/categories`).then((r) => r.data),
  /** GET /items/{id} — 상세 + 가격 추이 + 최근 체결 */
  getOne: (id: string) => api.get<ItemDetail>(`${BASE}/${id}`).then((r) => r.data),
  /** GET /items/{id}/listings?dealPct= — 최신 매물과 추천 여부 */
  getListings: (id: string, dealPct: number) =>
    api.get<Listing[]>(`${BASE}/${id}/listings`, { params: { dealPct } }).then((r) => r.data),
};
