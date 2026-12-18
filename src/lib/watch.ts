// [새로 작성] 관심 아이템 조건을 한 줄 문구로 (UC4 카드)
import { formatMeso } from "@/lib/format";
import type { Watch } from "@/types/api";

/**
 * 조건 요약. 0인 조건은 뺀다.
 * 예: { minStarforce: 18, minOptionPct: 21, maxPrice: 10000000000 } → "18성 이상 · 잠재 21% 이상 · 목표가 100억"
 *     모두 비었으면 "조건 없음 (할인율로만 추천)"
 */
export function conditionText(w: Pick<Watch, "minStarforce" | "minOptionPct" | "maxPrice">): string {
  const parts: string[] = [];
  if (w.minStarforce > 0) parts.push(`${w.minStarforce}성 이상`);
  if (w.minOptionPct > 0) parts.push(`잠재 ${w.minOptionPct}% 이상`);
  if (w.maxPrice != null) parts.push(`목표가 ${formatMeso(w.maxPrice)}`);
  return parts.length ? parts.join(" · ") : "조건 없음 (할인율로만 추천)";
}
