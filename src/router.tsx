// [예제 수정] 바꾼 곳: 게임 화면을 지우고, 아이템 목록·상세는 로그인 없이 보도록 보호 라우트 밖에, 관심 아이템·추천 매물은 보호 라우트 안에 둠, "/"는 /items로
import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "@/components/Layout";
import { GuestRoute, ProtectedRoute } from "@/components/RouteGuards";
import DealsPage from "@/pages/DealsPage";
import ItemDetailPage from "@/pages/ItemDetailPage";
import ItemsPage from "@/pages/ItemsPage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import SignupPage from "@/pages/SignupPage";
import WatchEditPage from "@/pages/WatchEditPage";
import WatchNewPage from "@/pages/WatchNewPage";
import WatchesPage from "@/pages/WatchesPage";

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
      // 로그인한 사람만: 관심 아이템 (UC4), 추천 매물 (UC5)
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/watches", element: <WatchesPage /> },
          { path: "/watches/new", element: <WatchNewPage /> },
          { path: "/watches/:id/edit", element: <WatchEditPage /> },
          { path: "/deals", element: <DealsPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
