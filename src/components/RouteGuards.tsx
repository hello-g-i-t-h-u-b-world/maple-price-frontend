// [예제 수정] 바꾼 곳: 로그인한 사용자가 로그인·회원가입에 오면 /games 대신 /items로 보냄,
// 로그인 뒤 돌아갈 주소에 쿼리(?itemId=)까지 넣음 (상세 → 관심 등록 → 로그인 → 아이템이 골라진 등록 폼)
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

/** 로그인한 사용자는 들어갈 필요 없는 화면 (로그인, 회원가입) */
export function GuestRoute() {
  const isLoggedIn = useIsLoggedIn();
  if (isLoggedIn) return <Navigate to="/items" replace />;
  return <Outlet />;
}
