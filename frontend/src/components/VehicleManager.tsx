"use client";

import { FormEvent, useState } from "react";
import { errorMessage } from "@/lib/auth";
import { addVehicle, deleteVehicle, updateVehicle } from "@/lib/owner";
import { Shop, Vehicle, VehicleCategory, VehicleCondition } from "@/types";

const categories: VehicleCategory[] = ["bicycle", "scooter", "bike", "car", "suv"];
const conditions: VehicleCondition[] = ["excellent", "good", "fair", "needs_service"];

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function VehicleManager({ shop }: { shop: Shop }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>(shop.vehicles.filter((v, i, all) => all.findIndex((x) => x.id === v.id) === i));
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    name: "",
    brand: "",
    category: "scooter" as VehicleCategory,
    pricePerDay: "",
    pricePerHour: "",
    condition: "good" as VehicleCondition,
  });

  function replace(updated: Vehicle) {
    setVehicles((list) => list.map((v) => (v.id === updated.id ? updated : v)));
  }

  async function onToggle(v: Vehicle) {
    setError("");
    try {
      replace(await updateVehicle(v.id, { isAvailable: !v.isAvailable }));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function onCondition(v: Vehicle, condition: VehicleCondition) {
    setError("");
    try {
      replace(await updateVehicle(v.id, { condition }));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function onDelete(v: Vehicle) {
    if (!window.confirm(`Delete ${v.name}?`)) return;
    setError("");
    try {
      await deleteVehicle(v.id);
      setVehicles((list) => list.filter((x) => x.id !== v.id));
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function onAdd(e: FormEvent) {
    e.preventDefault();
    const pricePerDay = parseFloat(form.pricePerDay);
    const pricePerHour = form.pricePerHour ? parseFloat(form.pricePerHour) : undefined;
    if (isNaN(pricePerDay) || pricePerDay < 0 || (pricePerHour !== undefined && isNaN(pricePerHour))) {
      setError("Enter valid prices.");
      return;
    }
    setError("");
    setAdding(true);
    try {
      const created = await addVehicle(shop.id, {
        name: form.name.trim(),
        brand: form.brand.trim() || undefined,
        category: form.category,
        pricePerDay,
        pricePerHour,
        condition: form.condition,
      });
      setVehicles((list) => [...list, created]);
      setForm((f) => ({ ...f, name: "", brand: "", pricePerDay: "", pricePerHour: "" }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setAdding(false);
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold text-slate-900">Your vehicles</h2>

      {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

      {vehicles.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          No vehicles listed yet. Add your first vehicle below.
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {vehicles.map((v) => (
            <div key={v.id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-900">{v.name}</p>
                <p className="text-sm text-slate-500">
                  <span className="capitalize">{v.category === "suv" ? "SUV" : v.category}</span> &middot; &#8377;{v.pricePerDay}/day
                  {v.pricePerHour != null && <> &middot; &#8377;{v.pricePerHour}/hr</>}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={v.condition}
                  onChange={(e) => onCondition(v, e.target.value as VehicleCondition)}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm capitalize outline-none focus:border-indigo-500"
                >
                  {conditions.map((c) => (
                    <option key={c} value={c}>{c.replace("_", " ")}</option>
                  ))}
                </select>
                <button
                  onClick={() => onToggle(v)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    v.isAvailable ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
                  }`}
                >
                  {v.isAvailable ? "Available" : "Unavailable"}
                </button>
                <button
                  onClick={() => onDelete(v)}
                  className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={onAdd} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-slate-900">Add a vehicle</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="text-xs font-medium text-slate-500" htmlFor="v-name">Name</label>
            <input id="v-name" required minLength={2} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500" htmlFor="v-brand">Brand (optional)</label>
            <input id="v-brand" value={form.brand} onChange={(e) => setForm((f) => ({ ...f, brand: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500" htmlFor="v-category">Category</label>
            <select id="v-category" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as VehicleCategory }))} className={`${inputClass} capitalize`}>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500" htmlFor="v-day">Price per day (INR)</label>
            <input id="v-day" required inputMode="decimal" value={form.pricePerDay} onChange={(e) => setForm((f) => ({ ...f, pricePerDay: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500" htmlFor="v-hour">Price per hour (optional)</label>
            <input id="v-hour" inputMode="decimal" value={form.pricePerHour} onChange={(e) => setForm((f) => ({ ...f, pricePerHour: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-500" htmlFor="v-condition">Condition</label>
            <select id="v-condition" value={form.condition} onChange={(e) => setForm((f) => ({ ...f, condition: e.target.value as VehicleCondition }))} className={`${inputClass} capitalize`}>
              {conditions.map((c) => (
                <option key={c} value={c}>{c.replace("_", " ")}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          type="submit"
          disabled={adding}
          className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {adding ? "Adding..." : "Add vehicle"}
        </button>
      </form>
    </section>
  );
}
