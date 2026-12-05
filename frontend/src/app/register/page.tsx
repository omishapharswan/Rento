"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import AuthAside from "@/components/AuthAside";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage, registerRequest } from "@/lib/auth";

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-slate-400 bg-white px-3.5 text-sm text-ink outline-none transition-colors placeholder:text-slate-500 focus:border-brand focus:ring-2 focus:ring-brand/20";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [role, setRole] = useState<"user" | "owner">("user");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await registerRequest({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        password: form.password,
        role,
      });
      await login(form.email.trim(), form.password);
      router.push("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="px-4 py-10 sm:py-14">
      <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-2xl border border-line bg-white shadow-sm lg:grid-cols-2">
        <div className="p-6 sm:p-10">
          <h1 className="text-2xl">Create your account</h1>
          <p className="mt-1.5 text-sm text-slate-600">Rent vehicles or list your own rental shop.</p>

          <div
            role="group"
            aria-label="Account type"
            className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
          >
            {(["user", "owner"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                aria-pressed={role === r}
                className={`h-10 rounded-lg text-sm font-semibold transition-colors ${
                  role === r ? "bg-white text-brand shadow-sm" : "text-slate-600 hover:text-ink"
                }`}
              >
                {r === "user" ? "I want to rent" : "I own a shop"}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            <div>
              <label className="text-sm font-medium text-ink" htmlFor="full_name">Full name</label>
              <input
                id="full_name"
                required
                minLength={2}
                autoComplete="name"
                value={form.full_name}
                onChange={set("full_name")}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={set("email")}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink" htmlFor="phone">Phone (optional)</label>
              <input
                id="phone"
                type="tel"
                maxLength={15}
                autoComplete="tel"
                value={form.phone}
                onChange={set("phone")}
                className={inputClass}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-ink" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={form.password}
                onChange={set("password")}
                className={inputClass}
              />
              <p className="mt-1.5 text-xs text-slate-600">At least 8 characters.</p>
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-xl bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-brand hover:underline">
              Log in
            </Link>
          </p>
        </div>

        <AuthAside title="Rent a vehicle, or list your own rental shop." />
      </div>
    </main>
  );
}