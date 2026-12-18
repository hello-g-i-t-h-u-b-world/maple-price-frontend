// [새로 작성] 관심 아이템 카드 (UC4): 아이콘, 조건 요약, 메모, 시세·조건에 맞는 최저가, 추천 수, 수정·삭제
import { Link } from "react-router";
import { PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ItemImage } from "@/components/ItemImage";
import { getErrorMessage } from "@/api/client";
import { useDeleteWatch } from "@/hooks/useWatches";
import { formatMeso } from "@/lib/format";
import { conditionText } from "@/lib/watch";
import type { Watch } from "@/types/api";

export function WatchCard({ watch }: { watch: Watch }) {
  const remove = useDeleteWatch();

  // 삭제는 예제 GameDetailPage처럼 확인 대화상자를 거친다
  const handleDelete = () =>
    remove.mutate(watch.id, {
      onSuccess: () => toast.success(`"${watch.itemName}" 관심 아이템을 삭제했습니다.`),
      onError: (e) => toast.error(getErrorMessage(e)),
    });

  return (
    <Card className="gap-3 p-4">
      <div className="flex items-start gap-3">
        <Link to={`/items/${watch.itemId}`} className="size-14 shrink-0 overflow-hidden rounded-lg border bg-muted/40 p-1.5">
          <ItemImage src={watch.itemImage} alt={watch.itemName} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link to={`/items/${watch.itemId}`} className="truncate font-semibold hover:underline">
            {watch.itemName}
          </Link>
          <p className="text-sm text-muted-foreground">{conditionText(watch)}</p>
          {watch.memo && <p className="text-sm break-words">“{watch.memo}”</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">시세</span>
          {watch.marketPrice != null ? formatMeso(watch.marketPrice) : "체결 없음"}
        </div>
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">조건에 맞는 최저가</span>
          {watch.lowestMatchingPrice != null ? formatMeso(watch.lowestMatchingPrice) : "맞는 매물 없음"}
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        {watch.dealCount > 0 ? (
          <Link to="/deals">
            <Badge className="bg-emerald-600 text-white dark:bg-emerald-500">추천 {watch.dealCount}건</Badge>
          </Link>
        ) : (
          <Badge variant="secondary">추천 없음</Badge>
        )}
        <div className="flex gap-1">
          <Link to={`/watches/${watch.id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <PencilIcon />
            수정
          </Link>
          <AlertDialog>
            <AlertDialogTrigger render={<Button variant="destructive" size="sm" disabled={remove.isPending} />}>
              <Trash2Icon />
              삭제
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>관심 아이템을 삭제할까요?</AlertDialogTitle>
                <AlertDialogDescription>
                  "{watch.itemName}" ({conditionText(watch)})을(를) 삭제하면 되돌릴 수 없습니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>취소</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={handleDelete}>
                  삭제
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </Card>
  );
}
