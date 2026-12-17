"use client";

import { useInfraStatus } from "@/hooks/useInfraStatus";
import { API_BASE_URL, APP_VERSION } from "@/lib/config";
import type { ProbeState } from "@/lib/api";

const LABEL: Record<ProbeState, string> = {
  loading: "Checking",
  operational: "Operational",
  unavailable: "Unavailable",
  error: "Error",
};
const DOT: Record<ProbeState, string> = {
  loading: "bg-amber-400 animate-pulse",
  operational: "bg-green-600",
  unavailable: "bg-orange-500",
  error: "bg-red-600",
};

function Row({ name, state, detail, id }: { name: string; state: ProbeState; detail: string; id: string }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3" data-testid={id} data-state={state}>
      <span className="font-medium">{name}</span>
      <span className="flex items-center gap-2 text-sm">
        <span className={`inline-block h-2.5 w-2.5 rounded-full ${DOT[state]}`} aria-hidden />
        <span>{LABEL[state]}</span>
        <span className="text-xs opacity-60">{detail}</span>
      </span>
    </li>
  );
}

/** Temporary infrastructure status page content (replaced by the real homepage later). */
export function InfraStatusPanel() {
  const { api, db, checking, refresh } = useInfraStatus();
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col justify-center px-5 py-10">
      <p className="text-sm opacity-60">Assignment 10 &middot; Infrastructure Foundation</p>
      <h1 className="mt-1 text-3xl font-bold">KrishiHaat</h1>
      <p className="mt-1 text-sm opacity-70">Application version: {APP_VERSION}</p>

      <ul className="mt-6 divide-y divide-current/15 rounded-lg border border-current/15 px-4">
        <Row id="status-frontend" name="Frontend" state="operational" detail="Rendered" />
        <Row id="status-api" name="Backend API" state={api.state} detail={api.detail} />
        <Row id="status-db" name="MongoDB" state={db.state} detail={db.detail} />
      </ul>

      <button
        onClick={refresh}
        disabled={checking}
        className="mt-5 self-start rounded-md border border-current/30 px-4 py-2 text-sm font-medium disabled:opacity-50"
      >
        {checking ? "Checking..." : "Refresh status"}
      </button>
      <p className="mt-4 break-all text-xs opacity-50">API: {API_BASE_URL || "not configured"}</p>
    </main>
  );
}
