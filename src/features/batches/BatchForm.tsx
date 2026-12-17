"use client";

import { ImagePlus, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { crops } from "@/fixtures";
import { DISTRICTS } from "@/lib/districts";
import { dayKey } from "@/lib/format";
import type { AppUser, Batch } from "@/types/domain";

interface Props { operator: AppUser; initial?: Batch; onDone?: () => void; submitLabel?: string }

/** Add / edit batch form. Validates fully; submission is preview-only (nothing is saved). */
export function BatchForm({ operator, initial, onDone, submitLabel = "Create batch" }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [dateMin] = useState(() => dayKey(new Date(Date.now() + 86_400_000)));
  const [preview, setPreview] = useState<string | null>(initial?.image ?? null);
  const blob = useRef<string | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const onFile = (file?: File) => {
    if (blob.current) URL.revokeObjectURL(blob.current);
    if (!file) { blob.current = null; return setPreview(initial?.image ?? null); }
    blob.current = URL.createObjectURL(file);
    setPreview(blob.current);
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "").trim();
    const n = (k: string) => Number(f.get(k));
    const err: Record<string, string> = {};
    if (!s("cropId")) err.cropId = "Select a crop.";
    if (s("title").length < 5) err.title = "Title must be at least 5 characters.";
    if (s("description").length < 20) err.description = "Describe the harvest in at least 20 characters.";
    if (!preview) err.image = "Add a harvest image.";
    if (!s("district")) err.district = "Select the harvest district.";
    if (!s("harvestDate")) err.harvestDate = "Choose the harvest date.";
    else if (s("harvestDate") <= dayKey(new Date())) err.harvestDate = "The harvest date must be in the future.";
    if (!(n("totalKg") > 0)) err.totalKg = "Total kg must be greater than 0.";
    if (!(n("pricePerKg") > 0)) err.pricePerKg = "Price per kg must be greater than 0.";
    if (!(n("minOrderKg") > 0)) err.minOrderKg = "Minimum order must be greater than 0.";
    else if (n("minOrderKg") > n("totalKg")) err.minOrderKg = "Minimum order cannot exceed the total kg.";
    if (!(n("deliveryCharge") >= 0) || s("deliveryCharge") === "") err.deliveryCharge = "Enter 0 or a positive delivery charge.";
    setErrors(err);
    if (Object.keys(err).length) { toast.error("Please fix the highlighted fields."); return; }
    setBusy(true);
    setTimeout(() => { setBusy(false); toast.success("Preview only: the batch passed validation but was not saved."); onDone?.(); }, 700);
  };

  const iso = (d?: string) => (d ? dayKey(d) : "");
  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-6">
      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="sr-only">Operator</legend>
        <TextInput label="Operator name" value={operator.name} readOnly />
        <TextInput label="Operator email" value={operator.email} readOnly />
        <TextInput label="Farm name" value={operator.farmName ?? ""} readOnly />
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput label="Crop" name="cropId" required defaultValue={initial?.cropId ?? ""} error={errors.cropId}>
          <option value="" disabled>Select a crop</option>{crops.filter((c) => c.active).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.category})</option>)}
        </SelectInput>
        <TextInput label="Title" name="title" required defaultValue={initial?.title} error={errors.title} placeholder="e.g. Rajshahi Himsagar – Orchard Pick" />
      </div>
      <TextArea label="Description" name="description" required defaultValue={initial?.description} error={errors.description} rows={4} />
      <Field label="Harvest image" required error={errors.image} hint="Preview only — image hosting is configured during backend integration.">
        {(a) => (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="grid h-28 w-40 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-ivory text-muted">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Selected harvest preview" className="h-full w-full object-cover" />
              ) : <ImagePlus className="h-7 w-7" aria-hidden />}
            </div>
            <input id={a.id} aria-describedby={a.describedBy} aria-invalid={a.invalid} type="file" accept="image/*" onChange={(e) => onFile(e.target.files?.[0])}
              className="block w-full text-sm text-muted file:mr-4 file:h-11 file:cursor-pointer file:rounded-full file:border-0 file:bg-sage-soft file:px-5 file:font-semibold file:text-forest hover:file:bg-sage/30" />
          </div>
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectInput label="District" name="district" required defaultValue={initial?.district ?? ""} error={errors.district}>
          <option value="" disabled>Select district</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}
        </SelectInput>
        <TextInput label="Harvest date" name="harvestDate" type="date" required min={dateMin} defaultValue={iso(initial?.harvestDate)} error={errors.harvestDate} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextInput label="Total kg" name="totalKg" type="number" min={1} step="any" inputMode="decimal" required defaultValue={initial?.totalKg} error={errors.totalKg} />
        <TextInput label="Price per kg (৳)" name="pricePerKg" type="number" min={1} step="any" inputMode="decimal" required defaultValue={initial?.pricePerKg} error={errors.pricePerKg} />
        <TextInput label="Minimum order (kg)" name="minOrderKg" type="number" min={1} step="any" inputMode="decimal" required defaultValue={initial?.minOrderKg} error={errors.minOrderKg} />
        <TextInput label="Delivery charge (৳)" name="deliveryCharge" type="number" min={0} step="any" inputMode="decimal" required defaultValue={initial?.deliveryCharge} error={errors.deliveryCharge} />
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={() => { form.current?.reset(); setErrors({}); onFile(undefined); }}>Reset</Button>
        <Button type="submit" loading={busy}>{busy ? "Validating…" : submitLabel}</Button>
      </div>
    </form>
  );
}
