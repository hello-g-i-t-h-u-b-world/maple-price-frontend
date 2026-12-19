// [예제 수정] 바꾼 곳: 로그인한 사용자가 로그인·회원가입에 오면 /games 대신 /items로 보냄,
// 로그인 뒤 돌아갈 주소에 쿼리(?itemId=)까지 넣음 (상세 → 관심 등록 → 로그인 → 아이템이 골라진 등록 폼),
// GuestRoute가 로그인 직후 /items 대신 돌아갈 주소(state.from)로 보냄
import { Navigate, Outlet, useLocation } from "react-router";
import { useIsLoggedIn } from "@/stores/authStore";

/** 로그인해야 들어갈 수 있는 화면 */
export function ProtectedRoute() {
  const isLoggedIn = useIsLoggedIn();
  const location = useLocation();
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

/**
 * 로그인한 사용자는 들어갈 필요 없는 화면 (로그인, 회원가입).
 * 로그인에 성공하면 토큰이 저장되는 순간 이 컴포넌트가 먼저 다시 그려져 로그인 화면을 닫는다.
 * 그래서 LoginPage의 이동(navigate)은 실행되지 못하므로, 돌아갈 주소(state.from)로 보내는 일을 여기서 한다.
 */
export function GuestRoute() {
  const isLoggedIn = useIsLoggedIn();
  const location = useLocation();
  if (isLoggedIn) {
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? "/items"} replace />;
  }
  return <Outlet />;
}
