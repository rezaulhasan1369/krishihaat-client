"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isAbort } from "@/lib/http";

type State<T> = { status: "loading" } | { status: "ok"; data: T } | { status: "error"; message: string; code?: string };

/**
 * Loads data with real loading / error / retry states.
 * Each run receives an AbortSignal that is aborted when dependencies change or the component unmounts,
 * and stale responses are discarded, so an older request can never overwrite a newer result.
 */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [nonce, setNonce] = useState(0);
  const fnRef = useRef(fn);
  useEffect(() => { fnRef.current = fn; });
  useEffect(() => {
    const ctl = new AbortController();
    fnRef.current(ctl.signal).then(
      (data) => { if (!ctl.signal.aborted) setState({ status: "ok", data }); },
      (e: unknown) => { if (ctl.signal.aborted || isAbort(e)) return; setState({ status: "error", message: e instanceof Error ? e.message : "Request failed", code: (e as { code?: string })?.code }); },
    );
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);
  const retry = useCallback(() => { setState({ status: "loading" }); setNonce((n) => n + 1); }, []);
  /** Re-fetches without flashing the skeleton (e.g. after a mutation). */
  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { state, retry, reload };
}
