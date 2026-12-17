"use client";

import { useCallback, useEffect, useState } from "react";
import { probe, validateApiHealth, validateDbHealth, type ProbeResult } from "@/lib/api";

const loading: ProbeResult = { state: "loading", detail: "Checking..." };

export interface InfraStatus {
  api: ProbeResult;
  db: ProbeResult;
  checking: boolean;
  refresh: () => void;
}

export function useInfraStatus(): InfraStatus {
  const [api, setApi] = useState<ProbeResult>(loading);
  const [db, setDb] = useState<ProbeResult>(loading);
  const [nonce, setNonce] = useState(0);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const ctrl = new AbortController();
    Promise.all([
      probe("/api/health", validateApiHealth, ctrl.signal).then(setApi),
      probe("/api/health/db", validateDbHealth, ctrl.signal).then(setDb),
    ])
      .then(() => setChecking(false))
      .catch(() => undefined); // aborted on unmount / re-run
    return () => ctrl.abort();
  }, [nonce]);

  const refresh = useCallback(() => {
    setApi(loading);
    setDb(loading);
    setChecking(true);
    setNonce((n) => n + 1);
  }, []);
  return { api, db, checking, refresh };
}
