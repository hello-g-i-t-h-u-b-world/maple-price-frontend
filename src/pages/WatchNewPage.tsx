// [새로 작성] 관심 아이템 등록 화면 (UC4 등록). 상세에서 "관심 등록"으로 오면 ?itemId=로 아이템이 골라져 있다.
import { Link, useNavigate, useSearchParams } from "react-router";
import { ArrowLeftIcon } from "lucide-react";
import { toast } from "sonner";
import { buttonVariants } from "@/components/ui/button";
import { WatchForm } from "@/components/WatchForm";
import { getErrorMessage } from "@/api/client";
import { useCreateWatch } from "@/hooks/useWatches";

export default function WatchNewPage() {
  const [params] = useSearchParams();
  const itemId = params.get("itemId") ?? "";
  const create = useCreateWatch();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-6">
      <Link to={itemId ? `/items/${itemId}` : "/watches"} className={buttonVariants({ variant: "ghost", className: "w-fit" })}>
        <ArrowLeftIcon />
        돌아가기
      </Link>
      <div>
        <h1 className="text-2xl font-bold">관심 아이템 등록</h1>
        <p className="text-sm text-muted-foreground">조건에 맞는 매물이 목표가 이하이거나 시세보다 충분히 싸면 추천 매물에 나옵니다.</p>
      </div>
      <WatchForm
        initial={{ itemId }}
        submitLabel="등록"
        pending={create.isPending}
        serverError={create.isError ? getErrorMessage(create.error) : null}
        onSubmit={(body) =>
          create.mutate(body, {
            onSuccess: (w) => {
              toast.success(`"${w.itemName}"을(를) 관심 아이템에 등록했습니다.`);
              navigate("/watches", { replace: true });
            },
          })
        }
      />
    </div>
  );
}
