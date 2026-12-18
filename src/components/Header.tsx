// [예제 수정] 바꾼 곳: 앱 이름·아이콘, 메뉴(아이템·추천 매물·관심 아이템) 추가, 로그인하지 않았으면 로그인 버튼,
// 좁은 화면에서는 계정 버튼을 아이콘만 두고 이메일은 드롭다운 안에 보임 (로그아웃은 그대로)
import { Link, NavLink } from "react-router";
import { ChevronDownIcon, CoinsIcon, LogInIcon, LogOutIcon, UserIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useAuthStore, useIsLoggedIn } from "@/stores/authStore";

/** 헤더 메뉴. 추천 매물·관심 아이템은 로그인이 필요해서 누르면 로그인 뒤 그 화면으로 돌아온다. */
const MENU = [
  { to: "/items", label: "아이템" },
  { to: "/deals", label: "추천 매물" },
  { to: "/watches", label: "관심 아이템" },
];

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
                  cn(buttonVariants({ variant: "ghost", size: "sm" }), "px-2 sm:px-2.5", isActive && "bg-muted font-semibold")
                }
              >
                {m.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {isLoggedIn ? (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" aria-label="내 계정" className="max-w-[40vw] shrink-0" />}>
              <UserIcon className="sm:hidden" />
              <span className="hidden truncate sm:inline">{email ?? "내 계정"}</span>
              <ChevronDownIcon className="hidden sm:block" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="max-w-64 truncate">{email ?? "내 계정"}</DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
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
