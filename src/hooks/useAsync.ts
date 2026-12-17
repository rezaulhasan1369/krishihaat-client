"use client";

import { useCallback, useEffect, useState } from "react";

type State<T> = { status: "loading" } | { status: "ok"; data: T } | { status: "error"; message: string };

/** Tiny data-loading hook so every dashboard view has real loading / error / retry states. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    let live = true;
    fn().then((data) => live && setState({ status: "ok", data }), (e) => live && setState({ status: "error", message: e instanceof Error ? e.message : "Request failed" }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);
  const retry = useCallback(() => { setState({ status: "loading" }); setNonce((n) => n + 1); }, []);
  return { state, retry };
}
