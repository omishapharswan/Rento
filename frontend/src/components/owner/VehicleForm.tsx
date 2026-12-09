"use client";

import Image from "next/image";
import { FormEvent, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import { FormError, Input, Select } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { VehicleArt } from "@/components/vehicles/VehicleImage";
import { errorMessage, uploadVehicleImage, type VehicleInput } from "@/lib/api";
import { CATEGORIES, CATEGORY_LABEL, CONDITION_LABEL } from "@/lib/format";
import type { Vehicle, VehicleCondition } from "@/lib/types";

type Errors = Partial<Record<"name" | "pricePerDay" | "pricePerHour", string>>;

export default function VehicleForm({ initial, defaultLocation, onSubmit, onCancel }: {
  initial?: Vehicle;
  defaultLocation?: string;
  onSubmit: (input: VehicleInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    brand: initial?.brand ?? "",
    category: initial?.category ?? "scooter",
    pricePerDay: initial ? String(initial.pricePerDay) : "",
    pricePerHour: initial?.pricePerHour ? String(initial.pricePerHour) : "",
    condition: initial?.condition ?? ("good" as VehicleCondition),
    location: initial?.location ?? defaultLocation ?? "",
    isAvailable: initial?.isAvailable ?? true,
  });
  const [image, setImage] = useState<string | null>(initial?.imageUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const errors: Errors = {};
  if (touched) {
    if (form.name.trim().length < 2) errors.name = "Enter the vehicle name";
    const day = Number(form.pricePerDay);
    if (!(day > 0)) errors.pricePerDay = "Enter a daily price above 0";
    else if (day > 1_000_000) errors.pricePerDay = "That price looks too high";
    if (form.pricePerHour && !(Number(form.pricePerHour) >= 0)) errors.pricePerHour = "Enter a valid hourly price";
  }
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) return setFormError("Use a JPG, PNG or WebP image");
    if (file.size > 3 * 1024 * 1024) return setFormError("Image must be 3 MB or smaller");
    setFormError("");
    setUploading(true);
    try {
      setImage(await uploadVehicleImage(file));
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    const day = Number(form.pricePerDay);
    if (form.name.trim().length < 2 || !(day > 0) || day > 1_000_000) return;
    setBusy(true);
    setFormError("");
    try {
      await onSubmit({
        name: form.name.trim(),
        brand: form.brand.trim() || null,
        category: form.category,
        pricePerDay: day,
        pricePerHour: form.pricePerHour ? Number(form.pricePerHour) : null,
        condition: form.condition,
        location: form.location.trim() || null,
        isAvailable: form.isAvailable,
        imageUrl: image,
      });
    } catch (err) {
      setFormError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border border-line">
          {image ? <Image src={image} alt="Vehicle photo" fill sizes="112px" className="object-cover" /> : <VehicleArt category={form.category} className="h-full w-full" />}
        </div>
        <div className="min-w-0">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onFile} aria-label="Upload vehicle photo" />
          <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} loading={uploading}>
            {!uploading && <Icon name="upload" className="h-4 w-4" />}
            {image ? "Change photo" : "Upload photo"}
          </Button>
          {image && (
            <button type="button" onClick={() => setImage(null)} className="ml-2 h-9 px-2 text-sm font-medium text-slate-500 hover:text-rose-600">Remove</button>
          )}
          <p className="mt-1.5 text-xs text-slate-500">JPG, PNG or WebP up to 3 MB. Optional.</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Vehicle name" value={form.name} onChange={set("name")} error={errors.name} placeholder="Honda Activa 6G" className="sm:col-span-2" />
        <Select label="Type" value={form.category} onChange={set("category")}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </Select>
        <Input label="Brand" optional value={form.brand} onChange={set("brand")} placeholder="Honda" />
        <Input label="Price per day (₹)" type="number" inputMode="decimal" min={1} value={form.pricePerDay} onChange={set("pricePerDay")} error={errors.pricePerDay} placeholder="450" />
        <Input label="Price per hour (₹)" optional type="number" inputMode="decimal" min={0} value={form.pricePerHour} onChange={set("pricePerHour")} error={errors.pricePerHour} placeholder="70" />
        <Select label="Condition" value={form.condition} onChange={set("condition")}>
          {(Object.keys(CONDITION_LABEL) as VehicleCondition[]).map((c) => <option key={c} value={c}>{CONDITION_LABEL[c]}</option>)}
        </Select>
        <Input label="Pickup location" optional value={form.location} onChange={set("location")} placeholder="Shop address" />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-sand px-4 py-3">
        <span>
          <span className="block text-sm font-semibold text-ink">Available for booking</span>
          <span className="block text-xs text-slate-500">Turn off while the vehicle is in service.</span>
        </span>
        <input type="checkbox" checked={form.isAvailable} onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))} className="h-5 w-5 accent-brand" />
      </label>
      <FormError message={formError} />
      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={busy} disabled={uploading}>{initial ? "Save changes" : "Add vehicle"}</Button>
      </div>
    </form>
  );
}
