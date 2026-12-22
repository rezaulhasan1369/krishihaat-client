"use client";

import { Check, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { TextArea, TextInput } from "@/components/ui/Field";
import { generateBatchDescription } from "@/lib/data";
import { ApiError, isAbort } from "@/lib/http";
import { useLang, useT, useTl } from "@/providers/PrefsProvider";

type View = { kind: "idle" } | { kind: "loading" } | { kind: "error"; message: string; code: string } | { kind: "draft"; model: string };

/**
 * "Generate Description with AI" for the Add Batch form (verified operators only; the API enforces that).
 * The operator supplies the facts; Gemini only drafts wording. The draft is editable, can be regenerated, used (copied into the
 * Description field) or discarded. Nothing is saved or published by this panel — the batch is only created by the form's own submit.
 */
export function AiDescriptionPanel({ form }: { form: RefObject<HTMLFormElement | null> }) {
  const t = useT();
  const tl = useTl();
  const { lang } = useLang();
  const [quality, setQuality] = useState("");
  const [keywords, setKeywords] = useState("");
  const [season, setSeason] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [view, setView] = useState<View>({ kind: "idle" });
  const [draft, setDraft] = useState("");
  const abort = useRef<AbortController | null>(null);
  // Pressing Enter inside these helper fields must never submit the surrounding batch form.
  const noSubmit = (e: React.KeyboardEvent) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") e.preventDefault(); };
  useEffect(() => () => abort.current?.abort(), []);

  const generate = async () => {
    const f = form.current;
    if (!f || view.kind === "loading") return;
    const fd = new FormData(f);
    const cropId = String(fd.get("cropId") ?? ""), district = String(fd.get("district") ?? ""), harvestDate = String(fd.get("harvestDate") ?? "");
    const err: Record<string, string> = {};
    if (!cropId) err.crop = t("Select a crop in the form above first.");
    if (!district) err.district = t("Select the harvest district in the form above first.");
    if (!harvestDate && !season.trim()) err.timing = t("Choose the harvest date above, or type the harvest season here.");
    if (quality.trim().length < 5) err.quality = t("Describe the produce quality in at least 5 characters.");
    if (quality.length > 400) err.quality = t("Keep the quality details under 400 characters.");
    const kws = keywords.split(",").map((k) => k.trim()).filter(Boolean);
    if (kws.length > 8 || kws.some((k) => k.length < 2 || k.length > 30)) err.keywords = t("Use up to 8 keywords of 2–30 characters, separated by commas.");
    setErrors(err);
    if (Object.keys(err).length) return;

    abort.current?.abort();
    const ctl = (abort.current = new AbortController());
    setView({ kind: "loading" });
    try {
      const r = await generateBatchDescription({ cropId, district, ...(harvestDate ? { harvestDate } : { season: season.trim() }), quality: quality.trim(), ...(kws.length ? { keywords: kws } : {}), lang }, ctl.signal);
      setDraft(r.description); setView({ kind: "draft", model: r.model });
    } catch (e) {
      if (isAbort(e) || ctl.signal.aborted) return;
      const code = e instanceof ApiError ? e.code : "ERROR";
      const message = e instanceof ApiError
        ? e.status === 429 ? t("You have requested several drafts in a short time. Please wait a minute and try again.")
          : e.code === "OPERATOR_NOT_VERIFIED" ? t("Your account must be verified by an admin before AI drafting is available.")
          : tl(e.message)
        : t("The draft could not be generated. Please try again.");
      setView({ kind: "error", message, code });
    }
  };

  const use = () => {
    const ta = form.current?.elements.namedItem("description");
    if (!(ta instanceof HTMLTextAreaElement)) return;
    ta.value = draft.trim();
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.focus();
    toast.success(t("Draft copied into the Description field. Review it, then create the batch."));
  };
  const discard = () => { abort.current?.abort(); setDraft(""); setView({ kind: "idle" }); };

  const loading = view.kind === "loading";
  return (
    <section aria-labelledby="ai-desc-h" onKeyDown={noSubmit} className="rounded-2xl border border-sage/40 bg-sage-soft/50 p-5" data-testid="ai-description-panel">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="ai-desc-h" className="flex items-center gap-2 text-card-title text-forest-deep"><Sparkles className="h-4 w-4 text-amber-deep" aria-hidden />{t("Draft the description with AI")}</h3>
          <p className="mt-1 max-w-prose text-sm text-muted">{t("Tell us about the produce; Gemini writes a first draft using only what you provide. It never adds certifications or guarantees. You review and edit everything before using it.")}</p>
        </div>
        <Badge tone="amber">{t("AI-assisted · optional")}</Badge>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <TextArea label={t("Produce quality details")} name="aiQuality" required rows={3} maxLength={400} value={quality} onChange={(e) => setQuality(e.target.value)} error={errors.quality || errors.crop || errors.district}
          hint={t("e.g. firm, evenly coloured fruit; picked at full size. Crop, district and date are taken from the form above.")} wrapperClassName="sm:col-span-2" />
        <TextInput label={t("Harvest season (optional)")} name="aiSeason" value={season} maxLength={60} onChange={(e) => setSeason(e.target.value)} error={errors.timing} hint={t("Only needed if you have not chosen a harvest date above.")} />
        <TextInput label={t("Keywords (optional)")} name="aiKeywords" value={keywords} onChange={(e) => setKeywords(e.target.value)} error={errors.keywords} hint={t("Comma-separated, e.g. sweet, juicy")} />
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button type="button" variant="amber" loading={loading} icon={<Sparkles className="h-4 w-4" aria-hidden />} onClick={() => void generate()}>{loading ? t("Generating…") : view.kind === "draft" ? t("Regenerate") : t("Generate Description with AI")}</Button>
        {view.kind === "draft" && <Button type="button" variant="ghost" icon={<Trash2 className="h-4 w-4" aria-hidden />} onClick={discard}>{t("Discard")}</Button>}
      </div>

      <div aria-live="polite" className="mt-4">
        {loading && <p className="flex items-center gap-2 text-sm text-muted" role="status">{t("Writing a draft from your details…")}</p>}
        {view.kind === "error" && (
          <div role="alert" className="rounded-xl border border-danger/30 bg-surface p-4 text-sm" data-testid="ai-description-error">
            <p className="font-semibold text-danger">{view.code === "AI_QUOTA" ? t("AI drafting is at its limit for now") : t("AI drafting isn’t available right now")}</p>
            <p className="mt-1 text-muted">{view.message}</p>
            <p className="mt-1 text-muted">{t("You can still write the description yourself in the Description field above.")}</p>
            <Button type="button" variant="secondary" size="sm" className="mt-3" icon={<RefreshCw className="h-4 w-4" aria-hidden />} onClick={() => void generate()}>{t("Try again")}</Button>
          </div>
        )}
        {view.kind === "draft" && (
          <div className="rounded-xl border border-line bg-surface p-4" data-testid="ai-description-draft">
            <div className="mb-2 flex flex-wrap items-center gap-2"><Badge tone="amber">{t("AI-generated draft")}</Badge><span className="text-meta text-muted">{t("Edit freely. Only you can confirm the facts about your harvest.")}</span></div>
            <TextArea label={t("Draft (editable)")} name="aiDraft" rows={6} maxLength={1500} value={draft} onChange={(e) => setDraft(e.target.value)} hint={t("{n}/1500 characters", { n: draft.length })} />
            <div className="mt-3 flex flex-wrap gap-3">
              <Button type="button" icon={<Check className="h-4 w-4" aria-hidden />} onClick={use} disabled={draft.trim().length < 20}>{t("Use this description")}</Button>
              <Button type="button" variant="secondary" icon={<RefreshCw className="h-4 w-4" aria-hidden />} onClick={() => void generate()}>{t("Regenerate")}</Button>
              <Button type="button" variant="ghost" icon={<Trash2 className="h-4 w-4" aria-hidden />} onClick={discard}>{t("Discard")}</Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
