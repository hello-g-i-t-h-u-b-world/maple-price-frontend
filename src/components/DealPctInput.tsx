// [새로 작성] 추천 기준 할인율 입력 (상세의 매물 표와 추천 매물 화면이 같이 씀, UC2·UC5)
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEAL_PCT_MAX, DEAL_PCT_MIN, clampDealPct, useFilterStore } from "@/stores/filterStore";

/**
 * 할인율 기준(%) 입력. 입력 중에는 화면 값만 바꾸고, 400ms 동안 멈추면 스토어에 넣는다(0~90으로 맞춤).
 * 스토어 값은 추천 매물 화면과 같이 쓴다.
 */
export function DealPctInput() {
  const dealPct = useFilterStore((s) => s.dealPct);
  const setDealPct = useFilterStore((s) => s.setDealPct);
  const [text, setText] = useState(String(dealPct));

  useEffect(() => {
    if (text.trim() === "") return; // 다 지운 상태에서는 기다린다
    const timer = setTimeout(() => setDealPct(Number(text)), 400);
    return () => clearTimeout(timer);
  }, [text, setDealPct]);
  useEffect(() => setText(String(dealPct)), [dealPct]);

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="deal-pct">추천 기준: 시세보다 몇 % 이상 싸면</Label>
      <div className="flex items-center gap-2">
        <Input
          id="deal-pct"
          type="number"
          inputMode="numeric"
          min={DEAL_PCT_MIN}
          max={DEAL_PCT_MAX}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            // 칸을 벗어나면 바로 반영하고, 범위 밖·빈 값은 맞춘 값으로 보여 준다. 예: 95 → 90, 빈칸 → 지금 기준
            const value = text.trim() === "" ? dealPct : clampDealPct(Number(text));
            setDealPct(value);
            setText(String(value));
          }}
          className="w-20"
        />
        <span className="text-sm text-muted-foreground">% (0~90)</span>
      </div>
    </div>
  );
}
