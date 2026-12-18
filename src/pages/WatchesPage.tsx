// [새로 작성] 내 관심 아이템 목록 화면 (UC4 조회). 로딩·에러·빈 상태는 예제 GamesPage를 따랐다.
import { Link } from "react-router";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DealPctInput } from "@/components/DealPctInput";
import { ErrorState } from "@/components/ErrorState";
import { WatchCard } from "@/components/WatchCard";
import { getErrorMessage } from "@/api/client";
import { useWatches } from "@/hooks/useWatches";

export default function WatchesPage() {
  const { data: watches, isPending, isError, error, refetch } = useWatches();
  const totalDeals = watches?.reduce((n, w) => n + w.dealCount, 0) ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">내 관심 아이템</h1>
          {watches && (
            <p className="text-sm text-muted-foreground">
              {watches.length}개 · 추천 매물 {totalDeals}건
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <DealPctInput />
          <Link to="/watches/new" className={buttonVariants({ size: "lg" })}>
            <PlusIcon />
            관심 아이템 등록
          </Link>
        </div>
      </div>

      {isPending ? (
        <Grid>
          {Array.from({ length: 4 }, (_, i) => (
            <Card key={i} className="gap-3 p-4">
              <div className="flex gap-3">
                <Skeleton className="size-14 rounded-lg" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
              <Skeleton className="h-10 w-full" />
            </Card>
          ))}
        </Grid>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : watches.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
          <p className="text-muted-foreground">아직 등록한 관심 아이템이 없어요.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/watches/new" className={buttonVariants()}>
              첫 관심 아이템 등록하기
            </Link>
            <Link to="/items" className={buttonVariants({ variant: "outline" })}>
              아이템 둘러보기
            </Link>
          </div>
        </div>
      ) : (
        <Grid>
          {watches.map((w) => (
            <WatchCard key={w.id} watch={w} />
          ))}
        </Grid>
      )}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{children}</div>;
}
