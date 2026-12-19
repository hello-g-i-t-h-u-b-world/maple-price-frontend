# 메이플 경매장 시세 (프론트엔드)

메이플스토리 경매장 아이템의 매물·체결가를 보여 주고, 내가 정한 조건에서 **시세보다 싼 매물을 추천**하는 웹 앱의 프론트엔드입니다.
수업 예제(게임 목록 앱)의 구조를 바탕으로 만들었습니다. 백엔드는 [maple-price-backend](https://github.com/hello-g-i-t-h-u-b-world/maple-price-backend)입니다.

| | 주소 |
|---|---|
| 프론트 (Vercel) | https://maple-price-frontend.vercel.app |
| 백엔드 API (Render) | https://maple-price-backend.onrender.com — 무료 요금제라 한동안 요청이 없으면 잠들어 첫 요청에 2~3분 걸립니다 |

## 기능 (Use Case)

| UC | 기능 | 화면 | 로그인 |
|---|---|---|---|
| UC1 | 아이템 목록: 분류·검색·정렬(이름, 최저가, 시세 대비 할인율) | `/items` | 필요 없음 |
| UC2 | 아이템 상세: 시세(최근 30일 체결가 중앙값), 가격 추이, 매물 표(시세보다 n% 싼 매물 표시), 최근 체결 | `/items/:id` | 필요 없음 |
| UC3 | 회원가입·로그인·로그아웃, 토큰 자동 재발급 | `/signup`, `/login` | — |
| UC4 | 관심 아이템 등록·조회·수정·삭제 (최소 스타포스, 최소 잠재 %, 목표가, 메모) | `/watches`, `/watches/new`, `/watches/:id/edit` | 필요 |
| UC5 | 추천 매물: 관심 조건에 맞고 목표가 이하이거나 시세보다 기준(%) 이상 싼 매물과 그 이유 | `/deals` | 필요 |

상세에서 **관심 등록**을 누르면 그 아이템이 골라진 등록 폼으로 갑니다. 로그인하지 않았으면 로그인한 뒤 같은 폼으로 돌아옵니다.

## 제한 요소를 어디서 썼는지

| 요구 | 어디서 |
|---|---|
| 이미지 URL 출력 | DB `items.image`(아이콘 URL) → `ItemImage`로 목록 카드, 상세, 관심 아이템 카드·등록 폼 미리보기, 추천 매물 표 |
| React Router | `src/router.tsx` — 공개 라우트(`/items`, `/items/:id`), 보호 라우트(`ProtectedRoute`: 관심 아이템·추천 매물), 게스트 라우트(`GuestRoute`: 로그인·회원가입), 404. 로그인 뒤 원래 가려던 주소(쿼리 포함)로 돌아감 |
| Zustand | `stores/authStore.ts`(예제: 토큰·이메일), `stores/filterStore.ts`(분류·검색어·정렬·할인율 기준, localStorage에 유지) |
| TanStack Query | `hooks/useItems.ts`(목록·분류·상세·매물 `useQuery`), `hooks/useWatches.ts`(관심 아이템 목록·하나·추천 매물 `useQuery`, 등록·수정·삭제 `useMutation` + `["watches"]`·`["deals"]` 캐시 무효화) |
| Axios | `api/client.ts`(예제: 토큰 첨부, 401이면 재발급 후 다시 요청), `api/items.ts`, `api/watches.ts` |
| Tailwind CSS · shadcn/ui | 카드 그리드, 표(좁은 화면에서는 표만 가로 스크롤), 가격 추이 막대(차트 라이브러리 없이 `div` 높이로), 삭제 확인 `AlertDialog`, 토스트(sonner) |
| 환경변수 | `VITE_API_BASE_URL` 하나만 사용 (비밀 값은 프론트에 두지 않음) |

## 실행 방법

필요한 것: Node.js 22 이상, pnpm.

```bash
pnpm install
cp .env.example .env    # VITE_API_BASE_URL을 백엔드 주소로
pnpm dev                # http://localhost:5173
```

- 로컬 백엔드를 쓰면 `VITE_API_BASE_URL=http://localhost:8080`, 배포된 백엔드를 쓰면 `https://maple-price-backend.onrender.com`.
- 백엔드의 `CORS_ORIGIN`에 프론트 주소(로컬은 `http://localhost:5173`)가 들어 있어야 합니다.
- 타입 검사 `pnpm typecheck`, 배포용 빌드 `pnpm build`.

## 배포 (Vercel)

1. Vercel에서 이 저장소를 가져오고, Environment Variables에 `VITE_API_BASE_URL=https://maple-price-backend.onrender.com`을 넣습니다.
2. `vercel.json`이 모든 경로를 `index.html`로 보내서 `/items/...`에서 새로고침해도 404가 나지 않습니다.
3. 배포 주소를 Render 백엔드의 `CORS_ORIGIN`에 쉼표로 이어 붙입니다 (이 프로젝트: `http://localhost:5173,https://maple-price-frontend.vercel.app`).

## 폴더 구조

```
src/
  api/          client.ts(예제), auth.ts(예제), items.ts, watches.ts
  hooks/        useAuth.ts(예제), useItems.ts, useWatches.ts
  stores/       authStore.ts(예제), filterStore.ts
  pages/        Items·ItemDetail·Watches·WatchNew·WatchEdit·Deals·Login·Signup·NotFound
  components/   ItemCard, ItemFilters, ItemImage, PriceSummary, PriceHistoryBars, ListingTable,
                DealPctInput, WatchForm, WatchCard, DealTable, Header, Layout, RouteGuards, ui/(shadcn)
  lib/          format.ts(억·만 표시, 할인율), watch.ts(관심 조건 문구)
  types/api.ts  백엔드 응답 타입
```

모든 파일 맨 위에 출처를 적었습니다: `[예제 그대로]`, `[예제 수정] 바꾼 곳: ...`, `[새로 작성]`.
