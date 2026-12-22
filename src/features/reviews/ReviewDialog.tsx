"use client";

import { useState } from "react";
import { toast } from "sonner";
import { StarInput } from "@/components/shared/Stars";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { TextArea } from "@/components/ui/Field";
import { ApiError as ErrorBanner } from "@/components/ui/States";
import { editReview, submitReview } from "@/lib/data";
import { ApiError } from "@/lib/http";
import { useFormat, useT } from "@/providers/PrefsProvider";
import type { Review } from "@/types/domain";

const MAX = 500;

/** Create or edit the buyer's review of one delivered, paid order. The server re-checks eligibility and ownership on every write. */
export function ReviewDialog({ open, onClose, orderId, batchTitle, existing, onSaved }: { open: boolean; onClose: () => void; orderId: string; batchTitle: string; existing?: Review; onSaved: () => void }) {
  const t = useT();
  const f = useFormat();
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [err, setErr] = useState<{ rating?: string; comment?: string }>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const next: typeof err = {};
    if (rating < 1 || rating > 5) next.rating = t("Choose a rating from 1 to 5 stars.");
    if (comment.length > MAX) next.comment = t("Keep your comment under {max} characters.", { max: f.num(MAX, 0) });
    setErr(next); setFormError(null);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      await (existing ? editReview(orderId, { rating, comment: comment.trim() }) : submitReview(orderId, { rating, comment: comment.trim() }));
      toast.success(existing ? t("Your review was updated.") : t("Thank you! Your review was published."));
      onSaved(); onClose();
    } catch (ex) {
      const m = ex instanceof ApiError && ex.status === 409 ? t("You have already reviewed this order. You can edit or delete your review.") : ex instanceof ApiError && ex.status === 404 ? t("This order could not be found.") : ex instanceof ApiError && ex.status === 0 ? t("We couldn't reach the server. Check your connection and try again.") : t("Your review could not be saved. Please try again.");
      setFormError(m); toast.error(m);
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onClose={onClose} title={existing ? t("Edit your review") : t("Rate this harvest")} description={batchTitle}>
      <form onSubmit={save} noValidate className="space-y-4">
        {formError && <ErrorBanner message={formError} />}
        <StarInput value={rating} onChange={setRating} label={t("Your rating")} error={err.rating} />
        <TextArea label={t("Comment (optional)")} value={comment} onChange={(e) => setComment(e.target.value)} rows={4} maxLength={MAX + 50} error={err.comment}
          hint={t("{used} / {max} characters", { used: f.num(comment.length, 0), max: f.num(MAX, 0) })} placeholder={t("How were the freshness, packing and delivery?")} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>{t("Cancel")}</Button>
          <Button type="submit" loading={busy}>{existing ? t("Save changes") : t("Submit review")}</Button>
        </div>
      </form>
    </Dialog>
  );
}
