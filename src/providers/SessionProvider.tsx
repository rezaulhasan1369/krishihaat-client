"use client";

import { MotionConfig } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ApiError, SESSION_EXPIRED_EVENT, clearJwt, ensureJwt, request, sessionProbe } from "@/lib/http";
import type { AppUser } from "@/types/domain";

/**
 * Real session state. The source of truth is the API (GET /api/users/me, authenticated by the session-bound bearer JWT that
 * lib/http.ts mints from the first-party Better Auth cookie; the cookie itself is never a credential for business routes). Nothing about roles or identity is stored in localStorage or URLs; every protected API
 * call is re-authorised by the server regardless of what this context says.
 */
type SessionStatus = "loading" | "authenticated" | "anonymous" | "error";
export interface SignOutResult { ok: boolean; message?: string }
interface Ctx {
  user: AppUser | null;
  status: SessionStatus;
  error: string | null;
  /** True after a request answered 401 while a user was signed in (cookie expired / revoked / suspended). */
  expired: boolean;
  /** True after the user deliberately signed out (so route guards go home instead of back to the login page). Cleared on the next sign-in. */
  signedOut: boolean;
  refresh: () => Promise<AppUser | null>;
  /** Resolves ok:true only when the server confirmed the session is gone; on failure the user stays signed in and `message` says why. */
  signOut: () => Promise<SignOutResult>;
  setUser: (u: AppUser | null) => void;
}
const SessionCtx = createContext<Ctx>({ user: null, status: "loading", error: null, expired: false, signedOut: false, refresh: async () => null, signOut: async () => ({ ok: true }), setUser: () => {} });

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [status, setStatus] = useState<SessionStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const userRef = useRef<AppUser | null>(null);
  const inflight = useRef<Promise<AppUser | null> | null>(null);

  const apply = useCallback((u: AppUser | null, st: SessionStatus, err: string | null = null) => {
    userRef.current = u; setUser(u); setStatus(st); setError(err);
    if (!u && st === "anonymous") clearJwt(); // the session is gone: so is its token
    if (u) setSignedOut(false);
  }, []);

  const refresh = useCallback(() => {
    inflight.current ??= ensureJwt(true)
      .then((hasToken) => {
        // No session -> no request at all (an anonymous visitor must not generate 401s). An unreachable API is not "signed out": fall through so the normal error path reports it.
        if (!hasToken && sessionProbe() === "anonymous") return Promise.reject(new ApiError(401, "UNAUTHENTICATED", "Not signed in."));
        return request<AppUser>("/users/me");
      })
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

  const signOut = useCallback(async (): Promise<SignOutResult> => {
    try {
      await request("/auth/sign-out", { method: "POST", body: {} });
    } catch (e) {
      // 401/403 means the server already considers this session ended (expired, revoked, suspended) - that is a successful sign-out.
      const gone = e instanceof ApiError && (e.status === 401 || e.status === 403);
      if (!gone) {
        // The request failed (network, timeout, 5xx). We must NOT claim the user is signed out: ask the server what the truth is.
        await refresh();
        if (userRef.current) return { ok: false, message: e instanceof ApiError && e.status === 0 ? "We couldn't reach the server, so you are still signed in. Check your connection and try again." : "Sign-out didn't complete, so you are still signed in. Please try again." };
        setExpired(false);
        setSignedOut(true);
        return { ok: true };
      }
    }
    setExpired(false);
    setSignedOut(true);
    apply(null, "anonymous");
    return { ok: true };
  }, [apply, refresh]);

  const value = useMemo<Ctx>(() => ({ user, status, error, expired, signedOut, refresh, signOut, setUser: (u) => apply(u, u ? "authenticated" : "anonymous") }), [user, status, error, expired, signedOut, refresh, signOut, apply]);
  return (
    <SessionCtx.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SessionCtx.Provider>
  );
}

export const useSessionContext = () => useContext(SessionCtx);
