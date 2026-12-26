import { createContext, useContext, useEffect } from "react";
import {
  Link,
  Outlet,
  createFileRoute,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  Footprints,
  Loader2,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Users,
} from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth, useSignOut } from "@/hooks/use-auth";
import { useAdminMe } from "@/lib/admin-api";
import type { AdminRole } from "@/lib/admin-metrics";
import { cn } from "@/lib/utils";

const AdminRoleContext = createContext<AdminRole>("user");

export function useAdminRole() {
  return useContext(AdminRoleContext);
}

const ADMIN_NAV = [
  { to: "/admin", label: "Tổng quan", icon: BarChart3, exact: true },
  { to: "/admin/visitors", label: "Khách vãng lai", icon: Footprints, exact: false },
  { to: "/admin/users", label: "Người dùng", icon: Users, exact: false },
] as const;

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Quản trị · Sonevo" },
      {
        name: "description",
        content: "Bảng điều khiển quản trị người dùng, thời lượng học và chi phí AI của Sonevo.",
      },
    ],
  }),
  component: AdminLayout,
});

function SetupGuideCard({ issue }: { issue: "MISSING_ENV" | "MISSING_SCHEMA" }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
        <div className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Terminal className="size-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-foreground">
          Cần hoàn tất cấu hình Admin
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {issue === "MISSING_ENV"
            ? "Server chưa có biến môi trường SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY để đọc dữ liệu quản trị."
            : "Cơ sở dữ liệu chưa có bảng user_roles và các bảng thống kê Admin."}
        </p>

        <ol className="mt-6 space-y-4 text-sm text-foreground">
          <li className="rounded-2xl border border-border bg-secondary/40 p-4">
            <p className="font-bold">1. Chạy SQL khởi tạo trên Supabase</p>
            <p className="mt-1 text-muted-foreground">
              Mở Supabase Dashboard → <strong>SQL Editor</strong> → dán toàn bộ file{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                database/admin-analytics.sql
              </code>{" "}
              rồi bấm <strong>Run</strong>.
            </p>
          </li>
          <li className="rounded-2xl border border-border bg-secondary/40 p-4">
            <p className="font-bold">2. Thêm biến môi trường server-only (Vercel / .env.local)</p>
            <pre className="mt-2 overflow-x-auto rounded-xl bg-studio p-3 text-xs text-stone-100">
              {`SUPABASE_URL=https://oozgldubrddhcbhjinav.supabase.co\nSUPABASE_SERVICE_ROLE_KEY=sb_secret_...`}
            </pre>
            <p className="mt-1 text-xs text-muted-foreground">
              Không gắn tiền tố <code>VITE_</code> cho key này.
            </p>
          </li>
          <li className="rounded-2xl border border-border bg-secondary/40 p-4">
            <p className="font-bold">3. Cấp quyền Admin cho tài khoản của bạn</p>
            <pre className="mt-2 overflow-x-auto rounded-xl bg-studio p-3 text-xs text-stone-100">
              {`insert into public.user_roles (user_id, role, status, note)\nselect id, 'admin', 'active', 'Owner account'\nfrom auth.users where email = 'you@example.com'\non conflict (user_id) do update set role = 'admin', status = 'active';`}
            </pre>
          </li>
        </ol>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/">
              <ArrowLeft className="size-4" /> Về trang học
            </Link>
          </Button>
          <Button onClick={() => window.location.reload()}>Tải lại trang</Button>
        </div>
      </div>
    </div>
  );
}

function AdminLayout() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const signOut = useSignOut();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const href = useRouterState({ select: (s) => s.location.href });
  const adminMe = useAdminMe();

  useEffect(() => {
    // The address changes to /auth before this page is gone; asking again then would never end.
    if (!loading && !user && path.startsWith("/admin")) {
      void navigate({ to: "/auth", search: { redirect: href }, replace: true });
    }
  }, [loading, user, navigate, path, href]);

  if (loading || !user || adminMe.isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-primary" />
        <p className="text-sm font-semibold">Đang kiểm tra quyền quản trị…</p>
      </div>
    );
  }

  if (adminMe.data?.setupIssue) {
    return <SetupGuideCard issue={adminMe.data.setupIssue} />;
  }

  if (!adminMe.data?.isAdmin) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md items-center px-4 py-12">
        <div className="w-full rounded-3xl border border-border bg-card p-8 text-center shadow-card">
          <div className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-destructive-soft text-destructive">
            <ShieldAlert className="size-7" />
          </div>
          <h1 className="text-xl font-extrabold text-foreground">Không có quyền truy cập</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Tài khoản <strong>{user.email}</strong> chưa được cấp quyền Quản trị (Admin hoặc
            Analyst). Liên hệ chủ sở hữu hệ thống để được phân quyền.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button asChild>
              <Link to="/">
                <ArrowLeft className="size-4" /> Về trang chủ
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const role = adminMe.data.role;

  return (
    <AdminRoleContext.Provider value={role}>
      <div className="min-h-screen bg-background lg:flex">
        {/* Desktop Admin Sidebar */}
        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-sidebar-border lg:bg-sidebar">
          <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
            <Link to="/admin" className="flex items-center gap-2" aria-label="Sonevo Admin">
              <Logo />
            </Link>
            <Badge variant={role === "admin" ? "default" : "secondary"} className="text-[11px]">
              {role === "admin" ? "Admin" : "Analyst"}
            </Badge>
          </div>

          <div className="flex-1 space-y-6 px-3 py-5">
            <nav aria-label="Điều hướng quản trị">
              <p className="mb-2 flex items-center gap-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                <ShieldCheck className="size-3.5 text-primary" /> Quản trị Sonevo
              </p>
              <ul className="space-y-1">
                {ADMIN_NAV.map((item) => {
                  const active = item.exact
                    ? path === item.to || path === `${item.to}/`
                    : path === item.to || path.startsWith(`${item.to}/`);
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

            <div className="border-t border-sidebar-border pt-4">
              <Link
                to="/"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
              >
                <ArrowLeft className="size-4 shrink-0" />
                <span>Về giao diện học viên</span>
              </Link>
            </div>
          </div>

          <div className="border-t border-sidebar-border p-3">
            <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">
                  {(user.user_metadata?.["display_name"] as string | undefined) ?? "Quản trị viên"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
              </div>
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

        {/* Mobile Admin Header */}
        <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-xl lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <Logo />
              <Badge variant={role === "admin" ? "default" : "secondary"} className="text-[10px]">
                {role === "admin" ? "Admin" : "Analyst"}
              </Badge>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold text-muted-foreground hover:bg-secondary"
            >
              <ArrowLeft className="size-3.5" /> Học viên
            </Link>
          </div>
          <nav className="flex gap-1 border-t border-border/60 px-3 py-1.5">
            {ADMIN_NAV.map((item) => {
              const active = item.exact
                ? path === item.to || path === `${item.to}/`
                : path === item.to || path.startsWith(`${item.to}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-bold",
                    active ? "bg-primary-soft text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Admin Main Area */}
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </div>
        </main>
      </div>
    </AdminRoleContext.Provider>
  );
}
