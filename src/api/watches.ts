// [새로 작성] 관심 아이템·추천 매물 API (UC4·UC5). 예제 games.ts와 같은 모양이고, 모두 로그인이 필요하다(토큰은 client.ts가 붙인다).
import { api } from "./client";
import type { Deal, Watch, WatchInput } from "@/types/api";

const BASE = "/api/v1/watches";

export const watchesApi = {
  /** GET /watches?dealPct= — 내 관심 아이템, 최신 등록순. dealCount는 dealPct 기준 */
  getAll: (dealPct: number) => api.get<Watch[]>(BASE, { params: { dealPct } }).then((r) => r.data),
  /** GET /watches/{id} — 남의 것이거나 없으면 404 */
  getOne: (id: string) => api.get<Watch>(`${BASE}/${id}`).then((r) => r.data),
  /** POST /watches — 201 */
  create: (body: WatchInput) => api.post<Watch>(BASE, body).then((r) => r.data),
  /** PUT /watches/{id} */
  update: (id: string, body: WatchInput) => api.put<Watch>(`${BASE}/${id}`, body).then((r) => r.data),
  /** DELETE /watches/{id} — 204 */
  remove: (id: string) => api.delete<void>(`${BASE}/${id}`).then(() => undefined),
  /** GET /watches/deals?dealPct= — 추천 매물, 할인율 큰 순 */
  getDeals: (dealPct: number) => api.get<Deal[]>(`${BASE}/deals`, { params: { dealPct } }).then((r) => r.data),
};
