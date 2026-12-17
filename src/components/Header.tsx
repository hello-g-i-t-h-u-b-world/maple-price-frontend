// [예제 수정] 바꾼 곳: 앱 이름·아이콘, 메뉴(아이템) 추가, 로그인하지 않았으면 로그인 버튼 (계정 메뉴·로그아웃은 그대로)
import { Link, NavLink } from "react-router";
import { ChevronDownIcon, CoinsIcon, LogInIcon, LogOutIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useAuthStore, useIsLoggedIn } from "@/stores/authStore";

/** 헤더 메뉴. 4일차에 추천 매물·관심 아이템을 더한다. */
const MENU = [{ to: "/items", label: "아이템" }];

export function Header() {
  const isLoggedIn = useIsLoggedIn();
  const email = useAuthStore((s) => s.email);
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-1 sm:gap-4">
          <Link to="/" className="flex shrink-0 items-center gap-2 font-semibold">
            <CoinsIcon className="size-5 text-amber-500" />
            <span className="hidden sm:inline">메이플 경매장 시세</span>
          </Link>
          <nav className="flex items-center">
            {MENU.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                className={({ isActive }) =>
                  cn(buttonVariants({ variant: "ghost", size: "sm" }), isActive && "bg-muted font-semibold")
                }
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {isLoggedIn ? (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" className="max-w-[50vw]" />}>
              <span className="truncate">{email ?? "내 계정"}</span>
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => logout.mutate()} disabled={logout.isPending}>
                <LogOutIcon />
                로그아웃
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link to="/login" className={buttonVariants({ variant: "outline", size: "sm" })}>
            <LogInIcon />
            로그인
          </Link>
        )}
      </div>
    </header>
  );
}
