// [예제 수정] 바꾼 곳: GameImage → ItemImage 이름 변경, 작은 픽셀 아이콘이라 object-cover 대신 object-contain + 픽셀 그대로 확대, 실패 문구를 짧게
import { useState } from "react";
import { ImageOffIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  src: string;
  alt: string;
  className?: string;
}

/**
 * 아이템 아이콘. 메이플 아이콘은 32px 정도의 픽셀 그림이라
 * 잘리지 않게 object-contain으로 넣고, 흐려지지 않게 픽셀 그대로 확대한다.
 * 이미지를 못 불러오면 회색 플레이스홀더를 보여 준다(예제와 같은 방식).
 */
export function ItemImage({ src, alt, className }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = !src || failedSrc === src;

  if (failed) {
    return (
      <div
        className={cn(
          "flex size-full flex-col items-center justify-center gap-1 bg-muted text-[11px] text-muted-foreground",
          className,
        )}
      >
        <ImageOffIcon className="size-5" />
        이미지 없음
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={cn("size-full object-contain [image-rendering:pixelated]", className)}
    />
  );
}
