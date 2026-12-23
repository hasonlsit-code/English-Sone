import { useEffect, useRef } from "react";

import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

const HEARTBEAT_MS = 60_000;
const IDLE_THRESHOLD_MS = 120_000;
const MIN_FLUSH_SECONDS = 15;
const MAX_FLUSH_SECONDS = 180;

// Disable heartbeat for the current browser session if the DB migration hasn't run yet.
let rpcUnavailable = false;

function isMissingRpcError(error: { code?: string; message?: string; status?: number } | null) {
  if (!error) return false;
  return (
    error.code === "PGRST202" ||
    error.status === 404 ||
    (typeof error.message === "string" && error.message.includes("ping_activity"))
  );
}

/**
 * Tracks active foreground usage time for signed-in learners.
 * Pings `public.ping_activity` every 60s ONLY when the tab is visible and the user interacted
 * within the last 2 minutes, avoiding inflated numbers from idle background tabs.
 */
export function useActivityTracker() {
  const { user } = useAuth();
  const lastInteractionRef = useRef<number>(Date.now());
  const lastFlushRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!user || rpcUnavailable || typeof window === "undefined") return;

    const now = Date.now();
    lastInteractionRef.current = now;
    lastFlushRef.current = now;

    const markActive = () => {
      lastInteractionRef.current = Date.now();
    };

    const sendPing = (seconds: number) => {
      if (rpcUnavailable || window.location.pathname.startsWith("/admin")) return;
      const clamped = Math.max(5, Math.min(MAX_FLUSH_SECONDS, Math.round(seconds)));
      void Promise.resolve(
        supabase.rpc("ping_activity" as never, { p_seconds: clamped, p_platform: "web" } as never),
      )
        .then(({ error }) => {
          if (isMissingRpcError(error)) {
            rpcUnavailable = true;
          }
        })
        .catch(() => {
          /* ignore transient network errors */
        });
    };

    const events: (keyof WindowEventMap)[] = ["pointerdown", "keydown", "touchstart", "scroll"];
    for (const ev of events) {
      window.addEventListener(ev, markActive, { passive: true });
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible" || window.location.pathname.startsWith("/admin")) return;
      const t = Date.now();
      if (t - lastInteractionRef.current > IDLE_THRESHOLD_MS) return;
      lastFlushRef.current = t;
      sendPing(HEARTBEAT_MS / 1000);
    }, HEARTBEAT_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        lastInteractionRef.current = Date.now();
        lastFlushRef.current = Date.now();
        return;
      }
      const t = Date.now();
      const elapsedSeconds = (t - lastFlushRef.current) / 1000;
      if (elapsedSeconds >= MIN_FLUSH_SECONDS && t - lastInteractionRef.current <= IDLE_THRESHOLD_MS) {
        lastFlushRef.current = t;
        sendPing(elapsedSeconds);
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      for (const ev of events) {
        window.removeEventListener(ev, markActive);
      }
    };
  }, [user]);
}
