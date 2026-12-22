import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";

// Session lives in browser storage, so the gate runs client-side only.
export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // Do not open protected screens when auth is unavailable.
    try {
      const { data } = await supabase.auth.getUser();
      if (data.user) return;
    } catch (error) {
      if (!(error instanceof Error && error.message.includes("Missing Supabase environment")))
        throw error;
    }
    throw redirect({ to: "/auth", search: { redirect: location.href } });
  },
  component: () => <Outlet />,
});
