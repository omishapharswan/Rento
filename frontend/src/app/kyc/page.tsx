"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { errorMessage } from "@/lib/auth";
import { confirmKyc, getKycStatus, KycStatus, startKyc } from "@/lib/kyc";

export default function KycPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [kyc, setKyc] = useState<KycStatus | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    getKycStatus()
      .then(setKyc)
      .catch((err) => setError(errorMessage(err)));
  }, [authLoading, user, router]);

  async function onStart() {
    setError("");
    setBusy(true);
    try {
      setKyc(await startKyc());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function onConfirm(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      setKyc(await confirmKyc(code.trim()));
      setCode("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const status = kyc?.status;

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Identity verification</h1>
        <p className="mt-1 text-sm text-slate-500">Required once before you can book a vehicle.</p>

        {!kyc && !error && <div className="mt-6 h-24 animate-pulse rounded-xl bg-slate-100" />}

        {status === "verified" && (
          <div className="mt-6 rounded-xl bg-emerald-50 p-5 text-emerald-800">
            <p className="font-semibold">&#10003; You are verified</p>
            <p className="mt-1 text-sm">You can now book any vehicle.</p>
            <Link href="/" className="mt-3 inline-block text-sm font-semibold text-emerald-700 hover:underline">
              Browse vehicles
            </Link>
          </div>
        )}

        {(status === "not_started" || status === "rejected") && (
          <div className="mt-6">
            {status === "rejected" && (
              <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                Your last verification was rejected. You can try again.
              </p>
            )}
            <button
              onClick={onStart}
              disabled={busy}
              className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Starting..." : "Start verification"}
            </button>
          </div>
        )}

        {status === "pending" && (
          <form onSubmit={onConfirm} className="mt-6 space-y-4">
            <div>
              <label htmlFor="code" className="text-sm font-medium text-slate-700">Verification code</label>
              <input
                id="code"
                required
                minLength={4}
                maxLength={12}
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 tracking-widest outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              {kyc?.sandboxHint && <p className="mt-1 text-xs text-amber-600">{kyc.sandboxHint}</p>}
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-indigo-600 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {busy ? "Verifying..." : "Verify"}
            </button>
            <button
              type="button"
              onClick={onStart}
              disabled={busy}
              className="w-full text-sm font-medium text-indigo-600 hover:underline"
            >
              Restart verification
            </button>
          </form>
        )}

        {error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <p className="mt-6 text-xs text-slate-400">
          Rento stores only your verification status and a provider reference. Your Aadhaar number and documents are never stored.
        </p>
      </div>
    </main>
  );
}
