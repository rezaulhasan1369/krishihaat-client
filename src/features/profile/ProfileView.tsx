"use client";

import { Camera, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { DashboardHeader, PreviewNote } from "@/components/dashboard/parts";
import { Avatar } from "@/components/shared/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectInput, TextArea, TextInput } from "@/components/ui/Field";
import { useSession } from "@/hooks/useSession";
import { DISTRICTS } from "@/lib/districts";
import { roleLabel } from "@/lib/nav";
import type { AppUser } from "@/types/domain";

function ProfileForm({ user }: { user: AppUser }) {
  const initial = { name: user.name, phone: user.phone, district: user.district, address: user.address, farmName: user.farmName ?? "" };
  const [v, setV] = useState(initial);
  const [photo, setPhoto] = useState<string | undefined>(user.photo);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const blob = useRef<string | null>(null);
  const dirty = JSON.stringify(v) !== JSON.stringify(initial) || photo !== user.photo;
  const set = (k: keyof typeof initial) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setSaved(false); setV((s) => ({ ...s, [k]: e.target.value })); };

  const reset = () => { setV(initial); setPhoto(user.photo); setErrors({}); setSaved(false); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (v.name.trim().length < 2) err.name = "Enter your name.";
    if (!/^01[3-9][\d-]{8,10}$/.test(v.phone.replace(/\s/g, ""))) err.phone = "Enter a valid Bangladeshi mobile number.";
    if (!v.district) err.district = "Select your district.";
    if (v.address.trim().length < 5) err.address = "Enter your address.";
    if (user.role === "operator" && v.farmName.trim().length < 2) err.farmName = "Farm name is required.";
    setErrors(err);
    if (Object.keys(err).length) return toast.error("Please fix the highlighted fields.");
    setSaved(true);
    toast.success("Preview only: changes validated but not saved.");
  };

  return (
    <form onSubmit={submit} noValidate>
      <Card className="p-5 sm:p-8">
        <div className="flex flex-col items-start gap-5 border-b border-line pb-6 sm:flex-row sm:items-center">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="Your profile photo preview" className="h-20 w-20 rounded-full object-cover" />
          ) : <Avatar name={v.name || user.name} className="h-20 w-20 text-xl" />}
          <div>
            <p className="text-h3">{v.name || user.name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2"><Badge tone="amber">{roleLabel[user.role]}</Badge><span className="text-sm text-muted">{user.email}</span></div>
            <label className="mt-3 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-forest/30 px-4 text-sm font-semibold text-forest hover:bg-sage-soft has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-amber">
              <Camera className="h-4 w-4" aria-hidden />Change photo
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; if (blob.current) URL.revokeObjectURL(blob.current); blob.current = URL.createObjectURL(f); setPhoto(blob.current); setSaved(false); }} />
            </label>
          </div>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <TextInput label="Name" value={v.name} onChange={set("name")} error={errors.name} required autoComplete="name" />
          <TextInput label="Email" value={user.email} readOnly hint="Email cannot be changed here." />
          <TextInput label="Role" value={roleLabel[user.role]} readOnly />
          <TextInput label="Phone" type="tel" value={v.phone} onChange={set("phone")} error={errors.phone} required autoComplete="tel" />
          <SelectInput label="District" value={v.district} onChange={set("district")} error={errors.district} required>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</SelectInput>
          {user.role === "operator" && <TextInput label="Farm Name" value={v.farmName} onChange={set("farmName")} error={errors.farmName} required />}
          <TextArea label="Address" wrapperClassName="sm:col-span-2" value={v.address} onChange={set("address")} error={errors.address} required rows={3} />
        </div>
        <div className="mt-8 flex flex-col-reverse items-stretch gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p role="status" className="text-sm font-semibold">{dirty ? <span className="text-warning">● Unsaved changes</span> : saved ? <span className="text-success">✓ Validated (preview only, not stored)</span> : <span className="text-muted">No changes</span>}</p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row"><Button type="button" variant="secondary" disabled={!dirty} icon={<RotateCcw className="h-4 w-4" aria-hidden />} onClick={reset}>Cancel changes</Button><Button type="submit" disabled={!dirty}>Save Changes</Button></div>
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
      <PreviewNote>UI preview: saving does not store anything yet. After integration, a successful save refreshes your name and photo in the navbar and dashboard header.</PreviewNote>
    </>
  );
}
