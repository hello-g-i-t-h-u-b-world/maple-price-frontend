// [새로 작성] 관심 아이템 수정 화면 (UC4 수정). 404 처리는 예제 GameEditPage를 따랐다.
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ErrorState";
import { WatchForm } from "@/components/WatchForm";
import { getErrorMessage, getErrorStatus } from "@/api/client";
import { useUpdateWatch, useWatch } from "@/hooks/useWatches";
import NotFoundPage from "./NotFoundPage";

export default function WatchEditPage() {
  const { id = "" } = useParams();
  const { data: watch, isPending, isError, error, refetch } = useWatch(id);
  const update = useUpdateWatch(id);
  const navigate = useNavigate();

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  if (isError) {
    const status = getErrorStatus(error);
    // 없는 id, 남의 관심 아이템(서버가 404로 줌), 형식이 틀린 id(400)
    if (status === 404 || status === 400) return <NotFoundPage message="관심 아이템을 찾을 수 없습니다." />;
    return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Link to="/watches" className={buttonVariants({ variant: "ghost", className: "w-fit" })}>
        <ArrowLeftIcon />
        관심 아이템으로
      </Link>
      <h1 className="text-2xl font-bold">관심 아이템 수정</h1>
      <WatchForm
        // 다른 관심 아이템으로 바로 옮겨 와도 폼 값이 섞이지 않게 id로 새로 그린다
        key={watch.id}
        initial={watch}
        submitLabel="수정 저장"
        pending={update.isPending}
        serverError={update.isError ? getErrorMessage(update.error) : null}
        onSubmit={(body) =>
          update.mutate(body, {
            onSuccess: () => {
              toast.success("관심 아이템을 수정했습니다.");
              navigate("/watches", { replace: true });
            },
          })
        }
      />
    </div>
  );
}
