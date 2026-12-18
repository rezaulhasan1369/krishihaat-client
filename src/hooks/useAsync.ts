"use client";

import { useCallback, useEffect, useState } from "react";
import { PREVIEW_ENABLED } from "@/lib/preview";

/** Preview-only: ?preview-state=loading|error forces that state so skeleton/error UI can be reviewed. Inert unless NEXT_PUBLIC_UI_PREVIEW=true. */
function forcedState(): "loading" | "error" | null {
  if (!PREVIEW_ENABLED || typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("preview-state");
  return v === "loading" || v === "error" ? v : null;
}

type State<T> = { status: "loading" } | { status: "ok"; data: T } | { status: "error"; message: string };

/** Tiny data-loading hook so every dashboard view has real loading / error / retry states. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let live = true;
    const forced = forcedState();
    if (forced === "loading") return;
    if (forced === "error") { Promise.resolve().then(() => live && setState({ status: "error", message: "Preview: simulated request failure." })); return () => { live = false; }; }
    fn().then((data) => live && setState({ status: "ok", data }), (e) => live && setState({ status: "error", message: e instanceof Error ? e.message : "Request failed" }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);
  const retry = useCallback(() => { setState({ status: "loading" }); setNonce((n) => n + 1); }, []);
  return { state, retry };
}
