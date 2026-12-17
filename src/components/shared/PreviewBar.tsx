"use client";

import { PREVIEW_ENABLED, PREVIEW_ROLES, type PreviewRole } from "@/lib/preview";
import { usePreview } from "@/providers/PreviewProvider";

/** Visible only in UI-preview deployments. Remove together with lib/preview.ts when real auth lands. */
export function PreviewBar() {
  const { role, setRole } = usePreview();
  if (!PREVIEW_ENABLED) return null;
  return (
    <div className="bg-forest-deep text-ivory" role="region" aria-label="UI preview controls">
      <div className="container-page flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1.5 text-xs">
        <p><strong className="font-bold text-[#E2B27A]">UI PREVIEW</strong> · synthetic sample data only · no real accounts, orders or payments</p>
        <label className="flex items-center gap-2">
          <span className="font-semibold">View as</span>
          <select value={role} onChange={(e) => setRole(e.target.value as PreviewRole)} className="h-7 rounded-md border border-white/25 bg-forest px-2 text-xs text-white">
            {PREVIEW_ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </label>
      </div>
    </div>
  );
}
