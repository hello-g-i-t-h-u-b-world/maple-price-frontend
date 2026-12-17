// [새로 작성] 아이템 상세의 매물 표와 할인율 기준 입력 (UC2)
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ErrorState";
import { getErrorMessage } from "@/api/client";
import { useListings } from "@/hooks/useItems";
import { discountText, formatMeso } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DEAL_PCT_MAX, DEAL_PCT_MIN, clampDealPct, useFilterStore } from "@/stores/filterStore";

/**
 * 매물 표: 가격·스타포스·잠재·에디셔널·잠재 %·시세 대비.
 * 할인율 기준 이상인 매물(isDeal)은 행을 강조하고 "추천" 배지를 붙인다.
 * 기준을 바꾸면 그 값으로 매물만 다시 받는다(쿼리 키에 dealPct가 들어 있음).
 */
export function ListingTable({ itemId }: { itemId: string }) {
  const { data: listings, isPending, isError, error, refetch, isFetching } = useListings(itemId);
  const deals = listings?.filter((l) => l.isDeal).length ?? 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <DealPctInput />
        {listings && (
          <p className="text-sm text-muted-foreground">
            매물 {listings.length}건 중 추천 <strong className="text-foreground">{deals}건</strong>
            {isFetching && " · 다시 계산하는 중…"}
          </p>
        )}
      </div>

      {isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : listings.length === 0 ? (
        <p className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
          기준일에 올라온 매물이 없습니다.
        </p>
      ) : (
        // 표가 넓어도 화면 전체가 아니라 표 안에서만 가로로 스크롤한다
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-right font-medium">가격</th>
                <th className="px-3 py-2 text-right font-medium">스타포스</th>
                <th className="px-3 py-2 font-medium">잠재</th>
                <th className="px-3 py-2 font-medium">에디셔널</th>
                <th className="px-3 py-2 text-right font-medium">잠재 %</th>
                <th className="px-3 py-2 font-medium">시세 대비</th>
              </tr>
            </thead>
            <tbody>
              {listings.map((l) => (
                <tr key={l.id} className={cn("border-t", l.isDeal && "bg-emerald-50 dark:bg-emerald-950/40")}>
                  <td className="px-3 py-2 text-right font-semibold whitespace-nowrap tabular-nums">
                    {formatMeso(l.price)}
                    {l.isDeal && <Badge className="ml-2 bg-emerald-600 text-white dark:bg-emerald-500">추천</Badge>}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{l.starforce}성</td>
                  <td className="px-3 py-2">
                    {l.potentialGrade && <span className="mr-1 text-xs text-muted-foreground">{l.potentialGrade}</span>}
                    {l.potential ?? "–"}
                  </td>
                  <td className="px-3 py-2 text-muted-foreground">{l.additional ?? "–"}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{l.optionPct}%</td>
                  <td
                    className={cn(
                      "px-3 py-2 whitespace-nowrap",
                      l.discountPct != null && l.discountPct > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground",
                    )}
                  >
                    {l.discountPct != null ? discountText(l.discountPct) : "시세 없음"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * 할인율 기준(%) 입력. 입력 중에는 화면 값만 바꾸고, 400ms 동안 멈추면 스토어에 넣는다(0~90으로 맞춤).
 * 스토어 값은 추천 매물 화면과 같이 쓴다.
 */
function DealPctInput() {
  const dealPct = useFilterStore((s) => s.dealPct);
  const setDealPct = useFilterStore((s) => s.setDealPct);
  const [text, setText] = useState(String(dealPct));

  useEffect(() => {
    if (text.trim() === "") return; // 다 지운 상태에서는 기다린다
    const timer = setTimeout(() => setDealPct(Number(text)), 400);
    return () => clearTimeout(timer);
  }, [text, setDealPct]);
  useEffect(() => setText(String(dealPct)), [dealPct]);

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="deal-pct">추천 기준: 시세보다 몇 % 이상 싸면</Label>
      <div className="flex items-center gap-2">
        <Input
          id="deal-pct"
          type="number"
          inputMode="numeric"
          min={DEAL_PCT_MIN}
          max={DEAL_PCT_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            // 칸을 벗어나면 바로 반영하고, 범위 밖·빈 값은 맞춘 값으로 보여 준다. 예: 95 → 90, 빈칸 → 지금 기준
            const value = text.trim() === "" ? dealPct : clampDealPct(Number(text));
            setDealPct(value);
            setText(String(value));
          }}
          className="w-20"
        />
        <span className="text-sm text-muted-foreground">% (0~90)</span>
      </div>
    </div>
  );
}
