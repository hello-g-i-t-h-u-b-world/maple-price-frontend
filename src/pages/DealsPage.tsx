// [새로 작성] 추천 매물 화면 (UC5)
import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DealPctInput } from "@/components/DealPctInput";
import { DealTable } from "@/components/DealTable";
import { ErrorState } from "@/components/ErrorState";
import { getErrorMessage } from "@/api/client";
import { useDeals, useWatches } from "@/hooks/useWatches";

/**
 * 내 관심 아이템 조건(성·잠재 %)에 맞는 최신 매물 중
 * 목표가 이하이거나 시세보다 할인율 기준(%) 이상 싼 것을 보여 준다.
 * 관심 아이템이 하나도 없으면 등록 안내를 보여 준다.
 */
export default function DealsPage() {
  const { data: deals, isPending, isError, error, refetch, isFetching } = useDeals();
  const { data: watches } = useWatches();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">추천 매물</h1>
          <p className="text-sm text-muted-foreground">
            관심 아이템 조건에 맞고, 목표가 이하이거나 시세보다 기준 이상 싼 매물입니다.
            {deals && ` ${deals.length}건`}
            {isFetching && !isPending && " · 다시 계산하는 중…"}
          </p>
        </div>
        <DealPctInput />
      </div>

      {isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : watches?.length === 0 ? (
        <Empty message="관심 아이템을 먼저 등록하세요.">
          <Link to="/items" className={buttonVariants()}>
            아이템 목록으로
          </Link>
        </Empty>
      ) : deals.length === 0 ? (
        <Empty message="지금 기준으로 추천할 매물이 없어요. 할인율 기준을 낮추거나 관심 아이템 조건을 바꿔 보세요.">
          <Link to="/watches" className={buttonVariants({ variant: "outline" })}>
            관심 아이템 보기
          </Link>
        </Empty>
      ) : (
        <DealTable deals={deals} />
      )}
    </div>
  );
}

function Empty({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed px-4 py-20 text-center">
      <p className="text-muted-foreground">{message}</p>
      {children}
    </div>
  );
}
