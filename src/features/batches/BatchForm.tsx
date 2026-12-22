"use client";

import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { AiDescriptionPanel } from "./AiDescriptionPanel";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { ErrorState } from "@/components/ui/States";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAsync } from "@/hooks/useAsync";
import { createBatch, listCrops, updateBatch, type BatchInput } from "@/lib/data";
import { DISTRICTS } from "@/lib/districts";
import { dayKey } from "@/lib/format";
import { ApiError } from "@/lib/http";
import { useT, useTl } from "@/providers/PrefsProvider";
import type { AppUser, Batch } from "@/types/domain";

interface Props { operator: AppUser; initial?: Batch; onDone?: (b: Batch) => void; submitLabel?: string }

/** Add / edit batch form. Validated here for fast feedback and again, authoritatively, by the API. */
export function BatchForm({ operator, initial, onDone, submitLabel = "Create batch" }: Props) {
  const t = useT();
  const tl = useTl();
  const crops = useAsync((s) => listCrops(s), []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [dateMin] = useState(() => dayKey(new Date(Date.now() + 86_400_000)));
  const [image, setImage] = useState(initial?.image ?? "");
  const form = useRef<HTMLFormElement>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const n = (k: string) => Number(f.get(k));
    const err: Record<string, string> = {};
    if (!s("cropId")) err.cropId = t("Select a crop.");
    if (s("title").length < 5) err.title = t("Title must be at least 5 characters.");
    if (s("description").length < 20) err.description = t("Describe the harvest in at least 20 characters.");
    if (!image) err.image = t("Upload a harvest image.");
    if (!s("district")) err.district = t("Select the harvest district.");
    if (!s("harvestDate")) err.harvestDate = t("Choose the harvest date.");
    else if (s("harvestDate") <= dayKey(new Date())) err.harvestDate = t("The harvest date must be in the future.");
    if (!Number.isInteger(n("totalKg")) || n("totalKg") < 1) err.totalKg = t("Enter a whole number of kilograms (at least 1).");
    if (!(n("pricePerKg") > 0)) err.pricePerKg = t("Price per kg must be greater than 0.");
    if (!Number.isInteger(n("minOrderKg")) || n("minOrderKg") < 1) err.minOrderKg = t("Enter a whole number of kilograms (at least 1).");
    else if (n("minOrderKg") > n("totalKg")) err.minOrderKg = t("Minimum order cannot exceed the total kg.");
    if (!(n("deliveryCharge") >= 0) || s("deliveryCharge") === "") err.deliveryCharge = t("Enter 0 or a positive delivery charge.");
    setErrors(err);
    if (Object.keys(err).length) { toast.error(t("Please fix the highlighted fields.")); return; }
    const body: BatchInput = { cropId: s("cropId"), title: s("title"), description: s("description"), image, district: s("district"), harvestDate: s("harvestDate"), totalKg: n("totalKg"), pricePerKg: n("pricePerKg"), minOrderKg: n("minOrderKg"), deliveryCharge: n("deliveryCharge") };
    setBusy(true);
    try {
      const saved = initial ? await updateBatch(initial.id, body) : await createBatch(body);
      toast.success(initial ? t("Batch updated.") : t("Batch created and now open for pre-orders."));
      if (!initial) { form.current?.reset(); setImage(""); }
      onDone?.(saved);
    } catch (ex) {
      if (ex instanceof ApiError) {
        const fe = ex.fieldErrors;
        if (Object.keys(fe).length) setErrors(fe);
        toast.error(ex.code === "OPERATOR_NOT_VERIFIED" ? t("Your account must be verified by an admin before you can publish batches.") : tl(ex.message));
      } else toast.error(t("Could not save the batch. Please try again."));
    } finally { setBusy(false); }
  };

  const iso = (d?: string) => (d ? dayKey(d) : "");
  if (crops.state.status === "loading") return <div className="space-y-4" aria-busy="true"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /><Skeleton className="h-40 w-full" /></div>;
  if (crops.state.status === "error") return <ErrorState title={t("Crops could not be loaded")} message={crops.state.message} onRetry={crops.retry} />;
  const options = crops.state.data.filter((c) => c.active || c.id === initial?.cropId);

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-6" aria-busy={busy}>
      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="sr-only">{t("Operator")}</legend>
        <TextInput label={t("Operator name")} value={operator.name} readOnly />
        <TextInput label={t("Operator email")} value={operator.email} readOnly />
        <TextInput label={t("Farm name")} value={operator.farmName ?? ""} readOnly />
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput label={t("Crop")} name="cropId" required defaultValue={initial?.cropId ?? ""} error={errors.cropId}>
          <option value="" disabled>{t("Select a crop")}</option>{options.map((c) => <option key={c.id} value={c.id}>{c.name} ({tl(c.category)})</option>)}
        </SelectInput>
        <TextInput label={t("Title")} name="title" required defaultValue={initial?.title} error={errors.title} placeholder={t("e.g. Rajshahi Himsagar – Orchard Pick")} />
      </div>
      <TextArea label={t("Description")} name="description" required defaultValue={initial?.description} error={errors.description} rows={4} />
      {!initial && <AiDescriptionPanel form={form} />}
      <ImageUpload label={t("Harvest image")} kind="batch" required value={image} onChange={setImage} error={errors.image} />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput label={t("District")} name="district" required defaultValue={initial?.district ?? ""} error={errors.district}>
          <option value="" disabled>{t("Select district")}</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}
        </SelectInput>
        <TextInput label={t("Harvest date")} name="harvestDate" type="date" required min={dateMin} defaultValue={iso(initial?.harvestDate)} error={errors.harvestDate} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextInput label={t("Total kg")} name="totalKg" type="number" min={1} step={1} inputMode="numeric" required defaultValue={initial?.totalKg} error={errors.totalKg} />
        <TextInput label={t("Price per kg (৳)")} name="pricePerKg" type="number" min={1} step="any" inputMode="decimal" required defaultValue={initial?.pricePerKg} error={errors.pricePerKg} />
        <TextInput label={t("Minimum order (kg)")} name="minOrderKg" type="number" min={1} step={1} inputMode="numeric" required defaultValue={initial?.minOrderKg} error={errors.minOrderKg} />
        <TextInput label={t("Delivery charge (৳)")} name="deliveryCharge" type="number" min={0} step="any" inputMode="decimal" required defaultValue={initial?.deliveryCharge} error={errors.deliveryCharge} />
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => { form.current?.reset(); setErrors({}); setImage(initial?.image ?? ""); }}>{t("Reset")}</Button>
        <Button type="submit" loading={busy}>{busy ? t("Saving…") : tl(submitLabel)}</Button>
      </div>
    </form>
  );
}
