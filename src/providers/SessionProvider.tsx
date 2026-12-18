"use client";

import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError, SESSION_EXPIRED_EVENT, request } from "@/lib/http";
import type { AppUser } from "@/types/domain";

/**
 * Real session state. The source of truth is the API (GET /api/users/me, authenticated by the Better Auth cookie that the
 * same-origin proxy keeps first-party). Nothing about roles or identity is stored in localStorage or URLs; every protected API
 * call is re-authorised by the server regardless of what this context says.
 */
type SessionStatus = "loading" | "authenticated" | "anonymous" | "error";
interface Ctx {
  user: AppUser | null;
  status: SessionStatus;
  error: string | null;
  /** True after a request answered 401 while a user was signed in (cookie expired / revoked / suspended). */
  expired: boolean;
  refresh: () => Promise<AppUser | null>;
  signOut: () => Promise<void>;
  setUser: (u: AppUser | null) => void;
}
const SessionCtx = createContext<Ctx>({ user: null, status: "loading", error: null, expired: false, refresh: async () => null, signOut: async () => {}, setUser: () => {} });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const userRef = useRef<AppUser | null>(null);
  const inflight = useRef<Promise<AppUser | null> | null>(null);

  const apply = useCallback((u: AppUser | null, st: SessionStatus, err: string | null = null) => {
    userRef.current = u; setUser(u); setStatus(st); setError(err);
  }, []);

  const refresh = useCallback(() => {
    inflight.current ??= request<AppUser>("/users/me")
      .then((u) => { setExpired(false); apply(u, "authenticated"); return u; })
      .catch((e: unknown) => {
        if (e instanceof ApiError && (e.status === 401 || e.code === "ACCOUNT_SUSPENDED" || e.status === 403)) {
          if (userRef.current) setExpired(true);
          apply(null, "anonymous");
        } else apply(userRef.current, userRef.current ? "authenticated" : "error", e instanceof Error ? e.message : "Could not check your session.");
        return null;
      })
      .finally(() => { inflight.current = null; });
    return inflight.current;
  }, [apply]);

  useEffect(() => {
    // Establishing the session on first load is a legitimate effect: it synchronises React state with the server-held session.
    void refresh();
    const onExpired = () => { void refresh(); };
    const onFocus = () => { if (userRef.current) void refresh(); };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    window.addEventListener("focus", onFocus);
    return () => { window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired); window.removeEventListener("focus", onFocus); };
  }, [refresh]);

  const signOut = useCallback(async () => {
    try { await request("/auth/sign-out", { method: "POST", body: {} }); } catch { /* the server-side session may already be gone; local state is cleared either way */ }
    setExpired(false);
    apply(null, "anonymous");
  }, [apply]);

  const value = useMemo<Ctx>(() => ({ user, status, error, expired, refresh, signOut, setUser: (u) => apply(u, u ? "authenticated" : "anonymous") }), [user, status, error, expired, refresh, signOut, apply]);
  return (
    <SessionCtx.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SessionCtx.Provider>
  );
}

export const useSessionContext = () => useContext(SessionCtx);
