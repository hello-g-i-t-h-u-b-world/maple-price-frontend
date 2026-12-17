// [새로 작성] 상세 화면의 요약 세 칸: 최저가 / 시세 / 매물 수 (UC2)
import { Card } from "@/components/ui/card";
import { discountPct, discountText, formatMeso } from "@/lib/format";
import type { ItemDetail } from "@/types/api";

export function PriceSummary({ item }: { item: ItemDetail }) {
  const pct = discountPct(item.lowestPrice, item.marketPrice);

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <Cell label="최저가">
        {item.lowestPrice != null ? formatMeso(item.lowestPrice) : "매물 없음"}
        {pct != null && (
          <span className={pct > 0 ? "text-sm text-emerald-600 dark:text-emerald-400" : "text-sm text-muted-foreground"}>
            {discountText(pct)}
          </span>
        )}
      </Cell>
      <Cell label={`시세 (최근 30일 체결 ${item.saleCount}건 중앙값)`}>
        {item.marketPrice != null ? formatMeso(item.marketPrice) : "체결 없음"}
      </Cell>
      <Cell label="매물 수">{item.listingCount.toLocaleString("ko-KR")}건</Cell>
    </div>
  );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Card className="gap-1 px-4 py-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="flex flex-col text-xl font-semibold">{children}</span>
    </Card>
  );
}
