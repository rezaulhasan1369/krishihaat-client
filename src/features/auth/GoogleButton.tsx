"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { startGoogle } from "@/lib/data";
import { safeNext } from "@/lib/safe-redirect";
import { useT } from "@/providers/PrefsProvider";

/** Real Google OAuth via Better Auth. The browser leaves for Google; Better Auth handles the callback and sets the session cookie. */
export function GoogleButton({ label, next }: { label: string; next?: string | null }) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const r = await startGoogle(safeNext(next, "/dashboard"));
      if (!r.url) throw new Error("redirect");
      window.location.assign(r.url);
    } catch (e) {
      setBusy(false);
      const m = e instanceof Error ? e.message : "";
      toast.error(/provider|not found|404/i.test(m) ? t("Google sign-in is not enabled on this deployment yet.") : t("Could not start Google sign-in. Please try again."));
    }
  };
  return (
    <Button variant="secondary" size="lg" className="w-full" onClick={go} loading={busy} data-testid="google-button"
      icon={<svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.400a4.600 4.600 0 0 1-2 3v2.500h3.200c1.900-1.700 3-4.300 3-7.300Z" /><path fill="#34A853" d="M12 22c2.700 0 5-.9 6.600-2.400l-3.200-2.500c-.9.600-2 1-3.400 1-2.600 0-4.800-1.800-5.600-4.100H3.100v2.600A10 10 0 0 0 12 22Z" /><path fill="#FBBC05" d="M6.400 14c-.2-.6-.3-1.300-.3-2s.1-1.400.3-2V7.400H3.100a10 10 0 0 0 0 9.200L6.400 14Z" /><path fill="#EA4335" d="M12 5.900c1.500 0 2.800.5 3.800 1.500l2.800-2.800A10 10 0 0 0 3.100 7.400L6.400 10c.8-2.300 3-4.100 5.600-4.100Z" /></svg>}>
      {label}
    </Button>
  );
}
