"use client";

import { usePreview } from "@/providers/PreviewProvider";

/**
 * Session boundary. Today it returns the synthetic preview user (preview deployments only);
 * with real auth it will return the BetterAuth session instead. Components only use this hook.
 */
export function useSession() {
  const { user, preview } = usePreview();
  return { user, isPreview: preview, isAuthenticated: !!user };
}
