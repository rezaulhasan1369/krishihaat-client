"use client";

import { useSessionContext } from "@/providers/SessionProvider";

/** Session boundary: the authenticated Better Auth user as reported by the API (never synthetic). */
export function useSession() {
  const s = useSessionContext();
  return { user: s.user, status: s.status, isLoading: s.status === "loading", isAuthenticated: !!s.user, error: s.error, expired: s.expired, signedOut: s.signedOut, refresh: s.refresh, signOut: s.signOut, setUser: s.setUser };
}
