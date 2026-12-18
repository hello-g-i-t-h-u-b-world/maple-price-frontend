// [새로 작성] 아이템 목록 화면 (UC1). 로딩·에러·빈 상태 구성은 예제 GamesPage를 따랐다.
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ErrorState";
import { ItemCard } from "@/components/ItemCard";
import { ItemFilters } from "@/components/ItemFilters";
import { getErrorMessage } from "@/api/client";
import { useItems } from "@/hooks/useItems";
import { discountPct, formatDay } from "@/lib/format";
import { type SortKey, useFilterStore } from "@/stores/filterStore";
import type { ItemSummary } from "@/types/api";

/**
 * 받은 목록을 화면에서 정렬한다(서버는 이름순으로 준다).
 * - lowest: 최저가 낮은 순, 매물 없는 아이템은 뒤로
 * - discount: (1 − 최저가/시세)가 큰 순, 시세나 매물이 없으면 뒤로
 */
export function sortItems(items: ItemSummary[], sort: SortKey): ItemSummary[] {
  if (sort === "name") return items;
  const valueOf = (item: ItemSummary) =>
    sort === "lowest" ? item.lowestPrice : discountPct(item.lowestPrice, item.marketPrice);
  return [...items].sort((a, b) => {
    const va = valueOf(a);
    const vb = valueOf(b);
    if (va == null) return vb == null ? 0 : 1;
    if (vb == null) return -1;
    return sort === "lowest" ? va - vb : vb - va;
  });
}

export default function ItemsPage() {
  const keyword = useFilterStore((s) => s.keyword);
  const sort = useFilterStore((s) => s.sort);
  const reset = useFilterStore((s) => s.reset);
  const category = useFilterStore((s) => s.category);
  const { data: items, isPending, isError, error, refetch } = useItems(category, keyword);
  const latestDate = items?.find((i) => i.latestDate)?.latestDate;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">아이템 시세</h1>
        <p className="text-sm text-muted-foreground">
          경매장 매물의 최저가와 최근 30일 체결가 중앙값(시세)을 비교합니다.
          {items && ` 총 ${items.length}개`}
          {latestDate && ` · 기준일 ${formatDay(latestDate)}`}
        </p>
      </div>

      <ItemFilters />

      {isPending ? (
        <Grid>
          {Array.from({ length: 8 }, (_, i) => (
            <Card key={i} className="gap-3 p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-14 rounded-lg" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-12" />
                </div>
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </Card>
          ))}
        </Grid>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
          <p className="text-muted-foreground">조건에 맞는 아이템이 없어요.</p>
          <Button onClick={reset}>필터 초기화</Button>
        </div>
      ) : (
        <Grid>
          {sortItems(items, sort).map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </Grid>
      )}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}
