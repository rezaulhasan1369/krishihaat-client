"use client";

import { FileDown } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/Button";
import { downloadInvoice } from "@/lib/data";
import { ApiError } from "@/lib/http";

/**
 * Downloads the PDF invoice for ONE order. The browser sends only the order id; the server decides eligibility and prints every
 * figure from its own records (unpaid/failed orders are refused with a clear message, refund states are labelled on the PDF).
 */
export function InvoiceButton({ orderId, variant = "secondary", size = "sm", label = "Download invoice", className }: { orderId: string; variant?: ButtonVariant; size?: ButtonSize; label?: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const { filename } = await downloadInvoice(orderId);
      toast.success(`Invoice ready: ${filename}`);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : "The invoice could not be downloaded. Please try again.");
    } finally { setBusy(false); }
  };
  return (
    <Button type="button" variant={variant} size={size} loading={busy} icon={<FileDown className="h-4 w-4" aria-hidden />} className={className} onClick={() => void run()} aria-label={`${label} (PDF)`} data-testid="invoice-download">
      {busy ? "Preparing…" : label}
    </Button>
  );
}
