import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpenText,
  Dumbbell,
  Home,
  Layers,
  LogIn,
  LogOut,
  Map,
  Search,
  UserRound,
} from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const DESKTOP_NAV = [
  { to: "/", label: "Trang chủ" },
  { to: "/learn", label: "Lộ trình" },
  { to: "/lesson", label: "Từ vựng" },
  { to: "/practice", label: "Luyện tập" },
  { to: "/grammar", label: "Ngữ pháp" },
  { to: "/dictionary", label: "Từ điển" },
] as const;

const MOBILE_NAV = [
  { to: "/", label: "Trang chủ", icon: Home },
  { to: "/learn", label: "Lộ trình", icon: Map },
  { to: "/lesson", label: "Từ vựng", icon: Layers },
  { to: "/grammar", label: "Ngữ pháp", icon: BookOpenText },
  { to: "/account", label: "Tài khoản", icon: UserRound },
] as const;

/** Routes that use the full-width layout (dashboards, path maps). */
const WIDE = ["/", "/learn"];
/** Routes without navigation: auth screens and the focused lesson player. */
const BARE = ["/auth", "/reset-password", "/talk", "/review"];

function isActive(path: string, to: string) {
  return to === "/" ? path === "/" : path === to || path.startsWith(`${to}/`);
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return (
    ((parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "")).toUpperCase() ||
    "S"
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const signOut = useSignOut();
  const bare = BARE.some((p) => isActive(path, p));
  const focused = isActive(path, "/talk") || isActive(path, "/review");
  const wide = WIDE.some((p) => (p === "/" ? path === "/" : isActive(path, p)));
  const name =
    (user?.user_metadata?.["display_name"] as string | undefined) ??
    user?.email?.split("@")[0] ??
    "";

  if (focused) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-2xl px-4 pb-10 pt-4">{children}</main>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
          <Link to="/" className="flex min-w-0 items-center" aria-label="Sonevo – Trang chủ">
            <Logo />
          </Link>
          {!bare && (
            <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Điều hướng chính">
              {DESKTOP_NAV.map((n) => (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                    isActive(path, n.to)
                      ? "bg-navy text-white"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          )}
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 text-sm font-semibold shadow-press hover:bg-muted"
                    aria-label="Mở menu tài khoản"
                  >
                    <span className="bg-brand inline-flex size-8 items-center justify-center rounded-full text-xs font-extrabold text-white">
                      {initials(name)}
                    </span>
                    <span className="hidden max-w-32 truncate sm:inline">{name}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/account">
                      <UserRound /> Tài khoản & mục tiêu
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/practice">
                      <Dumbbell /> Luyện tập tự do
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/dictionary">
                      <Search /> Từ điển
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => void signOut()}>
                    <LogOut /> Đăng xuất
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              !bare && (
                <>
                  <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                    <Link to="/auth">Đăng nhập</Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link to="/auth" search={{ mode: "signup" }}>
                      <LogIn /> Học miễn phí
                    </Link>
                  </Button>
                </>
              )
            )}
          </div>
        </div>
      </header>

      <main
        className={cn(
          "mx-auto w-full px-4 pt-6",
          wide ? "max-w-6xl" : "max-w-3xl",
          bare ? "pb-12" : "pb-16",
        )}
      >
        {children}
      </main>

      {!bare && <SiteFooter loggedIn={!!user} />}

      {!bare && user && (
        <nav
          className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t bg-card/95 backdrop-blur lg:hidden"
          aria-label="Điều hướng nhanh"
        >
          <div className="mx-auto grid max-w-md grid-cols-5">
            {MOBILE_NAV.map((n) => {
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

function SiteFooter({ loggedIn }: { loggedIn: boolean }) {
  const cols = [
    {
      title: "Học",
      links: [
        { to: "/learn", label: "Lộ trình giao tiếp" },
        { to: "/lesson", label: "3000 từ vựng" },
        { to: "/grammar", label: "Ngữ pháp" },
      ],
    },
    {
      title: "Công cụ",
      links: [
        { to: "/practice", label: "Luyện tập" },
        { to: "/dictionary", label: "Từ điển Anh – Việt" },
        { to: loggedIn ? "/account" : "/auth", label: loggedIn ? "Tài khoản" : "Đăng nhập" },
      ],
    },
  ] as const;
  return (
    <footer className={cn("border-t bg-card/60", loggedIn && "pb-20 lg:pb-0")}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            Học tiếng Anh giao tiếp theo lộ trình: mỗi ngày 10 phút, tự tin nói trong công việc và
            cuộc sống.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              {c.title}
            </p>
            <ul className="mt-3 space-y-2 text-sm font-semibold">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="hover:text-primary">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Sonevo · Learn · Practice · Grow
        </p>
      </div>
    </footer>
  );
}
