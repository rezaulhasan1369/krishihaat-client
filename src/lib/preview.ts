/**
 * UI PREVIEW MODE. Enabled only when NEXT_PUBLIC_UI_PREVIEW === "true" (set on the preview deployment).
 * It exposes a synthetic role switcher so every dashboard can be reviewed without real authentication.
 * Delete this file, providers/PreviewProvider.tsx and components/shared/PreviewBar.tsx when real
 * authorization (BetterAuth + server role checks) is implemented.
 */
export const PREVIEW_ENABLED = process.env.NEXT_PUBLIC_UI_PREVIEW === "true";

export type PreviewRole = "visitor" | "buyer" | "buyer-new" | "operator" | "operator-unverified" | "admin";
export const PREVIEW_ROLES: { value: PreviewRole; label: string }[] = [
  { value: "visitor", label: "Visitor (logged out)" },
  { value: "buyer", label: "Buyer" },
  { value: "buyer-new", label: "Buyer (no orders yet)" },
  { value: "operator", label: "Operator (verified)" },
  { value: "operator-unverified", label: "Operator (unverified)" },
  { value: "admin", label: "Admin" },
];
