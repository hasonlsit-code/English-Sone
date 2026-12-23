import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Menu,
  MessageSquareText,
  Mic,
  BookOpenText,
  CalendarClock,
  Dumbbell,
  Gamepad2,
  Home,
  Layers,
  LogOut,
  Map,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  UserRound,
} from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { SonaAvatar } from "@/components/chat/SonaAvatar";
import { openTutor, openVoiceCall } from "@/components/chat/tutor-store";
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
import { useAdminMe } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

const PUBLIC_NAV = [
  { to: "/", label: "Trang chủ" },
  { to: "/learn", label: "Lộ trình" },
  { to: "/play", label: "Chơi game" },
  { to: "/grammar", label: "Ngữ pháp" },
  { to: "/dictionary", label: "Từ điển" },
] as const;

const SIDEBAR_CORE = [
  { to: "/", label: "Tổng quan", icon: Home },
  { to: "/learn", label: "Lộ trình học", icon: Map },
  { to: "/play", label: "Game Sona Rush", icon: Gamepad2 },
  { to: "/review", label: "Ôn tập", icon: CalendarClock },
] as const;

const SIDEBAR_LIBRARY = [
  { to: "/lesson", label: "Kho từ vựng", icon: Layers },
  { to: "/grammar", label: "Ngữ pháp", icon: BookOpenText },
  { to: "/practice", label: "Phòng luyện", icon: Dumbbell },
  { to: "/dictionary", label: "Từ điển", icon: Search },
] as const;

const MOBILE_NAV_LEFT = [
  { to: "/", label: "Trang chủ", icon: Home },
  { to: "/learn", label: "Lộ trình", icon: Map },
] as const;

const MOBILE_NAV_RIGHT = [
  { to: "/review", label: "Ôn tập", icon: CalendarClock },
  { to: "/account", label: "Cá nhân", icon: UserRound },
] as const;

/** Routes that use the wide workspace layout. */
const WIDE = ["/", "/learn"];
/** Routes without standard chrome: auth screens and focused study player. */
const BARE = ["/auth", "/reset-password", "/talk", "/review"];
const THEME_KEY = "sonevo:theme";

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

function useThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      const isDark = saved === "dark";
      document.documentElement.classList.toggle("dark", isDark);
      setDark(isDark);
    } catch {
      /* ignore */
    }
  }, []);

  const toggle = () => {
    setDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(THEME_KEY, next ? "dark" : "light");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  return { dark, toggle };
}

function ThemeButton({
  dark,
  onToggle,
  className,
}: {
  dark: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      title={dark ? "Giao diện sáng" : "Giao diện tối"}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        className,
      )}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const signOut = useSignOut();
  const theme = useThemeToggle();
  const isAdminArea = isActive(path, "/admin");
  const adminMe = useAdminMe();
  const isAdmin = Boolean(adminMe.data?.isAdmin);
  const bare = BARE.some((p) => isActive(path, p));
  const focused = isActive(path, "/talk") || isActive(path, "/review");
  const isAuthRoute = isActive(path, "/auth") || isActive(path, "/reset-password");
  const wide = WIDE.some((p) => (p === "/" ? path === "/" : isActive(path, p)));
  const name =
    (user?.user_metadata?.["display_name"] as string | undefined) ??
    (user?.user_metadata?.["full_name"] as string | undefined) ??
    (user?.user_metadata?.["name"] as string | undefined) ??
    user?.email?.split("@")[0] ??
    "";

  /* ------------------------------------------------ 0. Dedicated Admin Shell */
  if (isAdminArea) {
    return <>{children}</>;
  }

  /* ------------------------------------------------ 1. Focused Study Studio */
  if (focused) {
    return (
      <div className="bg-daylight-glow min-h-screen">
        <div className="fixed right-4 top-4 z-30 hidden sm:block">
          <ThemeButton dark={theme.dark} onToggle={theme.toggle} />
        </div>
        <main className="mx-auto min-h-screen w-full max-w-2xl px-4 pb-16 pt-5">{children}</main>
      </div>
    );
  }

  /* ------------------------------------------------ 2. Auth / Reset Minimal */
  if (isAuthRoute) {
    return (
      <div className="bg-daylight-glow flex min-h-screen flex-col">
        <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label="Sonevo – Trang chủ">
            <Logo />
          </Link>
          <ThemeButton dark={theme.dark} onToggle={theme.toggle} />
        </header>
        <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 pb-12 pt-2 sm:px-6">
          <div className="w-full">{children}</div>
        </main>
      </div>
    );
  }

  /* ------------------------------------------------ 3. Logged-in Sidebar Workspace */
  if (user && !bare) {
    return (
      <div className="min-h-screen bg-background lg:flex">
        {/* Desktop Left Sidebar Rail */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-sidebar-border lg:bg-sidebar">
          <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
            <Link to="/" aria-label="Sonevo – Trang chủ">
              <Logo />
            </Link>
            <ThemeButton dark={theme.dark} onToggle={theme.toggle} className="size-8" />
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
            <nav aria-label="Học tập chính">
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Học tập
              </p>
              <ul className="space-y-1">
                {SIDEBAR_CORE.map((item) => {
                  const active = isActive(path, item.to);
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                          active
                            ? "bg-primary-soft text-primary"
                            : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <nav aria-label="Kho kiến thức">
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Kho kiến thức
              </p>
              <ul className="space-y-1">
                {SIDEBAR_LIBRARY.map((item) => {
                  const active = isActive(path, item.to);
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                          active
                            ? "bg-primary-soft text-primary"
                            : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="px-1">
              <div className="relative overflow-hidden rounded-2xl bg-studio p-3 text-white shadow-card ring-1 ring-white/10">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-honey/12 blur-2xl"
                />
                <div className="relative flex items-center gap-2.5">
                  <SonaAvatar className="size-10 shrink-0" pulse />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-extrabold leading-tight text-white">Sona</p>
                    <p className="truncate text-[11px] text-stone-300/90">Trợ lý tiếng Anh</p>
                  </div>
                </div>
                <div className="relative mt-3 space-y-1.5">
                  <button
                    type="button"
                    onClick={() => openVoiceCall()}
                    className="bg-brand flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-extrabold text-white shadow-xs transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey/70 active:scale-[0.99]"
                  >
                    <Mic className="size-3.5 shrink-0" />
                    <span>Gọi thoại trực tiếp</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openTutor({ mode: "ask" })}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-xs font-semibold text-stone-100 ring-1 ring-white/8 transition-colors hover:bg-white/14 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-honey/70"
                  >
                    <MessageSquareText className="size-3.5 shrink-0 text-honey" />
                    <span>Hỏi đáp &amp; sửa câu</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-sidebar-border p-3">
            {isAdmin && (
              <Link
                to="/admin"
                className="mb-2 flex items-center gap-2.5 rounded-xl bg-primary-soft px-3 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/15"
              >
                <ShieldCheck className="size-4 shrink-0" />
                <span>Quản trị hệ thống</span>
              </Link>
            )}
            <div className="flex items-center gap-2 rounded-xl p-1.5">
              <Link
                to="/account"
                className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-sidebar-accent"
              >
                <span className="bg-brand inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white">
                  {initials(name)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-foreground">{name}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    Hồ sơ &amp; mục tiêu
                  </span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => void signOut()}
                aria-label="Đăng xuất"
                title="Đăng xuất"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-xl lg:hidden">
          <Link to="/" aria-label="Sonevo – Trang chủ">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeButton dark={theme.dark} onToggle={theme.toggle} className="size-8" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="bg-brand inline-flex size-8 items-center justify-center rounded-full text-xs font-extrabold text-white"
                  aria-label="Mở menu tài khoản"
                >
                  {initials(name)}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/account">
                    <UserRound /> Tài khoản &amp; mục tiêu
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/lesson">
                    <Layers /> Từ vựng
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/grammar">
                    <BookOpenText /> Ngữ pháp ứng dụng
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/practice">
                    <Dumbbell /> Phòng luyện tập
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/dictionary">
                    <Search /> Từ điển
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">
                      <ShieldCheck /> Quản trị hệ thống
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onSelect={() => openTutor({ mode: "ask" })}>
                  <SonaAvatar className="size-6" /> Hỏi Sona
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => void signOut()}>
                  <LogOut /> Đăng xuất
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Workspace Main Content */}
        <div className="min-w-0 flex-1">
          <main
            className={cn(
              "mx-auto w-full px-4 pb-24 pt-6 sm:px-8 lg:pb-14 lg:pt-8",
              wide ? "max-w-[1152px]" : "max-w-3xl",
            )}
          >
            {children}
          </main>
        </div>

        {/* Mobile Bottom Dock with Center Flagship Live Voice Button */}
        <nav
          className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur-xl lg:hidden"
          aria-label="Điều hướng nhanh"
        >
          <div className="mx-auto grid max-w-md grid-cols-5 items-end">
            {MOBILE_NAV_LEFT.map((n) => {
              const active = isActive(path, n.to);
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-0.5 px-1 pb-1.5 pt-2 text-[11px] font-semibold transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 transition-colors",
                      active && "bg-primary-soft",
                    )}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span className="truncate">{n.label}</span>
                </Link>
              );
            })}

            {/* Voice call shortcut */}
            <button
              type="button"
              onClick={() => openVoiceCall()}
              className="flex min-w-0 flex-col items-center gap-0.5 px-1 pb-1.5 text-[11px] font-extrabold text-primary"
              aria-label="Gọi thoại trực tiếp cùng AI Sona"
            >
              <SonaAvatar className="-mt-4 size-12 border-[3px] border-card shadow-lg" />
              <span className="truncate">Nói với AI</span>
            </button>

            {MOBILE_NAV_RIGHT.map((n) => {
              const active = isActive(path, n.to);
              const Icon = n.icon;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "flex min-w-0 flex-col items-center gap-0.5 px-1 pb-1.5 pt-2 text-[11px] font-semibold transition-colors",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 transition-colors",
                      active && "bg-primary-soft",
                    )}
                  >
                    <Icon className="size-4.5" />
                  </span>
                  <span className="truncate">{n.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    );
  }

  // Public catalog and home
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-card/95 backdrop-blur-lg">
        <div className="mx-auto flex h-16 max-w-[1232px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[76px]">
          <Link to="/" className="flex items-center" aria-label="Sonevo – Trang chủ">
            <Logo />
          </Link>
          <nav
            className="hidden h-full items-center gap-6 lg:flex xl:gap-9"
            aria-label="Điều hướng chính"
          >
            {PUBLIC_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "relative flex h-full items-center text-[15px] font-bold transition-colors hover:text-primary",
                  isActive(path, n.to)
                    ? "text-primary after:absolute after:inset-x-1 after:bottom-0 after:h-[3px] after:rounded-t-md after:bg-primary"
                    : "text-foreground/80",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => openTutor({ mode: "ask" })}
              aria-label="Thử Sona AI"
              className="hidden items-center gap-1.5 rounded-full bg-primary-soft p-1 text-sm font-extrabold text-primary transition-colors hover:bg-primary hover:text-primary-foreground min-[360px]:inline-flex md:pr-3.5"
            >
              <SonaAvatar className="size-8" />{" "}
              <span className="hidden md:inline">Thử Sona AI</span>
            </button>
            <ThemeButton dark={theme.dark} onToggle={theme.toggle} className="hidden sm:flex" />
            <Link
              to="/auth"
              className="p-1 text-sm font-extrabold hover:text-primary sm:text-[15px]"
            >
              Đăng nhập
            </Link>
            <Button
              asChild
              className="hidden rounded-full px-5 text-[15px] font-extrabold min-[500px]:inline-flex"
            >
              <Link to="/auth" search={{ mode: "signup" }}>
                Đăng ký
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="rounded-full bg-secondary p-2.5 lg:hidden"
                  aria-label="Mở menu"
                >
                  <Menu className="size-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl p-2">
                {PUBLIC_NAV.map((n) => (
                  <DropdownMenuItem key={n.to} asChild>
                    <Link to={n.to} className="py-3 font-bold">
                      {n.label}
                    </Link>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => openTutor({ mode: "ask" })} className="py-3">
                  <SonaAvatar className="size-6" /> Hỏi Sona
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={theme.toggle} className="py-3">
                  {theme.dark ? <Sun /> : <Moon />}{" "}
                  {theme.dark ? "Giao diện sáng" : "Giao diện tối"}
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    to="/auth"
                    search={{ mode: "signup" }}
                    className="py-3 font-bold text-primary"
                  >
                    Đăng ký miễn phí
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>
      <main
        className={cn(
          "mx-auto w-full px-4 pb-20 pt-5 sm:px-6 sm:pt-8",
          wide ? "max-w-[1232px]" : "max-w-3xl",
        )}
      >
        {children}
      </main>
      <SiteFooter loggedIn={false} />
    </div>
  );
}

function SiteFooter({ loggedIn }: { loggedIn: boolean }) {
  const cols = [
    {
      title: "Lộ trình",
      links: [
        { to: "/learn", label: "Tất cả 10 lộ trình" },
        { to: "/lesson", label: "Kho từ vựng SRS" },
        { to: "/grammar", label: "20 chủ điểm ngữ pháp" },
      ],
    },
    {
      title: "Công cụ",
      links: [
        { to: "/play", label: "Game Sona Rush" },
        { to: "/practice", label: "Phòng luyện tập" },
        { to: "/dictionary", label: "Từ điển Anh – Việt" },
        { to: loggedIn ? "/account" : "/auth", label: loggedIn ? "Tài khoản" : "Đăng nhập" },
      ],
    },
  ] as const;

  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto grid max-w-[1232px] gap-10 px-4 py-14 sm:grid-cols-[1.6fr_1fr_1fr] sm:px-6">
        <div>
          <Logo tagline />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Luyện nghe và nói tiếng Anh qua những tình huống thường ngày cùng Sona.
          </p>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {c.title}
            </p>
            <ul className="mt-3.5 space-y-2.5 text-sm font-medium">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.to}
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-[1232px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6">
          <span>© {new Date().getFullYear()} Sonevo · Learn · Practice · Grow</span>
          <a href="/privacy.html" className="font-semibold underline-offset-4 hover:underline">
            Chính sách quyền riêng tư
          </a>
          <span>Thiết kế cho phản xạ nói tự nhiên của người Việt</span>
        </div>
      </div>
    </footer>
  );
}
