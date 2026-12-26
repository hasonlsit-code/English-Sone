import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

import { useAuth } from "@/hooks/use-auth";
import { visitorIdentity, visitorPage, watchVisitor } from "@/lib/visitors";

/** Counts pages opened by people without an account. See src/lib/visitors.ts for what is kept. */
export function useVisitorTracking() {
  const { user, loading } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const joined = user ? user.created_at : null;

  useEffect(watchVisitor, []);
  useEffect(() => visitorPage(path), [path]);
  useEffect(() => {
    if (!loading) visitorIdentity(joined);
  }, [loading, joined]);
}
