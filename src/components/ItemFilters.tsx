// [새로 작성] 아이템 목록 위의 필터: 분류 버튼, 검색창(300ms 뒤 반영), 정렬 (UC1)
import { useEffect, useState } from "react";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCategories } from "@/hooks/useItems";
import { type SortKey, useFilterStore } from "@/stores/filterStore";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "name", label: "이름순" },
  { value: "lowest", label: "최저가 낮은 순" },
  { value: "discount", label: "시세 대비 할인 큰 순" },
];

/** 검색어 입력을 서버 조회에 반영하기까지 기다리는 시간(ms). 글자마다 요청하지 않게 한다. */
const KEYWORD_DELAY = 300;

export function ItemFilters() {
  const { category, keyword, sort, setCategory, setKeyword, setSort } = useFilterStore();
  const { data: categories } = useCategories();

  // 입력창은 바로 바뀌고, 스토어(= 서버 조회 조건)에는 300ms 동안 입력이 멈추면 넣는다
  const [text, setText] = useState(keyword);
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(text), KEYWORD_DELAY);
    return () => clearTimeout(timer);
  }, [text, setKeyword]);
  // 필터 초기화처럼 바깥에서 검색어가 바뀌면 입력창도 맞춘다
  useEffect(() => setText(keyword), [keyword]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2" role="group" aria-label="분류">
        {[null, ...(categories ?? [])].map((c) => (
          <Button
            key={c ?? "all"}
            size="sm"
            variant={category === c ? "default" : "outline"}
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c ?? "전체"}
          </Button>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="아이템 이름 검색 (예: 고통)"
            aria-label="아이템 이름 검색"
            className="pl-8"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          aria-label="정렬"
          className="h-8 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
