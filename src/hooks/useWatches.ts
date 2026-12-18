// [새로 작성] 관심 아이템·추천 매물 TanStack Query 훅 (UC4·UC5). 뮤테이션 뒤 처리는 예제 useGames.ts와 같은 패턴이다.
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { watchesApi } from "@/api/watches";
import { useFilterStore } from "@/stores/filterStore";
import type { WatchInput } from "@/types/api";

/**
 * 쿼리 키 모음.
 * - 목록과 추천 매물은 할인율 기준(dealPct)에 따라 결과가 달라지므로 키에 넣는다.
 * - 관심 아이템이 바뀌면 ["watches"]로 시작하는 키 전부와 ["deals"]를 무효화한다.
 */
export const watchKeys = {
  all: ["watches"] as const,
  list: (dealPct: number) => ["watches", { dealPct }] as const,
  detail: (id: string) => ["watches", id] as const,
  deals: (dealPct: number) => ["deals", dealPct] as const,
};

/** 내 관심 아이템 목록 (카드의 "추천 n건"은 필터 스토어의 할인율 기준) */
export function useWatches() {
  const dealPct = useFilterStore((s) => s.dealPct);
  return useQuery({
    queryKey: watchKeys.list(dealPct),
    queryFn: () => watchesApi.getAll(dealPct),
    placeholderData: keepPreviousData,
  });
}

/** 관심 아이템 하나 (수정 화면) */
export function useWatch(id: string) {
  return useQuery({
    queryKey: watchKeys.detail(id),
    queryFn: () => watchesApi.getOne(id),
    enabled: Boolean(id),
  });
}

/** 추천 매물 */
export function useDeals() {
  const dealPct = useFilterStore((s) => s.dealPct);
  return useQuery({
    queryKey: watchKeys.deals(dealPct),
    queryFn: () => watchesApi.getDeals(dealPct),
    placeholderData: keepPreviousData,
  });
}

/** 목록·추천 매물 캐시를 지워서 다음에 볼 때 새로 받게 한다 */
function invalidateLists(qc: ReturnType<typeof useQueryClient>) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: watchKeys.all }),
    qc.invalidateQueries({ queryKey: ["deals"] }),
  ]);
}

export function useCreateWatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: WatchInput) => watchesApi.create(body),
    onSuccess: () => invalidateLists(qc),
  });
}

export function useUpdateWatch(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: WatchInput) => watchesApi.update(id, body),
    onSuccess: (watch) => {
      qc.setQueryData(watchKeys.detail(id), watch);
      return invalidateLists(qc);
    },
  });
}

export function useDeleteWatch() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => watchesApi.remove(id),
    // 예제처럼 상세 캐시는 지우지 않는다(지운 화면이 곧바로 404를 다시 묻지 않게)
    onSuccess: () => invalidateLists(qc),
  });
}
