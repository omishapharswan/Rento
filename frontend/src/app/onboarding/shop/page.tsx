"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import Standalone from "@/components/layout/Standalone";
import Button from "@/components/ui/Button";
import { FormError, Input } from "@/components/ui/Field";
import Icon from "@/components/ui/Icon";
import { createShop, errorMessage, type ShopInput } from "@/lib/api";
import { homeFor, useAuth } from "@/lib/auth";
import { keys, useMyShop } from "@/lib/queries";

const CITIES = ["Delhi", "Mumbai", "Bengaluru", "Goa", "Jaipur", "Pune", "Hyderabad", "Chennai", "Kolkata", "Manali", "Rishikesh", "Udaipur", "Chandigarh", "Kochi"];

type Form = Omit<ShopInput, "latitude" | "longitude">;
type Errors = Partial<Record<keyof Form, string>>;

const EMPTY: Form = { name: "", ownerName: "", phone: "", address: "", city: "", idNumber: "", licenceNumber: "", gstNumber: "" };

const normalisePhone = (p: string) => p.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");

function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Enter your shop name";
  if (f.ownerName.trim().length < 2) e.ownerName = "Enter the owner’s full name";
  if (!/^[6-9]\d{9}$/.test(normalisePhone(f.phone))) e.phone = "Enter a 10-digit mobile number";
  if (f.address.trim().length < 5) e.address = "Enter the shop address";
  if (f.city.trim().length < 2) e.city = "Enter the city";
  if (f.idNumber.replace(/\D/g, "").length !== 12) e.idNumber = "ID number must have 12 digits";
  if (f.licenceNumber.trim().length < 4) e.licenceNumber = "Enter the shop licence number";
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/.test(f.gstNumber.trim().toUpperCase())) e.gstNumber = "GSTIN must be 15 characters, like 07ABCDE1234F1Z5";
  return e;
}

export default function ShopOnboardingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const shop = useMyShop(user?.role === "owner");
  const [form, setForm] = useState<Form>(EMPTY);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (shop.data) router.replace("/owner");
  }, [shop.data, router]);

  useEffect(() => {
    if (user && !form.ownerName) setForm((f) => ({ ...f, ownerName: user.full_name }));
  }, [user, form.ownerName]);

  const errors = touched ? validate(form) : {};
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  function autofill() {
    setForm({
      name: `${user?.full_name.split(" ")[0] ?? "City"}'s Rentals`,
      ownerName: user?.full_name ?? "Demo Owner",
      phone: "9876543210",
      address: "21 Connaught Place, Block B",
      city: "Delhi",
      idNumber: "1234 5678 9012",
      licenceNumber: "DL-RENT-2024-001",
      gstNumber: "07ABCDE1234F1Z5",
    });
    setCoords(null);
    toast.success("Demo details filled in");
  }

  function locate() {
    if (!navigator.geolocation) {
      toast.error("Location is not supported in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setCoords({ latitude: +p.coords.latitude.toFixed(6), longitude: +p.coords.longitude.toFixed(6) });
        setLocating(false);
      },
      () => {
        toast.error("Could not get your location. The city centre will be used instead.");
        setLocating(false);
      },
      { timeout: 10000 }
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (Object.keys(validate(form)).length) {
      document.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      await createShop({
        ...form,
        phone: normalisePhone(form.phone),
        gstNumber: form.gstNumber.trim().toUpperCase(),
        ...(coords ?? {}),
      });
      await queryClient.invalidateQueries({ queryKey: keys.myShop });
      toast.success("Shop submitted! An admin will review it shortly.");
      router.replace("/owner");
    } catch (err) {
      setFormError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Standalone allow={(u) => u.role === "owner" && u.role_chosen} redirectTo={homeFor}>
      <div className="mx-auto max-w-2xl pt-6 sm:pt-10">
        <p className="text-sm font-semibold text-brand">Step 2 of 2</p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl">Connect your shop</h1>
            <p className="mt-2 text-slate-600">Tell renters who you are. KYC here is a demo, so no real documents are needed.</p>
          </div>
          <Button variant="secondary" onClick={autofill} className="shrink-0">
            <Icon name="sparkles" className="h-4 w-4 text-brand" />
            Autofill demo data
          </Button>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-6">
          <fieldset className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
            <legend className="sr-only">Shop details</legend>
            <h2 className="text-lg">Shop details</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input label="Shop name" value={form.name} onChange={set("name")} error={errors.name} hint="Demo only: enter Delhi Rides" className="sm:col-span-2" />
              <Input label="Owner name" autoComplete="name" value={form.ownerName} onChange={set("ownerName")} error={errors.ownerName} hint="As on your ID" />
              <Input label="Phone" type="tel" inputMode="numeric" autoComplete="tel" value={form.phone} onChange={set("phone")} error={errors.phone} hint="Demo only: enter 98765 43210" />
              <Input label="Address" autoComplete="street-address" value={form.address} onChange={set("address")} error={errors.address} hint="Demo only: enter 21 Connaught Place" className="sm:col-span-2" />
              <div>
                <Input label="City" list="city-list" value={form.city} onChange={set("city")} error={errors.city} hint="Pick from the list or type your own" />
                <datalist id="city-list">
                  {CITIES.map((c) => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div>
                <span className="text-sm font-medium text-ink">Location</span>
                <Button variant="secondary" onClick={locate} loading={locating} className="mt-1.5 h-12 w-full justify-start sm:h-11">
                  {!locating && <Icon name={coords ? "check" : "pin"} className={`h-4 w-4 ${coords ? "text-emerald-600" : "text-brand"}`} />}
                  {coords ? `${coords.latitude}, ${coords.longitude}` : "Use my current location"}
                </Button>
                <p className="mt-1.5 text-xs text-slate-500">Optional. Without it we pin the city centre.</p>
              </div>
            </div>
          </fieldset>

          <fieldset className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-7">
            <legend className="sr-only">KYC</legend>
            <div className="flex items-center gap-2">
              <h2 className="text-lg">KYC verification</h2>
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">Demo</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">We keep only the last 4 digits of your ID number.</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Input label="Government ID number" inputMode="numeric" value={form.idNumber} onChange={set("idNumber")} error={errors.idNumber} hint="Demo only: enter 1234 5678 9012" className="sm:col-span-2" />
              <Input label="Shop licence number" value={form.licenceNumber} onChange={set("licenceNumber")} error={errors.licenceNumber} hint="Demo only: enter DL-RENT-2024-001" />
              <Input label="GSTIN" value={form.gstNumber} onChange={set("gstNumber")} error={errors.gstNumber} hint="Demo only: enter 07ABCDE1234F1Z5" className="[&_input]:uppercase" />
            </div>
          </fieldset>

          <FormError message={formError} />
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <p className="text-sm text-slate-500 sm:mr-auto sm:self-center">An admin approves new shops before they go live.</p>
            <Button type="submit" size="lg" loading={busy}>
              {busy ? "Submitting…" : "Submit for review"}
            </Button>
          </div>
        </form>
      </div>
    </Standalone>
  );
}
