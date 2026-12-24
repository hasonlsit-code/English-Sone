import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpenText,
  CalendarClock,
  Dumbbell,
  Gamepad2,
  Home,
  Layers,
  LogOut,
  Map,
  Menu,
  MessageSquareText,
  Mic,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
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
import { duePhraseKeys } from "@/lib/curriculum";
import { useWordProgress } from "@/lib/progress";
import { readRushStats } from "@/lib/sona-rush";
import { saigonToday } from "@/lib/srs";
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

/** Tier 3: Widescreen game arena. */
const GAME_WIDE = ["/play"];
/** Tier 1: Fluid wide workspace routes. */
const WORKSPACE_WIDE = ["/", "/learn", "/dictionary", "/grammar", "/practice", "/lesson", "/apply"];
/** Routes without standard chrome: auth screens and focused study player. */
const BARE = ["/auth", "/reset-password", "/talk", "/review"];
const THEME_KEY = "sonevo:theme";
const THEME_SYNC_EVENT = "sonevo:theme-sync";
const SIDEBAR_KEY = "sonevo:sidebar_collapsed";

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
    const sync = () => {
      try {
        const isDark = localStorage.getItem(THEME_KEY) === "dark";
        document.documentElement.classList.toggle("dark", isDark);
        setDark(isDark);
      } catch {
        /* ignore */
      }
    };
    sync();
    window.addEventListener(THEME_SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(THEME_SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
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
      window.dispatchEvent(new Event(THEME_SYNC_EVENT));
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
  className?: string | undefined;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
      title={dark ? "Giao diện sáng" : "Giao diện tối"}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        className,
      )}
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </button>
  );
}

/** Inline theme toggle synced across the app shell and focused studio headers. */
export function ThemeToggleButton({ className }: { className?: string | undefined }) {
  const { dark, toggle } = useThemeToggle();
  return <ThemeButton dark={dark} onToggle={toggle} className={className} />;
}

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const signOut = useSignOut();
  const theme = useThemeToggle();
  const isAdminArea = isActive(path, "/admin");
  const adminMe = useAdminMe();
  const isAdmin = Boolean(adminMe.data?.isAdmin);
  const wordProgress = useWordProgress();
  const [collapsed, setCollapsed] = useState(false);
  const [dailyPending, setDailyPending] = useState(false);
  const [today, setToday] = useState("");

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const t = saigonToday();
    setToday(t);
    setDailyPending(readRushStats().dailyCompletedDate !== t);
  }, [path]);

  const toggleSidebar = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const duePhrases =
    user && today && wordProgress.data ? duePhraseKeys(wordProgress.data, today, 99).length : 0;

  const bare = BARE.some((p) => isActive(path, p));
  const focused = isActive(path, "/talk") || isActive(path, "/review");
  const isAuthRoute = isActive(path, "/auth") || isActive(path, "/reset-password");
  const isGameWide = GAME_WIDE.some((p) => isActive(path, p));
  const isWorkspaceWide = WORKSPACE_WIDE.some((p) =>
    p === "/" ? path === "/" : isActive(path, p),
  );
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
        <main className="mx-auto min-h-screen w-full max-w-[1160px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
          {children}
        </main>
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
        <aside
          className={cn(
            "hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:shrink-0 lg:flex-col lg:border-r lg:border-sidebar-border lg:bg-sidebar lg:transition-[width] lg:duration-200",
            collapsed ? "lg:w-[76px]" : "lg:w-60",
          )}
        >
          <div
            className={cn(
              "flex h-16 items-center border-b border-sidebar-border",
              collapsed ? "justify-center px-2" : "justify-between px-4",
            )}
          >
            {!collapsed && (
              <Link to="/" aria-label="Sonevo – Trang chủ">
                <Logo />
              </Link>
            )}
            <div className="flex items-center gap-1.5">
              {!collapsed && (
                <ThemeButton dark={theme.dark} onToggle={theme.toggle} className="size-8" />
              )}
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
                title={collapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên"}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-secondary hover:text-foreground"
              >
                {collapsed ? (
                  <PanelLeftOpen className="size-4" />
                ) : (
                  <PanelLeftClose className="size-4" />
                )}
              </button>
            </div>
          </div>

          <div
            className={cn("flex-1 space-y-5 overflow-y-auto py-4", collapsed ? "px-2" : "px-3")}
          >
            <nav aria-label="Học tập chính">
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Học tập
                </p>
              )}
              <ul className="space-y-1">
                {SIDEBAR_CORE.map((item) => {
                  const active = isActive(path, item.to);
                  const Icon = item.icon;
                  const showDue = item.to === "/review" && duePhrases > 0;
                  const showDailyDot = item.to === "/play" && dailyPending;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "relative flex items-center rounded-xl py-2.5 text-sm font-semibold transition-colors",
                          collapsed ? "justify-center px-2" : "gap-3 px-3",
                          active
                            ? "bg-primary-soft text-primary before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-primary"
                            : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                        )}
                      >
                        <span className="relative inline-flex shrink-0">
                          <Icon className="size-4" />
                          {collapsed && showDue && (
                            <span className="absolute -right-1.5 -top-1.5 size-2 rounded-full bg-primary ring-2 ring-sidebar" />
                          )}
                          {collapsed && showDailyDot && (
                            <span className="absolute -right-1.5 -top-1.5 size-2 rounded-full bg-amber-500 ring-2 ring-sidebar" />
                          )}
                        </span>
                        {!collapsed && (
                          <>
                            <span className="min-w-0 flex-1 truncate">{item.label}</span>
                            {showDue && (
                              <span className="rounded-full bg-primary px-1.5 py-0.5 font-mono text-[10px] font-extrabold leading-none text-primary-foreground">
                                {duePhrases > 99 ? "99+" : duePhrases}
                              </span>
                            )}
                            {showDailyDot && (
                              <span
                                title="Daily Rush hôm nay chưa hoàn thành"
                                className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-amber-700 dark:text-amber-300"
                              >
                                <span className="size-1.5 rounded-full bg-amber-500" />
                                Mới
                              </span>
                            )}
                          </>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <nav aria-label="Kho kiến thức">
              {!collapsed && (
                <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Kho kiến thức
                </p>
              )}
              <ul className="space-y-1">
                {SIDEBAR_LIBRARY.map((item) => {
                  const active = isActive(path, item.to);
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "relative flex items-center rounded-xl py-2.5 text-sm font-semibold transition-colors",
                          collapsed ? "justify-center px-2" : "gap-3 px-3",
                          active
                            ? "bg-primary-soft text-primary before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-primary"
                            : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
                        )}
                      >
                        <Icon className="size-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {collapsed ? (
              <div className="flex flex-col items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openVoiceCall()}
                  title="Gọi thoại trực tiếp cùng Sona"
                  aria-label="Gọi thoại trực tiếp cùng Sona"
                  className="inline-flex size-11 items-center justify-center rounded-2xl bg-studio p-1 shadow-card ring-1 ring-white/10 transition-transform hover:scale-105"
                >
                  <SonaAvatar className="size-9" pulse />
                </button>
                <ThemeButton dark={theme.dark} onToggle={theme.toggle} className="size-8" />
              </div>
            ) : (
              <div className="px-0.5">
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
                  <div className="relative mt-2.5 space-y-1.5">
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
            )}
          </div>

          <div className={cn("border-t border-sidebar-border", collapsed ? "p-2" : "p-3")}>
            {isAdmin && (
              <Link
                to="/admin"
                title={collapsed ? "Quản trị hệ thống" : undefined}
                className={cn(
                  "mb-2 flex items-center rounded-xl bg-primary-soft py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/15",
                  collapsed ? "justify-center px-2" : "gap-2.5 px-3",
                )}
              >
                <ShieldCheck className="size-4 shrink-0" />
                {!collapsed && <span>Quản trị hệ thống</span>}
              </Link>
            )}
            <div
              className={cn(
                "flex items-center rounded-xl",
                collapsed ? "flex-col gap-1.5 py-1" : "gap-2 p-1.5",
              )}
            >
              <Link
                to="/account"
                title={collapsed ? name : undefined}
                className={cn(
                  "flex min-w-0 items-center rounded-lg p-1 transition-colors hover:bg-sidebar-accent",
                  !collapsed && "flex-1 gap-2.5",
                )}
              >
                <span className="bg-brand inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white">
                  {initials(name)}
                </span>
                {!collapsed && (
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-foreground">{name}</span>
                    <span className="block text-[11px] text-muted-foreground">
                      Hồ sơ &amp; mục tiêu
                    </span>
                  </span>
                )}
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
              "mx-auto w-full",
              isGameWide
                ? "max-w-[1380px] px-4 pb-20 pt-4 sm:px-6 lg:px-8 lg:pb-8 lg:pt-4"
                : isWorkspaceWide
                  ? "max-w-[1440px] px-4 pb-24 pt-4 sm:px-6 lg:px-8 lg:pb-12 lg:pt-5 xl:px-10"
                  : "max-w-4xl px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12",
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
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8">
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
          "mx-auto w-full px-4 pb-20 pt-5 sm:px-6 sm:pt-7 lg:px-8",
          isGameWide ? "max-w-[1380px]" : isWorkspaceWide ? "max-w-[1360px]" : "max-w-4xl",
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
      <div className="mx-auto grid max-w-[1360px] gap-10 px-4 py-14 sm:grid-cols-[1.6fr_1fr_1fr] sm:px-6 lg:px-8">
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
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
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
