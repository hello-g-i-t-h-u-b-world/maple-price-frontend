// [새로 작성] 아이템 상세 화면 (UC2). 로딩·에러·404 처리는 예제 GameDetailPage를 따랐다.
import { Link, useParams } from "react-router";
import { ArrowLeftIcon, StarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ErrorState";
import { ItemImage } from "@/components/ItemImage";
import { ListingTable } from "@/components/ListingTable";
import { PriceHistoryBars } from "@/components/PriceHistoryBars";
import { PriceSummary } from "@/components/PriceSummary";
import { getErrorMessage, getErrorStatus } from "@/api/client";
import { useItem } from "@/hooks/useItems";
import { formatDateTime, formatDay, formatMeso } from "@/lib/format";
import type { Sale } from "@/types/api";
import NotFoundPage from "./NotFoundPage";

/**
 * 상세는 요청 두 개로 그린다.
 * ① GET /items/{id}: 요약·가격 추이·최근 체결  ② GET /items/{id}/listings?dealPct=: 매물 표
 * 할인율 기준을 바꾸면 ②만 다시 받는다.
 */
export default function ItemDetailPage() {
  const { id = "" } = useParams();
  const { data: item, isPending, isError, error, refetch } = useItem(id);

  if (isPending) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Skeleton className="size-20 rounded-xl" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (isError) {
    const status = getErrorStatus(error);
    // 없는 id(404)나 UUID 형식이 아닌 주소(400)는 404 화면
    if (status === 404 || status === 400) return <NotFoundPage message="아이템을 찾을 수 없습니다." />;
    return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />;
  }

  return (
    <div className="flex flex-col gap-8">
      <Link to="/items" className={buttonVariants({ variant: "ghost", className: "w-fit" })}>
        <ArrowLeftIcon />
        목록으로
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="size-20 shrink-0 overflow-hidden rounded-xl border bg-muted/40 p-2">
            <ItemImage src={item.image} alt={item.name} />
          </div>
          <div className="flex min-w-0 flex-col gap-2">
            <h1 className="text-2xl font-bold break-words sm:text-3xl">{item.name}</h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary">{item.category}</Badge>
              {item.latestDate && <span>기준일 {formatDay(item.latestDate)}</span>}
            </div>
          </div>
        </div>
        {/* 로그인하지 않았으면 보호 라우트가 로그인으로 보내고, 로그인 뒤 이 아이템이 골라진 등록 폼으로 돌아온다 */}
        <Link to={`/watches/new?itemId=${item.id}`} className={buttonVariants({ size: "lg" })}>
          <StarIcon />
          관심 등록
        </Link>
      </div>

      <PriceSummary item={item} />

      <Section title="날짜별 최저가">
        <PriceHistoryBars history={item.history} />
      </Section>

      <Section title="매물">
        <ListingTable itemId={item.id} />
      </Section>

      <Section title="최근 체결">
        <RecentSales sales={item.recentSales} />
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** 최근 체결 10건 표 (체결 시각은 한국 시간) */
function RecentSales({ sales }: { sales: Sale[] }) {
  if (sales.length === 0) {
    return <p className="text-sm text-muted-foreground">최근 30일 체결 기록이 없습니다.</p>;
  }
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">체결 시각</th>
            <th className="px-3 py-2 text-right font-medium">가격</th>
            <th className="px-3 py-2 text-right font-medium">스타포스</th>
            <th className="px-3 py-2 font-medium">잠재</th>
            <th className="px-3 py-2 text-right font-medium">잠재 %</th>
          </tr>
        </thead>
        <tbody>
          {sales.map((s, i) => (
            <tr key={`${s.soldAt}-${i}`} className="border-t">
              <td className="px-3 py-2 whitespace-nowrap tabular-nums">{formatDateTime(s.soldAt)}</td>
              <td className="px-3 py-2 text-right font-semibold whitespace-nowrap tabular-nums">{formatMeso(s.price)}</td>
              <td className="px-3 py-2 text-right tabular-nums">{s.starforce}성</td>
              <td className="px-3 py-2">
                {s.potentialGrade && <span className="mr-1 text-xs text-muted-foreground">{s.potentialGrade}</span>}
                {s.potential ?? "–"}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">{s.optionPct}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
