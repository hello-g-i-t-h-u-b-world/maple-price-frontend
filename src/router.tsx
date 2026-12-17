// [예제 수정] 바꾼 곳: 게임 화면을 지우고 아이템 목록·상세를 로그인 없이 볼 수 있게 보호 라우트 밖에 둠, "/"는 /items로
// (관심 아이템·추천 매물 화면은 4일차에 ProtectedRoute 아래에 추가한다)
import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "@/components/Layout";
import { GuestRoute } from "@/components/RouteGuards";
import ItemDetailPage from "@/pages/ItemDetailPage";
import ItemsPage from "@/pages/ItemsPage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import SignupPage from "@/pages/SignupPage";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      // 누구나: 아이템 시세 보기 (UC1·UC2)
      { path: "/", element: <Navigate to="/items" replace /> },
      { path: "/items", element: <ItemsPage /> },
      { path: "/items/:id", element: <ItemDetailPage /> },
      // 로그인하지 않은 사람만: 로그인·회원가입 (UC3)
      {
        element: <GuestRoute />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/signup", element: <SignupPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
