import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, GraduationCap, Dumbbell, BookOpenText, Search, LogOut, LogIn } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Trang chủ", icon: Home },
  { to: "/lesson", label: "Bài học", icon: GraduationCap },
  { to: "/practice", label: "Luyện tập", icon: Dumbbell },
  { to: "/grammar", label: "Ngữ pháp", icon: BookOpenText },
  { to: "/dictionary", label: "Từ điển", icon: Search },
] as const;

function isActive(path: string, to: string) {
  return to === "/" ? path === "/" : path === to || path.startsWith(`${to}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const signOut = useSignOut();
  const hideNav = path === "/auth";

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          <Link to="/" className="flex min-w-0 items-center gap-2">
            <span className="bg-hero inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-black text-primary-foreground shadow-pop">
              3K
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-extrabold text-foreground">Học Tiếng Anh 3000 Từ</span>
              <span className="block truncate text-[11px] text-muted-foreground">Game từ vựng A1 – B2</span>
            </span>
          </Link>
          {!hideNav && (
            <nav className="ml-auto hidden items-center gap-1 md:flex">
              {NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                    isActive(path, n.to) ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          )}
          <div className={cn("flex items-center", hideNav ? "ml-auto" : "ml-auto md:ml-2")}>
            {user ? (
              <Button variant="ghost" size="sm" onClick={() => void signOut()} aria-label="Đăng xuất">
                <LogOut /> <span className="hidden sm:inline">Đăng xuất</span>
              </Button>
            ) : (
              !hideNav && (
                <Button size="sm" asChild>
                  <Link to="/auth">
                    <LogIn /> Đăng nhập
                  </Link>
                </Button>
              )
            )}
          </div>
        </div>
      </header>

      <main className={cn("mx-auto w-full max-w-3xl px-4 pt-5", hideNav ? "pb-10" : "pb-28 md:pb-12")}>{children}</main>

      {!hideNav && (
        <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur md:hidden" aria-label="Điều hướng chính">
          <div className="mx-auto grid max-w-md grid-cols-5">
            {NAV.map((n) => {
              const active = isActive(path, n.to);
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-0.5 px-1 pt-2 text-[11px] font-semibold",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <span className={cn("rounded-full px-3 py-1", active && "bg-primary-soft")}>
                    <Icon className="size-5" />
                  </span>
                  <span className="truncate">{n.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
