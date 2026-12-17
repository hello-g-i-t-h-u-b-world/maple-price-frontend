// [새로 작성] 아이템 목록 카드 (UC1). 예제 GameCard의 링크·카드 구조를 따랐다.
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ItemImage } from "@/components/ItemImage";
import { discountPct, formatMeso, slotName } from "@/lib/format";
import type { ItemSummary } from "@/types/api";

/** 아이콘, 이름, 부위, 최저가·시세, 최저가가 시세보다 싸면 "n% 쌈" 배지 */
export function ItemCard({ item }: { item: ItemSummary }) {
  const pct = discountPct(item.lowestPrice, item.marketPrice);

  return (
    <Link
      to={`/items/${item.id}`}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-0 py-0 transition-shadow group-hover:shadow-lg">
        <div className="flex items-center gap-3 p-4 pb-2">
          <div className="size-14 shrink-0 overflow-hidden rounded-lg border bg-muted/40 p-1.5">
            <ItemImage src={item.image} alt={item.name} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold" title={item.name}>
              {item.name}
            </h3>
            <Badge variant="secondary" className="mt-1">
              {slotName(item.category)}
            </Badge>
          </div>
        </div>
        <CardContent className="flex flex-col gap-1 px-4 pb-4 text-sm">
          <Row label={`최저가${item.listingCount ? ` (${item.listingCount}건)` : ""}`}>
            <span className="font-semibold">{item.lowestPrice != null ? formatMeso(item.lowestPrice) : "매물 없음"}</span>
          </Row>
          <Row label="시세">
            {item.marketPrice != null ? formatMeso(item.marketPrice) : <span className="text-muted-foreground">체결 없음</span>}
          </Row>
          {pct != null && pct > 0 && (
            <Badge className="mt-1 w-fit bg-emerald-600 text-white dark:bg-emerald-500">시세보다 {pct}% 쌈</Badge>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="truncate text-right">{children}</span>
    </div>
  );
}
