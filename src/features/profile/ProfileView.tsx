"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardHeader } from "@/components/dashboard/parts";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useSession } from "@/hooks/useSession";
import { updateMe } from "@/lib/data";
import { DISTRICTS } from "@/lib/districts";
import { ApiError } from "@/lib/http";
import { roleLabel } from "@/lib/nav";
import { useT, useTl } from "@/providers/PrefsProvider";
import type { AppUser } from "@/types/domain";

function ProfileForm({ user }: { user: AppUser }) {
  const t = useT();
  const tl = useTl();
  const { setUser } = useSession();
  const initial = { name: user.name, phone: user.phone, district: user.district, address: user.address, farmName: user.farmName ?? "" };
  const [base, setBase] = useState({ ...initial, photo: user.photo ?? "" });
  const [v, setV] = useState(initial);
  const [photo, setPhoto] = useState(user.photo ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const { photo: basePhoto, ...baseFields } = base;
  const dirty = JSON.stringify(v) !== JSON.stringify(baseFields) || photo !== basePhoto;
  const set = (k: keyof typeof initial) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setV((s) => ({ ...s, [k]: e.target.value }));

  const reset = () => { setV(baseFields); setPhoto(basePhoto); setErrors({}); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const err: Record<string, string> = {};
    if (v.name.trim().length < 2) err.name = t("Enter your name.");
    if (!/^01[3-9][\d-]{8,10}$/.test(v.phone.replace(/\s/g, ""))) err.phone = t("Enter a valid Bangladeshi mobile number.");
    if (!v.district) err.district = t("Select your district.");
    if (user.role === "operator" && v.farmName.trim().length < 2) err.farmName = t("Farm name is required.");
    setErrors(err);
    if (Object.keys(err).length) return toast.error(t("Please fix the highlighted fields."));
    const patch: Parameters<typeof updateMe>[0] = { name: v.name.trim(), phone: v.phone.replace(/\s/g, ""), district: v.district, address: v.address.trim() };
    if (user.role === "operator") patch.farmName = v.farmName.trim();
    if (photo && photo !== basePhoto) patch.image = photo;
    setBusy(true);
    try {
      const saved = await updateMe(patch);
      setUser(saved);
      setBase({ name: saved.name, phone: saved.phone, district: saved.district, address: saved.address, farmName: saved.farmName ?? "", photo: saved.photo ?? "" });
      setV({ name: saved.name, phone: saved.phone, district: saved.district, address: saved.address, farmName: saved.farmName ?? "" });
      setPhoto(saved.photo ?? "");
      toast.success(t("Profile saved."));
    } catch (ex) {
      if (ex instanceof ApiError && Object.keys(ex.fieldErrors).length) setErrors(ex.fieldErrors);
      toast.error(ex instanceof ApiError ? tl(ex.message) : t("Could not save your profile. Please try again."));
    } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} noValidate aria-busy={busy}>
      <Card className="p-5 sm:p-8">
        <div className="flex flex-col items-start gap-5 border-b border-line pb-6 sm:flex-row sm:items-start">
          <Avatar name={v.name || user.name} photo={photo} className="h-20 w-20 shrink-0 text-xl" />
          <div className="min-w-0 flex-1">
            <p className="text-h3">{v.name || user.name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2"><Badge tone="amber">{tl(roleLabel[user.role])}</Badge><span className="text-sm text-muted">{user.email}</span></div>
            <div className="mt-3 max-w-sm"><ImageUpload label={t("Profile photo")} kind="profile" value={photo} onChange={setPhoto} error={errors.image} /></div>
          </div>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <TextInput label={t("Name")} value={v.name} onChange={set("name")} error={errors.name} required autoComplete="name" />
          <TextInput label={t("Email")} value={user.email} readOnly hint={t("Email cannot be changed here.")} />
          <TextInput label={t("Role")} value={tl(roleLabel[user.role])} readOnly />
          <TextInput label={t("Phone")} type="tel" value={v.phone} onChange={set("phone")} error={errors.phone} required autoComplete="tel" />
          <SelectInput label={t("District")} value={v.district} onChange={set("district")} error={errors.district} required>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</SelectInput>
          {user.role === "operator" && <TextInput label={t("Farm Name")} value={v.farmName} onChange={set("farmName")} error={errors.farmName} required />}
          <TextArea label={t("Address")} wrapperClassName="sm:col-span-2" value={v.address} onChange={set("address")} error={errors.address} rows={3} />
        </div>
        <div className="mt-8 flex flex-col-reverse items-stretch gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" className="text-sm font-semibold">{dirty ? <span className="text-warning">● {t("Unsaved changes")}</span> : <span className="text-muted">{t("All changes saved")}</span>}</p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row"><Button type="button" variant="secondary" disabled={!dirty || busy} icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={reset}>{t("Cancel changes")}</Button><Button type="submit" disabled={!dirty} loading={busy}>{t("Save Changes")}</Button></div>
        </div>
      </Card>
    </form>
  );
}

export function ProfileView() {
  const { user } = useSession();
  if (!user) return null;
  return (
    <>
      <DashboardHeader title="Profile" description="Your account details, shared by buyers, operators and admins." />
      <ProfileForm key={user.id} user={user} />
    </>
  );
}
