"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { PREVIEW_ENABLED, type PreviewRole } from "@/lib/preview";
import { previewUsers } from "@/fixtures/users";
import type { AppUser } from "@/types/domain";

const KEY = "kh-preview-role";
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
const read = (): PreviewRole => (localStorage.getItem(KEY) as PreviewRole | null) ?? "visitor";

interface Ctx { role: PreviewRole; setRole: (r: PreviewRole) => void; user: AppUser | null; preview: boolean }
const PreviewCtx = createContext<Ctx>({ role: "visitor", setRole: () => {}, user: null, preview: false });

const userFor = (r: PreviewRole): AppUser | null =>
  r === "buyer" ? previewUsers.buyer : r === "buyer-new" ? previewUsers.buyerNew : r === "operator" ? previewUsers.operator : r === "operator-unverified" ? previewUsers.operatorUnverified : r === "admin" ? previewUsers.admin : null;

export function PreviewProvider({ children }: { children: ReactNode }) {
  const role = useSyncExternalStore(subscribe, PREVIEW_ENABLED ? read : () => "visitor" as PreviewRole, () => "visitor" as PreviewRole);
  const setRole = useCallback((r: PreviewRole) => { localStorage.setItem(KEY, r); listeners.forEach((l) => l()); }, []);
  const value = useMemo<Ctx>(() => ({ role, setRole, user: PREVIEW_ENABLED ? userFor(role) : null, preview: PREVIEW_ENABLED }), [role, setRole]);
  return (
    <PreviewCtx.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </PreviewCtx.Provider>
  );
}

export const usePreview = () => useContext(PreviewCtx);
