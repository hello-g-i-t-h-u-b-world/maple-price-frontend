// [새로 작성] 날짜별 최저가 막대 (UC2). 차트 라이브러리 없이 Tailwind 막대로 그린다.
import { formatDay, formatEokShort, formatMeso } from "@/lib/format";
import type { HistoryPoint } from "@/types/api";

/** 막대 영역 높이(px). 가장 비싼 날이 이 높이를 꽉 채운다. */
const CHART_HEIGHT = 140;
/** 가장 싼 날도 보이게 하는 최소 높이(px) */
const MIN_BAR = 6;

/**
 * 가장 비싼 날의 최저가를 100%로 두고 날마다 막대 높이를 정한다.
 * 예: 최고 110억, 그날 81억 → 81/110 ≈ 74% 높이.
 * 막대 위에는 짧은 억 단위(81억), 아래에는 날짜(12.14), 마우스를 올리면 정확한 값과 매물 수.
 */
export function PriceHistoryBars({ history }: { history: HistoryPoint[] }) {
  if (history.length === 0) {
    return <p className="text-sm text-muted-foreground">가격 기록이 없습니다.</p>;
  }
  const max = Math.max(...history.map((h) => h.minPrice));
  const min = Math.min(...history.map((h) => h.minPrice));

  return (
    <div className="overflow-x-auto">
      <ol className="flex min-w-fit items-end gap-2 sm:gap-3" aria-label="날짜별 최저가">
        {history.map((h) => {
          const height = Math.max(MIN_BAR, Math.round((h.minPrice / max) * CHART_HEIGHT));
          const isMin = h.minPrice === min;
          return (
            <li
              key={h.date}
              className="flex w-12 shrink-0 flex-col items-center gap-1 sm:w-14"
              title={`${formatDay(h.date)} 최저가 ${formatMeso(h.minPrice)} · 매물 ${h.count}건`}
            >
              <span className="text-[11px] whitespace-nowrap text-muted-foreground tabular-nums">
                {formatEokShort(h.minPrice)}
              </span>
              <div className="flex w-full items-end" style={{ height: CHART_HEIGHT }}>
                <div
                  className={`w-full rounded-t-md ${isMin ? "bg-emerald-500" : "bg-primary/70"}`}
                  style={{ height }}
                />
              </div>
              <span className="text-xs tabular-nums">{formatDay(h.date)}</span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-xs text-muted-foreground">초록 막대: 기간 중 가장 싼 날</p>
    </div>
  );
}
