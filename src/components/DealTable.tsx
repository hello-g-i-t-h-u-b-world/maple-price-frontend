// [새로 작성] 추천 매물 표 (UC5): 아이콘+이름, 가격, 성, 잠재, 시세 대비, 이유 배지, 관심 아이템 메모
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { ItemImage } from "@/components/ItemImage";
import { discountText, formatMeso } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Deal } from "@/types/api";

/** 서버가 할인율 큰 순으로 준 그대로 보여 준다. 같은 매물이 관심 아이템 두 개에 걸리면 두 줄로 나온다. */
export function DealTable({ deals }: { deals: Deal[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">아이템</th>
            <th className="px-3 py-2 text-right font-medium">가격</th>
            <th className="px-3 py-2 text-right font-medium">스타포스</th>
            <th className="px-3 py-2 font-medium">잠재</th>
            <th className="px-3 py-2 font-medium">시세 대비</th>
            <th className="px-3 py-2 font-medium">추천 이유</th>
          </tr>
        </thead>
        <tbody>
          {deals.map((d) => (
            <tr key={`${d.watchId}-${d.listingId}`} className="border-t align-top">
              <td className="px-3 py-2">
                <Link to={`/items/${d.itemId}`} className="flex items-center gap-2 hover:underline">
                  <span className="size-9 shrink-0 overflow-hidden rounded-md border bg-muted/40 p-0.5">
                    <ItemImage src={d.itemImage} alt={d.itemName} />
                  </span>
                  <span className="font-medium whitespace-nowrap">{d.itemName}</span>
                </Link>
                {d.watchMemo && <p className="mt-1 text-xs text-muted-foreground">관심: {d.watchMemo}</p>}
              </td>
              <td className="px-3 py-2 text-right font-semibold whitespace-nowrap tabular-nums">{formatMeso(d.price)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{d.starforce}성</td>
              <td className="px-3 py-2">
                {d.potentialGrade && <span className="mr-1 text-xs text-muted-foreground">{d.potentialGrade}</span>}
                {d.potential ?? "–"}
                <span className="ml-1 text-xs text-muted-foreground">({d.optionPct}%)</span>
              </td>
              <td
                className={cn(
                  "px-3 py-2 whitespace-nowrap",
                  d.discountPct != null && d.discountPct > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground",
                )}
              >
                {d.discountPct != null ? discountText(d.discountPct) : "시세 없음"}
                {d.marketPrice != null && <div className="text-xs text-muted-foreground">시세 {formatMeso(d.marketPrice)}</div>}
              </td>
              <td className="px-3 py-2">
                <div className="flex flex-wrap gap-1">
                  {d.reasons.map((r) => (
                    <Badge key={r} className="bg-emerald-600 text-white dark:bg-emerald-500">
                      {r}
                    </Badge>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
