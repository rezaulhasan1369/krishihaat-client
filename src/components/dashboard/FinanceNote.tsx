"use client";

import { FlaskConical } from "lucide-react";
import { useT } from "@/providers/PrefsProvider";

/**
 * Honest framing for every money figure in the dashboards. KrishiHaat only talks to the SSLCommerz SANDBOX: amounts are test
 * transactions (no real money moves) or seeded demonstration records. Live payments are not supported by this deployment.
 */
export function FinanceNote({ className = "" }: { className?: string }) {
  const t = useT();
  return (
    <p role="note" className={`flex items-start gap-2 rounded-xl border border-line bg-sage-soft/60 px-4 py-3 text-sm text-muted ${className}`}>
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden />
      <span>
        <strong className="font-semibold text-ink">{t("Sandbox environment.")}</strong> {t("Amounts below come from SSLCommerz Sandbox test transactions or seeded demo records.")}{" "}
        <strong className="font-semibold text-ink">{t("They are not real business revenue — no real money moves and live payments are not supported.")}</strong>
      </span>
    </p>
  );
}

/** Shared wording so the same figure is never described two ways. */
export const MONEY = {
  spend: "Sandbox Spend",
  revenue: "Sandbox Revenue",
  spendHint: "Test payments verified with the SSLCommerz Sandbox",
  revenueHint: "Test payments verified with the SSLCommerz Sandbox",
  demo: (amount: string) => `+ ${amount} seeded demo records (not payments)`,
} as const;
