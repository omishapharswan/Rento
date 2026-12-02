"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage } from "@/lib/auth";
import { createShop } from "@/lib/owner";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function NewShopPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [form, setForm] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    phone: "",
    latitude: "",
    longitude: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) router.replace("/login");
    else if (user.role === "user") router.replace("/");
  }, [authLoading, user, router]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError("Location is not supported by this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        setLocating(false);
      },
      () => {
        setError("Could not get your location. Enter coordinates manually.");
        setLocating(false);
      },
      { timeout: 10000 }
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const latitude = parseFloat(form.latitude);
    const longitude = parseFloat(form.longitude);
    if (isNaN(latitude) || isNaN(longitude)) {
      setError("Enter valid latitude and longitude, or use your current location.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await createShop({
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        address: form.address.trim(),
        city: form.city.trim(),
        phone: form.phone.trim() || undefined,
        latitude,
        longitude,
      });
      router.push("/owner");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/owner" className="text-sm font-medium text-indigo-600 hover:underline">
        &larr; Back to dashboard
      </Link>
      <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Register your shop</h1>
        <p className="mt-1 text-sm text-slate-500">Customers will find your shop on the map and in search.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="text-sm font-medium text-slate-700">Shop name</label>
            <input id="name" required minLength={2} value={form.name} onChange={set("name")} className={inputClass} />
          </div>
          <div>
            <label htmlFor="description" className="text-sm font-medium text-slate-700">Description (optional)</label>
            <textarea id="description" rows={3} value={form.description} onChange={set("description")} className={inputClass} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="address" className="text-sm font-medium text-slate-700">Address</label>
              <input id="address" required minLength={3} value={form.address} onChange={set("address")} className={inputClass} />
            </div>
            <div>
              <label htmlFor="city" className="text-sm font-medium text-slate-700">City</label>
              <input id="city" required minLength={2} value={form.city} onChange={set("city")} className={inputClass} />
            </div>
          </div>
          <div>
            <label htmlFor="phone" className="text-sm font-medium text-slate-700">Phone (optional)</label>
            <input id="phone" type="tel" maxLength={15} value={form.phone} onChange={set("phone")} className={inputClass} />
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">Shop location</p>
              <button
                type="button"
                onClick={useCurrentLocation}
                disabled={locating}
                className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50 disabled:opacity-60"
              >
                {locating ? "Locating..." : "Use current location"}
              </button>
            </div>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="latitude" className="text-xs font-medium text-slate-500">Latitude</label>
                <input id="latitude" required inputMode="decimal" placeholder="15.5439" value={form.latitude} onChange={set("latitude")} className={inputClass} />
              </div>
              <div>
                <label htmlFor="longitude" className="text-xs font-medium text-slate-500">Longitude</label>
                <input id="longitude" required inputMode="decimal" placeholder="73.7553" value={form.longitude} onChange={set("longitude")} className={inputClass} />
              </div>
            </div>
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? "Registering..." : "Register shop"}
          </button>
        </form>
      </div>
    </main>
  );
}
